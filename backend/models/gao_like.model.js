/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 收藏模型：收藏、取消、我的收藏、协同过滤原始数据
 */
const gaoPool = require('../config/gao_db');

async function gaoIsLiked(gaoUserId, gaoSongId) {
  const [gaoRows] = await gaoPool.query(
    'SELECT id FROM gao_like WHERE user_id = ? AND song_id = ?',
    [gaoUserId, gaoSongId]
  );
  return gaoRows.length > 0;
}

async function gaoAdd(gaoUserId, gaoSongId) {
  const [gaoResult] = await gaoPool.query(
    'INSERT IGNORE INTO gao_like (user_id, song_id) VALUES (?, ?)',
    [gaoUserId, gaoSongId]
  );
  return gaoResult.affectedRows;
}

async function gaoRemove(gaoUserId, gaoSongId) {
  const [gaoResult] = await gaoPool.query(
    'DELETE FROM gao_like WHERE user_id = ? AND song_id = ?',
    [gaoUserId, gaoSongId]
  );
  return gaoResult.affectedRows;
}

async function gaoMine(gaoUserId) {
  const [gaoRows] = await gaoPool.query(
    `SELECT s.id, s.title, s.artist, s.cover, s.genre, s.mood_tags, s.scene_tags,
            s.language, s.year, s.popularity, l.created_at AS likeTime
     FROM gao_like l JOIN gao_song s ON s.id = l.song_id
     WHERE l.user_id = ? ORDER BY l.id DESC`,
    [gaoUserId]
  );
  return gaoRows;
}

async function gaoIdsByUser(gaoUserId) {
  const [gaoRows] = await gaoPool.query('SELECT song_id FROM gao_like WHERE user_id = ?', [gaoUserId]);
  return gaoRows.map((gaoRow) => gaoRow.song_id);
}

async function gaoAllUsersLikes() {
  const [gaoRows] = await gaoPool.query(
    `SELECT l.user_id, u.nickname, u.username, l.song_id
     FROM gao_like l JOIN gao_user u ON u.id = l.user_id ORDER BY l.user_id`
  );
  return gaoRows;
}

async function gaoCountBySong(gaoSongId) {
  const [gaoRows] = await gaoPool.query(
    'SELECT COUNT(*) AS gaoTotal FROM gao_like WHERE song_id = ?',
    [gaoSongId]
  );
  return gaoRows[0].gaoTotal;
}

module.exports = {
  gaoIsLiked: gaoIsLiked,
  gaoAdd: gaoAdd,
  gaoRemove: gaoRemove,
  gaoMine: gaoMine,
  gaoIdsByUser: gaoIdsByUser,
  gaoAllUsersLikes: gaoAllUsersLikes,
  gaoCountBySong: gaoCountBySong
};
