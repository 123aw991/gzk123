/**
 * 文件名：gao_list.js
 * 功能：分类 tab 切换、歌曲分页列表、歌单详情模式
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoGenreTabs = ['全部', '流行', '民谣', '说唱', '电子', '古风', '摇滚', '爵士'];

const gaoListState = {
  gaoGenre: gaoQuery('genre') || '全部',
  gaoPlaylistId: gaoQuery('playlist') || '',
  gaoPage: 1,
  gaoSize: 8,
  gaoTotal: 0
};

function gaoRenderTabs() {
  const gaoBox = document.getElementById('gao_tabs');
  if (gaoListState.gaoPlaylistId) {
    gaoBox.style.display = 'none';
    return;
  }
  gaoBox.innerHTML = gaoGenreTabs.map((gaoName) =>
    '<button type="button" class="gao_tab_item ' +
    (gaoName === gaoListState.gaoGenre ? 'gao_tab_item_active' : '') +
    '" data-gao-genre="' + gaoName + '">' + gaoName + '</button>'
  ).join('');

  gaoBox.querySelectorAll('[data-gao-genre]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', () => {
      if (gaoListState.gaoGenre === gaoBtn.dataset.gaoGenre) return;
      gaoListState.gaoGenre = gaoBtn.dataset.gaoGenre;
      gaoListState.gaoPage = 1;
      gaoRenderTabs();
      gaoLoadSongs();
    });
  });
}

function gaoRenderPager() {
  const gaoBox = document.getElementById('gao_pager');
  if (gaoListState.gaoPlaylistId) {
    gaoBox.innerHTML = '';
    return;
  }
  const gaoPages = Math.max(1, Math.ceil(gaoListState.gaoTotal / gaoListState.gaoSize));
  let gaoHtml = '<button type="button" class="gao_page_btn" data-gao-page="' + (gaoListState.gaoPage - 1) + '" ' +
    (gaoListState.gaoPage <= 1 ? 'disabled' : '') + '>上一页</button>';

  for (let gaoI = 1; gaoI <= gaoPages; gaoI++) {
    if (gaoPages > 7 && Math.abs(gaoI - gaoListState.gaoPage) > 2 && gaoI !== 1 && gaoI !== gaoPages) {
      if (gaoI === 2 || gaoI === gaoPages - 1) gaoHtml += '<span class="gao_page_btn" style="border:none;">…</span>';
      continue;
    }
    gaoHtml += '<button type="button" class="gao_page_btn ' +
      (gaoI === gaoListState.gaoPage ? 'gao_page_btn_active' : '') +
      '" data-gao-page="' + gaoI + '">' + gaoI + '</button>';
  }

  gaoHtml += '<button type="button" class="gao_page_btn" data-gao-page="' + (gaoListState.gaoPage + 1) + '" ' +
    (gaoListState.gaoPage >= gaoPages ? 'disabled' : '') + '>下一页</button>';
  gaoBox.innerHTML = gaoHtml;

  gaoBox.querySelectorAll('[data-gao-page]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', () => {
      const gaoTarget = Number(gaoBtn.dataset.gaoPage);
      const gaoMax = Math.max(1, Math.ceil(gaoListState.gaoTotal / gaoListState.gaoSize));
      if (gaoTarget < 1 || gaoTarget > gaoMax || gaoTarget === gaoListState.gaoPage) return;
      gaoListState.gaoPage = gaoTarget;
      gaoLoadSongs();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

async function gaoLoadSongs() {
  const gaoBox = document.getElementById('gao_list');
  gaoBox.innerHTML = gaoLoadingHTML('正在加载歌曲…');

  const gaoResult = await gaoGet('/api/song/list?page=' + gaoListState.gaoPage +
    '&size=' + gaoListState.gaoSize + '&genre=' + encodeURIComponent(gaoListState.gaoGenre));

  if (gaoResult.code !== 0) {
    gaoBox.innerHTML = gaoEmptyHTML(gaoResult.msg);
    return;
  }

  gaoListState.gaoTotal = gaoResult.data.total;
  const gaoListData = gaoResult.data.list || [];
  gaoBox.innerHTML = gaoListData.map((gaoItem) => gaoSongHTML(gaoItem)).join('') ||
    gaoEmptyHTML('该分类下暂时没有歌曲');
  gaoRenderPager();
}

async function gaoLoadPlaylist() {
  const gaoBox = document.getElementById('gao_list');
  const gaoHead = document.getElementById('gao_playlist_head');
  gaoBox.innerHTML = gaoLoadingHTML('正在加载歌单…');

  const gaoResult = await gaoGet('/api/playlist/detail?id=' + gaoListState.gaoPlaylistId);
  if (gaoResult.code !== 0) {
    gaoBox.innerHTML = gaoEmptyHTML(gaoResult.msg);
    return;
  }

  const gaoPlaylist = gaoResult.data;
  gaoHead.innerHTML = '' +
    '<div class="gao_playlist_head gao_fade_up">' +
    '  <img class="gao_playlist_head_cover" src="' + gaoEscape(gaoPlaylist.cover) + '" alt="歌单封面">' +
    '  <div class="gao_playlist_head_info">' +
    '    <div class="gao_playlist_head_name">' + gaoEscape(gaoPlaylist.name) + '</div>' +
    '    <div class="gao_playlist_head_desc">' + gaoEscape(gaoPlaylist.description || '') + '</div>' +
    '    <div class="gao_playlist_head_meta">' + gaoEscape(gaoPlaylist.category) + ' · ' +
    gaoPlaylist.songs.length + ' 首 · ' + gaoFmtCount(gaoPlaylist.play_count) + ' 次播放</div>' +
    '  </div>' +
    '</div>';

  gaoBox.innerHTML = gaoPlaylist.songs.map((gaoItem) => gaoSongHTML(gaoItem)).join('') ||
    gaoEmptyHTML('该歌单还没有歌曲');
}

document.addEventListener('DOMContentLoaded', () => {
  if (gaoListState.gaoPlaylistId) {
    gaoLoadPlaylist();
  } else {
    gaoRenderTabs();
    gaoLoadSongs();
  }
});
