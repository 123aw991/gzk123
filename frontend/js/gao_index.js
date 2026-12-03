/**
 * 文件名：gao_index.js
 * 功能：首页轮播、歌单与歌曲数据渲染、分类入口、canvas 波形动画
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoBanners = [
  'images/gao_banner_01.svg',
  'images/gao_banner_02.svg',
  'images/gao_banner_03.svg',
  'images/gao_banner_04.svg'
];
const gaoCategories = ['流行', '民谣', '说唱', '电子', '古风', '摇滚', '爵士'];

let gaoSlideIndex = 0;
let gaoSlideTimer = null;
let gaoSlideCount = 0;

/* ---------------- 轮播图 ---------------- */
function gaoRenderCarousel(gaoPlaylists) {
  const gaoBox = document.getElementById('gao_carousel');
  const gaoDots = document.getElementById('gao_dots');
  if (!gaoBox) return;

  const gaoSlides = gaoPlaylists.slice(0, 4);
  gaoSlideCount = gaoSlides.length;
  if (!gaoSlideCount) {
    gaoBox.innerHTML = gaoEmptyHTML('暂无推荐歌单');
    return;
  }

  let gaoHtml = '';
  gaoSlides.forEach((gaoPlaylist, gaoIndex) => {
    gaoHtml += '' +
      '<a class="gao_slide ' + (gaoIndex === 0 ? 'gao_slide_active' : '') + '" href="list.html?playlist=' + gaoPlaylist.id + '">' +
      '  <img class="gao_slide_bg" src="' + gaoBanners[gaoIndex % gaoBanners.length] + '" alt="推荐位背景">' +
      '  <div class="gao_slide_body">' +
      '    <span class="gao_slide_tag">' + gaoEscape(gaoPlaylist.category) + ' · 精选歌单</span>' +
      '    <div class="gao_slide_title">' + gaoEscape(gaoPlaylist.name) + '</div>' +
      '    <div class="gao_slide_desc">' + gaoEscape(gaoPlaylist.description || '') + '</div>' +
      '  </div>' +
      '</a>';
  });
  gaoBox.innerHTML = gaoHtml + '<div class="gao_dots" id="gao_dots"></div>';

  const gaoNewDots = document.getElementById('gao_dots');
  gaoSlides.forEach((gaoPlaylist, gaoIndex) => {
    const gaoDot = document.createElement('button');
    gaoDot.type = 'button';
    gaoDot.className = 'gao_dot ' + (gaoIndex === 0 ? 'gao_dot_active' : '');
    gaoDot.setAttribute('aria-label', '切换到第 ' + (gaoIndex + 1) + ' 张');
    gaoDot.addEventListener('click', (gaoEvent) => {
      gaoEvent.preventDefault();
      gaoGoSlide(gaoIndex);
    });
    gaoNewDots.appendChild(gaoDot);
  });

  if (gaoSlideTimer) clearInterval(gaoTimer);
  gaoSlideTimer = setInterval(() => gaoGoSlide(gaoSlideIndex + 1), 4000);
}

function gaoGoSlide(gaoIndex) {
  const gaoSlides = document.querySelectorAll('.gao_slide');
  const gaoDots = document.querySelectorAll('.gao_dot');
  if (!gaoSlides.length) return;
  gaoSlideIndex = (gaoIndex + gaoSlides.length) % gaoSlides.length;
  gaoSlides.forEach((gaoSlide, gaoI) => gaoSlide.classList.toggle('gao_slide_active', gaoI === gaoSlideIndex));
  gaoDots.forEach((gaoDot, gaoI) => gaoDot.classList.toggle('gao_dot_active', gaoI === gaoSlideIndex));
}

/* ---------------- 分类入口 ---------------- */
function gaoRenderCategories() {
  const gaoBox = document.getElementById('gao_categories');
  if (!gaoBox) return;
  gaoBox.innerHTML = gaoCategories.map((gaoName) =>
    '<a class="gao_chip" href="list.html?genre=' + encodeURIComponent(gaoName) + '">' + gaoName + '</a>'
  ).join('');
}

/* ---------------- 数据加载 ---------------- */
async function gaoLoadPlaylists() {
  const gaoBox = document.getElementById('gao_playlists');
  const gaoResult = await gaoGet('/api/playlist/list');
  if (gaoResult.code !== 0) {
    gaoBox.innerHTML = gaoEmptyHTML(gaoResult.msg);
    return;
  }
  const gaoListData = gaoResult.data.list || [];
  gaoRenderCarousel(gaoListData);
  gaoBox.innerHTML = gaoListData.map((gaoItem) => gaoPlaylistHTML(gaoItem)).join('') || gaoEmptyHTML('暂无歌单');
}

async function gaoLoadSongs() {
  const gaoBox = document.getElementById('gao_songs');
  const gaoResult = await gaoGet('/api/song/list?page=1&size=8');
  if (gaoResult.code !== 0) {
    gaoBox.innerHTML = gaoEmptyHTML(gaoResult.msg);
    return;
  }
  const gaoListData = gaoResult.data.list || [];
  gaoBox.innerHTML = gaoListData.map((gaoItem) => gaoSongHTML(gaoItem)).join('') || gaoEmptyHTML('暂无歌曲');
}

/* ---------------- canvas 波形动画 ---------------- */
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
    gaoCanvas.width = gaoWidth * gaoDpr;
    gaoCanvas.height = gaoHeight * gaoDpr;
    gaoCtx.setTransform(gaoDpr, 0, 0, gaoDpr, 0, 0);
  }

  function gaoDraw(gaoTime) {
    const gaoT = gaoTime / 1000;
    gaoCtx.clearRect(0, 0, gaoWidth, gaoHeight);

    const gaoGradient = gaoCtx.createLinearGradient(0, 0, gaoWidth, 0);
    gaoGradient.addColorStop(0, '#ff4d6d');
    gaoGradient.addColorStop(0.5, '#8e44ff');
    gaoGradient.addColorStop(1, '#00d4ff');
    gaoCtx.fillStyle = gaoGradient;

    const gaoBars = Math.floor(gaoWidth / 8);
    const gaoBarWidth = 4;
    const gaoGap = (gaoWidth - gaoBars * gaoBarWidth) / (gaoBars + 1);

    for (let gaoI = 0; gaoI < gaoBars; gaoI++) {
      const gaoWave = Math.sin(gaoT * 2 + gaoI * 0.35) * 0.5 + 0.5;
      const gaoWave2 = Math.sin(gaoT * 1.3 + gaoI * 0.17 + 1.2) * 0.5 + 0.5;
      const gaoBarHeight = 8 + (gaoWave * 0.6 + gaoWave2 * 0.4) * (gaoHeight - 16);
      const gaoX = gaoGap + gaoI * (gaoBarWidth + gaoGap);
      const gaoY = (gaoHeight - gaoBarHeight) / 2;
      gaoCtx.globalAlpha = 0.35 + gaoWave * 0.55;
      gaoCtx.beginPath();
      gaoCtx.roundRect(gaoX, gaoY, gaoBarWidth, gaoBarHeight, 2);
      gaoCtx.fill();
    }
    gaoCtx.globalAlpha = 1;
    requestAnimationFrame(gaoDraw);
  }

  gaoResize();
  window.addEventListener('resize', gaoResize);
  requestAnimationFrame(gaoDraw);
}

document.addEventListener('DOMContentLoaded', () => {
  gaoRenderCategories();
  gaoLoadPlaylists();
  gaoLoadSongs();
  gaoInitWave();
});
