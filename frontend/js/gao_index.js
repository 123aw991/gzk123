/**
 * 文件名：gao_index.js
 * 功能：首页（网易云风格）轮播、快捷入口、甄选歌单、新歌新碟、排行榜、时刻有音乐、
 *       云村出品、宝藏音乐人、频道跳转、播放条默认歌曲、轮播手势滑动
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-07
 * 大模型：DeepSeek-V4.1-Flash
 */

const gaoGridItems = [
  { gaoName: '排行榜', gaoIcon: 'chart', gaoHref: 'list.html' },
  { gaoName: '歌单', gaoIcon: 'list', gaoHref: 'list.html' },
  { gaoName: '流行', gaoIcon: 'music', gaoHref: 'list.html?genre=' + encodeURIComponent('流行') },
  { gaoName: '民谣', gaoIcon: 'heart', gaoHref: 'list.html?genre=' + encodeURIComponent('民谣') },
  { gaoName: '说唱', gaoIcon: 'play', gaoHref: 'list.html?genre=' + encodeURIComponent('说唱') },
  { gaoName: '电子', gaoIcon: 'sparkle', gaoHref: 'list.html?genre=' + encodeURIComponent('电子') },
  { gaoName: '古风', gaoIcon: 'clock', gaoHref: 'list.html?genre=' + encodeURIComponent('古风') },
  { gaoName: 'AI 歌单', gaoIcon: 'sparkle', gaoHref: 'ai-playlist.html' }
];

const gaoRankGenres = [
  { gaoGenre: '流行', gaoTitle: '热歌榜' },
  { gaoGenre: '民谣', gaoTitle: '民谣榜' },
  { gaoGenre: '说唱', gaoTitle: '说唱榜' }
];

const gaoVillageCovers = [
  'images/gao_banner_01.jpg',
  'images/gao_banner_02.jpg',
  'images/gao_banner_03.jpg',
  'images/gao_banner_04.webp'
];

let gaoSlideIndex = 0;
let gaoSlideTimer = null;
let gaoSlideTotal = 0;
let gaoTouchStartX = 0;
let gaoTouchMoved = false;

function gaoCoverOf(gaoItem) {
  return gaoItem.cover || gaoGenreCover[gaoItem.genre] || gaoGenreCover[gaoItem.category] || 'images/gao_cover_pop.webp';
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

/* ---------------- 顶部大轮播 ---------------- */
function gaoHomeBannerHTML(gaoSong, gaoIndex) {
  const gaoCover = gaoCoverOf(gaoSong);
  const gaoMoods = String(gaoSong.mood_tags || '').split(',').filter(Boolean).slice(0, 2);
  const gaoSub = gaoMoods.length ? gaoMoods.join('，') : (gaoSong.scene_tags || '随时聆听');
  return '' +
    '<a class="gao_home_banner_slide' + (gaoIndex === 0 ? ' gao_home_banner_active' : '') + '" href="detail.html?id=' + gaoSong.id + '">' +
    '  <span class="gao_home_banner_bg" style="background-image:url(&quot;' + gaoEscape(gaoCover) + '&quot;)"></span>' +
    '  <div class="gao_home_banner_text">' +
    '    <span class="gao_home_banner_tag">' + gaoEscape(gaoSong.artist) + ' | 全新单曲</span>' +
    '    <h3 class="gao_home_banner_title">' + gaoEscape(gaoSong.title) + '</h3>' +
    '    <p class="gao_home_banner_desc">' + gaoEscape(gaoSub) + '</p>' +
    '  </div>' +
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
    '" data-gao-index="' + gaoIndex + '" aria-label="切换到第 ' + (gaoIndex + 1) + ' 张"></button>'
  ).join('');

  gaoDots.querySelectorAll('.gao_home_dot').forEach((gaoDot) => {
    gaoDot.addEventListener('click', () => gaoGoSlide(Number(gaoDot.dataset.gaoIndex)));
  });

  gaoSlideIndex = 0;
  gaoGoSlide(0);
  gaoInitBannerSwipe();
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

/* 轮播手势滑动（Pointer 事件兼容触屏与鼠标） */
function gaoInitBannerSwipe() {
  const gaoBanner = document.getElementById('gao_banner');
  if (!gaoBanner) return;
  let gaoPressing = false;

  gaoBanner.addEventListener('pointerdown', (gaoEvent) => {
    gaoPressing = true;
    gaoTouchStartX = gaoEvent.clientX;
    gaoTouchMoved = false;
  }, true);

  gaoBanner.addEventListener('pointermove', (gaoEvent) => {
    if (!gaoPressing) return;
    if (Math.abs(gaoEvent.clientX - gaoTouchStartX) > 8) gaoTouchMoved = true;
  }, true);

  gaoBanner.addEventListener('pointerup', (gaoEvent) => {
    if (!gaoPressing) return;
    gaoPressing = false;
    const gaoDelta = gaoEvent.clientX - gaoTouchStartX;
    if (Math.abs(gaoDelta) > 40) {
      gaoGoSlide(gaoSlideIndex + (gaoDelta < 0 ? 1 : -1));
    }
  }, true);

  gaoBanner.addEventListener('pointercancel', () => {
    gaoPressing = false;
  }, true);

  gaoBanner.addEventListener('click', (gaoEvent) => {
    if (gaoTouchMoved) {
      gaoEvent.preventDefault();
      gaoTouchMoved = false;
    }
  }, true);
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
    '    <span class="gao_home_plays">' + gaoIcon('gao-icon-play') + gaoFmtCount(gaoPlaylist.play_count || 0) + '</span>' +
    '    <span class="gao_home_mtag">' + gaoEscape(gaoPlaylist.category || '场景') + '</span>' +
    '  </a>' +
    '  <a class="gao_home_mname" href="' + gaoHref + '">' + gaoEscape(gaoPlaylist.name) + ' | ' +
    gaoEscape(gaoPlaylist.description || '') + '</a>' +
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
    '  <button class="gao_home_newplay" type="button" aria-label="播放 ' + gaoEscape(gaoSong.title) + '"' +
    ' data-gao-play="1" data-gao-play-id="' + gaoSong.id + '"' +
    ' data-gao-play-title="' + gaoEscape(gaoSong.title) + '"' +
    ' data-gao-play-artist="' + gaoEscape(gaoSong.artist) + '"' +
    ' data-gao-play-cover="' + gaoEscape(gaoCover) + '"' +
    ' data-gao-play-genre="' + gaoEscape(gaoSong.genre || '') + '">' +
    gaoIcon('gao-icon-play') +
    '  </button>' +
    '</div>';
}

function gaoRenderNewSongs(gaoSongs) {
  const gaoBox = document.getElementById('gao_home_new');
  if (!gaoBox) return;
  const gaoRows = gaoSongs.slice(0, 4);
  gaoBox.innerHTML = gaoRows.length ? gaoRows.map(gaoHomeNewRow).join('') : gaoEmptyHTML('暂无新歌');
}

/* ---------------- 排行榜 ---------------- */
function gaoRenderRank(gaoSongs) {
  const gaoBox = document.getElementById('gao_home_rank');
  if (!gaoBox) return;
  gaoBox.innerHTML = gaoRankGenres.map((gaoRank, gaoIndex) => {
    const gaoTop = gaoSongs.filter((gaoSong) => gaoSong.genre === gaoRank.gaoGenre).slice(0, 3);
    const gaoNames = gaoTop.map((gaoSong) => gaoSong.title).join('、') || '暂无歌曲';
    return '' +
      '<div class="gao_home_rankcard">' +
      '  <a class="gao_home_rankbox gao_home_rank_' + gaoIndex + '" href="list.html?genre=' + encodeURIComponent(gaoRank.gaoGenre) + '">' +
      '    <span class="gao_home_ranktitle">' + gaoEscape(gaoRank.gaoTitle) + '</span>' +
      '    <span class="gao_home_rankplay">' + gaoIcon('gao-icon-play') + '</span>' +
      '  </a>' +
      '  <div class="gao_home_ranksongs">' + gaoEscape(gaoNames) + '</div>' +
      '</div>';
  }).join('');
}

/* ---------------- 云村出品 ---------------- */
function gaoRenderVillage(gaoPlaylists) {
  const gaoBox = document.getElementById('gao_home_village');
  if (!gaoBox) return;
  const gaoCards = gaoVillageCovers.map((gaoCover, gaoIndex) => {
    const gaoPlaylist = gaoPlaylists[gaoIndex];
    const gaoHref = gaoPlaylist ? 'list.html?playlist=' + gaoPlaylist.id : 'list.html';
    const gaoTitle = gaoPlaylist ? gaoPlaylist.name : '云村精选';
    const gaoDesc = gaoPlaylist ? (gaoPlaylist.description || '') : '编辑精选内容';
    return '' +
      '<a class="gao_home_vcard" href="' + gaoHref + '">' +
      '  <img class="gao_home_vbg" src="' + gaoCover + '" alt="云村出品">' +
      '  <span class="gao_home_vtext">' + gaoEscape(gaoTitle) + '</span>' +
      '  <span class="gao_home_vdesc">' + gaoEscape(gaoDesc) + '</span>' +
      '</a>';
  });
  gaoBox.innerHTML = gaoCards.join('');
}

/* ---------------- 宝藏音乐人 ---------------- */
function gaoRenderArtists(gaoSongs) {
  const gaoBox = document.getElementById('gao_home_artists');
  if (!gaoBox) return;
  const gaoMap = {};
  gaoSongs.forEach((gaoSong) => {
    if (!gaoMap[gaoSong.artist]) {
      gaoMap[gaoSong.artist] = {
        gaoName: gaoSong.artist,
        gaoGenre: gaoSong.genre,
        gaoCount: 0,
        gaoHeat: 0,
        gaoCover: gaoCoverOf(gaoSong)
      };
    }
    gaoMap[gaoSong.artist].gaoCount += 1;
    gaoMap[gaoSong.artist].gaoHeat += Number(gaoSong.popularity) || 0;
  });

  const gaoArtists = Object.keys(gaoMap).map((gaoKey) => gaoMap[gaoKey])
    .sort((gaoA, gaoB) => gaoB.gaoHeat - gaoA.gaoHeat)
    .slice(0, 6);

  gaoBox.innerHTML = gaoArtists.map((gaoArtist) =>
    '<div class="gao_home_acard">' +
    '  <a class="gao_home_acover" href="search.html?kw=' + encodeURIComponent(gaoArtist.gaoName) + '">' +
    '    <img src="' + gaoEscape(gaoArtist.gaoCover) + '" alt="' + gaoEscape(gaoArtist.gaoName) + '">' +
    '    <span class="gao_home_plays">' + gaoIcon('gao-icon-play') + gaoFmtCount(gaoArtist.gaoHeat) + '</span>' +
    '    <span class="gao_home_atag">' + gaoEscape(gaoArtist.gaoName) + '</span>' +
    '  </a>' +
    '  <div class="gao_home_aname">' + gaoEscape(gaoArtist.gaoName) + '</div>' +
    '  <div class="gao_home_adesc">' + gaoEscape(gaoArtist.gaoGenre) + ' | ' + gaoArtist.gaoCount + ' 首单曲</div>' +
    '</div>'
  ).join('');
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

/* ---------------- 数据加载 ---------------- */
async function gaoLoadHomeData() {
  const [gaoPlaylistRes, gaoSongRes] = await Promise.all([
    gaoGet('/api/playlist/list'),
    gaoGet('/api/song/list?page=1&size=50')
  ]);

  const gaoPlaylists = (gaoPlaylistRes.code === 0 && gaoPlaylistRes.data.list) ? gaoPlaylistRes.data.list : [];
  if (gaoPlaylistRes.code !== 0) console.error('[gao home] 歌单加载失败：', gaoPlaylistRes.msg);
  gaoRenderPlaylists(gaoPlaylists);
  gaoRenderVillage(gaoPlaylists);

  const gaoSongs = (gaoSongRes.code === 0 && gaoSongRes.data.list) ? gaoSongRes.data.list : [];
  if (gaoSongRes.code !== 0) console.error('[gao home] 歌曲加载失败：', gaoSongRes.msg);

  gaoRenderBanner(gaoSongs);
  gaoRenderNewSongs(gaoSongs);
  gaoRenderRank(gaoSongs);
  gaoRenderArtists(gaoSongs);

  if (gaoSongs.length && !gaoPlayerState.gaoSong) {
    gaoPlayerSet({
      id: gaoSongs[0].id,
      title: gaoSongs[0].title,
      artist: gaoSongs[0].artist,
      genre: gaoSongs[0].genre,
      cover: gaoCoverOf(gaoSongs[0])
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  gaoRenderGrid();
  gaoInitChannels();
  gaoLoadHomeData();
});
