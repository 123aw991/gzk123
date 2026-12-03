/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 收藏控制器：收藏、取消收藏、我的收藏
 */
const gaoLikeModel = require('../models/gao_like.model');
const gaoSongModel = require('../models/gao_song.model');
const { gaoOk, gaoFail } = require('../utils/gao_response');

async function gaoAdd(gaoReq, gaoRes) {
  const gaoSongId = Number((gaoReq.body || {}).songId);
  if (!gaoSongId) return gaoFail(gaoRes, 400, '缺少歌曲 id');
  try {
    const gaoSong = await gaoSongModel.gaoDetail(gaoSongId);
    if (!gaoSong) return gaoFail(gaoRes, 404, '歌曲不存在');
    await gaoLikeModel.gaoAdd(gaoReq.gaoAuthUser.uid, gaoSongId);
    const gaoCount = await gaoLikeModel.gaoCountBySong(gaoSongId);
    return gaoOk(gaoRes, { liked: true, likeCount: gaoCount }, '已加入我的收藏');
  } catch (gaoError) {
    console.error('收藏失败：', gaoError);
    return gaoFail(gaoRes, 500, '收藏失败');
  }
}

async function gaoRemove(gaoReq, gaoRes) {
  const gaoSongId = Number(gaoReq.params.songId);
  if (!gaoSongId) return gaoFail(gaoRes, 400, '缺少歌曲 id');
  try {
    await gaoLikeModel.gaoRemove(gaoReq.gaoAuthUser.uid, gaoSongId);
    const gaoCount = await gaoLikeModel.gaoCountBySong(gaoSongId);
    return gaoOk(gaoRes, { liked: false, likeCount: gaoCount }, '已取消收藏');
  } catch (gaoError) {
    console.error('取消收藏失败：', gaoError);
    return gaoFail(gaoRes, 500, '取消收藏失败');
  }
}

async function gaoMine(gaoReq, gaoRes) {
  try {
    const gaoListData = await gaoLikeModel.gaoMine(gaoReq.gaoAuthUser.uid);
    return gaoOk(gaoRes, { total: gaoListData.length, list: gaoListData }, '我的收藏获取成功');
  } catch (gaoError) {
    console.error('我的收藏失败：', gaoError);
    return gaoFail(gaoRes, 500, '我的收藏获取失败');
  }
}

module.exports = {
  gaoAdd: gaoAdd,
  gaoRemove: gaoRemove,
  gaoMine: gaoMine
};
