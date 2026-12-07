/**
 * 文件名：gao_common.js
 * 功能：全站公共脚本（请求封装、token 登录态、图标雪碧图、滚动监听、提示与渲染工具）
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoIsAdminPage = location.pathname.indexOf('/admin/') > -1;
const gaoBase = gaoIsAdminPage ? '../' : '';

const gaoStorage = {
  gaoGetToken() {
    return localStorage.getItem('gao_token') || '';
  },
  gaoSetToken(gaoToken) {
    localStorage.setItem('gao_token', gaoToken);
  },
  gaoGetUser() {
    try {
      return JSON.parse(localStorage.getItem('gao_user') || 'null');
    } catch (gaoError) {
      return null;
    }
  },
  gaoSetUser(gaoUser) {
    localStorage.setItem('gao_user', JSON.stringify(gaoUser));
  },
  gaoClear() {
    localStorage.removeItem('gao_token');
    localStorage.removeItem('gao_user');
  }
};

const gaoGenreCover = {
  流行: 'images/gao_cover_pop.svg',
  民谣: 'images/gao_cover_folk.svg',
  说唱: 'images/gao_cover_rap.svg',
  电子: 'images/gao_cover_edm.svg',
  古风: 'images/gao_cover_guofeng.svg',
  摇滚: 'images/gao_cover_rock.svg',
  爵士: 'images/gao_cover_jazz.svg',
  深夜: 'images/gao_cover_night.svg',
  通勤: 'images/gao_cover_commute.svg',
  学习: 'images/gao_cover_study.svg'
};

/* ---------------- 请求封装 ---------------- */
async function gaoRequest(gaoUrl, gaoOptions) {
  const gaoOpt = gaoOptions || {};
  const gaoHeaders = Object.assign({ 'Content-Type': 'application/json' }, gaoOpt.gaoHeaders || {});
  const gaoToken = gaoStorage.gaoGetToken();
  if (gaoToken) gaoHeaders.Authorization = 'Bearer ' + gaoToken;

  const gaoFetchOptions = {
    method: gaoOpt.gaoMethod || 'GET',
    headers: gaoHeaders
  };
  if (gaoOpt.gaoBody !== undefined) {
    gaoFetchOptions.body = JSON.stringify(gaoOpt.gaoBody);
  }

  let gaoJson = null;
  try {
    const gaoResponse = await fetch(gaoUrl, gaoFetchOptions);
    gaoJson = await gaoResponse.json();
    console.log('[gao api]', gaoFetchOptions.method, gaoUrl, gaoJson);
  } catch (gaoError) {
    console.error('[gao api error]', gaoUrl, gaoError);
    return { code: 500, msg: '网络异常，请检查后端服务是否启动', data: null };
  }

  if (gaoJson.code === 401 && gaoOpt.gaoSilent401 !== true) {
    gaoStorage.gaoClear();
    gaoToast('登录已过期，请重新登录');
    setTimeout(() => {
      location.href = gaoBase + (gaoIsAdminPage ? 'admin-login.html' : 'login.html');
    }, 700);
  }
  return gaoJson;
}

const gaoGet = (gaoUrl, gaoOptions) => gaoRequest(gaoUrl, Object.assign({ gaoMethod: 'GET' }, gaoOptions));
const gaoPost = (gaoUrl, gaoBody, gaoOptions) => gaoRequest(gaoUrl, Object.assign({ gaoMethod: 'POST', gaoBody: gaoBody }, gaoOptions));
const gaoPut = (gaoUrl, gaoBody) => gaoRequest(gaoUrl, { gaoMethod: 'PUT', gaoBody: gaoBody });
const gaoDel = (gaoUrl, gaoOptions) => gaoRequest(gaoUrl, Object.assign({ gaoMethod: 'DELETE' }, gaoOptions));

/* ---------------- 工具函数 ---------------- */
function gaoEscape(gaoText) {
  return String(gaoText === undefined || gaoText === null ? '' : gaoText)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function gaoQuery(gaoKey) {
  return new URLSearchParams(location.search).get(gaoKey) || '';
}

function gaoFmtCount(gaoNum) {
  const gaoValue = Number(gaoNum) || 0;
  if (gaoValue >= 10000) return (gaoValue / 10000).toFixed(1) + '万';
  return String(gaoValue);
}

function gaoIcon(gaoId, gaoClass) {
  const gaoName = String(gaoId).replace('gao-icon-', '');
  return '<i class="gao_iconfont gao_iconfont_' + gaoName + ' ' + (gaoClass || '') + '" aria-hidden="true"></i>';
}

function gaoToast(gaoMsg) {
  let gaoEl = document.querySelector('.gao_toast');
  if (!gaoEl) {
    gaoEl = document.createElement('div');
    gaoEl.className = 'gao_toast';
    document.body.appendChild(gaoEl);
  }
  gaoEl.textContent = gaoMsg;
  gaoEl.classList.add('gao_toast_show');
  clearTimeout(gaoEl.gaoTimer);
  gaoEl.gaoTimer = setTimeout(() => gaoEl.classList.remove('gao_toast_show'), 2200);
}

function gaoLoadingHTML(gaoText) {
  return '<div class="gao_loading"><span class="gao_spinner"></span>' + gaoEscape(gaoText || '加载中…') + '</div>';
}

function gaoEmptyHTML(gaoText) {
  return '<div class="gao_empty">' + gaoIcon('gao-icon-music', 'gao_empty_icon') +
    '<div>' + gaoEscape(gaoText || '暂无数据') + '</div></div>';
}

/* ---------------- 组件渲染 ---------------- */
function gaoSongHTML(gaoSong) {
  const gaoCoverImg = gaoSong.cover || gaoGenreCover[gaoSong.genre] || 'images/gao_cover_pop.svg';
  return '' +
    '<div class="gao_song_item">' +
    '  <a class="gao_song_cover_link" href="detail.html?id=' + gaoSong.id + '">' +
    '    <img class="gao_song_cover" src="' + gaoEscape(gaoCoverImg) + '" alt="' + gaoEscape(gaoSong.title) + '封面">' +
    '  </a>' +
    '  <a class="gao_song_info" href="detail.html?id=' + gaoSong.id + '">' +
    '    <div class="gao_song_title">' + gaoEscape(gaoSong.title) + '</div>' +
    '    <div class="gao_song_desc">' + gaoEscape(gaoSong.artist) + ' · ' + gaoEscape(gaoSong.genre) + '</div>' +
    '    <div class="gao_song_meta">' +
    '      <span class="gao_tag">' + gaoEscape(String(gaoSong.mood_tags || '').split(',')[0] || '音乐') + '</span>' +
    '      <span>' + gaoIcon('gao-icon-heart') + '</span>' +
    '      <span>' + gaoFmtCount(gaoSong.likeCount || 0) + '</span>' +
    '    </div>' +
    '  </a>' +
    '  <button class="gao_song_play" type="button" aria-label="播放 ' + gaoEscape(gaoSong.title) + '"' +
    ' data-gao-play="1" data-gao-play-id="' + gaoSong.id + '"' +
    ' data-gao-play-title="' + gaoEscape(gaoSong.title) + '"' +
    ' data-gao-play-artist="' + gaoEscape(gaoSong.artist) + '"' +
    ' data-gao-play-cover="' + gaoEscape(gaoCoverImg) + '"' +
    ' data-gao-play-genre="' + gaoEscape(gaoSong.genre || '') + '">' +
    gaoIcon('gao-icon-play') +
    '  </button>' +
    '</div>';
}

function gaoPlaylistHTML(gaoPlaylist) {
  const gaoCoverImg = gaoPlaylist.cover || gaoGenreCover[gaoPlaylist.category] || 'images/gao_cover_pop.svg';
  return '' +
    '<a class="gao_playlist_card" href="list.html?playlist=' + gaoPlaylist.id + '">' +
    '  <div class="gao_playlist_cover">' +
    '    <img src="' + gaoEscape(gaoCoverImg) + '" alt="' + gaoEscape(gaoPlaylist.name) + '封面">' +
    '    <span class="gao_playlist_count">' + (gaoPlaylist.songCount || 0) + ' 首</span>' +
    '  </div>' +
    '  <div class="gao_playlist_name">' + gaoEscape(gaoPlaylist.name) + '</div>' +
    '  <div class="gao_playlist_meta">' + gaoFmtCount(gaoPlaylist.play_count || 0) + ' 次播放</div>' +
    '</a>';
}

/* ---------------- 全局播放条（跨页面联动） ---------------- */
const gaoPlayerKey = 'gao_player';
const gaoPlayerState = { gaoSong: null, gaoPlaying: false };

function gaoPlayerBarHTML() {
  return '' +
    '<div class="gao_player" id="gao_player">' +
    '  <canvas class="gao_player_wave" id="gao_wave" aria-hidden="true"></canvas>' +
    '  <a class="gao_player_cover_link" href="player.html" aria-label="打开全屏播放页">' +
    '    <img class="gao_player_cover" id="gao_player_cover" src="images/gao_cover_pop.svg" alt="当前歌曲封面">' +
    '  </a>' +
    '  <a class="gao_player_text" href="player.html">' +
    '    <span class="gao_player_title" id="gao_player_title">选择一首歌开始播放</span>' +
    '    <span class="gao_player_artist" id="gao_player_artist">云音乐 · 演示播放</span>' +
    '  </a>' +
    '  <button class="gao_player_btn" id="gao_player_btn" type="button" aria-label="播放或暂停">' +
    '    <i class="gao_iconfont gao_iconfont_play" id="gao_player_icon" aria-hidden="true"></i>' +
    '  </button>' +
    '  <a class="gao_player_list" href="player.html" aria-label="打开播放队列">' +
    gaoIcon('gao-icon-list') +
    '  </a>' +
    '</div>';
}

function gaoPlayerSave() {
  try {
    sessionStorage.setItem(gaoPlayerKey, JSON.stringify({
      gaoSong: gaoPlayerState.gaoSong,
      gaoPlaying: gaoPlayerState.gaoPlaying
    }));
  } catch (gaoError) {
    console.error('播放状态保存失败：', gaoError);
  }
}

function gaoPlayerLoad() {
  try {
    const gaoSaved = JSON.parse(sessionStorage.getItem(gaoPlayerKey) || 'null');
    if (gaoSaved && gaoSaved.gaoSong) {
      gaoPlayerState.gaoSong = gaoSaved.gaoSong;
      gaoPlayerState.gaoPlaying = !!gaoSaved.gaoPlaying;
    }
  } catch (gaoError) {
    console.error('播放状态读取失败：', gaoError);
  }
}

function gaoPlayerRender() {
  const gaoBox = document.getElementById('gao_player');
  if (!gaoBox) return;
  const gaoSong = gaoPlayerState.gaoSong;
  if (gaoSong) {
    const gaoCover = document.getElementById('gao_player_cover');
    const gaoTitle = document.getElementById('gao_player_title');
    const gaoArtist = document.getElementById('gao_player_artist');
    if (gaoCover) gaoCover.src = gaoSong.cover || gaoGenreCover[gaoSong.genre] || 'images/gao_cover_pop.svg';
    if (gaoTitle) gaoTitle.textContent = gaoSong.title || '';
    if (gaoArtist) {
      gaoArtist.textContent = (gaoSong.artist || '未知歌手') + (gaoSong.genre ? ' · ' + gaoSong.genre : '');
    }
  }
  const gaoIconEl = document.getElementById('gao_player_icon');
  if (gaoIconEl) {
    gaoIconEl.className = 'gao_iconfont ' + (gaoPlayerState.gaoPlaying ? 'gao_iconfont_pause' : 'gao_iconfont_play');
  }
  gaoBox.classList.toggle('gao_player_playing', gaoPlayerState.gaoPlaying);
  gaoBox.dataset.gaoState = gaoPlayerState.gaoPlaying ? 'playing' : 'paused';
}

function gaoPlayerPlay(gaoSong) {
  if (!gaoSong || !gaoSong.id) return;
  gaoPlayerState.gaoSong = gaoSong;
  gaoPlayerState.gaoPlaying = true;
  gaoPlayerSave();
  gaoPlayerRender();
  gaoToast('正在播放：' + gaoSong.title);
}

function gaoPlayerSet(gaoSong) {
  if (!gaoSong || !gaoSong.id) return;
  gaoPlayerState.gaoSong = gaoSong;
  gaoPlayerSave();
  gaoPlayerRender();
}

function gaoPlayerToggle() {
  if (!gaoPlayerState.gaoSong) {
    gaoToast('请先选择一首歌');
    return;
  }
  gaoPlayerState.gaoPlaying = !gaoPlayerState.gaoPlaying;
  gaoPlayerSave();
  gaoPlayerRender();
}

/* 播放条内 canvas 波形：播放时律动，暂停时静止 */
function gaoInitPlayerWave() {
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
    gaoDraw(0);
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
      const gaoWave = gaoPlayerState.gaoPlaying
        ? Math.sin(gaoT * 2.4 + gaoI * 0.42) * 0.5 + 0.5
        : Math.sin(gaoI * 0.42) * 0.2 + 0.35;
      const gaoBarHeight = 3 + gaoWave * (gaoHeight - 6);
      const gaoX = gaoGap + gaoI * (gaoBarWidth + gaoGap);
      gaoCtx.globalAlpha = gaoPlayerState.gaoPlaying ? 0.28 + gaoWave * 0.4 : 0.2;
      gaoCtx.beginPath();
      gaoCtx.roundRect(gaoX, (gaoHeight - gaoBarHeight) / 2, gaoBarWidth, gaoBarHeight, 1.5);
      gaoCtx.fill();
    }
    gaoCtx.globalAlpha = 1;
  }

  function gaoLoop(gaoTime) {
    if (gaoPlayerState.gaoPlaying) gaoDraw(gaoTime);
    requestAnimationFrame(gaoLoop);
  }

  gaoResize();
  window.addEventListener('resize', gaoResize);
  requestAnimationFrame(gaoLoop);
}

function gaoInitPlayer() {
  if (document.body.dataset.gaoPlayer !== 'on') return;

  document.body.insertAdjacentHTML('beforeend', gaoPlayerBarHTML());
  const gaoBar = document.getElementById('gao_player');
  /* 页面没有底部导航时，播放条贴近底部 */
  if (gaoBar && !document.querySelector('.gao_tabbar')) gaoBar.classList.add('gao_player_floating');
  gaoPlayerLoad();
  gaoPlayerRender();
  gaoInitPlayerWave();

  const gaoBtn = document.getElementById('gao_player_btn');
  if (gaoBtn) gaoBtn.addEventListener('click', gaoPlayerToggle);

  document.addEventListener('click', (gaoEvent) => {
    const gaoPlayBtn = gaoEvent.target.closest('[data-gao-play]');
    if (!gaoPlayBtn) return;
    gaoEvent.preventDefault();
    gaoPlayerPlay({
      id: Number(gaoPlayBtn.dataset.gaoPlayId),
      title: gaoPlayBtn.dataset.gaoPlayTitle || '',
      artist: gaoPlayBtn.dataset.gaoPlayArtist || '',
      cover: gaoPlayBtn.dataset.gaoPlayCover || '',
      genre: gaoPlayBtn.dataset.gaoPlayGenre || ''
    });
  });
}

/* ---------------- 页面公共初始化 ---------------- */
function gaoInitScroll() {
  const gaoHeader = document.querySelector('.gao_header');
  const gaoApp = document.querySelector('.gao_app');
  if (!gaoApp) return;

  const gaoBack = document.createElement('button');
  gaoBack.type = 'button';
  gaoBack.className = 'gao_back_top';
  gaoBack.innerHTML = gaoIcon('gao-icon-arrow-right');
  gaoBack.style.transform = 'rotate(-90deg)';
  gaoBack.setAttribute('aria-label', '返回顶部');
  gaoBack.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(gaoBack);

  const gaoOnScroll = () => {
    const gaoTop = window.scrollY || document.documentElement.scrollTop;
    if (gaoHeader) gaoHeader.classList.toggle('gao_header_float', gaoTop > 8);
    gaoBack.classList.toggle('gao_back_top_show', gaoTop > 260);
  };
  window.addEventListener('scroll', gaoOnScroll, { passive: true });
  gaoOnScroll();
}

function gaoInitTabs() {
  const gaoPage = document.body.dataset.gaoPage || '';
  document.querySelectorAll('.gao_tab').forEach((gaoEl) => {
    gaoEl.classList.toggle('gao_tab_active', gaoEl.dataset.gaoTab === gaoPage);
  });
}

function gaoInitUserEntry() {
  const gaoUser = gaoStorage.gaoGetUser();
  document.querySelectorAll('[data-gao-user-name]').forEach((gaoEl) => {
    gaoEl.textContent = gaoUser ? gaoUser.nickname : '未登录';
  });
  document.querySelectorAll('[data-gao-user-link]').forEach((gaoEl) => {
    gaoEl.setAttribute('href', gaoUser ? 'profile.html' : 'login.html');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  gaoInitScroll();
  gaoInitTabs();
  gaoInitUserEntry();
  gaoInitPlayer();
});
