/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 歌曲控制器：列表、详情、搜索
 */
const gaoSongModel = require('../models/gao_song.model');
const gaoLikeModel = require('../models/gao_like.model');
const { gaoOk, gaoFail } = require('../utils/gao_response');

async function gaoList(gaoReq, gaoRes) {
  try {
    const gaoData = await gaoSongModel.gaoList(gaoReq.query);
    return gaoOk(gaoRes, gaoData, '歌曲列表获取成功');
  } catch (gaoError) {
    console.error('歌曲列表失败：', gaoError);
    return gaoFail(gaoRes, 500, '歌曲列表获取失败');
  }
}

async function gaoDetail(gaoReq, gaoRes) {
  const gaoId = Number(gaoReq.query.id);
  if (!gaoId) return gaoFail(gaoRes, 400, '缺少歌曲 id');
  try {
    const gaoSong = await gaoSongModel.gaoDetail(gaoId);
    if (!gaoSong) return gaoFail(gaoRes, 404, '歌曲不存在');
    if (gaoReq.gaoAuthUser) {
      gaoSong.isLiked = await gaoLikeModel.gaoIsLiked(gaoReq.gaoAuthUser.uid, gaoId);
    } else {
      gaoSong.isLiked = false;
    }
    return gaoOk(gaoRes, gaoSong, '歌曲详情获取成功');
  } catch (gaoError) {
    console.error('歌曲详情失败：', gaoError);
    return gaoFail(gaoRes, 500, '歌曲详情获取失败');
  }
}

async function gaoSearch(gaoReq, gaoRes) {
  const gaoKw = (gaoReq.query.kw || '').trim();
  if (!gaoKw) return gaoFail(gaoRes, 400, '搜索关键词不能为空');
  try {
    const gaoData = await gaoSongModel.gaoSearch(Object.assign({}, gaoReq.query, { kw: gaoKw }));
    return gaoOk(gaoRes, gaoData, '搜索成功');
  } catch (gaoError) {
    console.error('搜索失败：', gaoError);
    return gaoFail(gaoRes, 500, '搜索失败');
  }
}

module.exports = {
  gaoList: gaoList,
  gaoDetail: gaoDetail,
  gaoSearch: gaoSearch
};
