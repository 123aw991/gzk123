/**
 * 文件名：gao_admin_common.js
 * 功能：后台公共脚本（管理员鉴权、侧边栏、分页、弹窗、表格工具）
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoAdminMenu = [
  { gaoId: 'dashboard', gaoName: '仪表盘', gaoIcon: 'gao-icon-chart', gaoHref: 'dashboard.html' },
  { gaoId: 'song', gaoName: '歌曲管理', gaoIcon: 'gao-icon-music', gaoHref: 'song.html' },
  { gaoId: 'playlist', gaoName: '歌单管理', gaoIcon: 'gao-icon-list', gaoHref: 'playlist.html' },
  { gaoId: 'user', gaoName: '用户管理', gaoIcon: 'gao-icon-user', gaoHref: 'user.html' }
];

const gaoAdminAvatar = 'images/gao_avatar_admin.svg';

function gaoAdminGuard() {
  const gaoToken = gaoStorage.gaoGetToken();
  const gaoUser = gaoStorage.gaoGetUser();
  if (!gaoToken || !gaoUser || gaoUser.role !== 'admin') {
    location.href = 'admin-login.html';
    return null;
  }
  return gaoUser;
}

function gaoRenderSidebar(gaoActive) {
  const gaoUser = gaoStorage.gaoGetUser() || {};
  const gaoBox = document.getElementById('gao_admin_sidebar');
  if (!gaoBox) return;

  gaoBox.innerHTML = '' +
    '<a class="gao_admin_logo" href="dashboard.html">' +
    '  <img src="../images/gao_logo.svg" alt="logo"><span>云音乐后台</span>' +
    '</a>' +
    '<nav class="gao_admin_nav">' +
    gaoAdminMenu.map((gaoItem) =>
      '<a class="gao_admin_nav_item ' + (gaoItem.gaoId === gaoActive ? 'gao_admin_nav_active' : '') +
      '" href="' + gaoItem.gaoHref + '">' +
      '<i class="gao_iconfont gao_iconfont_' + gaoItem.gaoIcon.replace('gao-icon-', '') + '" aria-hidden="true"></i>' +
      gaoItem.gaoName + '</a>'
    ).join('') +
    '</nav>' +
    '<div class="gao_admin_user">' +
    '  当前管理员：' + gaoEscape(gaoUser.nickname || '') + '<br>' +
    '  <a href="../index.html" style="color:#ff8a8a;">返回前台</a> · ' +
    '  <a href="#" id="gao_admin_logout" style="color:#ff8a8a;">退出登录</a>' +
    '</div>';

  const gaoLogout = document.getElementById('gao_admin_logout');
  if (gaoLogout) {
    gaoLogout.addEventListener('click', (gaoEvent) => {
      gaoEvent.preventDefault();
      gaoStorage.gaoClear();
      location.href = 'admin-login.html';
    });
  }
}

function gaoAdminInit(gaoActive) {
  if (!gaoAdminGuard()) return false;
  gaoRenderSidebar(gaoActive);
  return true;
}

function gaoRenderAdminPager(gaoBoxId, gaoTotal, gaoPage, gaoSize, gaoCallback) {
  const gaoBox = document.getElementById(gaoBoxId);
  const gaoPages = Math.max(1, Math.ceil(gaoTotal / gaoSize));
  let gaoHtml = '<button type="button" class="gao_page_btn" data-gao-page="' + (gaoPage - 1) + '"' +
    (gaoPage <= 1 ? ' disabled' : '') + '>上一页</button>';

  for (let gaoI = 1; gaoI <= gaoPages; gaoI++) {
    if (gaoPages > 7 && Math.abs(gaoI - gaoPage) > 2 && gaoI !== 1 && gaoI !== gaoPages) continue;
    gaoHtml += '<button type="button" class="gao_page_btn ' + (gaoI === gaoPage ? 'gao_page_btn_active' : '') +
      '" data-gao-page="' + gaoI + '">' + gaoI + '</button>';
  }

  gaoHtml += '<button type="button" class="gao_page_btn" data-gao-page="' + (gaoPage + 1) + '"' +
    (gaoPage >= gaoPages ? ' disabled' : '') + '>下一页</button>' +
    '<span class="gao_hint" style="margin-left:8px;">共 ' + gaoTotal + ' 条 / ' + gaoPages + ' 页</span>';
  gaoBox.innerHTML = gaoHtml;

  gaoBox.querySelectorAll('[data-gao-page]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', () => {
      const gaoTarget = Number(gaoBtn.dataset.gaoPage);
      if (gaoTarget < 1 || gaoTarget > gaoPages || gaoTarget === gaoPage) return;
      gaoCallback(gaoTarget);
    });
  });
}

function gaoOpenModal() {
  document.getElementById('gao_modal').classList.add('gao_modal_mask_show');
}

function gaoCloseModal() {
  document.getElementById('gao_modal').classList.remove('gao_modal_mask_show');
}

function gaoBindModalClose() {
  document.getElementById('gao_modal').addEventListener('click', (gaoEvent) => {
    if (gaoEvent.target.id === 'gao_modal' || gaoEvent.target.closest('#gao_modal_close')) gaoCloseModal();
  });
}
