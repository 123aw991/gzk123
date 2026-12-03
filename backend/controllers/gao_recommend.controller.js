/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 推荐控制器：Jaccard 相似度协同过滤
 * 思路：先按收藏集合计算用户相似度，再用相似度加权统计候选歌曲
 */
const gaoLikeModel = require('../models/gao_like.model');
const gaoSongModel = require('../models/gao_song.model');
const { gaoOk, gaoFail } = require('../utils/gao_response');

function gaoJaccard(gaoSetA, gaoSetB) {
  let gaoInter = 0;
  gaoSetA.forEach((gaoId) => {
    if (gaoSetB.has(gaoId)) gaoInter += 1;
  });
  const gaoUnion = gaoSetA.size + gaoSetB.size - gaoInter;
  if (!gaoUnion) return 0;
  return gaoInter / gaoUnion;
}

async function gaoSimilar(gaoReq, gaoRes) {
  try {
    const gaoUid = gaoReq.gaoAuthUser.uid;
    const gaoMyIds = await gaoLikeModel.gaoIdsByUser(gaoUid);
    const gaoHot = await gaoSongModel.gaoHot(6);

    if (!gaoMyIds.length) {
      return gaoOk(gaoRes, {
        list: gaoHot,
        similarUsers: [],
        source: 'hot',
        tip: '你还没有收藏歌曲，先收藏几首，推荐会更懂你'
      }, '收藏为空，返回热门歌曲');
    }

    const gaoMySet = new Set(gaoMyIds);
    const gaoRows = await gaoLikeModel.gaoAllUsersLikes();
    const gaoMap = new Map();

    gaoRows.forEach((gaoRow) => {
      if (!gaoMap.has(gaoRow.user_id)) {
        gaoMap.set(gaoRow.user_id, {
          userId: gaoRow.user_id,
          nickname: gaoRow.nickname,
          username: gaoRow.username,
          songs: new Set()
        });
      }
      gaoMap.get(gaoRow.user_id).songs.add(gaoRow.song_id);
    });

    const gaoSimilarUsers = [];
    gaoMap.forEach((gaoUser, gaoUserId) => {
      if (gaoUserId === gaoUid) return;
      const gaoScore = gaoJaccard(gaoMySet, gaoUser.songs);
      if (gaoScore > 0) {
        gaoSimilarUsers.push({
          userId: gaoUserId,
          nickname: gaoUser.nickname,
          similarity: gaoScore,
          songs: gaoUser.songs
        });
      }
    });

    gaoSimilarUsers.sort((gaoA, gaoB) => gaoB.similarity - gaoA.similarity);
    const gaoTopUsers = gaoSimilarUsers.slice(0, 3);

    if (!gaoTopUsers.length) {
      return gaoOk(gaoRes, {
        list: gaoHot,
        similarUsers: [],
        source: 'hot',
        tip: '暂时没有找到品味相近的听众，先看看热门歌曲吧'
      }, '无相似用户，返回热门歌曲');
    }

    // 相似度加权：重合度越高，其收藏的歌曲得分越高
    const gaoScoreMap = new Map();
    gaoTopUsers.forEach((gaoUser) => {
      gaoUser.songs.forEach((gaoSongId) => {
        if (gaoMySet.has(gaoSongId)) return;
        gaoScoreMap.set(gaoSongId, (gaoScoreMap.get(gaoSongId) || 0) + gaoUser.similarity);
      });
    });

    const gaoRanked = Array.from(gaoScoreMap.entries())
      .sort((gaoA, gaoB) => gaoB[1] - gaoA[1])
      .slice(0, 8)
      .map((gaoItem) => gaoItem[0]);

    let gaoListData = await gaoSongModel.gaoByIds(gaoRanked);
    gaoListData.sort((gaoA, gaoB) => gaoRanked.indexOf(gaoA.id) - gaoRanked.indexOf(gaoB.id));

    if (gaoListData.length < 5) {
      const gaoExist = new Set(gaoListData.map((gaoSong) => gaoSong.id));
      gaoHot.forEach((gaoSong) => {
        if (gaoListData.length >= 5) return;
        if (!gaoExist.has(gaoSong.id) && !gaoMySet.has(gaoSong.id)) {
          gaoExist.add(gaoSong.id);
          gaoListData.push(gaoSong);
        }
      });
    }

    const gaoReport = gaoTopUsers.map((gaoUser) => ({
      userId: gaoUser.userId,
      nickname: gaoUser.nickname,
      similarity: Math.round(gaoUser.similarity * 100)
    }));

    return gaoOk(gaoRes, {
      list: gaoListData,
      similarUsers: gaoReport,
      source: 'jaccard',
      tip: '和你收藏重合度 ' + gaoReport[0].similarity + '% 的用户也在听'
    }, '相似品味推荐成功');
  } catch (gaoError) {
    console.error('推荐失败：', gaoError);
    return gaoFail(gaoRes, 500, '推荐计算失败');
  }
}

module.exports = {
  gaoSimilar: gaoSimilar
};
