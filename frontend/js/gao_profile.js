/**
 * 文件名：gao_profile.js
 * 功能：个人中心数据加载、我的收藏、相似品味推荐、最近播放、退出登录
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 */
async function gaoLoadProfile() {
  const gaoHead = document.getElementById('gao_profile_head');
  const gaoResult = await gaoGet('/api/user/profile');
  if (gaoResult.code !== 0) {
    gaoHead.innerHTML = gaoEmptyHTML(gaoResult.msg || '请先登录');
    return null;
  }

  const gaoUser = gaoResult.data;
  gaoStorage.gaoSetUser(gaoUser);
  gaoHead.innerHTML = '' +
    '<div class="gao_profile_head gao_fade_up">' +
    '  <img class="gao_avatar" src="' + gaoEscape(gaoUser.avatar) + '" alt="用户头像"' +
    ' onerror="this.onerror=null;this.src=\'images/gao_avatar.webp\';">' +
    '  <div>' +
    '    <div class="gao_profile_name">' + gaoEscape(gaoUser.nickname) + '</div>' +
    '    <div class="gao_profile_sub">@' + gaoEscape(gaoUser.username) + ' · ' +
    (gaoUser.role === 'admin' ? '管理员' : '普通用户') + '</div>' +
    '    <div class="gao_profile_sub">注册于 ' + gaoEscape(String(gaoUser.created_at).slice(0, 10)) + '</div>' +
    '  </div>' +
    '</div>';

  if (gaoUser.role === 'admin') {
    document.querySelectorAll('.gao_admin_link').forEach((gaoEl) => { gaoEl.style.display = 'flex'; });
  }
  return gaoUser;
}

async function gaoLoadMyLikes() {
  const gaoBox = document.getElementById('gao_my_likes');
  const gaoResult = await gaoGet('/api/like/mine');
  if (gaoResult.code !== 0) {
    gaoBox.innerHTML = gaoEmptyHTML(gaoResult.msg);
    return;
  }
  const gaoListData = gaoResult.data.list || [];
  document.getElementById('gao_like_count').textContent = gaoListData.length + ' 首';
  gaoBox.innerHTML = gaoListData.map((gaoItem) => gaoSongHTML(gaoItem)).join('') ||
    gaoEmptyHTML('还没有收藏，去详情页点个红心吧');
}

async function gaoLoadRecommend() {
  const gaoTip = document.getElementById('gao_recommend_tip');
  const gaoUsers = document.getElementById('gao_similar_users');
  const gaoBox = document.getElementById('gao_recommend_list');

  const gaoResult = await gaoGet('/api/recommend/similar');
  if (gaoResult.code !== 0) {
    gaoTip.textContent = gaoResult.msg;
    gaoBox.innerHTML = '';
    return;
  }

  const gaoData = gaoResult.data;
  gaoTip.textContent = gaoData.tip || '根据你的收藏为你推荐';
  gaoUsers.innerHTML = (gaoData.similarUsers || []).map((gaoUser) =>
    '<span class="gao_chip gao_chip_active">' + gaoEscape(gaoUser.nickname) +
    ' · 重合 ' + gaoUser.similarity + '%</span>'
  ).join('');

  gaoBox.innerHTML = (gaoData.list || []).map((gaoItem) => gaoSongHTML(gaoItem)).join('') ||
    gaoEmptyHTML('暂无推荐');
  gaoBox.classList.add('gao_fade_up');
}

/* 最近播放：GET /api/history/mine，4 列卡片，点击卡片播放 */
async function gaoLoadHistory() {
  const gaoBox = document.getElementById('gao_recent_play');
  if (!gaoBox) return;

  const gaoResult = await gaoGet('/api/history/mine', { gaoSilent401: true });
  if (gaoResult.code !== 0) {
    gaoBox.innerHTML = gaoEmptyHTML(gaoResult.msg);
    return;
  }

  const gaoListData = gaoResult.data.list || [];
  document.getElementById('gao_recent_count').textContent = gaoListData.length + ' 条记录';
  if (!gaoListData.length) {
    gaoBox.innerHTML = gaoEmptyHTML('还没有播放记录');
    return;
  }

  gaoBox.innerHTML = gaoListData.map((gaoItem) => (
    '<div class="gao_history_card" data-gao-play="1"' +
    ' data-gao-play-id="' + gaoItem.songId + '"' +
    ' data-gao-play-title="' + gaoEscape(gaoItem.title) + '"' +
    ' data-gao-play-artist="' + gaoEscape(gaoItem.artist) + '"' +
    ' data-gao-play-cover="' + gaoEscape(gaoItem.cover || '') + '"' +
    ' data-gao-play-genre="' + gaoEscape(gaoItem.genre || '') + '">' +
    '  <div class="gao_history_cover">' +
    '    <img src="' + gaoEscape(gaoItem.cover || 'images/gao_cover_pop.webp') + '" alt="' + gaoEscape(gaoItem.title) + '封面">' +
    '    <span class="gao_history_play">' + gaoIcon('gao-icon-play') + '</span>' +
    '  </div>' +
    '  <div class="gao_history_name">' + gaoEscape(gaoItem.title) + '</div>' +
    '  <div class="gao_history_artist">' + gaoEscape(gaoItem.artist) + '</div>' +
    '</div>'
  )).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!gaoStorage.gaoGetToken()) {
    gaoToast('请先登录查看个人中心');
    setTimeout(() => { location.href = 'login.html?from=' + encodeURIComponent(location.href); }, 700);
    return;
  }

  const gaoUser = await gaoLoadProfile();
  if (!gaoUser) return;

  const gaoStats = document.getElementById('gao_profile_stats');
  gaoStats.innerHTML = '' +
    '<div class="gao_stat_item"><div class="gao_stat_value">' + (gaoUser.likeCount || 0) + '</div><div class="gao_stat_label">收藏歌曲</div></div>' +
    '<div class="gao_stat_item"><div class="gao_stat_value">' + (gaoUser.role === 'admin' ? '管理' : '听众') + '</div><div class="gao_stat_label">账号身份</div></div>' +
    '<div class="gao_stat_item"><div class="gao_stat_value">' + gaoEscape(String(gaoUser.created_at).slice(5, 10)) + '</div><div class="gao_stat_label">注册日期</div></div>';

  gaoLoadMyLikes();
  gaoLoadRecommend();
  gaoLoadHistory();
});

document.addEventListener('click', (gaoEvent) => {
  if (gaoEvent.target.closest('#gao_logout')) {
    gaoStorage.gaoClear();
    gaoToast('已退出登录');
    setTimeout(() => { location.href = 'login.html'; }, 600);
  }
});
