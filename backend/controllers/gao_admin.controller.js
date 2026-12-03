/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台控制器：仪表盘统计 + 歌曲/歌单/用户三实体 CRUD
 */
const gaoPool = require('../config/gao_db');
const gaoSongModel = require('../models/gao_song.model');
const gaoPlaylistModel = require('../models/gao_playlist.model');
const gaoUserModel = require('../models/gao_user.model');
const gaoPwd = require('../utils/gao_password');
const { gaoOk, gaoFail } = require('../utils/gao_response');

function gaoYmd(gaoDate) {
  const gaoMonth = String(gaoDate.getMonth() + 1).padStart(2, '0');
  const gaoDay = String(gaoDate.getDate()).padStart(2, '0');
  return gaoMonth + '-' + gaoDay;
}

async function gaoOverview(gaoReq, gaoRes) {
  try {
    const [gaoSongRows] = await gaoPool.query('SELECT COUNT(*) AS gaoTotal FROM gao_song');
    const [gaoPlaylistRows] = await gaoPool.query('SELECT COUNT(*) AS gaoTotal FROM gao_playlist');
    const [gaoUserRows] = await gaoPool.query('SELECT COUNT(*) AS gaoTotal FROM gao_user');
    const [gaoLikeRows] = await gaoPool.query('SELECT COUNT(*) AS gaoTotal FROM gao_like');

    const [gaoCategoryRows] = await gaoPool.query(
      'SELECT genre AS name, COUNT(*) AS value FROM gao_song GROUP BY genre ORDER BY value DESC'
    );
    const [gaoLanguageRows] = await gaoPool.query(
      'SELECT language AS name, COUNT(*) AS value FROM gao_song GROUP BY language'
    );
    const [gaoWeekRows] = await gaoPool.query(
      `SELECT DATE_FORMAT(created_at, '%m-%d') AS gaoDate, COUNT(*) AS gaoCount
       FROM gao_user WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY gaoDate`
    );
    const [gaoTopRows] = await gaoPool.query(
      `SELECT s.title AS name, COUNT(l.id) AS value
       FROM gao_song s LEFT JOIN gao_like l ON l.song_id = s.id
       GROUP BY s.id, s.title ORDER BY value DESC, s.popularity DESC LIMIT 6`
    );

    const gaoWeekMap = new Map();
    gaoWeekRows.forEach((gaoRow) => gaoWeekMap.set(gaoRow.gaoDate, gaoRow.gaoCount));
    const gaoWeekNew = [];
    for (let gaoI = 6; gaoI >= 0; gaoI--) {
      const gaoDate = new Date();
      gaoDate.setDate(gaoDate.getDate() - gaoI);
      const gaoKey = gaoYmd(gaoDate);
      gaoWeekNew.push({ date: gaoKey, count: gaoWeekMap.get(gaoKey) || 0 });
    }

    return gaoOk(gaoRes, {
      songTotal: gaoSongRows[0].gaoTotal,
      playlistTotal: gaoPlaylistRows[0].gaoTotal,
      userTotal: gaoUserRows[0].gaoTotal,
      likeTotal: gaoLikeRows[0].gaoTotal,
      categoryStat: gaoCategoryRows,
      languageStat: gaoLanguageRows,
      weekNew: gaoWeekNew,
      topSongs: gaoTopRows
    }, '统计数据获取成功');
  } catch (gaoError) {
    console.error('统计失败：', gaoError);
    return gaoFail(gaoRes, 500, '统计数据获取失败');
  }
}

/* ------------------------- 歌曲 ------------------------- */
async function gaoSongList(gaoReq, gaoRes) {
  try {
    return gaoOk(gaoRes, await gaoSongModel.gaoAdminList(gaoReq.query), '歌曲列表获取成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '歌曲列表获取失败');
  }
}

function gaoCheckSong(gaoBody) {
  if (!(gaoBody.title || '').trim()) return '歌名不能为空';
  if (!(gaoBody.artist || '').trim()) return '歌手不能为空';
  if (!(gaoBody.genre || '').trim()) return '流派不能为空';
  return '';
}

async function gaoSongCreate(gaoReq, gaoRes) {
  const gaoBody = gaoReq.body || {};
  const gaoMsg = gaoCheckSong(gaoBody);
  if (gaoMsg) return gaoFail(gaoRes, 400, gaoMsg);
  try {
    const gaoId = await gaoSongModel.gaoCreate(gaoBody);
    return gaoOk(gaoRes, { id: gaoId }, '歌曲新增成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '歌曲新增失败');
  }
}

async function gaoSongUpdate(gaoReq, gaoRes) {
  const gaoId = Number(gaoReq.params.id);
  const gaoBody = gaoReq.body || {};
  const gaoMsg = gaoCheckSong(gaoBody);
  if (gaoMsg) return gaoFail(gaoRes, 400, gaoMsg);
  try {
    const gaoRows = await gaoSongModel.gaoUpdate(gaoId, gaoBody);
    if (!gaoRows) return gaoFail(gaoRes, 404, '歌曲不存在');
    return gaoOk(gaoRes, { id: gaoId }, '歌曲修改成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '歌曲修改失败');
  }
}

async function gaoSongRemove(gaoReq, gaoRes) {
  try {
    const gaoRows = await gaoSongModel.gaoRemove(Number(gaoReq.params.id));
    if (!gaoRows) return gaoFail(gaoRes, 404, '歌曲不存在');
    return gaoOk(gaoRes, null, '歌曲删除成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '歌曲删除失败');
  }
}

/* ------------------------- 歌单 ------------------------- */
async function gaoPlaylistList(gaoReq, gaoRes) {
  try {
    return gaoOk(gaoRes, await gaoPlaylistModel.gaoAdminList(gaoReq.query), '歌单列表获取成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '歌单列表获取失败');
  }
}

async function gaoPlaylistCreate(gaoReq, gaoRes) {
  const gaoBody = gaoReq.body || {};
  if (!(gaoBody.name || '').trim()) return gaoFail(gaoRes, 400, '歌单名不能为空');
  try {
    const gaoId = await gaoPlaylistModel.gaoCreate(gaoBody);
    return gaoOk(gaoRes, { id: gaoId }, '歌单新增成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '歌单新增失败');
  }
}

async function gaoPlaylistUpdate(gaoReq, gaoRes) {
  const gaoBody = gaoReq.body || {};
  if (!(gaoBody.name || '').trim()) return gaoFail(gaoRes, 400, '歌单名不能为空');
  try {
    const gaoRows = await gaoPlaylistModel.gaoUpdate(Number(gaoReq.params.id), gaoBody);
    if (!gaoRows) return gaoFail(gaoRes, 404, '歌单不存在');
    return gaoOk(gaoRes, null, '歌单修改成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '歌单修改失败');
  }
}

async function gaoPlaylistRemove(gaoReq, gaoRes) {
  try {
    const gaoRows = await gaoPlaylistModel.gaoRemove(Number(gaoReq.params.id));
    if (!gaoRows) return gaoFail(gaoRes, 404, '歌单不存在');
    return gaoOk(gaoRes, null, '歌单删除成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '歌单删除失败');
  }
}

/* ------------------------- 用户 ------------------------- */
async function gaoUserList(gaoReq, gaoRes) {
  try {
    return gaoOk(gaoRes, await gaoUserModel.gaoAdminList(gaoReq.query), '用户列表获取成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '用户列表获取失败');
  }
}

async function gaoUserCreate(gaoReq, gaoRes) {
  const gaoBody = gaoReq.body || {};
  const gaoUsername = (gaoBody.username || '').trim();
  const gaoPassword = gaoBody.password || '';
  if (!/^[A-Za-z0-9_]{4,16}$/.test(gaoUsername)) {
    return gaoFail(gaoRes, 400, '用户名需为 4~16 位字母、数字或下划线');
  }
  if (gaoPassword.length < 6) return gaoFail(gaoRes, 400, '初始密码不能少于 6 位');
  try {
    const gaoExists = await gaoUserModel.gaoFindByUsername(gaoUsername);
    if (gaoExists) return gaoFail(gaoRes, 400, '该用户名已存在');
    const gaoId = await gaoUserModel.gaoAdminCreate({
      username: gaoUsername,
      password: gaoPwd.gaoHashPassword(gaoPassword),
      nickname: (gaoBody.nickname || '').trim() || gaoUsername,
      role: gaoBody.role === 'admin' ? 'admin' : 'user'
    });
    return gaoOk(gaoRes, { id: gaoId }, '用户新增成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '用户新增失败');
  }
}

async function gaoUserUpdate(gaoReq, gaoRes) {
  const gaoBody = gaoReq.body || {};
  if (!(gaoBody.nickname || '').trim()) return gaoFail(gaoRes, 400, '昵称不能为空');
  try {
    const gaoPayload = {
      nickname: gaoBody.nickname.trim(),
      role: gaoBody.role === 'admin' ? 'admin' : 'user'
    };
    if (gaoBody.password) {
      if (gaoBody.password.length < 6) return gaoFail(gaoRes, 400, '新密码不能少于 6 位');
      gaoPayload.password = gaoPwd.gaoHashPassword(gaoBody.password);
    }
    const gaoRows = await gaoUserModel.gaoUpdate(Number(gaoReq.params.id), gaoPayload);
    if (!gaoRows) return gaoFail(gaoRes, 404, '用户不存在');
    return gaoOk(gaoRes, null, '用户修改成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '用户修改失败');
  }
}

async function gaoUserRemove(gaoReq, gaoRes) {
  const gaoId = Number(gaoReq.params.id);
  if (gaoId === Number(gaoReq.gaoAuthUser.uid)) {
    return gaoFail(gaoRes, 400, '不能删除当前登录的管理员账号');
  }
  try {
    const gaoRows = await gaoUserModel.gaoRemove(gaoId);
    if (!gaoRows) return gaoFail(gaoRes, 404, '用户不存在');
    return gaoOk(gaoRes, null, '用户删除成功');
  } catch (gaoError) {
    console.error(gaoError);
    return gaoFail(gaoRes, 500, '用户删除失败');
  }
}

module.exports = {
  gaoOverview: gaoOverview,
  gaoSongList: gaoSongList,
  gaoSongCreate: gaoSongCreate,
  gaoSongUpdate: gaoSongUpdate,
  gaoSongRemove: gaoSongRemove,
  gaoPlaylistList: gaoPlaylistList,
  gaoPlaylistCreate: gaoPlaylistCreate,
  gaoPlaylistUpdate: gaoPlaylistUpdate,
  gaoPlaylistRemove: gaoPlaylistRemove,
  gaoUserList: gaoUserList,
  gaoUserCreate: gaoUserCreate,
  gaoUserUpdate: gaoUserUpdate,
  gaoUserRemove: gaoUserRemove
};
