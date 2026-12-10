/**
 * 文件名：gao_index.js
 * 功能：首页（网易云音乐 PC 版）—— 侧边栏歌单、每日推荐、推荐歌单、精选活动、榜单精选、
 *       最近常听、红心/相似推荐、雷达歌单、黑胶 VIP、说唱精选、每天听点儿好音乐，
 *       以及 PC 播放条（上一首/播放/下一首/音量）改造
 * 作者：高梓括 | 学号：24001011019 | 时间：2026-12-10
 * 大模型：DeepSeek-V4.1-Flash
 */

/* ============ 静态配置 ============ */
const gaoPcDailyCards = [
  { gaoName: '每日推荐', gaoDesc: '根据口味推荐', gaoCover: 'images/gao_cover_pop.webp', gaoHref: 'list.html' },
  { gaoName: '私人雷达', gaoDesc: '为你计算的歌单', gaoCover: 'images/gao_cover_folk.webp', gaoHref: 'list.html' },
  { gaoName: '心动模式', gaoDesc: '听见喜欢的旋律', gaoCover: 'images/gao_cover_night.webp', gaoHref: 'ai-playlist.html' },
  { gaoName: '私人漫游', gaoDesc: '随机漫游电台', gaoCover: 'images/gao_cover_edm.webp', gaoHref: 'player.html' },
  { gaoName: '相似歌曲', gaoDesc: '和你口味相近', gaoCover: 'images/gao_cover_rock.webp', gaoHref: 'list.html' },
  { gaoName: '嘻哈说唱日推', gaoDesc: '每日说唱精选', gaoCover: 'images/gao_cover_rap.webp', gaoHref: 'list.html?genre=' + encodeURIComponent('说唱') },
  { gaoName: '每日播客', gaoDesc: '通勤路上的声音', gaoCover: 'images/gao_cover_commute.webp', gaoHref: 'ai-playlist.html' }
];

const gaoPcActivities = [
  { gaoCover: 'images/gao_banner_01.jpg', gaoTag: '新歌首发', gaoHref: 'list.html?playlist=4' },
  { gaoCover: 'images/gao_banner_02.jpg', gaoTag: '新歌首发', gaoHref: 'list.html?playlist=3' },
  { gaoCover: 'images/gao_banner_03.jpg', gaoTag: '新歌首发', gaoHref: 'list.html?playlist=1' },
  { gaoCover: 'images/gao_banner_04.webp', gaoTag: '新歌首发', gaoHref: 'list.html?playlist=7' }
];

const gaoPcRankDefs = [
  { gaoTitle: '飙升榜', gaoUpdate: '刚刚更新', gaoPick: (gaoSongs) => gaoPcSortBy(gaoSongs, 'popularity', true).slice(0, 3) },
  { gaoTitle: '新歌榜', gaoUpdate: '每天更新', gaoPick: (gaoSongs) => gaoPcSortBy(gaoSongs, 'year', true).slice(0, 3) },
  { gaoTitle: '热歌榜', gaoUpdate: '每天更新', gaoPick: (gaoSongs) => gaoPcSortBy(gaoSongs, 'popularity', true).slice(3, 6) },
  { gaoTitle: '原创榜', gaoUpdate: '刚刚更新', gaoPick: (gaoSongs) => gaoPcShuffle(gaoSongs).slice(0, 3) },
  { gaoTitle: '数字专辑畅销榜', gaoUpdate: '每天更新', gaoPick: (gaoSongs) => gaoSongs.filter((gaoSong) => gaoSong.language === '华语').slice(0, 3) },
  { gaoTitle: '歌曲畅销指数榜', gaoUpdate: '每天更新', gaoPick: (gaoSongs) => gaoPcSortBy(gaoSongs, 'popularity', false).slice(0, 3) }
];

const gaoPcRadarTitles = ['私人雷达', '日出时让悲伤终结', '夜行电台', '通勤能量站', '睡眠白噪音', '写代码专用', '通勤电子', '午后爵士', '城市漫游', '周末民谣'];

/* ============ 全局状态 ============ */
const gaoPcState = {
  gaoPlaylists: [],
  gaoSongs: [],
  gaoPlaylistOffset: 0,
  gaoHeartSongs: []
};

/* ============ 工具 ============ */
function gaoPcCover(gaoItem) {
  if (!gaoItem) return 'images/gao_cover_pop.webp';
  return gaoItem.cover || gaoGenreCover[gaoItem.genre] || gaoGenreCover[gaoItem.category] || 'images/gao_cover_pop.webp';
}

function gaoPcSortBy(gaoSongs, gaoKey, gaoDesc) {
  return gaoSongs.slice().sort((gaoA, gaoB) => {
    const gaoDiff = (Number(gaoB[gaoKey]) || 0) - (Number(gaoA[gaoKey]) || 0);
    return gaoDesc ? gaoDiff : -gaoDiff;
  });
}

/* 稳定随机：每次页面加载结果一致，避免刷新后榜单跳动 */
function gaoPcShuffle(gaoList) {
  return gaoList.slice().sort((gaoA, gaoB) => (gaoA.id * 37 % 41) - (gaoB.id * 37 % 41));
}

/* 循环取满 N 条，数据不足时重复使用 */
function gaoPcCycle(gaoList, gaoCount) {
  if (!gaoList.length) return [];
  const gaoResult = [];
  for (let gaoI = 0; gaoI < gaoCount; gaoI++) gaoResult.push(gaoList[gaoI % gaoList.length]);
  return gaoResult;
}

function gaoPcPlayAttrs(gaoSong) {
  return ' data-gao-play="1" data-gao-play-id="' + gaoSong.id + '"' +
    ' data-gao-play-title="' + gaoEscape(gaoSong.title) + '"' +
    ' data-gao-play-artist="' + gaoEscape(gaoSong.artist) + '"' +
    ' data-gao-play-cover="' + gaoEscape(gaoPcCover(gaoSong)) + '"' +
    ' data-gao-play-genre="' + gaoEscape(gaoSong.genre || '') + '"';
}

/* ============ 1. 每日推荐（7 张竖卡） ============ */
function gaoPcRenderDaily() {
  const gaoBox = document.getElementById('gao_pc_daily');
  if (!gaoBox) return;
  gaoBox.innerHTML = gaoPcDailyCards.map((gaoCard) =>
    '<a class="gao_pc_daily_card" href="' + gaoCard.gaoHref + '">' +
    '  <img class="gao_pc_daily_cover" src="' + gaoCard.gaoCover + '" alt="' + gaoEscape(gaoCard.gaoName) + '">' +
    '  <span class="gao_pc_daily_shade"></span>' +
    '  <span class="gao_pc_daily_text">' +
    '    <span class="gao_pc_daily_name">' + gaoEscape(gaoCard.gaoName) + '</span>' +
    '    <span class="gao_pc_daily_desc">' + gaoEscape(gaoCard.gaoDesc) + '</span>' +
    '  </span>' +
    '</a>'
  ).join('');
}

/* ============ 侧边栏歌单 ============ */
function gaoPcSubItem(gaoPlaylist) {
  return '' +
    '<a class="gao_pc_sub" href="list.html?playlist=' + gaoPlaylist.id + '" title="' + gaoEscape(gaoPlaylist.name) + '">' +
    '  <img class="gao_pc_sub_cover" src="' + gaoEscape(gaoPcCover(gaoPlaylist)) + '" alt="' + gaoEscape(gaoPlaylist.name) + '">' +
    '  <span class="gao_pc_sub_name">' + gaoEscape(gaoPlaylist.name) + '</span>' +
    '</a>';
}

function gaoPcRenderSidebar(gaoPlaylists) {
  const gaoMine = document.getElementById('gao_pc_my_playlists');
  const gaoFav = document.getElementById('gao_pc_fav_playlists');
  const gaoMineList = gaoPlaylists.slice(0, 3);
  const gaoFavList = gaoPlaylists.slice(3, 6);
  if (gaoMine) {
    gaoMine.innerHTML = gaoMineList.length ? gaoMineList.map(gaoPcSubItem).join('')
      : '<div class="gao_pc_group_tip">暂无歌单</div>';
  }
  if (gaoFav) {
    gaoFav.innerHTML = gaoFavList.length ? gaoFavList.map(gaoPcSubItem).join('')
      : '<div class="gao_pc_group_tip">暂无收藏</div>';
  }
}

/* ============ 2 / 7. 歌单竖卡（10 张一行） ============ */
function gaoPcPlaylistCard(gaoPlaylist, gaoTitle) {
  const gaoHref = 'list.html?playlist=' + gaoPlaylist.id;
  return '' +
    '<div class="gao_pc_pcard">' +
    '  <a class="gao_pc_pcover" href="' + gaoHref + '" aria-label="打开歌单 ' + gaoEscape(gaoTitle) + '">' +
    '    <img src="' + gaoEscape(gaoPcCover(gaoPlaylist)) + '" alt="' + gaoEscape(gaoTitle) + '封面">' +
    '    <span class="gao_pc_plays">' + gaoIcon('gao-icon-play') + gaoFmtCount(gaoPlaylist.play_count || 0) + '</span>' +
    '  </a>' +
    '  <a class="gao_pc_pname" href="' + gaoHref + '">' + gaoEscape(gaoTitle) + '</a>' +
    '</div>';
}

function gaoPcRenderRecommend(gaoPlaylists) {
  const gaoBox = document.getElementById('gao_pc_recommend');
  if (!gaoBox) return;
  if (!gaoPlaylists.length) {
    gaoBox.innerHTML = gaoEmptyHTML('暂无推荐歌单');
    return;
  }
  const gaoOffset = gaoPcState.gaoPlaylistOffset;
  const gaoOrder = gaoPlaylists.slice(gaoOffset).concat(gaoPlaylists.slice(0, gaoOffset));
  gaoBox.innerHTML = gaoPcCycle(gaoOrder, 10)
    .map((gaoPlaylist) => gaoPcPlaylistCard(gaoPlaylist, gaoPlaylist.name))
    .join('');
}

function gaoPcRenderRadar(gaoPlaylists) {
  const gaoBox = document.getElementById('gao_pc_radar');
  if (!gaoBox) return;
  if (!gaoPlaylists.length) {
    gaoBox.innerHTML = gaoEmptyHTML('暂无雷达歌单');
    return;
  }
  gaoBox.innerHTML = gaoPcCycle(gaoPlaylists, 10).map((gaoPlaylist, gaoIndex) =>
    gaoPcPlaylistCard(gaoPlaylist, gaoPcRadarTitles[gaoIndex % gaoPcRadarTitles.length] + ' · ' + gaoPlaylist.name)
  ).join('');
}

/* ============ 3. 精选活动 ============ */
function gaoPcRenderActivities() {
  const gaoBox = document.getElementById('gao_pc_activities');
  if (!gaoBox) return;
  gaoBox.innerHTML = gaoPcActivities.map((gaoItem) =>
    '<a class="gao_pc_activity" href="' + gaoItem.gaoHref + '">' +
    '  <img src="' + gaoItem.gaoCover + '" alt="精选活动">' +
    '  <span class="gao_pc_activity_tag">' + gaoEscape(gaoItem.gaoTag) + '</span>' +
    '</a>'
  ).join('');
}

/* ============ 4. 榜单精选（2 行 × 3 列） ============ */
function gaoPcRenderRanks(gaoSongs) {
  const gaoBox = document.getElementById('gao_pc_ranks');
  if (!gaoBox) return;
  if (!gaoSongs.length) {
    gaoBox.innerHTML = gaoEmptyHTML('暂无榜单数据');
    return;
  }
  gaoBox.innerHTML = gaoPcRankDefs.map((gaoRank, gaoRankIndex) => {
    const gaoTop = gaoRank.gaoPick(gaoSongs);
    const gaoRows = gaoTop.map((gaoSong, gaoIndex) =>
      '<a class="gao_pc_rank_row" href="detail.html?id=' + gaoSong.id + '">' +
      '  <span class="gao_pc_rank_no">' + (gaoIndex + 1) + '</span>' +
      '  <span class="gao_pc_rank_name">' + gaoEscape(gaoSong.title) + ' - ' + gaoEscape(gaoSong.artist) + '</span>' +
      (gaoIndex === 0
        ? '<span class="gao_pc_rank_badge">新</span>'
        : '<i class="gao_iconfont gao_iconfont_arrow-right gao_pc_rank_arrow" aria-hidden="true"></i>') +
      '</a>'
    ).join('');
    return '' +
      '<div class="gao_pc_rank">' +
      '  <div class="gao_pc_rank_head">' +
      '    <a class="gao_pc_rank_title" href="list.html">' + gaoEscape(gaoRank.gaoTitle) + '</a>' +
      '    <span class="gao_pc_rank_update">' + gaoEscape(gaoRank.gaoUpdate) + '</span>' +
      '  </div>' +
      '  <div class="gao_pc_rank_rows">' + (gaoRows || '<div class="gao_pc_rank_empty">暂无歌曲</div>') + '</div>' +
      '  <span class="gao_pc_rank_index">0' + (gaoRankIndex + 1) + '</span>' +
      '</div>';
  }).join('');
}

/* ============ 5. 最近常听 ============ */
function gaoPcRenderRecent(gaoPlaylists) {
  const gaoBox = document.getElementById('gao_pc_recent');
  if (!gaoBox) return;
  const gaoList = gaoPlaylists.slice(0, 4);
  if (!gaoList.length) {
    gaoBox.innerHTML = gaoEmptyHTML('暂无播放记录');
    return;
  }
  gaoBox.innerHTML = gaoList.map((gaoPlaylist) => {
    const gaoHref = 'list.html?playlist=' + gaoPlaylist.id;
    return '' +
      '<a class="gao_pc_rcard" href="' + gaoHref + '">' +
      '  <span class="gao_pc_rcover">' +
      '    <img src="' + gaoEscape(gaoPcCover(gaoPlaylist)) + '" alt="' + gaoEscape(gaoPlaylist.name) + '封面">' +
      '    <span class="gao_pc_plays">' + gaoIcon('gao-icon-play') + gaoFmtCount(gaoPlaylist.play_count || 0) + '</span>' +
      '  </span>' +
      '  <span class="gao_pc_rname">' + gaoEscape(gaoPlaylist.name) + '</span>' +
      '</a>';
  }).join('');
}

/* ============ 紧凑歌曲行（第 6 / 8 / 9 区块共用） ============ */
function gaoPcSongRow(gaoSong, gaoTag) {
  return '' +
    '<div class="gao_pc_row">' +
    '  <a class="gao_pc_row_link" href="detail.html?id=' + gaoSong.id + '">' +
    '    <img class="gao_pc_row_cover" src="' + gaoEscape(gaoPcCover(gaoSong)) + '" alt="' + gaoEscape(gaoSong.title) + '封面">' +
    '    <span class="gao_pc_row_name">' + gaoEscape(gaoSong.title) + '</span>' +
    '    <span class="gao_pc_row_artist">' + gaoEscape(gaoSong.artist) + '</span>' +
    (gaoTag ? '<span class="gao_pc_row_tag">' + gaoEscape(gaoTag) + '</span>' : '') +
    '  </a>' +
    '  <button class="gao_pc_row_play" type="button" aria-label="播放 ' + gaoEscape(gaoSong.title) + '"' +
    gaoPcPlayAttrs(gaoSong) + '>' + gaoIcon('gao-icon-play') + '</button>' +
    '</div>';
}

function gaoPcPlaceholderRow() {
  return '' +
    '<a class="gao_pc_row gao_pc_row_ghost" href="login.html">' +
    '  <span class="gao_pc_row_link">' +
    '    <span class="gao_pc_row_cover gao_pc_row_cover_ghost"></span>' +
    '    <span class="gao_pc_row_name gao_pc_row_ghost_text">登录后查看</span>' +
    '    <span class="gao_pc_row_artist">未登录</span>' +
    '  </span>' +
    '</a>';
}

/* ============ 6. 红心歌曲和相似推荐 ============ */
function gaoPcRenderHeart(gaoSongs) {
  const gaoBox = document.getElementById('gao_pc_heart');
  const gaoUser = gaoStorage.gaoGetUser();
  if (!gaoBox) return;
  if (!gaoUser) {
    gaoBox.innerHTML = gaoPcCycle([gaoPcPlaceholderRow()], 9).join('');
    gaoPcState.gaoHeartSongs = [];
    return;
  }
  const gaoList = gaoPcCycle(gaoPcState.gaoHeartSongs.length ? gaoPcState.gaoHeartSongs : gaoSongs, 9);
  gaoBox.innerHTML = gaoList.length
    ? gaoList.map((gaoSong) => gaoPcSongRow(gaoSong, '红心')).join('')
    : gaoEmptyHTML('暂无推荐');
}

/* 登录后拉取「我的收藏 + 相似推荐」，失败回退热门歌曲 */
async function gaoPcLoadHeart(gaoSongs) {
  const gaoUser = gaoStorage.gaoGetUser();
  if (!gaoUser) {
    gaoPcRenderHeart(gaoSongs);
    return;
  }
  const gaoMap = {};
  gaoSongs.forEach((gaoSong) => { gaoMap[gaoSong.id] = gaoSong; });

  let gaoMerged = [];
  try {
    const [gaoLikeRes, gaoSimRes] = await Promise.all([
      gaoGet('/api/like/mine', { gaoSilent401: true }),
      gaoGet('/api/recommend/similar', { gaoSilent401: true })
    ]);
    if (gaoLikeRes.code === 0) gaoMerged = gaoMerged.concat(gaoLikeRes.data.list || []);
    if (gaoSimRes.code === 0) gaoMerged = gaoMerged.concat(gaoSimRes.data.list || []);
    if (gaoLikeRes.code !== 0) console.error('[gao home] 我的收藏加载失败：', gaoLikeRes.msg);
    if (gaoSimRes.code !== 0) console.error('[gao home] 相似推荐加载失败：', gaoSimRes.msg);
  } catch (gaoError) {
    console.error('[gao home] 收藏/推荐请求异常：', gaoError);
  }

  const gaoSeen = {};
  const gaoResult = [];
  gaoMerged.forEach((gaoItem) => {
    if (!gaoItem || gaoSeen[gaoItem.id]) return;
    gaoSeen[gaoItem.id] = true;
    gaoResult.push(gaoMap[gaoItem.id] || gaoItem);
  });

  gaoSongs.forEach((gaoSong) => {
    if (gaoResult.length >= 9) return;
    if (gaoSeen[gaoSong.id]) return;
    gaoSeen[gaoSong.id] = true;
    gaoResult.push(gaoSong);
  });

  gaoPcState.gaoHeartSongs = gaoResult.slice(0, 9);
  gaoPcRenderHeart(gaoSongs);
}

/* ============ 8. 黑胶 VIP 专享 ============ */
function gaoPcRenderVip(gaoSongs) {
  const gaoBox = document.getElementById('gao_pc_vip');
  if (!gaoBox) return;
  const gaoList = gaoPcCycle(gaoPcSortBy(gaoSongs, 'year', true), 9);
  gaoBox.innerHTML = gaoList.length
    ? gaoList.map((gaoSong) => gaoPcSongRow(gaoSong, '黑胶VIP')).join('')
    : gaoEmptyHTML('暂无歌曲');
}

/* ============ 9. 这些说唱好带感 ============ */
function gaoPcRenderRap(gaoSongs) {
  const gaoBox = document.getElementById('gao_pc_rap');
  if (!gaoBox) return;
  const gaoRap = gaoSongs.filter((gaoSong) => gaoSong.genre === '说唱');
  const gaoList = gaoPcCycle(gaoRap.length ? gaoRap : gaoSongs, 9);
  gaoBox.innerHTML = gaoList.length
    ? gaoList.map((gaoSong) => gaoPcSongRow(gaoSong, gaoSong.genre)).join('')
    : gaoEmptyHTML('暂无说唱歌曲');
}

/* ============ 10. 每天听点儿好音乐（3 列 × 4 行） ============ */
function gaoPcRenderEveryday(gaoPlaylists, gaoSongs) {
  const gaoBox = document.getElementById('gao_pc_everyday');
  if (!gaoBox) return;
  if (!gaoPlaylists.length && !gaoSongs.length) {
    gaoBox.innerHTML = gaoEmptyHTML('暂无内容');
    return;
  }

  const gaoCards = [];
  for (let gaoI = 0; gaoI < 12; gaoI++) {
    const gaoPlaylist = gaoPlaylists.length ? gaoPlaylists[gaoI % gaoPlaylists.length] : null;
    const gaoSong = gaoSongs.length ? gaoSongs[(gaoI * 3) % gaoSongs.length] : null;
    const gaoCount = gaoPlaylist
      ? (gaoSongs.filter((gaoItem) => gaoItem.playlist_id === gaoPlaylist.id).length || 10)
      : 12;
    const gaoTitle = gaoPlaylist ? gaoPlaylist.name : (gaoSong ? gaoSong.title : '精选歌单');
    const gaoHref = gaoPlaylist ? 'list.html?playlist=' + gaoPlaylist.id : 'list.html';
    const gaoCover = gaoPlaylist ? gaoPcCover(gaoPlaylist) : gaoPcCover(gaoSong);
    const gaoDesc = gaoSong ? '包含《' + gaoSong.title + '》等 ' + gaoCount + ' 首歌曲' : '精选好音乐';
    gaoCards.push(
      '<a class="gao_pc_dcard" href="' + gaoHref + '">' +
      '  <img class="gao_pc_dcard_cover" src="' + gaoEscape(gaoCover) + '" alt="' + gaoEscape(gaoTitle) + '">' +
      '  <span class="gao_pc_dcard_text">' +
      '    <span class="gao_pc_dcard_title">' + gaoEscape(gaoTitle) + '</span>' +
      '    <span class="gao_pc_dcard_desc">' + gaoEscape(gaoDesc) + '</span>' +
      '  </span>' +
      '</a>'
    );
  }
  gaoBox.innerHTML = gaoCards.join('');
}

/* ============ PC 播放条改造（复用 gao_common 播放逻辑） ============ */
function gaoPcSyncPlayer() {
  const gaoSong = gaoPlayerState.gaoSong;
  const gaoTitleEl = document.getElementById('gao_player_title');
  const gaoArtistEl = document.getElementById('gao_pc_player_artist');
  if (!gaoSong) return;
  if (gaoTitleEl) gaoTitleEl.textContent = gaoSong.title || '选择一首歌开始播放';
  if (gaoArtistEl) gaoArtistEl.textContent = gaoSong.artist || '未知歌手';
}

function gaoPcStepSong(gaoDir) {
  const gaoQueue = gaoPcState.gaoSongs;
  if (!gaoQueue.length) return;
  const gaoCurrent = gaoPlayerState.gaoSong;
  let gaoIndex = gaoCurrent ? gaoQueue.findIndex((gaoSong) => gaoSong.id === gaoCurrent.id) : -1;
  if (gaoIndex < 0) gaoIndex = gaoDir > 0 ? -1 : 0;
  const gaoNext = gaoQueue[(gaoIndex + gaoDir + gaoQueue.length) % gaoQueue.length];
  gaoPlayerPlay({
    id: gaoNext.id,
    title: gaoNext.title,
    artist: gaoNext.artist,
    genre: gaoNext.genre,
    cover: gaoPcCover(gaoNext)
  });
  gaoPcSyncPlayer();
}

function gaoPcSetupPlayer() {
  const gaoBar = document.getElementById('gao_player');
  if (!gaoBar) return;

  gaoBar.classList.add('gao_pc_player');
  gaoBar.innerHTML = '' +
    '<div class="gao_pc_pl_left">' +
    '  <a class="gao_pc_pl_cover_link" href="player.html" aria-label="打开全屏播放页">' +
    '    <img class="gao_pc_pl_cover" id="gao_player_cover" src="images/gao_cover_pop.webp" alt="当前歌曲封面">' +
    '  </a>' +
    '  <a class="gao_pc_pl_text" href="player.html">' +
    '    <span class="gao_pc_pl_title" id="gao_player_title">选择一首歌开始播放</span>' +
    '    <span class="gao_pc_pl_artist" id="gao_pc_player_artist">云音乐</span>' +
    '  </a>' +
    '  <button class="gao_pc_pl_like" id="gao_pc_player_like" type="button" aria-label="收藏当前歌曲">' +
    gaoIcon('gao-icon-heart') + '</button>' +
    '</div>' +
    '<div class="gao_pc_pl_center">' +
    '  <button class="gao_pc_pl_step" id="gao_pc_prev" type="button" aria-label="上一首">' + gaoIcon('gao-icon-back') + '</button>' +
    '  <button class="gao_pc_pl_play" id="gao_player_btn" type="button" aria-label="播放或暂停">' +
    '    <i class="gao_iconfont gao_iconfont_play" id="gao_player_icon" aria-hidden="true"></i></button>' +
    '  <button class="gao_pc_pl_step" id="gao_pc_next" type="button" aria-label="下一首">' + gaoIcon('gao-icon-arrow-right') + '</button>' +
    '</div>' +
    '<div class="gao_pc_pl_right">' +
    '  <button class="gao_pc_pl_icon" id="gao_pc_mute" type="button" aria-label="音量">' + gaoIcon('gao-icon-music') + '</button>' +
    '  <input class="gao_pc_pl_volume" id="gao_pc_volume" type="range" min="0" max="100" value="60" aria-label="音量">' +
    '  <span class="gao_pc_pl_split"></span>' +
    '  <a class="gao_pc_pl_icon" href="player.html" aria-label="播放队列">' + gaoIcon('gao-icon-list') + '</a>' +
    '  <a class="gao_pc_pl_icon" href="player.html" aria-label="全屏播放器">' + gaoIcon('gao-icon-chart') + '</a>' +
    '</div>';

  /* 播放/暂停：原有按钮已被替换，重新绑定公共逻辑 */
  const gaoPlayBtn = document.getElementById('gao_player_btn');
  if (gaoPlayBtn) gaoPlayBtn.addEventListener('click', () => { gaoPlayerToggle(); gaoPcSyncPlayer(); });

  const gaoPrev = document.getElementById('gao_pc_prev');
  if (gaoPrev) gaoPrev.addEventListener('click', () => gaoPcStepSong(-1));
  const gaoNext = document.getElementById('gao_pc_next');
  if (gaoNext) gaoNext.addEventListener('click', () => gaoPcStepSong(1));

  const gaoLike = document.getElementById('gao_pc_player_like');
  if (gaoLike) gaoLike.addEventListener('click', () => gaoLike.classList.toggle('gao_pc_pl_like_on'));

  const gaoVolume = document.getElementById('gao_pc_volume');
  if (gaoVolume) {
    const gaoSyncVolume = () => gaoVolume.style.setProperty('--gao_pc_vol', gaoVolume.value + '%');
    gaoVolume.addEventListener('input', gaoSyncVolume);
    const gaoMute = document.getElementById('gao_pc_mute');
    if (gaoMute) gaoMute.addEventListener('click', () => {
      gaoVolume.value = gaoVolume.value === '0' ? '60' : '0';
      gaoSyncVolume();
    });
    gaoSyncVolume();
  }

  gaoPlayerRender();
  gaoPcSyncPlayer();

  /* 列表里的播放按钮由公共逻辑播放，这里补充艺术家行文案同步 */
  document.addEventListener('click', (gaoEvent) => {
    if (!gaoEvent.target.closest('[data-gao-play]')) return;
    setTimeout(gaoPcSyncPlayer, 0);
  });
}

/* ============ 数据加载 ============ */
async function gaoPcLoadData() {
  const [gaoPlaylistRes, gaoSongRes] = await Promise.all([
    gaoGet('/api/playlist/list'),
    gaoGet('/api/song/list?page=1&size=50')
  ]);

  const gaoPlaylists = (gaoPlaylistRes.code === 0 && gaoPlaylistRes.data && gaoPlaylistRes.data.list) ? gaoPlaylistRes.data.list : [];
  if (gaoPlaylistRes.code !== 0) console.error('[gao home] 歌单加载失败：', gaoPlaylistRes.msg);

  const gaoSongs = (gaoSongRes.code === 0 && gaoSongRes.data && gaoSongRes.data.list) ? gaoSongRes.data.list : [];
  if (gaoSongRes.code !== 0) console.error('[gao home] 歌曲加载失败：', gaoSongRes.msg);

  gaoPcState.gaoPlaylists = gaoPlaylists;
  gaoPcState.gaoSongs = gaoSongs;

  gaoPcRenderSidebar(gaoPlaylists);
  gaoPcRenderRecommend(gaoPlaylists);
  gaoPcRenderRanks(gaoSongs);
  gaoPcRenderRecent(gaoPlaylists);
  gaoPcRenderRadar(gaoPlaylists);
  gaoPcRenderVip(gaoSongs);
  gaoPcRenderRap(gaoSongs);
  gaoPcRenderEveryday(gaoPlaylists, gaoSongs);
  gaoPcLoadHeart(gaoSongs);

  if (gaoSongs.length && !gaoPlayerState.gaoSong) {
    gaoPlayerSet({
      id: gaoSongs[0].id,
      title: gaoSongs[0].title,
      artist: gaoSongs[0].artist,
      genre: gaoSongs[0].genre,
      cover: gaoPcCover(gaoSongs[0])
    });
    gaoPcSyncPlayer();
  }
}

/* ============ 交互 ============ */
function gaoPcInitActions() {
  const gaoRefresh = document.getElementById('gao_pc_refresh');
  if (gaoRefresh) {
    gaoRefresh.addEventListener('click', () => {
      const gaoTotal = gaoPcState.gaoPlaylists.length || 1;
      gaoPcState.gaoPlaylistOffset = (gaoPcState.gaoPlaylistOffset + 3) % gaoTotal;
      gaoPcRenderRecommend(gaoPcState.gaoPlaylists);
    });
  }

  const gaoAdd = document.getElementById('gao_pc_add');
  if (gaoAdd) gaoAdd.addEventListener('click', () => gaoToast('创建歌单请前往「我的音乐」'));

  const gaoTheme = document.getElementById('gao_pc_theme');
  if (gaoTheme) gaoTheme.addEventListener('click', () => gaoToast('主题皮肤敬请期待'));

  const gaoHeartPlay = document.getElementById('gao_pc_heart_play');
  if (gaoHeartPlay) {
    gaoHeartPlay.addEventListener('click', () => {
      const gaoList = gaoPcState.gaoHeartSongs.length ? gaoPcState.gaoHeartSongs : gaoPcState.gaoSongs;
      if (!gaoList.length) {
        gaoToast('暂无可播放的歌曲');
        return;
      }
      const gaoFirst = gaoList[0];
      gaoPlayerPlay({
        id: gaoFirst.id,
        title: gaoFirst.title,
        artist: gaoFirst.artist,
        genre: gaoFirst.genre,
        cover: gaoPcCover(gaoFirst)
      });
      gaoPcSyncPlayer();
    });
  }

  const gaoSearch = document.getElementById('gao_pc_search');
  if (gaoSearch) {
    gaoSearch.addEventListener('submit', (gaoEvent) => {
      const gaoInput = document.getElementById('gao_pc_search_input');
      const gaoKw = gaoInput ? gaoInput.value.trim() : '';
      gaoEvent.preventDefault();
      location.href = 'search.html' + (gaoKw ? '?kw=' + encodeURIComponent(gaoKw) : '');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  gaoPcRenderDaily();
  gaoPcRenderActivities();
  gaoPcSetupPlayer();
  gaoPcInitActions();
  gaoPcLoadData();
});
