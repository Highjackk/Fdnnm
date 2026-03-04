const axios = require('axios');
const performanceOptimizer = require('../../utils/performanceOptimizer');

const API_BASE_URL = 'https://api.meaowxecross.xyz/apiv5/a1/';
const API_TOKEN = 'jacky001';

module.exports = {
  name: 'ค้นหาข้อมูล',
  description: 'ค้นหาข้อมูลจากเบอร์โทรศัพท์',
  prefix: true,
  onCall: async ({ event, api, args }) => {
    try {
      if (args.length === 0) {
        return api.sendMessage(
          '❌ กรุณาใส่เบอร์โทรศัพท์ที่ต้องการค้นหา\n\n' +
          '📱 วิธีใช้: /ค้นหาข้อมูล [เบอร์โทร]\n' +
          '📝 ตัวอย่าง: /ค้นหาข้อมูล 0830077001',
          event.threadID
        );
      }

      const phoneNumber = args.join('').replace(/[^0-9]/g, '');

      // Validate phone number
      if (phoneNumber.length < 9 || phoneNumber.length > 11) {
        return api.sendMessage(
          '❌ เบอร์โทรไม่ถูกต้อง\n' +
          '✅ เบอร์โทรต้องมี 9-11 หลัก',
          event.threadID
        );
      }

      // Check rate limit
      const rateLimit = performanceOptimizer.checkRateLimit(event.senderID, 5, 60000);
      if (!rateLimit.allowed) {
        return api.sendMessage(
          `⏱️ คุณค้นหาข้อมูลเร็วเกินไป\n` +
          `⏳ โปรดรอ ${Math.ceil((rateLimit.resetAt - Date.now()) / 1000)} วินาที`,
          event.threadID
        );
      }

      // Check cache
      const cacheKey = `phone_search:${phoneNumber}`;
      const cachedResult = performanceOptimizer.getCache(cacheKey);
      
      if (cachedResult) {
        return api.sendMessage(cachedResult.message, event.threadID);
      }

      // Send loading message
      const loadingMsg = await api.sendMessage(
        '⏳ กำลังค้นหาข้อมูล...',
        event.threadID
      );

      const startTime = Date.now();

      try {
        // Call API
        const response = await axios.get(API_BASE_URL, {
          params: {
            token: API_TOKEN,
            value: phoneNumber
          },
          timeout: 10000
        });

        performanceOptimizer.recordRequest(startTime, true);

        const data = response.data;

        if (data.status !== 'success') {
          const errorMsg = '❌ ไม่พบข้อมูลสำหรับเบอร์นี้';
          performanceOptimizer.setCache(cacheKey, { message: errorMsg }, 10 * 60 * 1000);
          
          return api.editMessage(errorMsg, loadingMsg.messageID);
        }

        // Process results
        const results = processSearchResults(data, phoneNumber);

        // Cache the result
        performanceOptimizer.setCache(cacheKey, { message: results }, 30 * 60 * 1000);

        return api.editMessage(results, loadingMsg.messageID);

      } catch (apiError) {
        performanceOptimizer.recordRequest(startTime, false);
        
        let errorMessage = '❌ เกิดข้อผิดพลาดในการค้นหา';
        
        if (apiError.code === 'ECONNABORTED') {
          errorMessage = '⏱️ การค้นหาใช้เวลานานเกินไป';
        } else if (apiError.response?.status === 429) {
          errorMessage = '⚠️ ขอให้รอสักครู่ API ยุ่งอยู่';
        }

        return api.editMessage(errorMessage, loadingMsg.messageID);
      }

    } catch (error) {
      console.error('Error in search command:', error);
      return api.sendMessage(
        '❌ เกิดข้อผิดพลาดในการค้นหา',
        event.threadID
      );
    }
  }
};

/**
 * Process and format search results
 */
function processSearchResults(data, phoneNumber) {
  let message = `📱 ผลการค้นหา: ${phoneNumber}\n`;
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';

  const services = [
    { key: 'data_shipmile', name: '🚚 ShipMile' },
    { key: 'data_plusexpress', name: '📦 Plus Express' },
    { key: 'data_pointexpress', name: '🎯 Point Express' },
    { key: 'data_theletterpost', name: '✉️ The Letter Post' },
    { key: 'data_speedyexpress', name: '⚡ Speedy Express' },
    { key: 'data_dplus', name: '🔵 D-Plus' }
  ];

  let foundAny = false;

  for (const service of services) {
    const serviceData = data[service.key];
    
    if (!serviceData) continue;

    // Check if there are results
    const mobileItems = serviceData.data?.mobileItems || [];
    
    if (mobileItems.length > 0) {
      foundAny = true;
      message += `${service.name}\n`;
      message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
      
      // Show first 3 results per service
      mobileItems.slice(0, 3).forEach((item, index) => {
        message += `\n📋 ที่อยู่ที่ ${index + 1}:\n`;
        message += `👤 ชื่อ: ${item.name}\n`;
        message += `📍 จังหวัด: ${item.province}\n`;
        message += `🏙️ อำเภอ: ${item.city}\n`;
        message += `🏘️ ตำบล: ${item.district}\n`;
        message += `🏠 ที่อยู่: ${item.detail_address}\n`;
        message += `📮 รหัสไปรษณีย์: ${item.postal_code}\n`;
        message += `🔢 ID: ${item.id}\n`;
      });

      if (mobileItems.length > 3) {
        message += `\n... และอีก ${mobileItems.length - 3} ที่อยู่\n`;
      }

      message += '\n';
    }
  }

  if (!foundAny) {
    message += '❌ ไม่พบข้อมูลสำหรับเบอร์นี้ในระบบ\n';
  }

  message += '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
  message += '⏰ ข้อมูลอาจไม่เป็นปัจจุบัน\n';
  message += '⚠️ ใช้ข้อมูลนี้ด้วยความระมัดระวัง';

  return message;
}
