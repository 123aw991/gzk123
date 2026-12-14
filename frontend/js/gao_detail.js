/**
 * 文件名：gao_detail.js
 * 功能：URL 传参加载歌曲详情、收藏交互、歌词与相关推荐渲染
 *       2026-12-14 新增：歌曲评论区（列表 / 加载更多 / 发表 / 删除）、歌词逐行高亮
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 */
let gaoCurrentSong = null;
let gaoPlaying = false;

const gaoCommentPageSize = 5;
let gaoCommentPage = 1;
let gaoCommentTotal = 0;
let gaoLyricTimer = null;
let gaoLyricElapsed = 0;
let gaoLyricIndex = -1;

/* 相对时间：刚刚 / x 分钟前 / x 小时前 / x 天前 / 日期 */
function gaoFmtTime(gaoTime) {
  const gaoDate = new Date(String(gaoTime || '').replace(/-/g, '/'));
  if (isNaN(gaoDate.getTime())) return String(gaoTime || '');
  const gaoDiff = Date.now() - gaoDate.getTime();
  if (gaoDiff < 0) return String(gaoTime).slice(0, 16);
  if (gaoDiff < 60000) return '刚刚';
  if (gaoDiff < 3600000) return Math.floor(gaoDiff / 60000) + ' 分钟前';
  if (gaoDiff < 86400000) return Math.floor(gaoDiff / 3600000) + ' 小时前';
  if (gaoDiff < 7 * 86400000) return Math.floor(gaoDiff / 86400000) + ' 天前';
  return String(gaoTime).slice(0, 10);
}

/* ---------------- 评论区 ---------------- */
function gaoCommentHTML(gaoItem) {
  const gaoUser = gaoStorage.gaoGetUser();
  const gaoIsMine = gaoUser && Number(gaoUser.id) === Number(gaoItem.userId);
  return '' +
    '<div class="gao_comment_item" data-gao-comment-id="' + gaoItem.id + '">' +
    '  <img class="gao_comment_avatar" src="' + gaoEscape(gaoItem.avatar || 'images/gao_avatar.webp') + '"' +
    ' alt="' + gaoEscape(gaoItem.nickname || '听众') + '的头像"' +
    ' onerror="this.onerror=null;this.src=\'images/gao_avatar.webp\';">' +
    '  <div class="gao_comment_body">' +
    '    <div class="gao_comment_head">' +
    '      <span class="gao_comment_name">' + gaoEscape(gaoItem.nickname || '匿名听众') + '</span>' +
    '      <span class="gao_comment_time">' + gaoEscape(gaoFmtTime(gaoItem.createdAt)) + '</span>' +
    (gaoIsMine
      ? '      <button class="gao_comment_del" type="button" data-gao-comment-del="' + gaoItem.id + '">删除</button>'
      : '') +
    '    </div>' +
    '    <div class="gao_comment_text">' + gaoEscape(gaoItem.content) + '</div>' +
    '  </div>' +
    '</div>';
}

function gaoCommentEditorHTML() {
  if (!gaoStorage.gaoGetToken()) {
    return '<a class="gao_comment_login" href="login.html?from=' +
      encodeURIComponent(location.href) + '">登录后可发表评论</a>';
  }
  return '' +
    '<div class="gao_comment_editor">' +
    '  <textarea class="gao_comment_input" id="gao_comment_input" maxlength="300" rows="3"' +
    ' placeholder="说点什么吧，友善的评论更容易被听见…"></textarea>' +
    '  <div class="gao_comment_editor_bar">' +
    '    <span class="gao_comment_meta"><span id="gao_comment_len">0</span>/300</span>' +
    '    <button class="gao_comment_submit" id="gao_comment_submit" type="button">发表</button>' +
    '  </div>' +
    '</div>';
}

async function gaoLoadComments() {
  const gaoBox = document.getElementById('gao_comment_list');
  if (!gaoBox || !gaoCurrentSong) return;
  if (gaoCommentPage === 1) gaoBox.innerHTML = gaoLoadingHTML('评论加载中…');

  const gaoResult = await gaoGet('/api/comment/list?songId=' + encodeURIComponent(gaoCurrentSong.id) +
    '&page=' + gaoCommentPage + '&size=' + gaoCommentPageSize, { gaoSilent401: true });

  if (gaoResult.code !== 0) {
    if (gaoCommentPage === 1) gaoBox.innerHTML = gaoEmptyHTML(gaoResult.msg || '评论加载失败');
    return;
  }

  const gaoData = gaoResult.data;
  gaoCommentTotal = gaoData.total;
  document.getElementById('gao_comment_count').textContent = gaoCommentTotal;

  const gaoHtml = (gaoData.list || []).map((gaoItem) => gaoCommentHTML(gaoItem)).join('');
  if (gaoCommentPage === 1) {
    gaoBox.innerHTML = gaoHtml || gaoEmptyHTML('还没有评论，来说第一句吧');
  } else if (gaoHtml) {
    gaoBox.insertAdjacentHTML('beforeend', gaoHtml);
  }

  const gaoMore = document.getElementById('gao_comment_more');
  if (gaoMore) {
    gaoMore.hidden = !gaoData.hasMore;
    gaoMore.textContent = '加载更多评论';
  }
}

async function gaoSubmitComment() {
  const gaoInput = document.getElementById('gao_comment_input');
  const gaoSubmit = document.getElementById('gao_comment_submit');
  if (!gaoInput || !gaoSubmit || !gaoCurrentSong) return;

  const gaoContent = gaoInput.value.trim();
  if (!gaoContent) {
    gaoToast('评论内容不能为空');
    return;
  }
  if (gaoContent.length > 300) {
    gaoToast('评论内容不能超过 300 字');
    return;
  }

  gaoSubmit.disabled = true;
  const gaoResult = await gaoPost('/api/comment', { songId: gaoCurrentSong.id, content: gaoContent });
  gaoSubmit.disabled = false;

  if (gaoResult.code !== 0) {
    gaoToast(gaoResult.msg || '评论发表失败');
    return;
  }

  gaoInput.value = '';
  const gaoLen = document.getElementById('gao_comment_len');
  if (gaoLen) gaoLen.textContent = '0';

  const gaoBox = document.getElementById('gao_comment_list');
  const gaoEmpty = gaoBox.querySelector('.gao_empty');
  if (gaoEmpty) gaoBox.innerHTML = '';
  gaoBox.insertAdjacentHTML('afterbegin', gaoCommentHTML(gaoResult.data));

  gaoCommentTotal += 1;
  document.getElementById('gao_comment_count').textContent = gaoCommentTotal;
  gaoToast(gaoResult.msg || '评论发表成功');
}

async function gaoDeleteComment(gaoId) {
  const gaoResult = await gaoDel('/api/comment/' + gaoId);
  if (gaoResult.code !== 0) {
    gaoToast(gaoResult.msg || '删除失败');
    return;
  }
  const gaoItem = document.querySelector('[data-gao-comment-id="' + gaoId + '"]');
  if (gaoItem) gaoItem.remove();
  gaoCommentTotal = Math.max(0, gaoCommentTotal - 1);
  document.getElementById('gao_comment_count').textContent = gaoCommentTotal;
  gaoToast(gaoResult.msg || '评论已删除');
}

function gaoBindComment() {
  const gaoEditor = document.getElementById('gao_comment_editor');
  if (gaoEditor) gaoEditor.innerHTML = gaoCommentEditorHTML();

  const gaoSubmit = document.getElementById('gao_comment_submit');
  const gaoInput = document.getElementById('gao_comment_input');
  const gaoLen = document.getElementById('gao_comment_len');
  if (gaoInput && gaoLen) {
    gaoInput.addEventListener('input', () => {
      gaoLen.textContent = String(gaoInput.value.length);
    });
  }
  if (gaoSubmit) gaoSubmit.addEventListener('click', gaoSubmitComment);

  const gaoMore = document.getElementById('gao_comment_more');
  if (gaoMore) {
    gaoMore.addEventListener('click', () => {
      gaoCommentPage += 1;
      gaoLoadComments();
    });
  }

  const gaoBox = document.getElementById('gao_comment_list');
  if (gaoBox) {
    gaoBox.addEventListener('click', (gaoEvent) => {
      const gaoDelBtn = gaoEvent.target.closest('[data-gao-comment-del]');
      if (!gaoDelBtn) return;
      gaoDeleteComment(Number(gaoDelBtn.dataset.gaoCommentDel));
    });
  }
}

/* ---------------- 歌词逐行高亮 ---------------- */
function gaoLyricReset() {
  gaoLyricElapsed = 0;
  gaoLyricIndex = -1;
  document.querySelectorAll('.gao_lyric_line').forEach((gaoEl) => {
    gaoEl.classList.remove('gao_lyric_active');
  });
}

function gaoLyricTick() {
  const gaoLines = document.querySelectorAll('.gao_lyric_line');
  if (!gaoCurrentSong || !gaoLines.length) return;

  const gaoIsThisSong = gaoPlayerState.gaoSong &&
    String(gaoPlayerState.gaoSong.id) === String(gaoCurrentSong.id);
  if (!gaoIsThisSong || !gaoPlayerState.gaoPlaying) {
    if (!gaoIsThisSong) gaoLyricReset();
    return;
  }

  /* 课程项目无真实音频：按 4 秒一行的估算进度推进 */
  gaoLyricElapsed += 1;
  const gaoNextIndex = Math.min(gaoLines.length - 1, Math.floor(gaoLyricElapsed / 4));
  if (gaoNextIndex === gaoLyricIndex) return;

  gaoLyricIndex = gaoNextIndex;
  gaoLines.forEach((gaoEl, gaoIndex) => {
    gaoEl.classList.toggle('gao_lyric_active', gaoIndex === gaoLyricIndex);
  });
  const gaoActive = gaoLines[gaoLyricIndex];
  if (gaoActive && gaoActive.scrollIntoView) {
    gaoActive.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
}

function gaoInitLyricHighlight() {
  if (gaoLyricTimer) clearInterval(gaoLyricTimer);
  gaoLyricTimer = setInterval(gaoLyricTick, 1000);
}

/* ---------------- 详情渲染 ---------------- */
function gaoRenderDetail(gaoSong) {
  const gaoMain = document.getElementById('gao_detail_main');
  const gaoTags = []
    .concat(String(gaoSong.genre || '').split(','))
    .concat(String(gaoSong.mood_tags || '').split(','))
    .concat(String(gaoSong.scene_tags || '').split(','))
    .filter((gaoItem) => !!gaoItem);

  const gaoLyricLines = String(gaoSong.lyric || '暂无歌词').split('\n').map((gaoLine) => {
    const gaoStrong = gaoLine.indexOf('（副歌）') > -1 || gaoLine.indexOf('《' + gaoSong.title + '》') > -1;
    return '<div class="gao_lyric_line ' + (gaoStrong ? 'gao_lyric_strong' : '') + '">' +
      gaoEscape(gaoLine) + '</div>';
  }).join('');

  gaoMain.innerHTML = '' +
    '<section class="gao_detail_hero gao_fade_up">' +
    '  <img class="gao_detail_hero_bg" src="' + gaoEscape(gaoSong.cover) + '" alt="">' +
    '  <div class="gao_detail_hero_inner">' +
    '    <img class="gao_detail_cover" src="' + gaoEscape(gaoSong.cover) + '" alt="' + gaoEscape(gaoSong.title) + '封面">' +
    '    <div class="gao_detail_info">' +
    '      <div class="gao_detail_title">' + gaoEscape(gaoSong.title) + '</div>' +
    '      <div class="gao_detail_artist">' + gaoEscape(gaoSong.artist) + ' · ' + gaoEscape(gaoSong.language) + ' · ' + gaoEscape(gaoSong.year) + '</div>' +
    '      <div class="gao_detail_tags">' +
    gaoTags.map((gaoTag) => '<span class="gao_detail_tag">' + gaoEscape(gaoTag) + '</span>').join('') +
    '      </div>' +
    '    </div>' +
    '  </div>' +
    '  <div class="gao_detail_bar">' +
    '    <button type="button" class="gao_detail_play" id="gao_play_btn">' +
    gaoIcon('gao-icon-play') + '<span id="gao_play_text">播放</span></button>' +
    '    <span>热度 ' + gaoFmtCount(gaoSong.popularity) + '</span>' +
    '    <button type="button" class="gao_like_btn ' + (gaoSong.isLiked ? 'gao_like_btn_active' : '') + '" id="gao_like_btn">' +
    gaoIcon('gao-icon-heart') + '<span id="gao_like_text">' + (gaoSong.isLiked ? '已收藏' : '收藏') + ' ' +
    (gaoSong.likeCount || 0) + '</span></button>' +
    '  </div>' +
    '</section>' +

    '<section class="gao_section" style="margin-top:14px;">' +
    '  <div class="gao_section_head">' +
    '    <h2 class="gao_section_title">歌词</h2>' +
    '    <span class="gao_section_more">' + gaoEscape(gaoSong.playlistName || '单曲') + '</span>' +
    '  </div>' +
    '  <div class="gao_lyric">' + gaoLyricLines + '</div>' +
    '</section>' +

    '<section class="gao_section">' +
    '  <div class="gao_section_head">' +
    '    <h2 class="gao_section_title">相关推荐</h2>' +
    '    <a class="gao_section_more" href="list.html?genre=' + encodeURIComponent(gaoSong.genre) + '">更多同流派</a>' +
    '  </div>' +
    '  <div class="gao_song_list">' +
    (gaoSong.related && gaoSong.related.length
      ? gaoSong.related.map((gaoItem) => gaoSongHTML(gaoItem)).join('')
      : gaoEmptyHTML('暂无相关推荐')) +
    '  </div>' +
    '</section>' +

    '<section class="gao_section" id="gao_comment_section">' +
    '  <div class="gao_section_head">' +
    '    <h2 class="gao_section_title">评论 (<span id="gao_comment_count">0</span>)</h2>' +
    '    <span class="gao_section_more">按时间倒序</span>' +
    '  </div>' +
    '  <div class="gao_comment_list" id="gao_comment_list"></div>' +
    '  <button class="gao_comment_more" id="gao_comment_more" type="button" hidden>加载更多评论</button>' +
    '  <div id="gao_comment_editor"></div>' +
    '</section>';

  document.getElementById('gao_play_btn').addEventListener('click', () => {
    const gaoIsCurrent = gaoPlayerState.gaoSong &&
      String(gaoPlayerState.gaoSong.id) === String(gaoCurrentSong.id);
    if (!gaoIsCurrent) {
      gaoPlayerPlay({
        id: gaoCurrentSong.id,
        title: gaoCurrentSong.title,
        artist: gaoCurrentSong.artist,
        cover: gaoCurrentSong.cover,
        genre: gaoCurrentSong.genre
      });
    } else {
      gaoPlayerToggle();
    }

    gaoPlaying = !!gaoPlayerState.gaoPlaying;
    document.getElementById('gao_play_btn').innerHTML =
      gaoIcon(gaoPlaying ? 'gao-icon-pause' : 'gao-icon-play') +
      '<span id="gao_play_text">' + (gaoPlaying ? '暂停' : '播放') + '</span>';
    if (!gaoPlaying) gaoToast('已暂停');
  });

  document.getElementById('gao_like_btn').addEventListener('click', gaoToggleLike);

  gaoBindComment();
  gaoLoadComments();
  gaoInitLyricHighlight();
}

async function gaoToggleLike() {
  if (!gaoStorage.gaoGetToken()) {
    gaoToast('请先登录后再收藏');
    setTimeout(() => { location.href = 'login.html?from=' + encodeURIComponent(location.href); }, 700);
    return;
  }

  const gaoResult = gaoCurrentSong.isLiked
    ? await gaoDel('/api/like/' + gaoCurrentSong.id)
    : await gaoPost('/api/like', { songId: gaoCurrentSong.id });

  if (gaoResult.code !== 0) {
    gaoToast(gaoResult.msg);
    return;
  }

  gaoCurrentSong.isLiked = gaoResult.data.liked;
  gaoCurrentSong.likeCount = gaoResult.data.likeCount;
  const gaoBtn = document.getElementById('gao_like_btn');
  gaoBtn.classList.toggle('gao_like_btn_active', gaoCurrentSong.isLiked);
  document.getElementById('gao_like_text').textContent =
    (gaoCurrentSong.isLiked ? '已收藏' : '收藏') + ' ' + gaoCurrentSong.likeCount;
  gaoToast(gaoResult.msg);
}

async function gaoLoadDetail() {
  const gaoMain = document.getElementById('gao_detail_main');
  const gaoId = gaoQuery('id');

  if (!gaoId) {
    gaoMain.innerHTML = gaoEmptyHTML('缺少歌曲 id，请从列表页进入详情');
    return;
  }

  const gaoResult = await gaoGet('/api/song/detail?id=' + encodeURIComponent(gaoId));
  if (gaoResult.code !== 0) {
    gaoMain.innerHTML = gaoEmptyHTML(gaoResult.msg);
    return;
  }

  gaoCurrentSong = gaoResult.data;
  document.title = '云音乐 · ' + gaoCurrentSong.title;
  gaoRenderDetail(gaoCurrentSong);
}

document.addEventListener('DOMContentLoaded', gaoLoadDetail);
