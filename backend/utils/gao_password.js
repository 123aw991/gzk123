/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 密码工具：scrypt 加盐哈希，数据库中不存明文
 */
const crypto = require('crypto');

function gaoHashPassword(gaoPassword) {
  const gaoSalt = crypto.randomBytes(16).toString('hex');
  const gaoHex = crypto.scryptSync(gaoPassword, gaoSalt, 64).toString('hex');
  return gaoSalt + ':' + gaoHex;
}

function gaoVerifyPassword(gaoPassword, gaoStored) {
  if (!gaoStored || gaoStored.indexOf(':') === -1) return false;
  const gaoParts = gaoStored.split(':');
  const gaoSalt = gaoParts[0];
  const gaoExpected = gaoParts[1];
  const gaoHex = crypto.scryptSync(gaoPassword, gaoSalt, 64).toString('hex');
  const gaoBufA = Buffer.from(gaoHex);
  const gaoBufB = Buffer.from(gaoExpected);
  if (gaoBufA.length !== gaoBufB.length) return false;
  return crypto.timingSafeEqual(gaoBufA, gaoBufB);
}

module.exports = {
  gaoHashPassword: gaoHashPassword,
  gaoVerifyPassword: gaoVerifyPassword
};
