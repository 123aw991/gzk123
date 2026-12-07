/**
 * 文件名：gao_admin_song.js
 * 功能：后台歌曲管理（列表、搜索、分页、新增、编辑、删除）
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoSongAdmin = {
  gaoPage: 1,
  gaoSize: 8,
  gaoKw: '',
  gaoEditingId: 0
};

async function gaoLoadSongTable() {
  const gaoTbody = document.getElementById('gao_tbody');
  gaoTbody.innerHTML = '<tr><td colspan="10">加载中…</td></tr>';

  const gaoResult = await gaoGet('/api/admin/song/list?page=' + gaoSongAdmin.gaoPage +
    '&size=' + gaoSongAdmin.gaoSize + '&kw=' + encodeURIComponent(gaoSongAdmin.gaoKw));

  if (gaoResult.code !== 0) {
    gaoTbody.innerHTML = '<tr><td colspan="10">' + gaoEscape(gaoResult.msg) + '</td></tr>';
    return;
  }

  const gaoListData = gaoResult.data.list || [];
  gaoTbody.innerHTML = gaoListData.length ? gaoListData.map((gaoSong) =>
    '<tr>' +
    '<td>' + gaoSong.id + '</td>' +
    '<td><img class="gao_table_cover" src="../' + gaoEscape(gaoSong.cover) + '" alt="封面"></td>' +
    '<td>' + gaoEscape(gaoSong.title) + '</td>' +
    '<td>' + gaoEscape(gaoSong.artist) + '</td>' +
    '<td>' + gaoEscape(gaoSong.genre) + '</td>' +
    '<td>' + gaoEscape(gaoSong.mood_tags) + '</td>' +
    '<td>' + gaoEscape(gaoSong.scene_tags) + '</td>' +
    '<td>' + (gaoSong.year || '-') + '</td>' +
    '<td>' + gaoFmtCount(gaoSong.popularity) + '</td>' +
    '<td><div class="gao_table_actions">' +
    '<button type="button" class="gao_btn gao_btn_ghost gao_btn_small" data-gao-edit="' + gaoSong.id + '">编辑</button>' +
    '<button type="button" class="gao_btn gao_btn_danger gao_btn_small" data-gao-del="' + gaoSong.id + '">删除</button>' +
    '</div></td>' +
    '</tr>'
  ).join('') : '<tr><td colspan="10">没有匹配的歌曲</td></tr>';

  gaoRenderAdminPager('gao_pager', gaoResult.data.total, gaoResult.data.page, gaoResult.data.size, (gaoPage) => {
    gaoSongAdmin.gaoPage = gaoPage;
    gaoLoadSongTable();
  });

  gaoTbody.querySelectorAll('[data-gao-edit]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', () => {
      const gaoSong = gaoListData.find((gaoItem) => String(gaoItem.id) === gaoBtn.dataset.gaoEdit);
      if (gaoSong) gaoOpenSongForm(gaoSong);
    });
  });

  gaoTbody.querySelectorAll('[data-gao-del]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', async () => {
      if (!confirm('确定删除歌曲 ID ' + gaoBtn.dataset.gaoDel + ' 吗？')) return;
      const gaoDelResult = await gaoDel('/api/admin/song/' + gaoBtn.dataset.gaoDel);
      gaoToast(gaoDelResult.msg);
      if (gaoDelResult.code === 0) gaoLoadSongTable();
    });
  });
}

function gaoOpenSongForm(gaoSong) {
  gaoSongAdmin.gaoEditingId = gaoSong ? gaoSong.id : 0;
  document.getElementById('gao_modal_title').textContent = gaoSong ? '编辑歌曲 #' + gaoSong.id : '新增歌曲';

  document.getElementById('gao_f_title').value = gaoSong ? gaoSong.title : '';
  document.getElementById('gao_f_artist').value = gaoSong ? gaoSong.artist : '';
  document.getElementById('gao_f_genre').value = gaoSong ? gaoSong.genre : '流行';
  document.getElementById('gao_f_language').value = gaoSong ? gaoSong.language : '华语';
  document.getElementById('gao_f_year').value = gaoSong ? gaoSong.year : new Date().getFullYear();
  document.getElementById('gao_f_popularity').value = gaoSong ? gaoSong.popularity : 0;
  document.getElementById('gao_f_mood').value = gaoSong ? gaoSong.mood_tags : '';
  document.getElementById('gao_f_scene').value = gaoSong ? gaoSong.scene_tags : '';
  document.getElementById('gao_f_cover').value = gaoSong ? gaoSong.cover : 'images/gao_cover_pop.webp';
  document.getElementById('gao_f_playlist').value = gaoSong ? (gaoSong.playlist_id || '') : '';
  document.getElementById('gao_f_lyric').value = gaoSong ? gaoSong.lyric : '';

  gaoOpenModal();
}

async function gaoSaveSong(gaoEvent) {
  gaoEvent.preventDefault();
  const gaoPayload = {
    title: document.getElementById('gao_f_title').value.trim(),
    artist: document.getElementById('gao_f_artist').value.trim(),
    genre: document.getElementById('gao_f_genre').value,
    language: document.getElementById('gao_f_language').value,
    year: Number(document.getElementById('gao_f_year').value) || null,
    popularity: Number(document.getElementById('gao_f_popularity').value) || 0,
    mood_tags: document.getElementById('gao_f_mood').value.trim(),
    scene_tags: document.getElementById('gao_f_scene').value.trim(),
    cover: document.getElementById('gao_f_cover').value,
    playlist_id: Number(document.getElementById('gao_f_playlist').value) || null,
    lyric: document.getElementById('gao_f_lyric').value
  };

  if (!gaoPayload.title || !gaoPayload.artist) {
    gaoToast('歌名和歌手不能为空');
    return;
  }

  const gaoResult = gaoSongAdmin.gaoEditingId
    ? await gaoPut('/api/admin/song/' + gaoSongAdmin.gaoEditingId, gaoPayload)
    : await gaoPost('/api/admin/song', gaoPayload);

  gaoToast(gaoResult.msg);
  if (gaoResult.code === 0) {
    gaoCloseModal();
    gaoLoadSongTable();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (!gaoAdminInit('song')) return;
  gaoBindModalClose();
  gaoLoadSongTable();

  document.getElementById('gao_add_btn').addEventListener('click', () => gaoOpenSongForm(null));
  document.getElementById('gao_cancel').addEventListener('click', gaoCloseModal);
  document.getElementById('gao_form').addEventListener('submit', gaoSaveSong);
  document.getElementById('gao_search_btn').addEventListener('click', () => {
    gaoSongAdmin.gaoKw = document.getElementById('gao_kw').value.trim();
    gaoSongAdmin.gaoPage = 1;
    gaoLoadSongTable();
  });
  document.getElementById('gao_reset_btn').addEventListener('click', () => {
    document.getElementById('gao_kw').value = '';
    gaoSongAdmin.gaoKw = '';
    gaoSongAdmin.gaoPage = 1;
    gaoLoadSongTable();
  });
  document.getElementById('gao_kw').addEventListener('keydown', (gaoEvent) => {
    if (gaoEvent.key === 'Enter') document.getElementById('gao_search_btn').click();
  });
});
