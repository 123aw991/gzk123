/**
 * 文件名：gao_admin_playlist.js
 * 功能：后台歌单管理（列表、搜索、分页、新增、编辑、删除）
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoPlaylistAdmin = {
  gaoPage: 1,
  gaoSize: 8,
  gaoKw: '',
  gaoEditingId: 0
};

async function gaoLoadPlaylistTable() {
  const gaoTbody = document.getElementById('gao_tbody');
  gaoTbody.innerHTML = '<tr><td colspan="8">加载中…</td></tr>';

  const gaoResult = await gaoGet('/api/admin/playlist/list?page=' + gaoPlaylistAdmin.gaoPage +
    '&size=' + gaoPlaylistAdmin.gaoSize + '&kw=' + encodeURIComponent(gaoPlaylistAdmin.gaoKw));

  if (gaoResult.code !== 0) {
    gaoTbody.innerHTML = '<tr><td colspan="8">' + gaoEscape(gaoResult.msg) + '</td></tr>';
    return;
  }

  const gaoListData = gaoResult.data.list || [];
  gaoTbody.innerHTML = gaoListData.length ? gaoListData.map((gaoPlaylist) =>
    '<tr>' +
    '<td>' + gaoPlaylist.id + '</td>' +
    '<td><img class="gao_table_cover" src="../' + gaoEscape(gaoPlaylist.cover) + '" alt="封面"></td>' +
    '<td>' + gaoEscape(gaoPlaylist.name) + '</td>' +
    '<td>' + gaoEscape(gaoPlaylist.category) + '</td>' +
    '<td>' + (gaoPlaylist.songCount || 0) + '</td>' +
    '<td>' + gaoFmtCount(gaoPlaylist.play_count) + '</td>' +
    '<td style="max-width:220px;white-space:normal;">' + gaoEscape(gaoPlaylist.description) + '</td>' +
    '<td><div class="gao_table_actions">' +
    '<button type="button" class="gao_btn gao_btn_ghost gao_btn_small" data-gao-edit="' + gaoPlaylist.id + '">编辑</button>' +
    '<button type="button" class="gao_btn gao_btn_danger gao_btn_small" data-gao-del="' + gaoPlaylist.id + '">删除</button>' +
    '</div></td>' +
    '</tr>'
  ).join('') : '<tr><td colspan="8">没有匹配的歌单</td></tr>';

  gaoRenderAdminPager('gao_pager', gaoResult.data.total, gaoResult.data.page, gaoResult.data.size, (gaoPage) => {
    gaoPlaylistAdmin.gaoPage = gaoPage;
    gaoLoadPlaylistTable();
  });

  gaoTbody.querySelectorAll('[data-gao-edit]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', () => {
      const gaoPlaylist = gaoListData.find((gaoItem) => String(gaoItem.id) === gaoBtn.dataset.gaoEdit);
      if (gaoPlaylist) gaoOpenPlaylistForm(gaoPlaylist);
    });
  });

  gaoTbody.querySelectorAll('[data-gao-del]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', async () => {
      if (!confirm('确定删除歌单 ID ' + gaoBtn.dataset.gaoDel + ' 吗？歌单内歌曲不会被删除。')) return;
      const gaoDelResult = await gaoDel('/api/admin/playlist/' + gaoBtn.dataset.gaoDel);
      gaoToast(gaoDelResult.msg);
      if (gaoDelResult.code === 0) gaoLoadPlaylistTable();
    });
  });
}

function gaoOpenPlaylistForm(gaoPlaylist) {
  gaoPlaylistAdmin.gaoEditingId = gaoPlaylist ? gaoPlaylist.id : 0;
  document.getElementById('gao_modal_title').textContent =
    gaoPlaylist ? '编辑歌单 #' + gaoPlaylist.id : '新增歌单';

  document.getElementById('gao_f_name').value = gaoPlaylist ? gaoPlaylist.name : '';
  document.getElementById('gao_f_category').value = gaoPlaylist ? gaoPlaylist.category : '流行';
  document.getElementById('gao_f_playcount').value = gaoPlaylist ? gaoPlaylist.play_count : 0;
  document.getElementById('gao_f_cover').value = gaoPlaylist ? gaoPlaylist.cover : 'images/gao_cover_pop.webp';
  document.getElementById('gao_f_desc').value = gaoPlaylist ? gaoPlaylist.description : '';

  gaoOpenModal();
}

async function gaoSavePlaylist(gaoEvent) {
  gaoEvent.preventDefault();
  const gaoPayload = {
    name: document.getElementById('gao_f_name').value.trim(),
    category: document.getElementById('gao_f_category').value,
    play_count: Number(document.getElementById('gao_f_playcount').value) || 0,
    cover: document.getElementById('gao_f_cover').value,
    description: document.getElementById('gao_f_desc').value.trim()
  };

  if (!gaoPayload.name) {
    gaoToast('歌单名不能为空');
    return;
  }

  const gaoResult = gaoPlaylistAdmin.gaoEditingId
    ? await gaoPut('/api/admin/playlist/' + gaoPlaylistAdmin.gaoEditingId, gaoPayload)
    : await gaoPost('/api/admin/playlist', gaoPayload);

  gaoToast(gaoResult.msg);
  if (gaoResult.code === 0) {
    gaoCloseModal();
    gaoLoadPlaylistTable();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (!gaoAdminInit('playlist')) return;
  gaoBindModalClose();
  gaoLoadPlaylistTable();

  document.getElementById('gao_add_btn').addEventListener('click', () => gaoOpenPlaylistForm(null));
  document.getElementById('gao_cancel').addEventListener('click', gaoCloseModal);
  document.getElementById('gao_form').addEventListener('submit', gaoSavePlaylist);
  document.getElementById('gao_search_btn').addEventListener('click', () => {
    gaoPlaylistAdmin.gaoKw = document.getElementById('gao_kw').value.trim();
    gaoPlaylistAdmin.gaoPage = 1;
    gaoLoadPlaylistTable();
  });
  document.getElementById('gao_reset_btn').addEventListener('click', () => {
    document.getElementById('gao_kw').value = '';
    gaoPlaylistAdmin.gaoKw = '';
    gaoPlaylistAdmin.gaoPage = 1;
    gaoLoadPlaylistTable();
  });
  document.getElementById('gao_kw').addEventListener('keydown', (gaoEvent) => {
    if (gaoEvent.key === 'Enter') document.getElementById('gao_search_btn').click();
  });
});
