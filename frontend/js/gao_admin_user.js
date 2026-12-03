/**
 * 文件名：gao_admin_user.js
 * 功能：后台用户管理（列表、搜索、分页、新增、编辑昵称与角色、删除）
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoUserAdmin = {
  gaoPage: 1,
  gaoSize: 8,
  gaoKw: '',
  gaoEditingId: 0
};

async function gaoLoadUserTable() {
  const gaoTbody = document.getElementById('gao_tbody');
  gaoTbody.innerHTML = '<tr><td colspan="8">加载中…</td></tr>';

  const gaoResult = await gaoGet('/api/admin/user/list?page=' + gaoUserAdmin.gaoPage +
    '&size=' + gaoUserAdmin.gaoSize + '&kw=' + encodeURIComponent(gaoUserAdmin.gaoKw));

  if (gaoResult.code !== 0) {
    gaoTbody.innerHTML = '<tr><td colspan="8">' + gaoEscape(gaoResult.msg) + '</td></tr>';
    return;
  }

  const gaoListData = gaoResult.data.list || [];
  gaoTbody.innerHTML = gaoListData.length ? gaoListData.map((gaoUser) =>
    '<tr>' +
    '<td>' + gaoUser.id + '</td>' +
    '<td><img class="gao_table_cover" style="border-radius:50%;" src="../' + gaoEscape(gaoUser.avatar) + '" alt="头像"></td>' +
    '<td>' + gaoEscape(gaoUser.username) + '</td>' +
    '<td>' + gaoEscape(gaoUser.nickname) + '</td>' +
    '<td><span class="gao_tag ' + (gaoUser.role === 'admin' ? '' : 'gao_tag_gray') + '">' +
    (gaoUser.role === 'admin' ? '管理员' : '普通用户') + '</span></td>' +
    '<td>' + (gaoUser.likeCount || 0) + '</td>' +
    '<td>' + gaoEscape(String(gaoUser.created_at).slice(0, 10)) + '</td>' +
    '<td><div class="gao_table_actions">' +
    '<button type="button" class="gao_btn gao_btn_ghost gao_btn_small" data-gao-edit="' + gaoUser.id + '">编辑</button>' +
    '<button type="button" class="gao_btn gao_btn_danger gao_btn_small" data-gao-del="' + gaoUser.id + '">删除</button>' +
    '</div></td>' +
    '</tr>'
  ).join('') : '<tr><td colspan="8">没有匹配的用户</td></tr>';

  gaoRenderAdminPager('gao_pager', gaoResult.data.total, gaoResult.data.page, gaoResult.data.size, (gaoPage) => {
    gaoUserAdmin.gaoPage = gaoPage;
    gaoLoadUserTable();
  });

  gaoTbody.querySelectorAll('[data-gao-edit]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', () => {
      const gaoUser = gaoListData.find((gaoItem) => String(gaoItem.id) === gaoBtn.dataset.gaoEdit);
      if (gaoUser) gaoOpenUserForm(gaoUser);
    });
  });

  gaoTbody.querySelectorAll('[data-gao-del]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', async () => {
      if (!confirm('确定删除用户 ID ' + gaoBtn.dataset.gaoDel + ' 吗？其收藏记录会一并删除。')) return;
      const gaoDelResult = await gaoDel('/api/admin/user/' + gaoBtn.dataset.gaoDel);
      gaoToast(gaoDelResult.msg);
      if (gaoDelResult.code === 0) gaoLoadUserTable();
    });
  });
}

function gaoOpenUserForm(gaoUser) {
  gaoUserAdmin.gaoEditingId = gaoUser ? gaoUser.id : 0;
  document.getElementById('gao_modal_title').textContent = gaoUser ? '编辑用户 #' + gaoUser.id : '新增用户';

  const gaoUsername = document.getElementById('gao_f_username');
  gaoUsername.value = gaoUser ? gaoUser.username : '';
  gaoUsername.disabled = !!gaoUser;
  document.getElementById('gao_f_nickname').value = gaoUser ? gaoUser.nickname : '';
  document.getElementById('gao_f_role').value = gaoUser ? gaoUser.role : 'user';
  document.getElementById('gao_f_password').value = '';

  gaoOpenModal();
}

async function gaoSaveUser(gaoEvent) {
  gaoEvent.preventDefault();
  const gaoPayload = {
    username: document.getElementById('gao_f_username').value.trim(),
    nickname: document.getElementById('gao_f_nickname').value.trim(),
    role: document.getElementById('gao_f_role').value,
    password: document.getElementById('gao_f_password').value
  };

  let gaoResult = null;
  if (gaoUserAdmin.gaoEditingId) {
    gaoResult = await gaoPut('/api/admin/user/' + gaoUserAdmin.gaoEditingId, gaoPayload);
  } else {
    if (!gaoPayload.username || !gaoPayload.password) {
      gaoToast('新增用户需要填写用户名和初始密码');
      return;
    }
    gaoResult = await gaoPost('/api/admin/user', gaoPayload);
  }

  gaoToast(gaoResult.msg);
  if (gaoResult.code === 0) {
    gaoCloseModal();
    gaoLoadUserTable();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (!gaoAdminInit('user')) return;
  gaoBindModalClose();
  gaoLoadUserTable();

  document.getElementById('gao_add_btn').addEventListener('click', () => gaoOpenUserForm(null));
  document.getElementById('gao_cancel').addEventListener('click', gaoCloseModal);
  document.getElementById('gao_form').addEventListener('submit', gaoSaveUser);
  document.getElementById('gao_search_btn').addEventListener('click', () => {
    gaoUserAdmin.gaoKw = document.getElementById('gao_kw').value.trim();
    gaoUserAdmin.gaoPage = 1;
    gaoLoadUserTable();
  });
  document.getElementById('gao_reset_btn').addEventListener('click', () => {
    document.getElementById('gao_kw').value = '';
    gaoUserAdmin.gaoKw = '';
    gaoUserAdmin.gaoPage = 1;
    gaoLoadUserTable();
  });
  document.getElementById('gao_kw').addEventListener('keydown', (gaoEvent) => {
    if (gaoEvent.key === 'Enter') document.getElementById('gao_search_btn').click();
  });
});
