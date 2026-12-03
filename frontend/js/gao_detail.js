/**
 * 文件名：gao_detail.js
 * 功能：URL 传参加载歌曲详情、收藏交互、歌词与相关推荐渲染
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
let gaoCurrentSong = null;
let gaoPlaying = false;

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
    '</section>';

  document.getElementById('gao_play_btn').addEventListener('click', () => {
    gaoPlaying = !gaoPlaying;
    document.getElementById('gao_play_text').textContent = gaoPlaying ? '暂停' : '播放';
    document.getElementById('gao_play_btn').innerHTML =
      gaoIcon(gaoPlaying ? 'gao-icon-pause' : 'gao-icon-play') +
      '<span id="gao_play_text">' + (gaoPlaying ? '暂停' : '播放') + '</span>';
    gaoToast(gaoPlaying ? '模拟播放：课程项目不含真实音频' : '已暂停');
  });

  document.getElementById('gao_like_btn').addEventListener('click', gaoToggleLike);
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
