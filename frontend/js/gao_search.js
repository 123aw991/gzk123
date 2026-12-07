/**
 * 文件名：gao_search.js
 * 功能：关键词搜索、搜索历史本地存储、结果二次过滤
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoHotWords = ['深夜', '治愈', '民谣', '电子', '林晚星', '通勤', '学习', '摇滚'];
const gaoFilterGenres = ['全部', '流行', '民谣', '说唱', '电子', '古风', '摇滚', '爵士'];
const gaoHistoryKey = 'gao_search_history';

let gaoSearchList = [];
let gaoFilterGenre = '全部';

function gaoGetHistory() {
  try {
    return JSON.parse(localStorage.getItem(gaoHistoryKey) || '[]');
  } catch (gaoError) {
    return [];
  }
}

function gaoSaveHistory(gaoWord) {
  const gaoListData = gaoGetHistory().filter((gaoItem) => gaoItem !== gaoWord);
  gaoListData.unshift(gaoWord);
  localStorage.setItem(gaoHistoryKey, JSON.stringify(gaoListData.slice(0, 10)));
  console.log('[gao search] 搜索历史已更新：', gaoListData.slice(0, 10));
}

function gaoRenderHistory() {
  const gaoBox = document.getElementById('gao_history');
  const gaoListData = gaoGetHistory();
  gaoBox.innerHTML = gaoListData.length
    ? gaoListData.map((gaoWord) => '<button type="button" class="gao_chip" data-gao-word="' +
      gaoEscape(gaoWord) + '">' + gaoEscape(gaoWord) + '</button>').join('')
    : '<span class="gao_hint">暂无搜索历史</span>';
}

function gaoRenderFilterChips() {
  const gaoBox = document.getElementById('gao_filter_chips');
  gaoBox.innerHTML = gaoFilterGenres.map((gaoName) =>
    '<button type="button" class="gao_chip ' + (gaoName === gaoFilterGenre ? 'gao_chip_active' : '') +
    '" data-gao-filter="' + gaoName + '">' + gaoName + '</button>'
  ).join('');

  gaoBox.querySelectorAll('[data-gao-filter]').forEach((gaoBtn) => {
    gaoBtn.addEventListener('click', () => {
      gaoFilterGenre = gaoBtn.dataset.gaoFilter;
      gaoRenderFilterChips();
      gaoRenderResult();
    });
  });
}

function gaoRenderResult() {
  const gaoBox = document.getElementById('gao_search_result');
  const gaoFiltered = gaoFilterGenre === '全部'
    ? gaoSearchList
    : gaoSearchList.filter((gaoSong) => gaoSong.genre === gaoFilterGenre);

  document.getElementById('gao_result_summary').textContent =
    '共 ' + gaoSearchList.length + ' 条，当前 ' + gaoFiltered.length + ' 条';

  gaoBox.innerHTML = gaoFiltered.length
    ? gaoFiltered.map((gaoItem) => gaoSongHTML(gaoItem)).join('')
    : gaoEmptyHTML('该分类下没有匹配结果，换个筛选条件试试');
}

async function gaoDoSearch(gaoWord) {
  const gaoKw = String(gaoWord || '').trim();
  if (!gaoKw) {
    gaoToast('请输入搜索关键词');
    return;
  }

  document.getElementById('gao_search_input').value = gaoKw;
  const gaoBox = document.getElementById('gao_search_result');
  gaoBox.innerHTML = gaoLoadingHTML('正在搜索…');

  const gaoResult = await gaoGet('/api/song/search?kw=' + encodeURIComponent(gaoKw) + '&page=1&size=30');
  if (gaoResult.code !== 0) {
    gaoBox.innerHTML = gaoEmptyHTML(gaoResult.msg);
    return;
  }

  gaoSaveHistory(gaoKw);
  gaoRenderHistory();
  gaoSearchList = gaoResult.data.list || [];
  gaoFilterGenre = '全部';
  document.getElementById('gao_filter_section').style.display = gaoSearchList.length ? 'block' : 'none';
  gaoRenderFilterChips();
  gaoRenderResult();
}

document.addEventListener('DOMContentLoaded', () => {
  gaoRenderHistory();
  document.getElementById('gao_hot_words').innerHTML = gaoHotWords.map((gaoWord) =>
    '<button type="button" class="gao_chip" data-gao-word="' + gaoWord + '">' + gaoWord + '</button>'
  ).join('');

  const gaoInput = document.getElementById('gao_search_input');
  const gaoUrlKw = gaoQuery('kw');
  if (gaoUrlKw) {
    gaoDoSearch(gaoUrlKw);
  } else {
    gaoInput.focus();
  }

  document.getElementById('gao_search_btn').addEventListener('click', () => gaoDoSearch(gaoInput.value));
  gaoInput.addEventListener('keydown', (gaoEvent) => {
    if (gaoEvent.key === 'Enter') gaoDoSearch(gaoInput.value);
  });

  document.getElementById('gao_clear_history').addEventListener('click', () => {
    localStorage.removeItem(gaoHistoryKey);
    gaoRenderHistory();
    gaoToast('搜索历史已清空');
  });

  document.addEventListener('click', (gaoEvent) => {
    const gaoBtn = gaoEvent.target.closest('[data-gao-word]');
    if (gaoBtn) gaoDoSearch(gaoBtn.dataset.gaoWord);
  });

  const gaoKw = gaoQuery('kw');
  if (gaoKw) gaoDoSearch(gaoKw);
});
