/**
 * 文件名：gao_player.js
 * 功能：全屏播放页（当前歌曲展示、模拟进度、上一首/下一首、收藏联动）
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-07
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoPlayTotal = 210;
let gaoPlayCurrent = 0;
let gaoPlayTimer = null;
let gaoPlayQueue = [];
let gaoPlayLiked = false;
let gaoPlayLikeNum = 0;

function gaoPlayFmt(gaoSecond) {
  const gaoS = Math.max(0, Math.floor(gaoSecond));
  const gaoM = Math.floor(gaoS / 60);
  const gaoR = gaoS % 60;
  return (gaoM < 10 ? '0' : '') + gaoM + ':' + (gaoR < 10 ? '0' : '') + gaoR;
}

function gaoPlayRenderProgress() {
  const gaoCur = document.getElementById('gao_p_cur');
  const gaoFill = document.getElementById('gao_p_fill');
  const gaoTotalEl = document.getElementById('gao_p_total');
  if (gaoTotalEl) gaoTotalEl.textContent = gaoPlayFmt(gaoPlayTotal);
  if (gaoCur) gaoCur.textContent = gaoPlayFmt(gaoPlayCurrent);
  if (gaoFill) gaoFill.style.width = Math.min(100, (gaoPlayCurrent / gaoPlayTotal) * 100) + '%';
}

function gaoPlayRenderPlayState() {
  const gaoIconEl = document.getElementById('gao_p_icon');
  const gaoDisc = document.getElementById('gao_p_disc');
  if (gaoIconEl) {
    gaoIconEl.className = 'gao_iconfont ' + (gaoPlayerState.gaoPlaying ? 'gao_iconfont_pause' : 'gao_iconfont_play');
  }
  if (gaoDisc) gaoDisc.classList.toggle('gao_p_disc_playing', gaoPlayerState.gaoPlaying);
  if (gaoPlayerState.gaoPlaying) {
    if (!gaoPlayTimer) gaoPlayTimer = setInterval(gaoPlayTick, 1000);
  } else if (gaoPlayTimer) {
    clearInterval(gaoPlayTimer);
    gaoPlayTimer = null;
  }
}

function gaoPlayTick() {
  gaoPlayCurrent += 1;
  if (gaoPlayCurrent >= gaoPlayTotal) {
    gaoPlayStep(1);
    return;
  }
  gaoPlayRenderProgress();
}

function gaoPlayRenderSong() {
  const gaoSong = gaoPlayerState.gaoSong;
  if (!gaoSong) return;
  const gaoCover = document.getElementById('gao_p_cover');
  const gaoTitle = document.getElementById('gao_p_title');
  const gaoArtist = document.getElementById('gao_p_artist');
  const gaoFrom = document.getElementById('gao_p_from');
  const gaoDetail = document.getElementById('gao_p_detail');

  if (gaoCover) gaoCover.src = gaoSong.cover || gaoGenreCover[gaoSong.genre] || 'images/gao_cover_pop.webp';
  if (gaoTitle) gaoTitle.textContent = gaoSong.title || '未知歌曲';
  if (gaoArtist) gaoArtist.textContent = (gaoSong.artist || '未知歌手') + (gaoSong.genre ? ' · ' + gaoSong.genre : '');
  if (gaoFrom) gaoFrom.textContent = '云音乐 · 演示播放';
  if (gaoDetail) gaoDetail.href = 'detail.html?id=' + gaoSong.id;
  document.title = (gaoSong.title || '正在播放') + ' · 云音乐';

  gaoPlayRenderPlayState();
  gaoPlayLoadLike(gaoSong.id);
}

function gaoPlayStep(gaoDir) {
  if (!gaoPlayQueue.length) return;
  let gaoIndex = gaoPlayQueue.findIndex((gaoItem) => String(gaoItem.id) === String(gaoPlayerState.gaoSong.id));
  if (gaoIndex < 0) gaoIndex = 0;
  const gaoNextIndex = (gaoIndex + gaoDir + gaoPlayQueue.length) % gaoPlayQueue.length;
  const gaoNext = gaoPlayQueue[gaoNextIndex];
  gaoPlayerState.gaoSong = {
    id: gaoNext.id,
    title: gaoNext.title,
    artist: gaoNext.artist,
    genre: gaoNext.genre,
    cover: gaoNext.cover || gaoGenreCover[gaoNext.genre] || 'images/gao_cover_pop.webp'
  };
  gaoPlayerState.gaoPlaying = true;
  gaoPlayerSave();
  gaoPlayerRender();
  gaoPlayCurrent = 0;
  gaoPlayRenderProgress();
  gaoPlayRenderSong();
}

async function gaoPlayLoadLike(gaoSongId) {
  gaoPlayLiked = false;
  gaoPlayLikeNum = 0;
  const gaoResult = await gaoGet('/api/song/detail?id=' + gaoSongId, { gaoSilent401: true });
  if (gaoResult.code === 0 && gaoResult.data) {
    gaoPlayLiked = !!gaoResult.data.isLiked;
    gaoPlayLikeNum = Number(gaoResult.data.likeCount) || 0;
  }
  gaoPlayRenderLike();
}

function gaoPlayRenderLike() {
  const gaoIconEl = document.getElementById('gao_p_like_icon');
  const gaoNumEl = document.getElementById('gao_p_like_num');
  if (gaoIconEl) gaoIconEl.style.color = gaoPlayLiked ? '#c20c0c' : '#3a3a3a';
  if (gaoNumEl) gaoNumEl.textContent = gaoFmtCount(gaoPlayLikeNum);
}

async function gaoPlayToggleLike() {
  const gaoSong = gaoPlayerState.gaoSong;
  if (!gaoSong) return;
  if (!gaoStorage.gaoGetToken()) {
    gaoToast('请先登录后再收藏');
    return;
  }
  const gaoResult = gaoPlayLiked
    ? await gaoDel('/api/like/' + gaoSong.id, { gaoSilent401: true })
    : await gaoPost('/api/like', { songId: gaoSong.id }, { gaoSilent401: true });

  if (gaoResult.code === 0) {
    gaoPlayLiked = !gaoPlayLiked;
    gaoPlayLikeNum = Math.max(0, gaoPlayLikeNum + (gaoPlayLiked ? 1 : -1));
    gaoPlayRenderLike();
    gaoToast(gaoPlayLiked ? '已收藏' : '已取消收藏');
  } else {
    gaoToast(gaoResult.msg || '操作失败');
  }
}

async function gaoPlayInit() {
  gaoPlayerLoad();

  const gaoResult = await gaoGet('/api/song/list?page=1&size=50');
  gaoPlayQueue = (gaoResult.code === 0 && gaoResult.data.list) ? gaoResult.data.list : [];

  if (!gaoPlayerState.gaoSong && gaoPlayQueue.length) {
    const gaoFirst = gaoPlayQueue[0];
    gaoPlayerState.gaoSong = {
      id: gaoFirst.id,
      title: gaoFirst.title,
      artist: gaoFirst.artist,
      genre: gaoFirst.genre,
      cover: gaoFirst.cover || gaoGenreCover[gaoFirst.genre] || 'images/gao_cover_pop.webp'
    };
    gaoPlayerState.gaoPlaying = false;
    gaoPlayerSave();
  }

  gaoPlayRenderProgress();
  if (!gaoPlayerState.gaoSong) {
    const gaoTitleEl = document.getElementById('gao_p_title');
    const gaoArtistEl = document.getElementById('gao_p_artist');
    if (gaoTitleEl) gaoTitleEl.textContent = '暂无歌曲';
    if (gaoArtistEl) gaoArtistEl.textContent = '请返回首页选择一首歌';
  } else {
    gaoPlayRenderSong();
  }

  const gaoToggle = document.getElementById('gao_p_toggle');
  const gaoPrev = document.getElementById('gao_p_prev');
  const gaoNext = document.getElementById('gao_p_next');
  const gaoLike = document.getElementById('gao_p_like');

  if (gaoToggle) {
    gaoToggle.addEventListener('click', () => {
      gaoPlayerToggle();
      gaoPlayRenderPlayState();
    });
  }
  if (gaoPrev) gaoPrev.addEventListener('click', () => gaoPlayStep(-1));
  if (gaoNext) gaoNext.addEventListener('click', () => gaoPlayStep(1));
  if (gaoLike) gaoLike.addEventListener('click', gaoPlayToggleLike);
}

document.addEventListener('DOMContentLoaded', gaoPlayInit);
