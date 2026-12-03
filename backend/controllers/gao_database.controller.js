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

  if (!gaoPassword) {
    return gaoRes.json({ code: 1, msg: '密码不能为空', data: null });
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

// 读取项目数据库配置，供前端预填表单（本地演示页与应用同源，仅用于展示真实连接）
function gaoGetConfig(gaoReq, gaoRes) {
  const gaoConfig = {
    gaoUser: process.env.DB_USER || '',
    gaoPassword: process.env.DB_PASSWORD || '',
    gaoHost: process.env.DB_HOST || '127.0.0.1',
    gaoPort: 3306,
    gaoDatabase: process.env.DB_NAME || ''
  };

  if (!gaoConfig.gaoUser) {
    return gaoRes.json({ code: 1, msg: '项目数据库配置缺失，请检查 backend/.env', data: null });
  }

  return gaoRes.json({ code: 0, msg: '项目数据库配置读取成功', data: gaoConfig });
}

module.exports = {
  gaoTestConnection: gaoTestConnection,
  gaoGetConfig: gaoGetConfig
};
