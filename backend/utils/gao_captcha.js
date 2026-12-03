/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 图形验证码：服务端内存存储，2 分钟过期，返回 SVG
 */
const crypto = require('crypto');

const gaoStore = new Map();
const gaoChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function gaoRandom(gaoMax) {
  return Math.floor(Math.random() * gaoMax);
}

function gaoBuildSvg(gaoCode) {
  let gaoTexts = '';
  let gaoLines = '';
  for (let gaoI = 0; gaoI < 3; gaoI++) {
    const gaoX1 = gaoRandom(20);
    const gaoY1 = gaoRandom(44);
    const gaoX2 = 100 + gaoRandom(20);
    const gaoY2 = gaoRandom(44);
    gaoLines += `<line x1="${gaoX1}" y1="${gaoY1}" x2="${gaoX2}" y2="${gaoY2}" stroke="#c8b6f5" stroke-width="1.4" />`;
  }
  for (let gaoI = 0; gaoI < gaoCode.length; gaoI++) {
    const gaoX = 14 + gaoI * 26 + gaoRandom(6);
    const gaoY = 30 + gaoRandom(6);
    const gaoRotate = gaoRandom(30) - 15;
    gaoTexts += `<text x="${gaoX}" y="${gaoY}" font-size="24" font-family="Georgia,serif" font-weight="700" fill="#c20c0c" transform="rotate(${gaoRotate} ${gaoX} ${gaoY})">${gaoCode[gaoI]}</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="44" viewBox="0 0 120 44"><rect width="120" height="44" rx="8" fill="#f6f2ff" />${gaoLines}${gaoTexts}</svg>`;
}

function gaoCreateCaptcha() {
  let gaoCode = '';
  for (let gaoI = 0; gaoI < 4; gaoI++) {
    gaoCode += gaoChars[gaoRandom(gaoChars.length)];
  }
  const gaoId = crypto.randomBytes(8).toString('hex');
  gaoStore.set(gaoId, { gaoCode: gaoCode, gaoExp: Date.now() + 2 * 60 * 1000 });
  // 清理过期验证码
  gaoStore.forEach((gaoItem, gaoKey) => {
    if (gaoItem.gaoExp < Date.now()) gaoStore.delete(gaoKey);
  });
  return { captchaId: gaoId, captchaCode: gaoCode, svg: gaoBuildSvg(gaoCode) };
}

function gaoCheckCaptcha(gaoId, gaoInput) {
  const gaoItem = gaoStore.get(gaoId);
  if (!gaoItem) return false;
  if (gaoItem.gaoExp < Date.now()) {
    gaoStore.delete(gaoId);
    return false;
  }
  const gaoOkFlag = gaoItem.gaoCode.toLowerCase() === String(gaoInput || '').trim().toLowerCase();
  if (gaoOkFlag) gaoStore.delete(gaoId);
  return gaoOkFlag;
}

module.exports = {
  gaoCreateCaptcha: gaoCreateCaptcha,
  gaoCheckCaptcha: gaoCheckCaptcha
};
