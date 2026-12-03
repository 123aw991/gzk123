/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接模型：负责与 MySQL 建立连接
 */
const mysql = require('mysql2/promise');

async function gaoTestConnection(gaoConfig) {
  const gaoOptions = {
    host: gaoConfig.gaoHost || '127.0.0.1',
    port: gaoConfig.gaoPort || 3306,
    user: gaoConfig.gaoUser,
    password: gaoConfig.gaoPassword,
    connectTimeout: 5000,
    // 本地 MySQL 8 默认 caching_sha2_password，允许获取服务器公钥以完成认证
    allowPublicKeyRetrieval: true
  };

  if (gaoConfig.gaoDatabase) {
    gaoOptions.database = gaoConfig.gaoDatabase;
  }

  const gaoConnection = await mysql.createConnection(gaoOptions);

  try {
    const [gaoRows] = await gaoConnection.query(
      'SELECT VERSION() AS gaoVersion, DATABASE() AS gaoDatabase, CURRENT_USER() AS gaoUser'
    );
    const gaoRow = gaoRows[0] || {};
    return {
      gaoVersion: gaoRow.gaoVersion,
      gaoDatabase: gaoRow.gaoDatabase,
      gaoUser: gaoRow.gaoUser
    };
  } finally {
    await gaoConnection.end();
  }
}

module.exports = {
  gaoTestConnection: gaoTestConnection
};
