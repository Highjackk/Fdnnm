const fs = require('fs');
const path = require('path');
const adminManager = require('../../utils/adminManager');

const BOT_STATE_FILE = path.join(__dirname, '../../bot_state.json');

function loadBotState() {
  try {
    if (fs.existsSync(BOT_STATE_FILE)) {
      return JSON.parse(fs.readFileSync(BOT_STATE_FILE, 'utf8'));
    }
  } catch (error) {
    console.error('Error loading bot state:', error);
  }
  return { globalEnabled: true, threads: {} };
}

function saveBotState(state) {
  try {
    fs.writeFileSync(BOT_STATE_FILE, JSON.stringify(state, null, 2));
  } catch (error) {
    console.error('Error saving bot state:', error);
  }
}

module.exports = {
  name: 'ควบคุมระบบ',
  description: 'ควบคุมระบบบอท (Super Admin เท่านั้น)',
  usage: '[prefix]ควบคุมระบบ [คำสั่ง]',
  nashPrefix: true,
  aliases: ['system', 'ctrl', 'ระบบ'],
  execute: async (api, event, args, prefix) => {
    const { threadID, messageID, senderID } = event;
    
    // ตรวจสอบ Super Admin
    if (!adminManager.isSuperAdmin(senderID)) {
      return api.sendMessage('❌ คุณไม่มีสิทธิ์ใช้คำสั่งนี้ (Super Admin เท่านั้น)', threadID, messageID);
    }
    
    const command = args[0]?.toLowerCase();
    
    if (!command) {
      const helpMsg = `
🔧 ระบบควบคุมบอท (Super Admin)
════════════════════════════════

📋 คำสั่งที่ใช้ได้:

1️⃣ เปิด/ปิดบอท (ทั่วไป):
   ${prefix}ควบคุมระบบ เปิด
   ${prefix}ควบคุมระบบ ปิด

2️⃣ เปิด/ปิดบอทในกลุ่มนี้:
   ${prefix}ควบคุมระบบ เปิดกลุ่ม
   ${prefix}ควบคุมระบบ ปิดกลุ่ม

3️⃣ ดูสถานะ:
   ${prefix}ควบคุมระบบ สถานะ

4️⃣ รีเซ็ตระบบ:
   ${prefix}ควบคุมระบบ รีเซ็ต

5️⃣ ล้างแคช:
   ${prefix}ควบคุมระบบ ล้างแคช

════════════════════════════════
      `;
      return api.sendMessage(helpMsg, threadID, messageID);
    }
    
    try {
      switch(command) {
        case 'เปิด':
        case 'on':
        case 'start': {
          const state = loadBotState();
          state.globalEnabled = true;
          saveBotState(state);
          
          return api.sendMessage('✅ เปิดบอทสำเร็จ! บอทจะทำงานในทุกกลุ่ม', threadID, messageID);
        }
        
        case 'ปิด':
        case 'off':
        case 'stop': {
          const state = loadBotState();
          state.globalEnabled = false;
          saveBotState(state);
          
          return api.sendMessage('❌ ปิดบอทสำเร็จ! บอทจะไม่ทำงานในกลุ่มใดๆ', threadID, messageID);
        }
        
        case 'เปิดกลุ่ม':
        case 'enablegroup': {
          const state = loadBotState();
          state.threads[threadID] = { enabled: true };
          saveBotState(state);
          
          return api.sendMessage('✅ เปิดบอทในกลุ่มนี้สำเร็จ!', threadID, messageID);
        }
        
        case 'ปิดกลุ่ม':
        case 'disablegroup': {
          const state = loadBotState();
          state.threads[threadID] = { enabled: false };
          saveBotState(state);
          
          return api.sendMessage('❌ ปิดบอทในกลุ่มนี้สำเร็จ!', threadID, messageID);
        }
        
        case 'สถานะ':
        case 'status': {
          const state = loadBotState();
          const groupStatus = state.threads[threadID]?.enabled !== false;
          
          let msg = `📊 สถานะระบบบอท
════════════════════════════════

🌍 สถานะทั่วไป: ${state.globalEnabled ? '✅ เปิด' : '❌ ปิด'}
📍 สถานะกลุ่มนี้: ${groupStatus ? '✅ เปิด' : '❌ ปิด'}
🔐 Super Admin: ${senderID}
⏰ เวลา: ${new Date().toLocaleString('th-TH')}

════════════════════════════════`;
          
          return api.sendMessage(msg, threadID, messageID);
        }
        
        case 'รีเซ็ต':
        case 'reset': {
          const defaultState = { globalEnabled: true, threads: {} };
          saveBotState(defaultState);
          
          return api.sendMessage('🔄 รีเซ็ตระบบสำเร็จ! ระบบกลับไปสถานะปกติ', threadID, messageID);
        }
        
        case 'ล้างแคช':
        case 'clearcache': {
          // ล้าง require cache
          Object.keys(require.cache).forEach(key => {
            delete require.cache[key];
          });
          
          return api.sendMessage('🧹 ล้างแคชสำเร็จ! ระบบจะโหลดข้อมูลใหม่', threadID, messageID);
        }
        
        default:
          return api.sendMessage('❌ คำสั่งไม่ถูกต้อง ใช้ ' + prefix + 'ควบคุมระบบ เพื่อดูวิธีใช้', threadID, messageID);
      }
    } catch (error) {
      console.error('Error in system control command:', error);
      return api.sendMessage('❌ เกิดข้อผิดพลาด: ' + error.message, threadID, messageID);
    }
  }
};
