const adminManager = require('../../utils/adminManager');

module.exports = {
  name: 'จัดการแอดมิน',
  description: 'คำสั่งจัดการแอดมินสูงสุด (Super Admin เท่านั้น)',
  usage: '[prefix]จัดการแอดมิน [เพิ่ม/ลบ/ล้างทั้งหมด/รายชื่อ] [UID] [ระยะเวลา]',
  nashPrefix: true,
  aliases: ['admin', 'adm', 'จัดการ'],
  execute: async (api, event, args, prefix) => {
    const { threadID, messageID, senderID } = event;
    
    // ตรวจสอบว่าเป็น Super Admin หรือไม่
    if (!adminManager.isSuperAdmin(senderID)) {
      return api.sendMessage('❌ คุณไม่มีสิทธิ์ใช้คำสั่งนี้ (Super Admin เท่านั้น)', threadID, messageID);
    }
    
    const action = args[0]?.toLowerCase();
    
    if (!action) {
      const helpMsg = `
🔐 ระบบจัดการแอดมิน (Super Admin)
════════════════════════════════

📋 คำสั่งที่ใช้ได้:

1️⃣ เพิ่มแอดมิน:
   ${prefix}จัดการแอดมิน เพิ่ม [UID] [ระยะเวลา(นาที)] [จำนวนเตะ]
   ตัวอย่าง: ${prefix}จัดการแอดมิน เพิ่ม 123456789 60 5

2️⃣ ลบแอดมิน:
   ${prefix}จัดการแอดมิน ลบ [UID]
   ตัวอย่าง: ${prefix}จัดการแอดมิน ลบ 123456789

3️⃣ ล้างแอดมินเก่าทั้งหมด:
   ${prefix}จัดการแอดมิน ล้างทั้งหมด

4️⃣ ดูรายชื่อแอดมิน:
   ${prefix}จัดการแอดมิน รายชื่อ

5️⃣ ดูสถิติแอดมิน:
   ${prefix}จัดการแอดมิน สถิติ [UID]

════════════════════════════════
      `;
      return api.sendMessage(helpMsg, threadID, messageID);
    }
    
    try {
      switch(action) {
        case 'เพิ่ม':
        case 'add': {
          const userId = args[1];
          const duration = parseInt(args[2]) || 60;
          const maxKicks = parseInt(args[3]) || 5;
          
          if (!userId) {
            return api.sendMessage('❌ กรุณาระบุ UID ของผู้ใช้ที่ต้องการเพิ่ม', threadID, messageID);
          }
          
          adminManager.addAdmin(userId, senderID, duration, maxKicks);
          const msg = `✅ เพิ่มแอดมินสำเร็จ!
          
👤 UID: ${userId}
⏱️ ระยะเวลา: ${duration} นาที
🚫 จำนวนเตะ: ${maxKicks} คน
👨‍💼 เพิ่มโดย: ${senderID}`;
          
          return api.sendMessage(msg, threadID, messageID);
        }
        
        case 'ลบ':
        case 'remove': {
          const userId = args[1];
          
          if (!userId) {
            return api.sendMessage('❌ กรุณาระบุ UID ของแอดมินที่ต้องการลบ', threadID, messageID);
          }
          
          const result = adminManager.removeAdmin(userId, senderID, 'ลบโดย Super Admin');
          
          if (result) {
            return api.sendMessage(`✅ ลบแอดมิน ${userId} สำเร็จ!`, threadID, messageID);
          } else {
            return api.sendMessage(`❌ ไม่พบแอดมิน ${userId}`, threadID, messageID);
          }
        }
        
        case 'ล้างทั้งหมด':
        case 'clearall': {
          const clearedCount = adminManager.clearAllOldAdmins();
          const msg = `✅ ล้างแอดมินเก่าสำเร็จ!

🗑️ จำนวนแอดมินที่ลบ: ${clearedCount} คน
⏰ เวลา: ${new Date().toLocaleString('th-TH')}`;
          
          return api.sendMessage(msg, threadID, messageID);
        }
        
        case 'รายชื่อ':
        case 'list': {
          const admins = adminManager.getAllAdmins();
          let msg = `👥 รายชื่อแอดมินทั้งหมด (${admins.length} คน)
════════════════════════════════\n\n`;
          
          admins.forEach((admin, index) => {
            msg += `${index + 1}. ${admin.role}\n`;
            msg += `   UID: ${admin.userId}\n`;
            msg += `   สถานะ: ${admin.status}\n`;
            
            if (admin.expiresAt) {
              msg += `   หมดอายุ: ${new Date(admin.expiresAt).toLocaleString('th-TH')}\n`;
              msg += `   เตะ: ${admin.kickCount}/${admin.maxKicks}\n`;
            }
            
            msg += '\n';
          });
          
          msg += `════════════════════════════════`;
          return api.sendMessage(msg, threadID, messageID);
        }
        
        case 'สถิติ':
        case 'stats': {
          const userId = args[1];
          
          if (!userId) {
            return api.sendMessage('❌ กรุณาระบุ UID ของแอดมิน', threadID, messageID);
          }
          
          const stats = adminManager.getAdminStats(userId);
          let msg = `📊 สถิติแอดมิน\n════════════════════════════════\n\n`;
          msg += `👤 UID: ${stats.userId}\n`;
          msg += `🔐 Super Admin: ${stats.isSuperAdmin ? 'ใช่' : 'ไม่ใช่'}\n`;
          msg += `📈 สถานะ: ${stats.currentStatus || 'ไม่ใช่แอดมิน'}\n`;
          msg += `🚫 จำนวนเตะ: ${stats.totalKicks}\n`;
          msg += `⛔ จำนวนแบน: ${stats.totalBans}\n`;
          msg += `⚠️ จำนวนเตือน: ${stats.totalWarns}\n`;
          
          if (stats.joinedAt) {
            msg += `📅 เข้าร่วม: ${new Date(stats.joinedAt).toLocaleString('th-TH')}\n`;
          }
          
          if (stats.expiresAt) {
            msg += `⏰ หมดอายุ: ${new Date(stats.expiresAt).toLocaleString('th-TH')}\n`;
          }
          
          msg += `\n════════════════════════════════`;
          return api.sendMessage(msg, threadID, messageID);
        }
        
        default:
          return api.sendMessage('❌ คำสั่งไม่ถูกต้อง ใช้ ' + prefix + 'จัดการแอดมิน เพื่อดูวิธีใช้', threadID, messageID);
      }
    } catch (error) {
      console.error('Error in admin management command:', error);
      return api.sendMessage('❌ เกิดข้อผิดพลาด: ' + error.message, threadID, messageID);
    }
  }
};
