/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接测试控制器
 */
const gaoDatabaseModel = require('../models/gao_database.model');

async function gaoTestConnection(gaoReq, gaoRes) {
  const gaoBody = gaoReq.body || {};
  const gaoUser = (gaoBody.gaoUser || '').trim();
  const gaoPassword = gaoBody.gaoPassword || '';
  const gaoHost = (gaoBody.gaoHost || '127.0.0.1').trim();
  const gaoPort = Number(gaoBody.gaoPort) || 3306;
  const gaoDatabase = (gaoBody.gaoDatabase || '').trim();

  if (!gaoUser) {
    return gaoRes.json({ code: 1, msg: '用户名不能为空', data: null });
  }

  const gaoStart = Date.now();

  try {
    const gaoInfo = await gaoDatabaseModel.gaoTestConnection({
      gaoUser: gaoUser,
      gaoPassword: gaoPassword,
      gaoHost: gaoHost,
      gaoPort: gaoPort,
      gaoDatabase: gaoDatabase
    });

    return gaoRes.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        gaoVersion: gaoInfo.gaoVersion,
        gaoUser: gaoInfo.gaoUser,
        gaoDatabase: gaoInfo.gaoDatabase,
        gaoHost: gaoHost + ':' + gaoPort,
        gaoCost: Date.now() - gaoStart
      }
    });
  } catch (gaoError) {
    console.error('数据库连接失败：', gaoError);
    return gaoRes.json({
      code: 1,
      msg: '数据库连接失败：' + (gaoError.message || '未知错误') +
        (gaoError.code ? '（错误码：' + gaoError.code + '）' : ''),
      data: {
        gaoHost: gaoHost + ':' + gaoPort,
        gaoCost: Date.now() - gaoStart
      }
    });
  }
}

module.exports = {
  gaoTestConnection: gaoTestConnection
};
