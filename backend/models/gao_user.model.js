/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户模型：注册、登录查询、后台 CRUD
 */
const gaoPool = require('../config/gao_db');

async function gaoFindByUsername(gaoUsername) {
  const [gaoRows] = await gaoPool.query('SELECT * FROM gao_user WHERE username = ?', [gaoUsername]);
  return gaoRows[0] || null;
}

async function gaoFindById(gaoId) {
  const [gaoRows] = await gaoPool.query(
    'SELECT id, username, nickname, avatar, role, created_at FROM gao_user WHERE id = ?',
    [gaoId]
  );
  return gaoRows[0] || null;
}

async function gaoCreate(gaoData) {
  const [gaoResult] = await gaoPool.query(
    'INSERT INTO gao_user (username, password, nickname, avatar, role) VALUES (?, ?, ?, ?, ?)',
    [
      gaoData.username, gaoData.password,
      gaoData.nickname || gaoData.username,
      gaoData.avatar || 'images/gao_avatar.webp',
      gaoData.role || 'user'
    ]
  );
  return gaoResult.insertId;
}

async function gaoAdminList(gaoQuery) {
  const gaoPage = Math.max(1, Number(gaoQuery.page) || 1);
  const gaoSize = Math.min(50, Math.max(1, Number(gaoQuery.size) || 8));
  const gaoWhere = [];
  const gaoParams = [];
  if (gaoQuery.kw) {
    const gaoKw = '%' + gaoQuery.kw + '%';
    gaoWhere.push('(username LIKE ? OR nickname LIKE ? OR role LIKE ?)');
    gaoParams.push(gaoKw, gaoKw, gaoKw);
  }
  const gaoWhereSql = gaoWhere.length ? ' WHERE ' + gaoWhere.join(' AND ') : '';
  const [gaoCountRows] = await gaoPool.query(
    'SELECT COUNT(*) AS gaoTotal FROM gao_user' + gaoWhereSql,
    gaoParams
  );
  const [gaoRows] = await gaoPool.query(
    `SELECT u.id, u.username, u.nickname, u.avatar, u.role, u.created_at,
            (SELECT COUNT(*) FROM gao_like l WHERE l.user_id = u.id) AS likeCount
     FROM gao_user u` + gaoWhereSql + ' ORDER BY u.id ASC LIMIT ? OFFSET ?',
    gaoParams.concat([gaoSize, (gaoPage - 1) * gaoSize])
  );
  return { total: gaoCountRows[0].gaoTotal, page: gaoPage, size: gaoSize, list: gaoRows };
}

async function gaoAdminCreate(gaoData) {
  return gaoCreate(gaoData);
}

async function gaoUpdate(gaoId, gaoData) {
  if (gaoData.password) {
    const [gaoResult] = await gaoPool.query(
      'UPDATE gao_user SET nickname = ?, role = ?, password = ? WHERE id = ?',
      [gaoData.nickname, gaoData.role || 'user', gaoData.password, gaoId]
    );
    return gaoResult.affectedRows;
  }
  const [gaoResult] = await gaoPool.query(
    'UPDATE gao_user SET nickname = ?, role = ? WHERE id = ?',
    [gaoData.nickname, gaoData.role || 'user', gaoId]
  );
  return gaoResult.affectedRows;
}

async function gaoRemove(gaoId) {
  const [gaoResult] = await gaoPool.query('DELETE FROM gao_user WHERE id = ?', [gaoId]);
  return gaoResult.affectedRows;
}

module.exports = {
  gaoFindByUsername: gaoFindByUsername,
  gaoFindById: gaoFindById,
  gaoCreate: gaoCreate,
  gaoAdminList: gaoAdminList,
  gaoAdminCreate: gaoAdminCreate,
  gaoUpdate: gaoUpdate,
  gaoRemove: gaoRemove
};
