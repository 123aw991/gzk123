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
const gaoDel = (gaoUrl) => gaoRequest(gaoUrl, { gaoMethod: 'DELETE' });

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
  return '<svg class="gao_icon ' + (gaoClass || '') + '" aria-hidden="true"><use href="#' + gaoId + '"></use></svg>';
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
    '<a class="gao_song_item" href="detail.html?id=' + gaoSong.id + '">' +
    '  <img class="gao_song_cover" src="' + gaoEscape(gaoCoverImg) + '" alt="' + gaoEscape(gaoSong.title) + '封面">' +
    '  <div class="gao_song_info">' +
    '    <div class="gao_song_title">' + gaoEscape(gaoSong.title) + '</div>' +
    '    <div class="gao_song_desc">' + gaoEscape(gaoSong.artist) + ' · ' + gaoEscape(gaoSong.genre) + '</div>' +
    '    <div class="gao_song_meta">' +
    '      <span class="gao_tag">' + gaoEscape(String(gaoSong.mood_tags || '').split(',')[0] || '音乐') + '</span>' +
    '      <span>' + gaoIcon('gao-icon-heart') + '</span>' +
    '      <span>' + gaoFmtCount(gaoSong.likeCount || 0) + '</span>' +
    '    </div>' +
    '  </div>' +
    '  <span class="gao_song_play">' + gaoIcon('gao-icon-play') + '</span>' +
    '</a>';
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

/* ---------------- 页面公共初始化 ---------------- */
function gaoInitSprite() {
  fetch(gaoBase + 'images/gao_icons.svg')
    .then((gaoRes) => gaoRes.text())
    .then((gaoText) => {
      if (document.getElementById('gao_sprite')) return;
      document.body.insertAdjacentHTML('afterbegin', gaoText.replace('<svg ', '<svg id="gao_sprite" '));
    })
    .catch((gaoError) => console.error('图标雪碧图加载失败：', gaoError));
}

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
  gaoInitSprite();
  gaoInitScroll();
  gaoInitTabs();
  gaoInitUserEntry();
});
