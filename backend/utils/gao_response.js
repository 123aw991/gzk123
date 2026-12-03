/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 统一响应工具：{ code, msg, data }，code=0 表示成功
 */
function gaoOk(gaoRes, gaoData, gaoMsg) {
  return gaoRes.json({ code: 0, msg: gaoMsg || 'ok', data: gaoData === undefined ? null : gaoData });
}

function gaoFail(gaoRes, gaoCode, gaoMsg, gaoData) {
  return gaoRes.json({ code: gaoCode || 1, msg: gaoMsg || '操作失败', data: gaoData === undefined ? null : gaoData });
}

module.exports = {
  gaoOk: gaoOk,
  gaoFail: gaoFail
};
