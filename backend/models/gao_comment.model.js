/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 评论模型：分页查询、新增、单条查询、作者校验、删除
 */
const gaoPool = require('../config/gao_db');

const gaoCommentSelect = `
  SELECT c.id, c.song_id AS songId, c.user_id AS userId, c.content,
         c.created_at AS createdAt, u.nickname, u.avatar
  FROM gao_comment c LEFT JOIN gao_user u ON u.id = c.user_id
`;

async function gaoList(gaoSongId, gaoPage, gaoSize) {
  const [gaoCountRows] = await gaoPool.query(
    'SELECT COUNT(*) AS gaoTotal FROM gao_comment WHERE song_id = ?',
    [gaoSongId]
  );
  const [gaoRows] = await gaoPool.query(
    gaoCommentSelect + ' WHERE c.song_id = ? ORDER BY c.created_at DESC, c.id DESC LIMIT ? OFFSET ?',
    [gaoSongId, gaoSize, (gaoPage - 1) * gaoSize]
  );
  return { total: gaoCountRows[0].gaoTotal, list: gaoRows };
}

async function gaoById(gaoId) {
  const [gaoRows] = await gaoPool.query(gaoCommentSelect + ' WHERE c.id = ?', [gaoId]);
  return gaoRows[0] || null;
}

async function gaoCreate(gaoUserId, gaoSongId, gaoContent) {
  const [gaoResult] = await gaoPool.query(
    'INSERT INTO gao_comment (song_id, user_id, content) VALUES (?, ?, ?)',
    [gaoSongId, gaoUserId, gaoContent]
  );
  return gaoResult.insertId;
}

async function gaoOwner(gaoId) {
  const [gaoRows] = await gaoPool.query('SELECT id, user_id FROM gao_comment WHERE id = ?', [gaoId]);
  return gaoRows[0] || null;
}

async function gaoRemove(gaoId) {
  const [gaoResult] = await gaoPool.query('DELETE FROM gao_comment WHERE id = ?', [gaoId]);
  return gaoResult.affectedRows;
}

module.exports = {
  gaoList: gaoList,
  gaoById: gaoById,
  gaoCreate: gaoCreate,
  gaoOwner: gaoOwner,
  gaoRemove: gaoRemove
};
