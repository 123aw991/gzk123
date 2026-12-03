/**
 * 文件名：gao_ai.js
 * 功能：AI 场景歌单生成（表单校验、loading 态、标签与结果渲染、异常兜底）
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoAiExamples = [
  '适合深夜写代码的低保真电子',
  '周末自驾去海边的轻快民谣',
  '失恋后一个人在雨天听的情歌',
  '健身房里能燃起来的中文说唱'
];

function gaoRenderTags(gaoTags, gaoSource) {
  const gaoBox = document.getElementById('gao_ai_tags');
  const gaoSourceBox = document.getElementById('gao_ai_source');
  const gaoItems = [];

  (gaoTags.genres || []).forEach((gaoItem) => gaoItems.push('流派 · ' + gaoItem));
  (gaoTags.moods || []).forEach((gaoItem) => gaoItems.push('情绪 · ' + gaoItem));
  (gaoTags.scenes || []).forEach((gaoItem) => gaoItems.push('场景 · ' + gaoItem));
  (gaoTags.languages || []).forEach((gaoItem) => gaoItems.push('语言 · ' + gaoItem));
  if (gaoTags.year_range) {
    gaoItems.push('年代 · ' + gaoTags.year_range.min + '-' + gaoTags.year_range.max);
  }

  gaoBox.innerHTML = gaoItems.length
    ? gaoItems.map((gaoItem) => '<span class="gao_ai_tag">' + gaoEscape(gaoItem) + '</span>').join('')
    : '<span class="gao_hint" style="color:#fff;">未解析到明确标签</span>';

  gaoSourceBox.textContent = gaoSource === 'llm' ? '大模型解析' : '本地规则兜底';
}

async function gaoGenerate() {
  const gaoInput = document.getElementById('gao_ai_input');
  const gaoText = gaoInput.value.trim();
  const gaoErrorBox = document.getElementById('gao_ai_error');
  const gaoBtn = document.getElementById('gao_ai_submit');
  const gaoResultBox = document.getElementById('gao_ai_result');
  const gaoListBox = document.getElementById('gao_ai_list');

  gaoErrorBox.textContent = '';
  if (gaoText.length < 4) {
    gaoErrorBox.textContent = '请至少输入 4 个字，描述越具体越准确';
    return;
  }

  gaoBtn.disabled = true;
  gaoBtn.textContent = 'AI 正在理解你的描述…';
  gaoListBox.innerHTML = gaoLoadingHTML('AI 正在理解你的描述…');

  const gaoResult = await gaoPost('/api/llm/playlist', { description: gaoText }, { gaoSilent401: true });

  gaoBtn.disabled = false;
  gaoBtn.innerHTML = '<svg class="gao_icon" aria-hidden="true"><use href="#gao-icon-sparkle"></use></svg>生成我的歌单';

  if (gaoResult.code !== 0) {
    gaoErrorBox.textContent = gaoResult.msg;
    gaoListBox.innerHTML = gaoEmptyHTML(gaoResult.msg);
    return;
  }

  const gaoData = gaoResult.data;
  gaoRenderTags(gaoData.tags || {}, gaoData.source);
  gaoResultBox.classList.add('gao_ai_result_show');

  if (gaoData.empty) {
    gaoListBox.innerHTML = gaoEmptyHTML('没有找到完全匹配的歌曲，先给你热门推荐，换个描述试试') +
      (gaoData.list || []).map((gaoItem) => gaoSongHTML(gaoItem)).join('');
    return;
  }

  gaoListBox.innerHTML = '<p class="gao_hint">共匹配 ' + gaoData.total + ' 首，按标签得分与热度排序</p>' +
    (gaoData.list || []).map((gaoItem) => gaoSongHTML(gaoItem)).join('');
  gaoListBox.classList.add('gao_fade_up');
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('gao_ai_examples').innerHTML = gaoAiExamples.map((gaoItem) =>
    '<button type="button" class="gao_ai_example" data-gao-example="' + gaoEscape(gaoItem) + '">' + gaoEscape(gaoItem) + '</button>'
  ).join('');

  document.getElementById('gao_ai_submit').addEventListener('click', gaoGenerate);

  document.addEventListener('click', (gaoEvent) => {
    const gaoBtn = gaoEvent.target.closest('[data-gao-example]');
    if (!gaoBtn) return;
    document.getElementById('gao_ai_input').value = gaoBtn.dataset.gaoExample;
    gaoGenerate();
  });
});
