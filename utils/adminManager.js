const fs = require('fs');
const path = require('path');

// --- กำหนดค่าคงที่ ---
const ADMIN_DETAILED_PATH = path.join(__dirname, '../admin_detailed.json');
const ADMIN_FILE_PATH = path.join(__dirname, '../admin_list.json');

// --- ฟังก์ชันสำหรับโหลดข้อมูลแอดมินแบบละเอียด ---
function loadDetailedAdmins() {
    try {
        if (fs.existsSync(ADMIN_DETAILED_PATH)) {
            const data = fs.readFileSync(ADMIN_DETAILED_PATH, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error loading detailed admin data:', error);
    }
    return {
        superAdmin: '100057807926727',
        temporaryAdmins: {},
        adminHistory: [],
        defaultMaxKicks: 5,
        version: "3.0.0",
        adminStats: {},
        adminPermissions: {},
        adminLogs: []
    };
}

// --- ฟังก์ชันสำหรับบันทึกข้อมูลแอดมินแบบละเอียด ---
function saveDetailedAdmins(data) {
    try {
        fs.writeFileSync(ADMIN_DETAILED_PATH, JSON.stringify(data, null, 2));
        
        // อัพเดทไฟล์แอดมินแบบเก่าด้วย (เฉพาะแอดมินถาวรเท่านั้น)
        let permanentAdmins = [];
        try {
            if (fs.existsSync(ADMIN_FILE_PATH)) {
                const currentData = fs.readFileSync(ADMIN_FILE_PATH, 'utf8');
                permanentAdmins = JSON.parse(currentData);
            }
        } catch (e) {
            console.log('Error loading permanent admins:', e);
        }
        
        fs.writeFileSync(ADMIN_FILE_PATH, JSON.stringify(permanentAdmins, null, 2));
    } catch (error) {
        console.error('Error saving detailed admin data:', error);
    }
}

// --- ฟังก์ชันตรวจสอบว่าเป็น Super Admin หรือไม่ ---
function isSuperAdmin(userId) {
    const data = loadDetailedAdmins();
    return userId === data.superAdmin;
}

// --- ฟังก์ชันเพิ่มแอดมิน ---
function addAdmin(userId, addedBy, duration = null, maxKicks = 5) {
    const data = loadDetailedAdmins();
    const now = new Date();
    
    let expiresAt = null;
    if (duration) {
        const expireDate = new Date(now.getTime() + duration * 60 * 1000);
        expiresAt = expireDate.toISOString();
    }
    
    data.temporaryAdmins[userId] = {
        userId: userId,
        addedAt: now.toISOString(),
        addedBy: addedBy,
        expiresAt: expiresAt,
        duration: duration,
        maxKicks: maxKicks,
        kickCount: 0,
        lastKick: null,
        isActive: true,
        permissions: ['kick', 'ban', 'mute', 'warn']
    };
    
    // บันทึก log
    data.adminLogs.push({
        action: 'ADD_ADMIN',
        userId: userId,
        addedBy: addedBy,
        timestamp: now.toISOString(),
        duration: duration,
        maxKicks: maxKicks
    });
    
    saveDetailedAdmins(data);
    return true;
}

// --- ฟังก์ชันลบแอดมิน ---
function removeAdmin(userId, removedBy, reason = 'ลบโดยแอดมิน') {
    const data = loadDetailedAdmins();
    const admin = data.temporaryAdmins[userId];
    
    if (admin) {
        // บันทึกประวัติ
        data.adminHistory.push({
            adminId: userId,
            addedAt: admin.addedAt,
            addedBy: admin.addedBy,
            removedAt: new Date().toISOString(),
            removedBy: removedBy,
            removedReason: reason,
            kickCount: admin.kickCount || 0,
            maxKicks: admin.maxKicks || 5,
            duration: admin.duration
        });
        
        // บันทึก log
        data.adminLogs.push({
            action: 'REMOVE_ADMIN',
            userId: userId,
            removedBy: removedBy,
            reason: reason,
            timestamp: new Date().toISOString()
        });
        
        delete data.temporaryAdmins[userId];
        saveDetailedAdmins(data);
        return true;
    }
    
    return false;
}

// --- ฟังก์ชันอัพเดทจำนวนการเตะ ---
function updateKickCount(adminId) {
    console.log(`[ADMIN_MANAGER] updateKickCount called for ${adminId}`);
    cleanExpiredAdmins();
    
    const data = loadDetailedAdmins();
    console.log(`[ADMIN_MANAGER] Current admin data:`, data.temporaryAdmins[adminId]);
    
    if (data.temporaryAdmins[adminId]) {
        const admin = data.temporaryAdmins[adminId];
        const now = new Date();
        const expireTime = new Date(admin.expiresAt);
        
        if (now >= expireTime) {
            console.log(`[ADMIN_MANAGER] Admin ${adminId} expired`);
            return { removed: true, reason: 'หมดอายุแล้ว', maxKicks: admin.maxKicks || 5 };
        }
        
        admin.kickCount = (admin.kickCount || 0) + 1;
        admin.lastKick = new Date().toISOString();
        
        const maxKicks = admin.maxKicks || 5;
        console.log(`[ADMIN_MANAGER] Updated kickCount to ${admin.kickCount}/${maxKicks}`);
        
        if (admin.kickCount >= maxKicks) {
            console.log(`[ADMIN_MANAGER] Admin ${adminId} reached max kicks, removing...`);
            data.adminHistory.push({
                adminId: adminId,
                addedAt: admin.addedAt,
                addedBy: admin.addedBy,
                removedAt: new Date().toISOString(),
                removedReason: `เตะครบ ${maxKicks} คน`,
                kickCount: admin.kickCount,
                maxKicks: maxKicks,
                duration: admin.duration
            });
            
            delete data.temporaryAdmins[adminId];
            saveDetailedAdmins(data);
            return { removed: true, reason: `เตะครบ ${maxKicks} คน`, maxKicks };
        }
        
        saveDetailedAdmins(data);
        console.log(`[ADMIN_MANAGER] Saved updated data`);
        return { 
            removed: false, 
            kickCount: admin.kickCount,
            maxKicks: maxKicks,
            remaining: maxKicks - admin.kickCount
        };
    }
    
    console.log(`[ADMIN_MANAGER] No temporary admin found for ${adminId}`);
    return null;
}

// --- ฟังก์ชันตรวจสอบและล้างแอดมินที่หมดอายุ ---
function cleanExpiredAdmins() {
    const data = loadDetailedAdmins();
    let hasChanges = false;
    const now = new Date();
    
    for (const adminId in data.temporaryAdmins) {
        const admin = data.temporaryAdmins[adminId];
        const expireTime = new Date(admin.expiresAt);
        
        if (now >= expireTime) {
            data.adminHistory.push({
                adminId: adminId,
                addedAt: admin.addedAt,
                addedBy: admin.addedBy,
                removedAt: now.toISOString(),
                removedReason: 'หมดอายุ',
                kickCount: admin.kickCount || 0,
                maxKicks: admin.maxKicks || 5,
                duration: admin.duration
            });
            
            delete data.temporaryAdmins[adminId];
            hasChanges = true;
        }
    }
    
    if (hasChanges) {
        saveDetailedAdmins(data);
    }
    
    return hasChanges;
}

// --- ฟังก์ชันตรวจสอบสิทธิ์แอดมินชั่วคราว ---
function checkTemporaryAdminPermission(adminId) {
    cleanExpiredAdmins();
    
    const data = loadDetailedAdmins();
    if (data.temporaryAdmins[adminId]) {
        const admin = data.temporaryAdmins[adminId];
        const now = new Date();
        const expireTime = new Date(admin.expiresAt);
        const maxKicks = admin.maxKicks || 5;
        
        if (now >= expireTime) {
            return false;
        }
        
        if (admin.kickCount >= maxKicks) {
            return false;
        }
        
        return admin.isActive;
    }
    
    return false;
}

// --- ฟังก์ชันได้สถิติแอดมิน ---
function getAdminStats(userId) {
    const data = loadDetailedAdmins();
    const stats = {
        userId: userId,
        isSuperAdmin: userId === data.superAdmin,
        currentStatus: null,
        totalKicks: 0,
        totalBans: 0,
        totalWarns: 0,
        joinedAt: null,
        expiresAt: null,
        permissions: []
    };
    
    if (data.temporaryAdmins[userId]) {
        const admin = data.temporaryAdmins[userId];
        stats.currentStatus = 'active';
        stats.totalKicks = admin.kickCount || 0;
        stats.joinedAt = admin.addedAt;
        stats.expiresAt = admin.expiresAt;
        stats.permissions = admin.permissions || [];
    }
    
    // นับจากประวัติ
    data.adminHistory.forEach(history => {
        if (history.adminId === userId) {
            stats.totalKicks += history.kickCount || 0;
        }
    });
    
    return stats;
}

// --- ฟังก์ชันได้รายชื่อแอดมินทั้งหมด ---
function getAllAdmins() {
    const data = loadDetailedAdmins();
    const admins = [];
    
    // เพิ่ม Super Admin
    admins.push({
        userId: data.superAdmin,
        role: 'Super Admin',
        status: 'permanent',
        joinedAt: 'ตั้งแต่เริ่มต้น',
        permissions: ['all']
    });
    
    // เพิ่มแอดมินชั่วคราว
    for (const userId in data.temporaryAdmins) {
        const admin = data.temporaryAdmins[userId];
        admins.push({
            userId: userId,
            role: 'Temporary Admin',
            status: 'active',
            joinedAt: admin.addedAt,
            expiresAt: admin.expiresAt,
            kickCount: admin.kickCount || 0,
            maxKicks: admin.maxKicks || 5,
            permissions: admin.permissions || []
        });
    }
    
    return admins;
}

// --- ฟังก์ชันล้างแอดมินเก่าทั้งหมด ---
function clearAllOldAdmins() {
    const data = loadDetailedAdmins();
    const now = new Date();
    let clearedCount = 0;
    
    for (const adminId in data.temporaryAdmins) {
        const admin = data.temporaryAdmins[adminId];
        
        // บันทึกประวัติ
        data.adminHistory.push({
            adminId: adminId,
            addedAt: admin.addedAt,
            addedBy: admin.addedBy,
            removedAt: now.toISOString(),
            removedReason: 'ล้างแอดมินเก่า',
            kickCount: admin.kickCount || 0,
            maxKicks: admin.maxKicks || 5,
            duration: admin.duration
        });
        
        clearedCount++;
    }
    
    // ล้างแอดมินชั่วคราวทั้งหมด
    data.temporaryAdmins = {};
    
    // บันทึก log
    data.adminLogs.push({
        action: 'CLEAR_ALL_ADMINS',
        clearedCount: clearedCount,
        timestamp: now.toISOString()
    });
    
    saveDetailedAdmins(data);
    return clearedCount;
}

module.exports = {
    updateKickCount,
    loadDetailedAdmins,
    saveDetailedAdmins,
    cleanExpiredAdmins,
    checkTemporaryAdminPermission,
    isSuperAdmin,
    addAdmin,
    removeAdmin,
    getAdminStats,
    getAllAdmins,
    clearAllOldAdmins
};
