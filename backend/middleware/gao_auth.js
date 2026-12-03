/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 鉴权中间件：解析 Authorization: Bearer token
 */
const gaoToken = require('../utils/gao_token');
const { gaoFail } = require('../utils/gao_response');

function gaoParseToken(gaoReq) {
  const gaoHeader = gaoReq.headers.authorization || '';
  if (gaoHeader.indexOf('Bearer ') === 0) {
    return gaoHeader.slice(7).trim();
  }
  return '';
}

// 必须登录，未登录返回 code=401
function gaoAuth(gaoReq, gaoRes, gaoNext) {
  const gaoPayload = gaoToken.gaoVerify(gaoParseToken(gaoReq));
  if (!gaoPayload) {
    return gaoRes.status(200).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  gaoReq.gaoAuthUser = gaoPayload;
  gaoNext();
}

// 必须管理员
function gaoAdminAuth(gaoReq, gaoRes, gaoNext) {
  const gaoPayload = gaoToken.gaoVerify(gaoParseToken(gaoReq));
  if (!gaoPayload) {
    return gaoRes.status(200).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  if (gaoPayload.role !== 'admin') {
    return gaoFail(gaoRes, 403, '无管理员权限');
  }
  gaoReq.gaoAuthUser = gaoPayload;
  gaoNext();
}

// 可选登录：用于详情页返回“是否已收藏”
function gaoOptionalAuth(gaoReq, gaoRes, gaoNext) {
  const gaoPayload = gaoToken.gaoVerify(gaoParseToken(gaoReq));
  if (gaoPayload) gaoReq.gaoAuthUser = gaoPayload;
  gaoNext();
}

module.exports = {
  gaoAuth: gaoAuth,
  gaoAdminAuth: gaoAdminAuth,
  gaoOptionalAuth: gaoOptionalAuth
};
