/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 歌曲模型：列表、详情、搜索、后台 CRUD
 */
const gaoPool = require('../config/gao_db');

const gaoBaseSelect = `
  SELECT s.id, s.title, s.artist, s.cover, s.genre, s.mood_tags, s.scene_tags,
         s.language, s.year, s.popularity, s.playlist_id,
         (SELECT COUNT(*) FROM gao_like l WHERE l.song_id = s.id) AS likeCount
  FROM gao_song s
`;

async function gaoList(gaoQuery) {
  const gaoPage = Math.max(1, Number(gaoQuery.page) || 1);
  const gaoSize = Math.min(50, Math.max(1, Number(gaoQuery.size) || 10));
  const gaoWhere = [];
  const gaoParams = [];

  if (gaoQuery.genre && gaoQuery.genre !== '全部') {
    gaoWhere.push('s.genre = ?');
    gaoParams.push(gaoQuery.genre);
  }
  if (gaoQuery.mood) {
    gaoWhere.push('s.mood_tags LIKE ?');
    gaoParams.push('%' + gaoQuery.mood + '%');
  }

  const gaoWhereSql = gaoWhere.length ? ' WHERE ' + gaoWhere.join(' AND ') : '';
  const [gaoCountRows] = await gaoPool.query(
    'SELECT COUNT(*) AS gaoTotal FROM gao_song s' + gaoWhereSql,
    gaoParams
  );
  const gaoTotal = gaoCountRows[0].gaoTotal;

  const [gaoRows] = await gaoPool.query(
    gaoBaseSelect + gaoWhereSql + ' ORDER BY s.popularity DESC, s.id ASC LIMIT ? OFFSET ?',
    gaoParams.concat([gaoSize, (gaoPage - 1) * gaoSize])
  );

  return { total: gaoTotal, page: gaoPage, size: gaoSize, list: gaoRows };
}

async function gaoDetail(gaoId) {
  const [gaoRows] = await gaoPool.query(
    `SELECT s.*, (SELECT COUNT(*) FROM gao_like l WHERE l.song_id = s.id) AS likeCount,
            p.name AS playlistName
     FROM gao_song s LEFT JOIN gao_playlist p ON p.id = s.playlist_id
     WHERE s.id = ?`,
    [gaoId]
  );
  if (!gaoRows.length) return null;

  const gaoSong = gaoRows[0];
  const [gaoRelated] = await gaoPool.query(
    gaoBaseSelect + ' WHERE s.genre = ? AND s.id <> ? ORDER BY s.popularity DESC LIMIT 6',
    [gaoSong.genre, gaoId]
  );
  gaoSong.related = gaoRelated;
  return gaoSong;
}

async function gaoSearch(gaoQuery) {
  const gaoPage = Math.max(1, Number(gaoQuery.page) || 1);
  const gaoSize = Math.min(50, Math.max(1, Number(gaoQuery.size) || 10));
  const gaoKw = '%' + gaoQuery.kw + '%';
  const gaoWhereSql =
    ' WHERE s.title LIKE ? OR s.artist LIKE ? OR s.genre LIKE ? OR s.mood_tags LIKE ? OR s.scene_tags LIKE ?';
  const gaoParams = [gaoKw, gaoKw, gaoKw, gaoKw, gaoKw];

  const [gaoCountRows] = await gaoPool.query(
    'SELECT COUNT(*) AS gaoTotal FROM gao_song s' + gaoWhereSql,
    gaoParams
  );
  const [gaoRows] = await gaoPool.query(
    gaoBaseSelect + gaoWhereSql + ' ORDER BY s.popularity DESC LIMIT ? OFFSET ?',
    gaoParams.concat([gaoSize, (gaoPage - 1) * gaoSize])
  );

  return { total: gaoCountRows[0].gaoTotal, page: gaoPage, size: gaoSize, list: gaoRows };
}

async function gaoHot(gaoLimit) {
  const [gaoRows] = await gaoPool.query(
    gaoBaseSelect + ' ORDER BY s.popularity DESC LIMIT ?',
    [Number(gaoLimit) || 8]
  );
  return gaoRows;
}

async function gaoByIds(gaoIds) {
  if (!gaoIds.length) return [];
  const gaoPlaceholder = gaoIds.map(() => '?').join(',');
  const [gaoRows] = await gaoPool.query(
    gaoBaseSelect + ' WHERE s.id IN (' + gaoPlaceholder + ')',
    gaoIds
  );
  return gaoRows;
}

async function gaoAll() {
  const [gaoRows] = await gaoPool.query(gaoBaseSelect + ' ORDER BY s.id ASC');
  return gaoRows;
}

async function gaoAdminList(gaoQuery) {
  const gaoPage = Math.max(1, Number(gaoQuery.page) || 1);
  const gaoSize = Math.min(50, Math.max(1, Number(gaoQuery.size) || 8));
  const gaoWhere = [];
  const gaoParams = [];
  if (gaoQuery.kw) {
    const gaoKw = '%' + gaoQuery.kw + '%';
    gaoWhere.push('(title LIKE ? OR artist LIKE ? OR genre LIKE ?)');
    gaoParams.push(gaoKw, gaoKw, gaoKw);
  }
  const gaoWhereSql = gaoWhere.length ? ' WHERE ' + gaoWhere.join(' AND ') : '';
  const [gaoCountRows] = await gaoPool.query(
    'SELECT COUNT(*) AS gaoTotal FROM gao_song' + gaoWhereSql,
    gaoParams
  );
  const [gaoRows] = await gaoPool.query(
    'SELECT * FROM gao_song' + gaoWhereSql + ' ORDER BY id ASC LIMIT ? OFFSET ?',
    gaoParams.concat([gaoSize, (gaoPage - 1) * gaoSize])
  );
  return { total: gaoCountRows[0].gaoTotal, page: gaoPage, size: gaoSize, list: gaoRows };
}

async function gaoCreate(gaoData) {
  const [gaoResult] = await gaoPool.query(
    `INSERT INTO gao_song (title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      gaoData.title, gaoData.artist,
      gaoData.cover || 'images/gao_cover_pop.webp',
      gaoData.genre, gaoData.mood_tags || '', gaoData.scene_tags || '',
      gaoData.language || '华语', Number(gaoData.year) || null,
      Number(gaoData.popularity) || 0, gaoData.lyric || '',
      Number(gaoData.playlist_id) || null
    ]
  );
  return gaoResult.insertId;
}

async function gaoUpdate(gaoId, gaoData) {
  const [gaoResult] = await gaoPool.query(
    `UPDATE gao_song SET title = ?, artist = ?, cover = ?, genre = ?, mood_tags = ?, scene_tags = ?,
       language = ?, year = ?, popularity = ?, lyric = ?, playlist_id = ? WHERE id = ?`,
    [
      gaoData.title, gaoData.artist,
      gaoData.cover || 'images/gao_cover_pop.webp',
      gaoData.genre, gaoData.mood_tags || '', gaoData.scene_tags || '',
      gaoData.language || '华语', Number(gaoData.year) || null,
      Number(gaoData.popularity) || 0, gaoData.lyric || '',
      Number(gaoData.playlist_id) || null, gaoId
    ]
  );
  return gaoResult.affectedRows;
}

async function gaoRemove(gaoId) {
  const [gaoResult] = await gaoPool.query('DELETE FROM gao_song WHERE id = ?', [gaoId]);
  return gaoResult.affectedRows;
}

module.exports = {
  gaoList: gaoList,
  gaoDetail: gaoDetail,
  gaoSearch: gaoSearch,
  gaoHot: gaoHot,
  gaoByIds: gaoByIds,
  gaoAll: gaoAll,
  gaoAdminList: gaoAdminList,
  gaoCreate: gaoCreate,
  gaoUpdate: gaoUpdate,
  gaoRemove: gaoRemove
};
