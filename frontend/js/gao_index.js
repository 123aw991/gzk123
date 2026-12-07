/**
 * 文件名：gao_index.js
 * 功能：首页（网易云风格）轮播、快捷入口、甄选歌单、时刻有音乐、新歌新碟、排行榜、
 *       悬浮播放条、侧边抽屉、canvas 波形动画
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-07
 * 大模型：DeepSeek-V4.1-Flash
 */

const gaoGridItems = [
  { gaoName: '排行榜', gaoIcon: 'chart', gaoHref: 'list.html' },
  { gaoName: '歌单', gaoIcon: 'list', gaoHref: 'list.html' },
  { gaoName: '流行', gaoIcon: 'music', gaoHref: 'list.html?genre=' + encodeURIComponent('流行') },
  { gaoName: '民谣', gaoIcon: 'music', gaoHref: 'list.html?genre=' + encodeURIComponent('民谣') },
  { gaoName: '说唱', gaoIcon: 'play', gaoHref: 'list.html?genre=' + encodeURIComponent('说唱') },
  { gaoName: '电子', gaoIcon: 'sparkle', gaoHref: 'list.html?genre=' + encodeURIComponent('电子') },
  { gaoName: '古风', gaoIcon: 'clock', gaoHref: 'list.html?genre=' + encodeURIComponent('古风') },
  { gaoName: 'AI 歌单', gaoIcon: 'sparkle', gaoHref: 'ai-playlist.html' }
];

const gaoRankGenres = ['流行', '民谣', '说唱'];

let gaoSlideIndex = 0;
let gaoSlideTimer = null;
let gaoSlideTotal = 0;
let gaoIsPlaying = false;
let gaoCurrentSong = null;

function gaoCoverOf(gaoItem) {
  return gaoItem.cover || gaoGenreCover[gaoItem.genre] || gaoGenreCover[gaoItem.category] || 'images/gao_cover_pop.svg';
}

/* ---------------- 快捷入口宫格 ---------------- */
function gaoRenderGrid() {
  const gaoBox = document.getElementById('gao_home_grid');
  if (!gaoBox) return;
  gaoBox.innerHTML = gaoGridItems.map((gaoItem) =>
    '<a class="gao_home_grid_item" href="' + gaoItem.gaoHref + '">' +
    gaoIcon('gao-icon-' + gaoItem.gaoIcon) +
    '<span>' + gaoEscape(gaoItem.gaoName) + '</span>' +
    '</a>'
  ).join('');
}

/* ---------------- 顶部大轮播（热门歌曲） ---------------- */
function gaoHomeBannerHTML(gaoSong, gaoIndex) {
  const gaoCover = gaoCoverOf(gaoSong);
  const gaoMoods = String(gaoSong.mood_tags || '').split(',').filter(Boolean).slice(0, 3);
  const gaoSub = gaoMoods.length ? gaoMoods.join('，') : (gaoSong.scene_tags || '随时聆听');
  return '' +
    '<a class="gao_home_banner_slide' + (gaoIndex === 0 ? ' gao_home_banner_active' : '') + '" href="detail.html?id=' + gaoSong.id + '">' +
    '  <span class="gao_home_banner_bg" style="background-image:url(&quot;' + gaoEscape(gaoCover) + '&quot;)"></span>' +
    '  <div class="gao_home_banner_text">' +
    '    <span class="gao_home_banner_tag">' + gaoEscape(gaoSong.artist) + ' · 热歌推荐</span>' +
    '    <h3 class="gao_home_banner_title">' + gaoEscape(gaoSong.title) + '</h3>' +
    '    <p class="gao_home_banner_desc">| ' + gaoEscape(gaoSub) + '</p>' +
    '  </div>' +
    '  <img class="gao_home_banner_cover" src="' + gaoEscape(gaoCover) + '" alt="' + gaoEscape(gaoSong.title) + '封面">' +
    '</a>';
}

function gaoRenderBanner(gaoSongs) {
  const gaoTrack = document.getElementById('gao_banner_track');
  const gaoDots = document.getElementById('gao_home_dots');
  if (!gaoTrack || !gaoDots) return;

  const gaoSlides = gaoSongs.slice(0, 4);
  gaoSlideTotal = gaoSlides.length;
  if (!gaoSlideTotal) {
    gaoTrack.innerHTML = gaoEmptyHTML('暂无推荐歌曲');
    return;
  }

  gaoTrack.innerHTML = gaoSlides.map((gaoSong, gaoIndex) => gaoHomeBannerHTML(gaoSong, gaoIndex)).join('');
  gaoDots.innerHTML = gaoSlides.map((gaoSong, gaoIndex) =>
    '<button type="button" class="gao_home_dot' + (gaoIndex === 0 ? ' gao_home_dot_active' : '') +
    '" data-gao-index="' + gaoIndex + '" aria-label="切换到第 ' + (gaoIndex + 1) + ' 张推荐"></button>'
  ).join('');

  gaoDots.querySelectorAll('.gao_home_dot').forEach((gaoDot) => {
    gaoDot.addEventListener('click', () => gaoGoSlide(Number(gaoDot.dataset.gaoIndex)));
  });

  gaoSlideIndex = 0;
  gaoGoSlide(0);
  if (gaoSlideTimer) clearInterval(gaoSlideTimer);
  gaoSlideTimer = setInterval(() => gaoGoSlide(gaoSlideIndex + 1), 4000);
}

function gaoGoSlide(gaoIndex) {
  const gaoTrack = document.getElementById('gao_banner_track');
  if (!gaoTrack || !gaoSlideTotal) return;
  gaoSlideIndex = (gaoIndex + gaoSlideTotal) % gaoSlideTotal;
  gaoTrack.style.transform = 'translateX(-' + gaoSlideIndex * 100 + '%)';
  gaoTrack.querySelectorAll('.gao_home_banner_slide').forEach((gaoSlide, gaoI) => {
    gaoSlide.classList.toggle('gao_home_banner_active', gaoI === gaoSlideIndex);
  });
  document.querySelectorAll('.gao_home_dot').forEach((gaoDot, gaoI) => {
    gaoDot.classList.toggle('gao_home_dot_active', gaoI === gaoSlideIndex);
  });
}

/* ---------------- 甄选歌单 / 时刻有音乐 ---------------- */
function gaoHomePlaylistCard(gaoPlaylist) {
  const gaoCover = gaoCoverOf(gaoPlaylist);
  const gaoHref = 'list.html?playlist=' + gaoPlaylist.id;
  return '' +
    '<div class="gao_home_pcard">' +
    '  <a class="gao_home_pcover" href="' + gaoHref + '" aria-label="打开歌单 ' + gaoEscape(gaoPlaylist.name) + '">' +
    '    <img src="' + gaoEscape(gaoCover) + '" alt="' + gaoEscape(gaoPlaylist.name) + '封面">' +
    '    <span class="gao_home_plays">' + gaoIcon('gao-icon-play') + gaoFmtCount(gaoPlaylist.play_count || 0) + '</span>' +
    '    <span class="gao_home_playbtn">' + gaoIcon('gao-icon-play') + '</span>' +
    '  </a>' +
    '  <a class="gao_home_pname" href="' + gaoHref + '">' + gaoEscape(gaoPlaylist.name) + '</a>' +
    '</div>';
}

function gaoHomeMomentCard(gaoPlaylist) {
  const gaoCover = gaoCoverOf(gaoPlaylist);
  const gaoHref = 'list.html?playlist=' + gaoPlaylist.id;
  return '' +
    '<div class="gao_home_mcard">' +
    '  <a class="gao_home_mcover" href="' + gaoHref + '" aria-label="打开歌单 ' + gaoEscape(gaoPlaylist.name) + '">' +
    '    <img src="' + gaoEscape(gaoCover) + '" alt="' + gaoEscape(gaoPlaylist.name) + '封面">' +
    '    <span class="gao_home_plays">' + gaoIcon('gao-icon-heart') + gaoFmtCount(gaoPlaylist.play_count || 0) + '</span>' +
    '    <span class="gao_home_mtag">' + gaoEscape(gaoPlaylist.category || '场景') + '</span>' +
    '  </a>' +
    '  <a class="gao_home_mname" href="' + gaoHref + '">' + gaoEscape(gaoPlaylist.name) + '</a>' +
    '  <div class="gao_home_mdesc">' + gaoEscape(gaoPlaylist.description || '') + '</div>' +
    '</div>';
}

function gaoRenderPlaylists(gaoPlaylists) {
  const gaoBox = document.getElementById('gao_home_playlists');
  const gaoMomentBox = document.getElementById('gao_home_moments');
  if (gaoBox) {
    const gaoFirst = gaoPlaylists.slice(0, 6);
    gaoBox.innerHTML = gaoFirst.length ? gaoFirst.map(gaoHomePlaylistCard).join('') : gaoEmptyHTML('暂无歌单');
  }
  if (gaoMomentBox) {
    const gaoSecond = gaoPlaylists.slice(6, 12);
    gaoMomentBox.innerHTML = gaoSecond.length ? gaoSecond.map(gaoHomeMomentCard).join('') : gaoEmptyHTML('暂无场景歌单');
  }
}

/* ---------------- 新歌新碟 ---------------- */
function gaoHomeNewRow(gaoSong) {
  const gaoCover = gaoCoverOf(gaoSong);
  const gaoHref = 'detail.html?id=' + gaoSong.id;
  const gaoMood = String(gaoSong.mood_tags || '').split(',')[0] || '';
  return '' +
    '<div class="gao_home_newrow">' +
    '  <a class="gao_home_newcover" href="' + gaoHref + '">' +
    '    <img src="' + gaoEscape(gaoCover) + '" alt="' + gaoEscape(gaoSong.title) + '封面">' +
    '  </a>' +
    '  <div class="gao_home_newinfo">' +
    '    <a class="gao_home_newtitle" href="' + gaoHref + '">' + gaoEscape(gaoSong.title) +
    '      <span class="gao_home_badge">热度 ' + (gaoSong.popularity || 0) + '</span></a>' +
    '    <div class="gao_home_newdesc">' + gaoEscape(gaoSong.artist) + ' · ' + gaoEscape(gaoSong.genre) +
    '      · ' + gaoEscape(gaoSong.year || '') + (gaoMood ? ' · ' + gaoEscape(gaoMood) : '') + '</div>' +
    '  </div>' +
    '  <button class="gao_home_newplay" type="button" data-gao-play="' + gaoSong.id + '" aria-label="播放 ' + gaoEscape(gaoSong.title) + '">' +
    '    ' + gaoIcon('gao-icon-play') +
    '  </button>' +
    '</div>';
}

function gaoRenderNewSongs(gaoSongs) {
  const gaoBox = document.getElementById('gao_home_new');
  if (!gaoBox) return;
  const gaoRows = gaoSongs.slice(0, 4);
  gaoBox.innerHTML = gaoRows.length ? gaoRows.map(gaoHomeNewRow).join('') : gaoEmptyHTML('暂无新歌');
  gaoBox.querySelectorAll('[data-gao-play]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', () => {
      const gaoSong = gaoSongs.find((gaoItem) => String(gaoItem.id) === gaoBtn.dataset.gaoPlay);
      if (gaoSong) gaoPlaySong(gaoSong);
    });
  });
}

/* ---------------- 排行榜 ---------------- */
function gaoRenderRank(gaoSongs) {
  const gaoBox = document.getElementById('gao_home_rank');
  if (!gaoBox) return;
  gaoBox.innerHTML = gaoRankGenres.map((gaoGenre, gaoIndex) => {
    const gaoTop = gaoSongs.filter((gaoSong) => gaoSong.genre === gaoGenre).slice(0, 2);
    const gaoNames = gaoTop.map((gaoSong) => gaoSong.title).join('、') || '暂无歌曲';
    return '' +
      '<div class="gao_home_rankcard">' +
      '  <a class="gao_home_rankbox gao_home_rank_' + gaoIndex + '" href="list.html?genre=' + encodeURIComponent(gaoGenre) + '">' +
      '    <span class="gao_home_ranktitle">' + gaoEscape(gaoGenre) + '<br>热歌榜</span>' +
      '    <span class="gao_home_rankplay">' + gaoIcon('gao-icon-play') + '</span>' +
      '  </a>' +
      '  <div class="gao_home_ranksongs">' + gaoEscape(gaoNames) + '</div>' +
      '</div>';
  }).join('');
}

/* ---------------- 悬浮播放条 ---------------- */
function gaoPlaySong(gaoSong) {
  gaoCurrentSong = gaoSong;
  gaoIsPlaying = true;
  const gaoCover = document.getElementById('gao_player_cover');
  const gaoTitle = document.getElementById('gao_player_title');
  const gaoArtist = document.getElementById('gao_player_artist');
  if (gaoCover) gaoCover.src = gaoCoverOf(gaoSong);
  if (gaoTitle) gaoTitle.textContent = gaoSong.title;
  if (gaoArtist) gaoArtist.textContent = gaoSong.artist + ' · ' + (gaoSong.genre || '音乐');
  gaoSyncPlayerIcon();
  gaoToast('正在播放：' + gaoSong.title);
}

function gaoSyncPlayerIcon() {
  const gaoIconEl = document.getElementById('gao_player_icon');
  const gaoPlayerBox = document.getElementById('gao_player');
  if (gaoPlayerBox) gaoPlayerBox.classList.toggle('gao_player_playing', gaoIsPlaying);
  if (!gaoIconEl) return;
  gaoIconEl.className = 'gao_iconfont ' + (gaoIsPlaying ? 'gao_iconfont_pause' : 'gao_iconfont_play');
}

function gaoInitPlayer() {
  const gaoBtn = document.getElementById('gao_player_btn');
  if (!gaoBtn) return;
  gaoBtn.addEventListener('click', () => {
    if (!gaoCurrentSong) {
      gaoToast('请先在“新歌新碟”里选一首歌');
      return;
    }
    gaoIsPlaying = !gaoIsPlaying;
    gaoSyncPlayerIcon();
  });
}

/* ---------------- 频道跳转 ---------------- */
function gaoInitChannels() {
  const gaoMap = { top: 0, new: 'gao_sec_new', playlist: 'gao_sec_playlist' };
  document.querySelectorAll('.gao_home_channel[data-gao-jump]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', () => {
      document.querySelectorAll('.gao_home_channel').forEach((gaoEl) => gaoEl.classList.remove('gao_home_channel_active'));
      gaoBtn.classList.add('gao_home_channel_active');
      const gaoTarget = gaoMap[gaoBtn.dataset.gaoJump];
      const gaoTop = gaoTarget === 0 ? 0 : document.getElementById(gaoTarget).offsetTop - 56;
      window.scrollTo({ top: gaoTop, behavior: 'smooth' });
    });
  });

  const gaoHeader = document.querySelector('.gao_home_header');
  if (!gaoHeader) return;
  const gaoOnScroll = () => {
    gaoHeader.classList.toggle('gao_home_header_float', (window.scrollY || 0) > 8);
  };
  window.addEventListener('scroll', gaoOnScroll, { passive: true });
  gaoOnScroll();
}

/* ---------------- 侧边抽屉 ---------------- */
function gaoInitDrawer() {
  const gaoDrawer = document.getElementById('gao_drawer');
  const gaoMenuBtn = document.getElementById('gao_menu_btn');
  const gaoMask = document.getElementById('gao_drawer_mask');
  if (!gaoDrawer || !gaoMenuBtn) return;

  const gaoToggle = (gaoOpen) => gaoDrawer.classList.toggle('gao_drawer_open', gaoOpen);
  gaoMenuBtn.addEventListener('click', () => gaoToggle(true));
  if (gaoMask) gaoMask.addEventListener('click', () => gaoToggle(false));
  document.addEventListener('keydown', (gaoEvent) => {
    if (gaoEvent.key === 'Escape') gaoToggle(false);
  });
}

/* ---------------- 数据加载 ---------------- */
async function gaoLoadHomeData() {
  const [gaoPlaylistRes, gaoSongRes] = await Promise.all([
    gaoGet('/api/playlist/list'),
    gaoGet('/api/song/list?page=1&size=50')
  ]);

  if (gaoPlaylistRes.code === 0) {
    gaoRenderPlaylists(gaoPlaylistRes.data.list || []);
  } else {
    gaoRenderPlaylists([]);
    console.error('[gao home] 歌单加载失败：', gaoPlaylistRes.msg);
  }

  if (gaoSongRes.code === 0) {
    const gaoSongs = gaoSongRes.data.list || [];
    gaoRenderBanner(gaoSongs);
    gaoRenderNewSongs(gaoSongs);
    gaoRenderRank(gaoSongs);
    if (gaoSongs.length) {
      gaoCurrentSong = gaoSongs[0];
      const gaoCover = document.getElementById('gao_player_cover');
      const gaoTitle = document.getElementById('gao_player_title');
      const gaoArtist = document.getElementById('gao_player_artist');
      if (gaoCover) gaoCover.src = gaoCoverOf(gaoSongs[0]);
      if (gaoTitle) gaoTitle.textContent = gaoSongs[0].title;
      if (gaoArtist) gaoArtist.textContent = gaoSongs[0].artist + ' · ' + gaoSongs[0].genre;
    }
  } else {
    gaoRenderBanner([]);
    gaoRenderNewSongs([]);
    gaoRenderRank([]);
    console.error('[gao home] 歌曲加载失败：', gaoSongRes.msg);
  }
}

/* ---------------- canvas 波形动画（播放条内） ---------------- */
function gaoInitWave() {
  const gaoCanvas = document.getElementById('gao_wave');
  if (!gaoCanvas) return;
  const gaoCtx = gaoCanvas.getContext('2d');
  let gaoWidth = 0;
  let gaoHeight = 0;

  function gaoResize() {
    const gaoRect = gaoCanvas.getBoundingClientRect();
    const gaoDpr = window.devicePixelRatio || 1;
    gaoWidth = gaoRect.width;
    gaoHeight = gaoRect.height;
    gaoCanvas.width = Math.max(1, gaoWidth * gaoDpr);
    gaoCanvas.height = Math.max(1, gaoHeight * gaoDpr);
    gaoCtx.setTransform(gaoDpr, 0, 0, gaoDpr, 0, 0);
    gaoDraw(gaoIsPlaying ? performance.now() : 0);
  }

  function gaoDraw(gaoTime) {
    gaoCtx.clearRect(0, 0, gaoWidth, gaoHeight);
    if (!gaoHeight) return;

    const gaoT = gaoTime / 1000;
    const gaoBars = Math.floor(gaoWidth / 7);
    const gaoBarWidth = 3;
    const gaoGap = (gaoWidth - gaoBars * gaoBarWidth) / (gaoBars + 1);

    gaoCtx.fillStyle = '#c20c0c';
    for (let gaoI = 0; gaoI < gaoBars; gaoI++) {
      const gaoWave = gaoIsPlaying
        ? Math.sin(gaoT * 2.4 + gaoI * 0.42) * 0.5 + 0.5
        : Math.sin(gaoI * 0.42) * 0.2 + 0.35;
      const gaoBarHeight = 3 + gaoWave * (gaoHeight - 6);
      const gaoX = gaoGap + gaoI * (gaoBarWidth + gaoGap);
      gaoCtx.globalAlpha = gaoIsPlaying ? 0.28 + gaoWave * 0.4 : 0.2;
      gaoCtx.beginPath();
      gaoCtx.roundRect(gaoX, (gaoHeight - gaoBarHeight) / 2, gaoBarWidth, gaoBarHeight, 1.5);
      gaoCtx.fill();
    }
    gaoCtx.globalAlpha = 1;
  }

  function gaoLoop(gaoTime) {
    if (gaoIsPlaying) gaoDraw(gaoTime);
    requestAnimationFrame(gaoLoop);
  }

  gaoResize();
  window.addEventListener('resize', gaoResize);
  requestAnimationFrame(gaoLoop);

  const gaoBtn = document.getElementById('gao_player_btn');
  if (gaoBtn) {
    gaoBtn.addEventListener('click', () => {
      if (!gaoIsPlaying) gaoDraw(0);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  gaoRenderGrid();
  gaoInitChannels();
  gaoInitDrawer();
  gaoInitPlayer();
  gaoInitWave();
  gaoLoadHomeData();
});
