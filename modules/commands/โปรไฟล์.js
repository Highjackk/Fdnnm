const performanceOptimizer = require('../../utils/performanceOptimizer');

module.exports = {
  name: 'โปรไฟล์',
  description: 'ดูข้อมูลโปรไฟล์ผู้ใช้',
  prefix: true,
  onCall: async ({ event, api, args }) => {
    try {
      const subCommand = args[0]?.toLowerCase() || 'me';

      switch (subCommand) {
        case 'me':
        case 'ฉัน':
          return handleMyProfile(api, event);

        case 'user':
        case 'ผู้ใช้':
          return handleUserProfile(api, event, args);

        case 'group':
        case 'กลุ่ม':
          return handleGroupInfo(api, event);

        case 'stats':
        case 'สถิติ':
          return handleUserStats(api, event);

        default:
          return api.sendMessage(
            '👤 คำสั่งโปรไฟล์\n' +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
            '👤 /โปรไฟล์ me\n' +
            '   ดูโปรไฟล์ของฉัน\n\n' +
            '👥 /โปรไฟล์ user [UID]\n' +
            '   ดูโปรไฟล์ผู้ใช้\n\n' +
            '📊 /โปรไฟล์ group\n' +
            '   ดูข้อมูลกลุ่ม\n\n' +
            '📈 /โปรไฟล์ stats\n' +
            '   ดูสถิติการใช้งาน',
            event.threadID
          );
      }
    } catch (error) {
      console.error('Error in profile command:', error);
      return api.sendMessage('❌ เกิดข้อผิดพลาด', event.threadID);
    }
  }
};

/**
 * My profile
 */
function handleMyProfile(api, event) {
  const userID = event.senderID;
  const userName = event.senderName || 'Unknown';
  const timestamp = new Date().toLocaleString('th-TH');

  let message = '👤 โปรไฟล์ของฉัน\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `👤 ชื่อ: ${userName}\n`;
  message += `🔢 UID: ${userID}\n`;
  message += `📍 ประเภท: ${event.isGroup ? 'กลุ่ม' : 'ส่วนตัว'}\n`;
  message += `⏰ เวลา: ${timestamp}\n`;
  message += `🔗 Thread ID: ${event.threadID}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * User profile
 */
function handleUserProfile(api, event, args) {
  const userID = args[1];

  if (!userID) {
    return api.sendMessage(
      '❌ โปรดระบุ UID\n' +
      '📝 ตัวอย่าง: /โปรไฟล์ user 100057807926727',
      event.threadID
    );
  }

  let message = '👥 ข้อมูลผู้ใช้\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `🔢 UID: ${userID}\n`;
  message += `🔗 Profile: https://www.facebook.com/${userID}\n`;
  message += `📌 สามารถค้นหาได้ที่ Facebook`;

  return api.sendMessage(message, event.threadID);
}

/**
 * Group info
 */
function handleGroupInfo(api, event) {
  if (!event.isGroup) {
    return api.sendMessage(
      '❌ คำสั่งนี้ใช้ได้เฉพาะในกลุ่มเท่านั้น',
      event.threadID
    );
  }

  const groupID = event.threadID;
  const groupName = event.threadName || 'Unknown';
  const timestamp = new Date().toLocaleString('th-TH');

  let message = '📊 ข้อมูลกลุ่ม\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `📛 ชื่อกลุ่ม: ${groupName}\n`;
  message += `🔢 Group ID: ${groupID}\n`;
  message += `👤 ผู้ส่ง: ${event.senderName}\n`;
  message += `⏰ เวลา: ${timestamp}\n`;
  message += `📌 ประเภท: ${event.isGroup ? 'กลุ่ม' : 'ส่วนตัว'}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * User statistics
 */
function handleUserStats(api, event) {
  const userID = event.senderID;
  const timestamp = Math.floor(Date.now() / 1000);

  // Get cached stats if available
  const cacheKey = `user_stats:${userID}`;
  const cachedStats = performanceOptimizer.getCache(cacheKey);

  let stats = cachedStats || {
    commands: 0,
    messages: 0,
    joined: timestamp,
    level: 'ผู้ใช้ทั่วไป'
  };

  // Increment command count
  stats.commands = (stats.commands || 0) + 1;

  // Cache for 1 hour
  performanceOptimizer.setCache(cacheKey, stats, 60 * 60 * 1000);

  const joinedDate = new Date(stats.joined * 1000).toLocaleString('th-TH');

  let message = '📈 สถิติการใช้งาน\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `👤 ผู้ใช้: ${event.senderName}\n`;
  message += `🔢 UID: ${userID}\n`;
  message += `🎯 ระดับ: ${stats.level}\n`;
  message += `📊 คำสั่ง: ${stats.commands}\n`;
  message += `💬 ข้อความ: ${stats.messages}\n`;
  message += `📅 เข้าร่วม: ${joinedDate}`;

  return api.sendMessage(message, event.threadID);
}
