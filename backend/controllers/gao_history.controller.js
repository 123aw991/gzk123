/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 播放历史控制器：上报播放记录、我的最近播放
 */
const gaoHistoryModel = require('../models/gao_history.model');
const gaoSongModel = require('../models/gao_song.model');
const { gaoOk, gaoFail } = require('../utils/gao_response');

async function gaoAdd(gaoReq, gaoRes) {
  const gaoSongId = Number((gaoReq.body || {}).songId);
  if (!gaoSongId) return gaoFail(gaoRes, 400, '缺少歌曲 id');

  try {
    const gaoSong = await gaoSongModel.gaoDetail(gaoSongId);
    if (!gaoSong) return gaoFail(gaoRes, 404, '歌曲不存在');

    await gaoHistoryModel.gaoAdd(gaoReq.gaoAuthUser.uid, gaoSongId);
    return gaoOk(gaoRes, { songId: gaoSongId }, '播放记录已保存');
  } catch (gaoError) {
    console.error('播放记录保存失败：', gaoError);
    return gaoFail(gaoRes, 500, '播放记录保存失败');
  }
}

async function gaoMine(gaoReq, gaoRes) {
  try {
    const gaoListData = await gaoHistoryModel.gaoMine(gaoReq.gaoAuthUser.uid, 20);
    return gaoOk(gaoRes, { total: gaoListData.length, list: gaoListData }, '最近播放获取成功');
  } catch (gaoError) {
    console.error('最近播放获取失败：', gaoError);
    return gaoFail(gaoRes, 500, '最近播放获取失败');
  }
}

module.exports = {
  gaoAdd: gaoAdd,
  gaoMine: gaoMine
};
