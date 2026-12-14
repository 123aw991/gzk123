/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 播放历史模型：写入（同一首歌只更新时间）、我的最近播放
 */
const gaoPool = require('../config/gao_db');

async function gaoAdd(gaoUserId, gaoSongId) {
  const [gaoResult] = await gaoPool.query(
    'INSERT INTO gao_history (user_id, song_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE played_at = NOW()',
    [gaoUserId, gaoSongId]
  );
  return gaoResult.affectedRows;
}

async function gaoMine(gaoUserId, gaoLimit) {
  const [gaoRows] = await gaoPool.query(
    `SELECT h.song_id AS songId, s.title, s.artist, s.cover, s.genre, h.played_at AS playedAt
     FROM gao_history h JOIN gao_song s ON s.id = h.song_id
     WHERE h.user_id = ? ORDER BY h.played_at DESC, h.id DESC LIMIT ?`,
    [gaoUserId, Number(gaoLimit) || 20]
  );
  return gaoRows;
}

module.exports = {
  gaoAdd: gaoAdd,
  gaoMine: gaoMine
};
