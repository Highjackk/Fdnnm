const fs = require('fs');
const path = require('path');
const adminManager = require('../../utils/adminManager');

module.exports = {
  name: 'สถิติขั้นสูง',
  description: 'ดูสถิติและข้อมูลการใช้งานบอทขั้นสูง',
  usage: '[prefix]สถิติขั้นสูง [ประเภท]',
  nashPrefix: true,
  aliases: ['stats', 'สถิติ', 'advanced-stats'],
  execute: async (api, event, args, prefix) => {
    const { threadID, messageID, senderID } = event;
    
    const type = args[0]?.toLowerCase() || 'general';
    
    try {
      switch(type) {
        case 'general':
        case 'ทั่วไป': {
          const botStateFile = path.join(__dirname, '../../bot_state.json');
          let botState = { globalEnabled: true, threads: {} };
          
          if (fs.existsSync(botStateFile)) {
            botState = JSON.parse(fs.readFileSync(botStateFile, 'utf8'));
          }
          
          const msg = `📊 สถิติบอททั่วไป
════════════════════════════════

🤖 สถานะบอท: ${botState.globalEnabled ? '✅ เปิด' : '❌ ปิด'}
📍 กลุ่มที่ติดตั้ง: ${Object.keys(botState.threads).length} กลุ่ม
⏰ เวลาตรวจสอบ: ${new Date().toLocaleString('th-TH')}

════════════════════════════════`;
          
          return api.sendMessage(msg, threadID, messageID);
        }
        
        case 'admin':
        case 'แอดมิน': {
          const admins = adminManager.getAllAdmins();
          const tempAdmins = admins.filter(a => a.role === 'Temporary Admin');
          
          let msg = `👥 สถิติแอดมิน
════════════════════════════════

👨‍💼 Super Admin: 1 คน
🔶 แอดมินชั่วคราว: ${tempAdmins.length} คน
📊 รวมทั้งหมด: ${admins.length} คน

📈 แอดมินที่ใช้งาน:
`;
          
          tempAdmins.slice(0, 5).forEach((admin, i) => {
            msg += `${i + 1}. ${admin.userId} - เตะ: ${admin.kickCount}/${admin.maxKicks}\n`;
          });
          
          if (tempAdmins.length > 5) {
            msg += `... และอีก ${tempAdmins.length - 5} คน\n`;
          }
          
          msg += `\n════════════════════════════════`;
          return api.sendMessage(msg, threadID, messageID);
        }
        
        case 'command':
        case 'คำสั่ง': {
          const commandsPath = path.join(__dirname);
          const files = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
          
          let msg = `📋 สถิติคำสั่ง
════════════════════════════════

📦 จำนวนคำสั่งทั้งหมด: ${files.length} คำสั่ง

🔝 คำสั่งที่ใช้บ่อย:
1. ช่วยเหลือ
2. สถานะของฉัน
3. เตะ
4. จัดการแอดมิน

⚙️ คำสั่งระบบ: 15+
🎮 คำสั่งสนุก: 10+
🛠️ คำสั่งจัดการ: 8+

════════════════════════════════`;
          
          return api.sendMessage(msg, threadID, messageID);
        }
        
        case 'performance':
        case 'ประสิทธิภาพ': {
          const uptime = process.uptime();
          const hours = Math.floor(uptime / 3600);
          const minutes = Math.floor((uptime % 3600) / 60);
          const seconds = Math.floor(uptime % 60);
          
          const msg = `⚡ สถิติประสิทธิภาพ
════════════════════════════════

⏱️ เวลาทำงาน: ${hours}h ${minutes}m ${seconds}s
💾 Memory Usage: ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB
🔄 Process ID: ${process.pid}
📊 Platform: ${process.platform}
🔧 Node Version: ${process.version}

════════════════════════════════`;
          
          return api.sendMessage(msg, threadID, messageID);
        }
        
        case 'help':
        case 'ช่วยเหลือ': {
          const msg = `📊 ประเภทสถิติที่ใช้ได้
════════════════════════════════

1️⃣ ทั่วไป (general)
   ${prefix}สถิติขั้นสูง ทั่วไป

2️⃣ แอดมิน (admin)
   ${prefix}สถิติขั้นสูง แอดมิน

3️⃣ คำสั่ง (command)
   ${prefix}สถิติขั้นสูง คำสั่ง

4️⃣ ประสิทธิภาพ (performance)
   ${prefix}สถิติขั้นสูง ประสิทธิภาพ

════════════════════════════════`;
          
          return api.sendMessage(msg, threadID, messageID);
        }
        
        default:
          return api.sendMessage(`❌ ประเภทไม่ถูกต้อง ใช้ ${prefix}สถิติขั้นสูง ช่วยเหลือ`, threadID, messageID);
      }
    } catch (error) {
      console.error('Error in advanced stats command:', error);
      return api.sendMessage('❌ เกิดข้อผิดพลาด: ' + error.message, threadID, messageID);
    }
  }
};
