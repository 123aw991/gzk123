/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 歌单模型：前台分类列表 + 后台 CRUD
 */
const gaoPool = require('../config/gao_db');

const gaoBaseSelect = `
  SELECT p.id, p.name, p.cover, p.description, p.category, p.play_count,
         (SELECT COUNT(*) FROM gao_song s WHERE s.playlist_id = p.id) AS songCount
  FROM gao_playlist p
`;

async function gaoList(gaoQuery) {
  const gaoWhere = [];
  const gaoParams = [];
  if (gaoQuery.category && gaoQuery.category !== '全部') {
    gaoWhere.push('p.category = ?');
    gaoParams.push(gaoQuery.category);
  }
  const gaoWhereSql = gaoWhere.length ? ' WHERE ' + gaoWhere.join(' AND ') : '';
  const [gaoRows] = await gaoPool.query(
    gaoBaseSelect + gaoWhereSql + ' ORDER BY p.play_count DESC',
    gaoParams
  );
  return { total: gaoRows.length, list: gaoRows };
}

async function gaoSongs(gaoPlaylistId) {
  const [gaoRows] = await gaoPool.query(
    `SELECT id, title, artist, cover, genre, popularity FROM gao_song WHERE playlist_id = ? ORDER BY popularity DESC`,
    [gaoPlaylistId]
  );
  return gaoRows;
}

async function gaoAdminList(gaoQuery) {
  const gaoPage = Math.max(1, Number(gaoQuery.page) || 1);
  const gaoSize = Math.min(50, Math.max(1, Number(gaoQuery.size) || 8));
  const gaoWhere = [];
  const gaoParams = [];
  if (gaoQuery.kw) {
    const gaoKw = '%' + gaoQuery.kw + '%';
    gaoWhere.push('(name LIKE ? OR category LIKE ?)');
    gaoParams.push(gaoKw, gaoKw);
  }
  const gaoWhereSql = gaoWhere.length ? ' WHERE ' + gaoWhere.join(' AND ') : '';
  const [gaoCountRows] = await gaoPool.query(
    'SELECT COUNT(*) AS gaoTotal FROM gao_playlist' + gaoWhereSql,
    gaoParams
  );
  const [gaoRows] = await gaoPool.query(
    gaoBaseSelect + gaoWhereSql + ' ORDER BY p.id ASC LIMIT ? OFFSET ?',
    gaoParams.concat([gaoSize, (gaoPage - 1) * gaoSize])
  );
  return { total: gaoCountRows[0].gaoTotal, page: gaoPage, size: gaoSize, list: gaoRows };
}

async function gaoCreate(gaoData) {
  const [gaoResult] = await gaoPool.query(
    'INSERT INTO gao_playlist (name, cover, description, category, play_count) VALUES (?, ?, ?, ?, ?)',
    [
      gaoData.name, gaoData.cover || 'images/gao_cover_pop.webp',
      gaoData.description || '', gaoData.category || '流行',
      Number(gaoData.play_count) || 0
    ]
  );
  return gaoResult.insertId;
}

async function gaoUpdate(gaoId, gaoData) {
  const [gaoResult] = await gaoPool.query(
    'UPDATE gao_playlist SET name = ?, cover = ?, description = ?, category = ?, play_count = ? WHERE id = ?',
    [
      gaoData.name, gaoData.cover || 'images/gao_cover_pop.webp',
      gaoData.description || '', gaoData.category || '流行',
      Number(gaoData.play_count) || 0, gaoId
    ]
  );
  return gaoResult.affectedRows;
}

async function gaoRemove(gaoId) {
  const [gaoResult] = await gaoPool.query('DELETE FROM gao_playlist WHERE id = ?', [gaoId]);
  return gaoResult.affectedRows;
}

module.exports = {
  gaoList: gaoList,
  gaoSongs: gaoSongs,
  gaoAdminList: gaoAdminList,
  gaoCreate: gaoCreate,
  gaoUpdate: gaoUpdate,
  gaoRemove: gaoRemove
};
