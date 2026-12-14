/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 评论控制器：评论列表（免登录）、发表评论、删除评论（作者或管理员）
 */
const gaoCommentModel = require('../models/gao_comment.model');
const gaoSongModel = require('../models/gao_song.model');
const { gaoOk, gaoFail } = require('../utils/gao_response');

async function gaoList(gaoReq, gaoRes) {
  const gaoSongId = Number(gaoReq.query.songId);
  if (!gaoSongId) return gaoFail(gaoRes, 400, '缺少歌曲 id');

  const gaoPage = Math.max(1, Number(gaoReq.query.page) || 1);
  const gaoSize = Math.min(50, Math.max(1, Number(gaoReq.query.size) || 10));

  try {
    const gaoData = await gaoCommentModel.gaoList(gaoSongId, gaoPage, gaoSize);
    return gaoOk(gaoRes, {
      total: gaoData.total,
      page: gaoPage,
      size: gaoSize,
      hasMore: gaoPage * gaoSize < gaoData.total,
      list: gaoData.list
    }, '评论列表获取成功');
  } catch (gaoError) {
    console.error('评论列表获取失败：', gaoError);
    return gaoFail(gaoRes, 500, '评论列表获取失败');
  }
}

async function gaoCreate(gaoReq, gaoRes) {
  const gaoBody = gaoReq.body || {};
  const gaoSongId = Number(gaoBody.songId);
  const gaoContent = String(gaoBody.content === undefined || gaoBody.content === null ? '' : gaoBody.content).trim();

  if (!gaoSongId) return gaoFail(gaoRes, 400, '缺少歌曲 id');
  if (gaoContent.length < 1) return gaoFail(gaoRes, 400, '评论内容不能为空');
  if (gaoContent.length > 300) return gaoFail(gaoRes, 400, '评论内容不能超过 300 字');

  try {
    const gaoSong = await gaoSongModel.gaoDetail(gaoSongId);
    if (!gaoSong) return gaoFail(gaoRes, 404, '歌曲不存在');

    const gaoId = await gaoCommentModel.gaoCreate(gaoReq.gaoAuthUser.uid, gaoSongId, gaoContent);
    const gaoComment = await gaoCommentModel.gaoById(gaoId);
    return gaoOk(gaoRes, gaoComment, '评论发表成功');
  } catch (gaoError) {
    console.error('发表评论失败：', gaoError);
    return gaoFail(gaoRes, 500, '发表评论失败');
  }
}

async function gaoRemove(gaoReq, gaoRes) {
  const gaoId = Number(gaoReq.params.id);
  if (!gaoId) return gaoFail(gaoRes, 400, '缺少评论 id');

  try {
    const gaoComment = await gaoCommentModel.gaoOwner(gaoId);
    if (!gaoComment) return gaoFail(gaoRes, 404, '评论不存在');

    const gaoIsAdmin = gaoReq.gaoAuthUser.role === 'admin';
    if (Number(gaoComment.user_id) !== Number(gaoReq.gaoAuthUser.uid) && !gaoIsAdmin) {
      return gaoFail(gaoRes, 403, '只能删除自己的评论');
    }

    await gaoCommentModel.gaoRemove(gaoId);
    return gaoOk(gaoRes, { id: gaoId }, '评论已删除');
  } catch (gaoError) {
    console.error('删除评论失败：', gaoError);
    return gaoFail(gaoRes, 500, '删除评论失败');
  }
}

module.exports = {
  gaoList: gaoList,
  gaoCreate: gaoCreate,
  gaoRemove: gaoRemove
};
