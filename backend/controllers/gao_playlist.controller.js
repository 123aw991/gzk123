/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 歌单控制器：分类列表、歌单内歌曲
 */
const gaoPlaylistModel = require('../models/gao_playlist.model');
const { gaoOk, gaoFail } = require('../utils/gao_response');

async function gaoList(gaoReq, gaoRes) {
  try {
    const gaoData = await gaoPlaylistModel.gaoList(gaoReq.query);
    return gaoOk(gaoRes, gaoData, '歌单列表获取成功');
  } catch (gaoError) {
    console.error('歌单列表失败：', gaoError);
    return gaoFail(gaoRes, 500, '歌单列表获取失败');
  }
}

async function gaoDetail(gaoReq, gaoRes) {
  const gaoId = Number(gaoReq.query.id);
  if (!gaoId) return gaoFail(gaoRes, 400, '缺少歌单 id');
  try {
    const gaoListData = await gaoPlaylistModel.gaoList({});
    const gaoPlaylist = gaoListData.list.find((gaoItem) => gaoItem.id === gaoId);
    if (!gaoPlaylist) return gaoFail(gaoRes, 404, '歌单不存在');
    gaoPlaylist.songs = await gaoPlaylistModel.gaoSongs(gaoId);
    return gaoOk(gaoRes, gaoPlaylist, '歌单详情获取成功');
  } catch (gaoError) {
    console.error('歌单详情失败：', gaoError);
    return gaoFail(gaoRes, 500, '歌单详情获取失败');
  }
}

module.exports = {
  gaoList: gaoList,
  gaoDetail: gaoDetail
};
