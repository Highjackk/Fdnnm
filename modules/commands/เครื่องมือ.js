const performanceOptimizer = require('../../utils/performanceOptimizer');

module.exports = {
  name: 'เครื่องมือ',
  description: 'เครื่องมือที่มีประโยชน์',
  prefix: true,
  onCall: async ({ event, api, args }) => {
    try {
      const subCommand = args[0]?.toLowerCase() || 'help';

      switch (subCommand) {
        case 'แปลง':
        case 'convert':
          return handleConvert(api, event, args);

        case 'คำนวณ':
        case 'calc':
          return handleCalc(api, event, args);

        case 'ตัวอักษร':
        case 'text':
          return handleText(api, event, args);

        case 'เวลา':
        case 'time':
          return handleTime(api, event, args);

        case 'qr':
          return handleQR(api, event, args);

        case 'ข้อมูล':
        case 'info':
          return handleInfo(api, event);

        default:
          return api.sendMessage(
            '🛠️ เครื่องมือที่มีประโยชน์\n' +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
            '🔄 /เครื่องมือ แปลง [ประเภท] [ค่า]\n' +
            '   แปลงหน่วย (km2m, c2f, kg2lb)\n\n' +
            '🧮 /เครื่องมือ คำนวณ [สูตร]\n' +
            '   คำนวณ (2+2, 10*5)\n\n' +
            '📝 /เครื่องมือ ตัวอักษร [ประเภท] [ข้อความ]\n' +
            '   แปลงตัวอักษร (upper, lower, reverse)\n\n' +
            '⏰ /เครื่องมือ เวลา\n' +
            '   ดูเวลาปัจจุบัน\n\n' +
            '🔗 /เครื่องมือ qr [ข้อความ]\n' +
            '   สร้าง QR Code\n\n' +
            '📊 /เครื่องมือ ข้อมูล\n' +
            '   ข้อมูลระบบ',
            event.threadID
          );
      }
    } catch (error) {
      console.error('Error in tools command:', error);
      return api.sendMessage('❌ เกิดข้อผิดพลาด', event.threadID);
    }
  }
};

/**
 * Unit converter
 */
function handleConvert(api, event, args) {
  const type = args[1]?.toLowerCase();
  const value = parseFloat(args[2]);

  if (!type || isNaN(value)) {
    return api.sendMessage(
      '❌ รูปแบบไม่ถูกต้อง\n\n' +
      '📝 ตัวอย่าง:\n' +
      '/เครื่องมือ แปลง km2m 5\n' +
      '/เครื่องมือ แปลง c2f 25\n' +
      '/เครื่องมือ แปลง kg2lb 70\n\n' +
      '📋 รองรับ:\n' +
      'km2m (กิโลเมตร→เมตร)\n' +
      'm2km (เมตร→กิโลเมตร)\n' +
      'c2f (เซลเซียส→ฟาเรนไฮต์)\n' +
      'f2c (ฟาเรนไฮต์→เซลเซียส)\n' +
      'kg2lb (กิโลกรัม→ปอนด์)\n' +
      'lb2kg (ปอนด์→กิโลกรัม)',
      event.threadID
    );
  }

  let result;
  let formula;

  switch (type) {
    case 'km2m':
      result = value * 1000;
      formula = `${value} km = ${result} m`;
      break;
    case 'm2km':
      result = value / 1000;
      formula = `${value} m = ${result} km`;
      break;
    case 'c2f':
      result = (value * 9/5) + 32;
      formula = `${value}°C = ${result.toFixed(2)}°F`;
      break;
    case 'f2c':
      result = (value - 32) * 5/9;
      formula = `${value}°F = ${result.toFixed(2)}°C`;
      break;
    case 'kg2lb':
      result = value * 2.20462;
      formula = `${value} kg = ${result.toFixed(2)} lb`;
      break;
    case 'lb2kg':
      result = value / 2.20462;
      formula = `${value} lb = ${result.toFixed(2)} kg`;
      break;
    default:
      return api.sendMessage('❌ ประเภทการแปลงไม่รองรับ', event.threadID);
  }

  let message = '🔄 ผลการแปลง\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `📊 ${formula}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * Calculator
 */
function handleCalc(api, event, args) {
  const expression = args.slice(1).join('');

  if (!expression) {
    return api.sendMessage(
      '❌ โปรดใส่สูตร\n' +
      '📝 ตัวอย่าง: /เครื่องมือ คำนวณ 2+2*5',
      event.threadID
    );
  }

  try {
    // Validate expression (only allow numbers and operators)
    if (!/^[0-9+\-*/.().\s]+$/.test(expression)) {
      return api.sendMessage('❌ สูตรไม่ถูกต้อง', event.threadID);
    }

    // Use Function instead of eval for safety
    const result = Function('"use strict"; return (' + expression + ')')();

    if (typeof result !== 'number' || isNaN(result)) {
      return api.sendMessage('❌ ผลลัพธ์ไม่ถูกต้อง', event.threadID);
    }

    let message = '🧮 ผลการคำนวณ\n';
    message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
    message += `📊 ${expression} = ${result}`;

    return api.sendMessage(message, event.threadID);
  } catch (error) {
    return api.sendMessage('❌ สูตรไม่ถูกต้อง', event.threadID);
  }
}

/**
 * Text converter
 */
function handleText(api, event, args) {
  const type = args[1]?.toLowerCase();
  const text = args.slice(2).join(' ');

  if (!type || !text) {
    return api.sendMessage(
      '❌ รูปแบบไม่ถูกต้อง\n\n' +
      '📝 ตัวอย่าง:\n' +
      '/เครื่องมือ ตัวอักษร upper สวัสดี\n' +
      '/เครื่องมือ ตัวอักษร lower HELLO\n' +
      '/เครื่องมือ ตัวอักษร reverse สวัสดี\n\n' +
      '📋 รองรับ:\n' +
      'upper (ตัวใหญ่)\n' +
      'lower (ตัวเล็ก)\n' +
      'reverse (กลับด้าน)\n' +
      'length (นับตัวอักษร)',
      event.threadID
    );
  }

  let result;

  switch (type) {
    case 'upper':
      result = text.toUpperCase();
      break;
    case 'lower':
      result = text.toLowerCase();
      break;
    case 'reverse':
      result = text.split('').reverse().join('');
      break;
    case 'length':
      result = `${text.length} ตัวอักษร`;
      break;
    default:
      return api.sendMessage('❌ ประเภทไม่รองรับ', event.threadID);
  }

  let message = '📝 ผลการแปลง\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `📌 ต้นฉบับ: ${text}\n`;
  message += `✨ ผลลัพธ์: ${result}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * Time display
 */
function handleTime(api, event) {
  const now = new Date();
  const thaiTime = now.toLocaleString('th-TH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Bangkok'
  });

  const timestamp = Math.floor(now.getTime() / 1000);

  let message = '⏰ เวลาปัจจุบัน\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `🕐 ${thaiTime}\n`;
  message += `🔢 Unix Timestamp: ${timestamp}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * QR Code generator
 */
function handleQR(api, event, args) {
  const text = args.slice(1).join(' ');

  if (!text) {
    return api.sendMessage(
      '❌ โปรดใส่ข้อความ\n' +
      '📝 ตัวอย่าง: /เครื่องมือ qr https://www.facebook.com',
      event.threadID
    );
  }

  // Generate QR code URL using external service
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(text)}`;

  let message = '🔗 QR Code\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `📌 ข้อมูล: ${text}\n\n`;
  message += `🔗 QR Code: ${qrUrl}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * System info
 */
function handleInfo(api, event) {
  const metrics = performanceOptimizer.getMetrics();
  const report = performanceOptimizer.getReport();

  let message = '📊 ข้อมูลระบบ\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `⏱️ เวลาทำงาน: ${report.summary.uptime}\n`;
  message += `💾 Memory: ${report.memory.heapUsed} / ${report.memory.heapTotal}\n`;
  message += `📊 Requests: ${report.summary.totalRequests}\n`;
  message += `❌ Errors: ${report.summary.totalErrors}\n`;
  message += `📈 Error Rate: ${report.summary.errorRate}\n`;
  message += `⚡ Avg Response: ${report.summary.averageResponseTime}\n`;
  message += `💾 Cache Size: ${report.cache.size}\n`;
  message += `🔧 Platform: ${process.platform}\n`;
  message += `📌 Node Version: ${process.version}`;

  return api.sendMessage(message, event.threadID);
}
