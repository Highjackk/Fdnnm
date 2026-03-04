const performanceOptimizer = require('../../utils/performanceOptimizer');

module.exports = {
  name: 'สนุกๆ',
  description: 'คำสั่งสนุกๆ และเกมต่างๆ',
  prefix: true,
  onCall: async ({ event, api, args }) => {
    try {
      const subCommand = args[0]?.toLowerCase() || 'help';

      switch (subCommand) {
        case 'ลูกเต๋า':
        case 'dice':
          return handleDice(api, event, args);

        case 'เหรียญ':
        case 'coin':
          return handleCoin(api, event);

        case 'สุ่มตัวเลข':
        case 'random':
          return handleRandom(api, event, args);

        case 'ตัวอักษร':
        case 'letter':
          return handleLetter(api, event, args);

        case 'สุ่มสี':
        case 'color':
          return handleColor(api, event);

        case 'ทายใจ':
        case 'guess':
          return handleGuess(api, event, args);

        case 'ความคิดเห็น':
        case 'opinion':
          return handleOpinion(api, event);

        case 'คำพูดสร้างสติ':
        case 'quote':
          return handleQuote(api, event);

        default:
          return api.sendMessage(
            '🎮 คำสั่งสนุกๆ\n' +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
            '🎲 /สนุกๆ ลูกเต๋า [จำนวน]\n' +
            '   ทอยลูกเต๋า (1-6)\n\n' +
            '🪙 /สนุกๆ เหรียญ\n' +
            '   โยนเหรียญ (หัว/ก้อย)\n\n' +
            '🔢 /สนุกๆ สุ่มตัวเลข [ตั้งแต่] [ถึง]\n' +
            '   สุ่มตัวเลข\n\n' +
            '🔤 /สนุกๆ ตัวอักษร [จำนวน]\n' +
            '   สุ่มตัวอักษร\n\n' +
            '🌈 /สนุกๆ สุ่มสี\n' +
            '   สุ่มสี\n\n' +
            '🎯 /สนุกๆ ทายใจ [คำถาม]\n' +
            '   ทายใจคำถามของคุณ\n\n' +
            '💭 /สนุกๆ ความคิดเห็น [เรื่อง]\n' +
            '   ให้ความคิดเห็น\n\n' +
            '✨ /สนุกๆ คำพูดสร้างสติ\n' +
            '   คำพูดสร้างสติ',
            event.threadID
          );
      }
    } catch (error) {
      console.error('Error in fun command:', error);
      return api.sendMessage('❌ เกิดข้อผิดพลาด', event.threadID);
    }
  }
};

/**
 * Dice roller
 */
function handleDice(api, event, args) {
  const count = Math.min(parseInt(args[1]) || 1, 10);
  const results = [];
  let total = 0;

  for (let i = 0; i < count; i++) {
    const roll = Math.floor(Math.random() * 6) + 1;
    results.push(roll);
    total += roll;
  }

  let message = '🎲 ผลการทอยลูกเต๋า\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `📊 ผลลัพธ์: ${results.join(' + ')} = ${total}\n`;
  message += `📈 เฉลี่ย: ${(total / count).toFixed(2)}\n`;
  message += `🔝 สูงสุด: ${Math.max(...results)}\n`;
  message += `🔻 ต่ำสุด: ${Math.min(...results)}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * Coin flip
 */
function handleCoin(api, event) {
  const result = Math.random() < 0.5 ? 'หัว' : 'ก้อย';
  const emoji = result === 'หัว' ? '🪙' : '🪙';

  let message = `${emoji} ผลการโยนเหรียญ\n`;
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `🎯 ผลลัพธ์: ${result}\n`;
  message += `\n${result === 'หัว' ? '👑 หัว' : '🪨 ก้อย'}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * Random number
 */
function handleRandom(api, event, args) {
  let min = parseInt(args[1]) || 1;
  let max = parseInt(args[2]) || 100;

  if (min > max) [min, max] = [max, min];

  const result = Math.floor(Math.random() * (max - min + 1)) + min;

  let message = '🔢 ผลสุ่มตัวเลข\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `📍 ช่วง: ${min} - ${max}\n`;
  message += `🎯 ผลลัพธ์: ${result}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * Random letter
 */
function handleLetter(api, event, args) {
  const count = Math.min(parseInt(args[1]) || 5, 20);
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';

  for (let i = 0; i < count; i++) {
    result += letters[Math.floor(Math.random() * letters.length)];
  }

  let message = '🔤 ผลสุ่มตัวอักษร\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `📊 จำนวน: ${count}\n`;
  message += `🎯 ผลลัพธ์: ${result}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * Random color
 */
function handleColor(api, event) {
  const colors = [
    { name: 'แดง', hex: '#FF0000', emoji: '🔴' },
    { name: 'เขียว', hex: '#00FF00', emoji: '🟢' },
    { name: 'น้ำเงิน', hex: '#0000FF', emoji: '🔵' },
    { name: 'เหลือง', hex: '#FFFF00', emoji: '🟡' },
    { name: 'ม่วง', hex: '#800080', emoji: '🟣' },
    { name: 'ส้ม', hex: '#FFA500', emoji: '🟠' },
    { name: 'ชมพู', hex: '#FFC0CB', emoji: '🩷' },
    { name: 'ดำ', hex: '#000000', emoji: '⚫' },
    { name: 'ขาว', hex: '#FFFFFF', emoji: '⚪' },
    { name: 'เทา', hex: '#808080', emoji: '⚫' }
  ];

  const randomColor = colors[Math.floor(Math.random() * colors.length)];

  let message = `${randomColor.emoji} ผลสุ่มสี\n`;
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `🎨 ชื่อสี: ${randomColor.name}\n`;
  message += `🔢 Hex Code: ${randomColor.hex}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * Mind reading game
 */
function handleGuess(api, event, args) {
  const question = args.slice(1).join(' ');

  if (!question) {
    return api.sendMessage(
      '❓ โปรดถามคำถาม\n' +
      '📝 ตัวอย่าง: /สนุกๆ ทายใจ ฉันคิดอะไรอยู่',
      event.threadID
    );
  }

  const answers = [
    '✅ ใช่แน่นอน',
    '❌ ไม่ใช่',
    '🤔 อาจจะใช่',
    '⚠️ อาจจะไม่ใช่',
    '🎯 ใช่แน่นอน 100%',
    '💭 ยังไม่แน่ใจ',
    '✨ ดูเหมือนใช่',
    '🌙 อาจจะในอนาคต',
    '🔮 ไม่มีทางรู้',
    '😂 ลองอีกครั้ง'
  ];

  const answer = answers[Math.floor(Math.random() * answers.length)];

  let message = '🔮 ทายใจ\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `❓ คำถาม: ${question}\n\n`;
  message += `🎯 คำตอบ: ${answer}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * Opinion generator
 */
function handleOpinion(api, event, args) {
  const topic = args.slice(1).join(' ');

  if (!topic) {
    return api.sendMessage(
      '📝 โปรดระบุเรื่องที่ต้องการความคิดเห็น\n' +
      '📝 ตัวอย่าง: /สนุกๆ ความคิดเห็น ความรักคืออะไร',
      event.threadID
    );
  }

  const opinions = [
    'เรื่องนี้ค่อนข้างสำคัญในชีวิต',
    'ต้องคิดให้ดีก่อนตัดสินใจ',
    'ทุกคนมีความเห็นที่ต่างกัน',
    'ลองมองจากมุมที่ต่างออกไป',
    'เวลาจะบอกคำตอบ',
    'ไม่มีคำตอบที่ถูกหรือผิด',
    'ต้องฟังความเห็นของคนอื่นด้วย',
    'ประสบการณ์คือครูที่ดีที่สุด'
  ];

  const opinion = opinions[Math.floor(Math.random() * opinions.length)];

  let message = '💭 ความคิดเห็น\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `📌 เรื่อง: ${topic}\n\n`;
  message += `💬 ความคิดเห็น: ${opinion}`;

  return api.sendMessage(message, event.threadID);
}

/**
 * Motivational quote
 */
function handleQuote(api, event) {
  const quotes = [
    { text: 'ความสำเร็จไม่ใช่จุดสิ้นสุด ความล้มเหลวไม่ใช่ความตายสำคัญคือความกล้าที่จะดำเนินต่อไป', author: 'Winston Churchill' },
    { text: 'อย่ากังวลเกี่ยวกับการล้มเหลว ต่างหากกังวลเกี่ยวกับโอกาสที่คุณจะพลาดไป', author: 'Jack Canfield' },
    { text: 'ชีวิตคือการเดินทาง ไม่ใช่ปลายทาง', author: 'Ralph Waldo Emerson' },
    { text: 'คนที่บอกว่าเป็นไปไม่ได้ ไม่ควรขัดขวางคนที่กำลังทำอยู่', author: 'Chinese Proverb' },
    { text: 'ความล้มเหลวเป็นเพียงโอกาสที่จะเริ่มต้นใหม่ด้วยความฉลาดมากขึ้น', author: 'Henry Ford' },
    { text: 'อย่ากลัวที่จะเป็นตัวของตัวเอง เพราะคนส่วนใหญ่ไม่ได้เป็นตัวของตัวเอง', author: 'Dr. Seuss' },
    { text: 'ความสำเร็จคือการเดินทางไปสู่เป้าหมาย ไม่ใช่การมาถึงเป้าหมาย', author: 'Arthur Ashe' },
    { text: 'เมื่อคุณรู้สึกว่าจะยอมแพ้ อย่าลืมว่าทำไมคุณถึงเริ่มต้น', author: 'Unknown' }
  ];

  const quote = quotes[Math.floor(Math.random() * quotes.length)];

  let message = '✨ คำพูดสร้างสติ\n';
  message += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  message += `💭 "${quote.text}"\n\n`;
  message += `— ${quote.author}`;

  return api.sendMessage(message, event.threadID);
}
