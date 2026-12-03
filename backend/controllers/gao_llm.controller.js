/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * LLM 控制器：调用 SiliconFlow 大模型把自然语言解析为音乐标签，再匹配本地歌曲库
 * 密钥只存在于 backend/.env，未配置或调用失败时使用本地关键词兜底
 */
const gaoSongModel = require('../models/gao_song.model');
const { gaoOk, gaoFail } = require('../utils/gao_response');

const gaoGenres = ['流行', '民谣', '说唱', '电子', '古风', '摇滚', '爵士'];
const gaoMoods = ['治愈', '伤感', '燃', '舒缓', '孤独', '温柔', '热血', '轻快'];
const gaoscenes = ['深夜', '通勤', '学习', '运动', '回忆', '雨天', '旅行', '独处'];
const gaoLanguages = ['华语', '英语'];

const gaoRuleWords = [
  { gaoWord: ['深夜', '凌晨', '失眠', '睡不着', '夜里'], gaoScenes: ['深夜'], gaoMoods: ['孤独'] },
  { gaoWord: ['写代码', '编程', '代码', '学习', '专注', '看书', '自习'], gaoScenes: ['学习'], gaoMoods: ['舒缓'] },
  { gaoWord: ['跑步', '健身', '运动', '燃脂', '打球'], gaoScenes: ['运动'], gaoMoods: ['燃', '热血'] },
  { gaoWord: ['地铁', '通勤', '上班', '路上'], gaoScenes: ['通勤'], gaoMoods: ['轻快'] },
  { gaoWord: ['下雨', '雨天', '雨'], gaoScenes: ['雨天'], gaoMoods: ['伤感'] },
  { gaoWord: ['旅行', '自驾', '出发', '远行'], gaoScenes: ['旅行'], gaoMoods: ['轻快'] },
  { gaoWord: ['独处', '一个人', '安静'], gaoScenes: ['独处'], gaoMoods: ['舒缓'] },
  { gaoWord: ['治愈', '放松', '温暖', '温柔'], gaoMoods: ['治愈', '温柔'], gaoScenes: [] },
  { gaoWord: ['失恋', '难过', '伤感', 'emo'], gaoMoods: ['伤感', '孤独'], gaoScenes: [] },
  { gaoWord: ['热血', '燃', '打鸡血', '爽'], gaoMoods: ['燃', '热血'], gaoScenes: [] },
  { gaoWord: ['国风', '古风', '江湖', '长安'], gaoGenres: ['古风'] },
  { gaoWord: ['说唱', 'rap', '嘻哈', '押韵'], gaoGenres: ['说唱'] },
  { gaoWord: ['电子', '低音', '蹦迪', '电音'], gaoGenres: ['电子'] },
  { gaoWord: ['爵士', '小酒馆', 'jazz'], gaoGenres: ['爵士'] },
  { gaoWord: ['民谣', '吉他', '木吉他'], gaoGenres: ['民谣'] },
  { gaoWord: ['摇滚', '乐队', '吉他失真'], gaoGenres: ['摇滚'] },
  { gaoWord: ['流行', '情歌', '华语'], gaoGenres: ['流行'], gaoLanguages: ['华语'] },
  { gaoWord: ['英文', '欧美', 'english'], gaoLanguages: ['英语'] }
];

function gaoUnique(gaoArr) {
  return Array.from(new Set(gaoArr.filter((gaoItem) => !!gaoItem)));
}

function gaoNormalizeTags(gaoRaw) {
  const gaoTags = {
    genres: [],
    moods: [],
    scenes: [],
    languages: [],
    year_range: { min: 1990, max: 2030 }
  };
  if (!gaoRaw || typeof gaoRaw !== 'object') return gaoTags;

  ['genres', 'moods', 'scenes', 'languages'].forEach((gaoKey) => {
    const gaoValue = gaoRaw[gaoKey];
    if (Array.isArray(gaoValue)) {
      gaoTags[gaoKey] = gaoUnique(gaoValue.map((gaoItem) => String(gaoItem).trim()));
    } else if (typeof gaoValue === 'string' && gaoValue.trim()) {
      gaoTags[gaoKey] = gaoUnique(gaoValue.split(/[,，、\s]+/).map((gaoItem) => gaoItem.trim()));
    }
  });

  const gaoRange = gaoRaw.year_range || gaoRaw.yearRange;
  if (gaoRange && typeof gaoRange === 'object') {
    const gaoMin = Number(gaoRange.min);
    const gaoMax = Number(gaoRange.max);
    if (gaoMin) gaoTags.year_range.min = gaoMin;
    if (gaoMax) gaoTags.year_range.max = gaoMax;
  }
  return gaoTags;
}

function gaoLocalTags(gaoText) {
  const gaoTextLower = gaoText.toLowerCase();
  const gaoTags = { genres: [], moods: [], scenes: [], languages: [], year_range: { min: 1990, max: 2030 } };

  gaoRuleWords.forEach((gaoRule) => {
    const gaoHit = gaoRule.gaoWord.some((gaoWord) => gaoTextLower.indexOf(gaoWord) > -1);
    if (!gaoHit) return;
    if (gaoRule.gaoGenres) gaoTags.genres = gaoTags.genres.concat(gaoRule.gaoGenres);
    if (gaoRule.gaoMoods) gaoTags.moods = gaoTags.moods.concat(gaoRule.gaoMoods);
    if (gaoRule.gaoScenes) gaoTags.scenes = gaoTags.scenes.concat(gaoRule.gaoScenes);
    if (gaoRule.gaoLanguages) gaoTags.languages = gaoTags.languages.concat(gaoRule.gaoLanguages);
  });

  gaoTags.genres = gaoUnique(gaoTags.genres).filter((gaoItem) => gaoGenres.indexOf(gaoItem) > -1);
  gaoTags.moods = gaoUnique(gaoTags.moods).filter((gaoItem) => gaoMoods.indexOf(gaoItem) > -1);
  gaoTags.scenes = gaoUnique(gaoTags.scenes).filter((gaoItem) => gaoscenes.indexOf(gaoItem) > -1);
  gaoTags.languages = gaoUnique(gaoTags.languages).filter((gaoItem) => gaoLanguages.indexOf(gaoItem) > -1);

  if (!gaoTags.genres.length && !gaoTags.moods.length && !gaoTags.scenes.length) {
    gaoTags.moods = ['舒缓', '治愈'];
    gaoTags.scenes = ['深夜'];
  }
  return gaoTags;
}

function gaoBuildPrompt(gaoText) {
  const gaoSystem =
    '你是一个音乐标签解析器。请将用户的自然语言需求解析为严格的 JSON，' +
    '不要输出任何解释性文字、不要使用 Markdown 代码块。输出格式：' +
    '{"genres":["流派1"],"moods":["情绪1"],"scenes":["场景1"],"languages":["语言1"],"year_range":{"min":1990,"max":2025}}。' +
    '可选流派：' + gaoGenres.join('/') + '；可选情绪：' + gaoMoods.join('/') +
    '；可选场景：' + gaoscenes.join('/') + '；可选语言：' + gaoLanguages.join('/') +
    '。若某一维度无法推断，返回空数组。';
  return { gaoSystem: gaoSystem, gaoUser: '用户输入：' + gaoText };
}

async function gaoCallLlm(gaoText) {
  const gaoKey = process.env.LLM_API_KEY || '';
  if (!gaoKey) return null;

  const gaoPrompt = gaoBuildPrompt(gaoText);
  const gaoResponse = await fetch(process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + gaoKey
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL || 'deepseek-ai/DeepSeek-V4-Flash',
      temperature: 0.2,
      max_tokens: 900,
      messages: [
        { role: 'system', content: gaoPrompt.gaoSystem },
        { role: 'user', content: gaoPrompt.gaoUser }
      ]
    }),
    // 该模型带推理过程，首包较慢，超时放宽到 45 秒
    signal: AbortSignal.timeout(45000)
  });

  if (!gaoResponse.ok) {
    throw new Error('LLM 接口返回 ' + gaoResponse.status);
  }
  const gaoJson = await gaoResponse.json();
  const gaoContent = (((gaoJson.choices || [])[0] || {}).message || {}).content || '';
  const gaoClean = gaoContent.replace(/```json/gi, '').replace(/```/g, '').trim();
  const gaoStart = gaoClean.indexOf('{');
  const gaoEnd = gaoClean.lastIndexOf('}');
  if (gaoStart === -1 || gaoEnd === -1) throw new Error('LLM 返回内容不是 JSON');
  return JSON.parse(gaoClean.slice(gaoStart, gaoEnd + 1));
}

function gaoMatchSongs(gaoTags, gaoSongs) {
  const gaoScored = gaoSongs.map((gaoSong) => {
    let gaoScore = 0;
    if (gaoTags.genres.indexOf(gaoSong.genre) > -1) gaoScore += 3;

    const gaoMoodArr = String(gaoSong.mood_tags || '').split(',');
    const gaoSceneArr = String(gaoSong.scene_tags || '').split(',');
    if (gaoTags.moods.some((gaoMood) => gaoMoodArr.indexOf(gaoMood) > -1)) gaoScore += 2;
    if (gaoTags.scenes.some((gaoScene) => gaoSceneArr.indexOf(gaoScene) > -1)) gaoScore += 2;
    if (gaoTags.languages.indexOf(gaoSong.language) > -1) gaoScore += 1;
    if (gaoSong.year >= gaoTags.year_range.min && gaoSong.year <= gaoTags.year_range.max) gaoScore += 1;

    return { gaoSong: gaoSong, gaoScore: gaoScore };
  });

  return gaoScored
    .filter((gaoItem) => gaoItem.gaoScore > 0)
    .sort((gaoA, gaoB) => (gaoB.gaoScore - gaoA.gaoScore) || (gaoB.gaoSong.popularity - gaoA.gaoSong.popularity))
    .slice(0, 12)
    .map((gaoItem) => Object.assign({}, gaoItem.gaoSong, { matchScore: gaoItem.gaoScore }));
}

async function gaoGenerate(gaoReq, gaoRes) {
  const gaoDescription = String((gaoReq.body || {}).description || '').trim();
  if (gaoDescription.length < 4) return gaoFail(gaoRes, 400, '请用至少 4 个字描述你想要的音乐');
  if (gaoDescription.length > 100) return gaoFail(gaoRes, 400, '描述不能超过 100 个字');

  let gaoTags = null;
  let gaoSource = 'fallback';
  let gaoError = '';

  try {
    const gaoLlmRaw = await gaoCallLlm(gaoDescription);
    if (gaoLlmRaw) {
      gaoTags = gaoNormalizeTags(gaoLlmRaw);
      gaoSource = 'llm';
    }
  } catch (gaoErr) {
    gaoError = gaoErr.message || 'LLM 调用失败';
    console.error('LLM 调用失败，改用本地关键词兜底：', gaoError);
  }

  if (!gaoTags) gaoTags = gaoLocalTags(gaoDescription);

  try {
    const gaoSongs = await gaoSongModel.gaoAll();
    let gaoListData = gaoMatchSongs(gaoTags, gaoSongs);
    let gaoEmpty = false;

    if (!gaoListData.length) {
      gaoEmpty = true;
      gaoListData = await gaoSongModel.gaoHot(8);
    }

    return gaoOk(gaoRes, {
      description: gaoDescription,
      tags: gaoTags,
      source: gaoSource,
      llmError: gaoError,
      empty: gaoEmpty,
      total: gaoListData.length,
      list: gaoListData
    }, gaoSource === 'llm' ? 'AI 解析成功' : '已使用本地规则解析（未配置或调用大模型失败）');
  } catch (gaoErr) {
    console.error('AI 歌单生成失败：', gaoErr);
    return gaoFail(gaoRes, 500, '生成失败，请稍后重试');
  }
}

module.exports = {
  gaoGenerate: gaoGenerate
};
