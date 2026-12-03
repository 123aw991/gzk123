/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * token 工具：HMAC-SHA256 签名，载荷 { uid, role, exp }
 */
const crypto = require('crypto');

const gaoSecret = process.env.TOKEN_SECRET || 'gao_gzk_token_secret_2026';
const gaoExpire = 7 * 24 * 60 * 60 * 1000;

function gaoBase64Url(gaoText) {
  return Buffer.from(gaoText, 'utf8').toString('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function gaoFromBase64Url(gaoText) {
  const gaoPad = gaoText.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(gaoPad, 'base64').toString('utf8');
}

function gaoSign(gaoPayload) {
  const gaoBody = Object.assign({}, gaoPayload, { exp: Date.now() + gaoExpire });
  const gaoData = gaoBase64Url(JSON.stringify(gaoBody));
  const gaoSignature = crypto.createHmac('sha256', gaoSecret).update(gaoData).digest('hex');
  return gaoData + '.' + gaoSignature;
}

function gaoVerify(gaoToken) {
  if (!gaoToken || typeof gaoToken !== 'string' || gaoToken.indexOf('.') === -1) return null;
  const gaoParts = gaoToken.split('.');
  if (gaoParts.length !== 2) return null;
  const gaoData = gaoParts[0];
  const gaoSignature = gaoParts[1];
  const gaoExpected = crypto.createHmac('sha256', gaoSecret).update(gaoData).digest('hex');
  if (gaoSignature.length !== gaoExpected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(gaoSignature), Buffer.from(gaoExpected))) return null;
  try {
    const gaoPayload = JSON.parse(gaoFromBase64Url(gaoData));
    if (!gaoPayload.exp || gaoPayload.exp < Date.now()) return null;
    return gaoPayload;
  } catch (gaoError) {
    return null;
  }
}

module.exports = {
  gaoSign: gaoSign,
  gaoVerify: gaoVerify
};
