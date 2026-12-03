/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * LLM 路由
 */
const express = require('express');
const gaoLlmController = require('../controllers/gao_llm.controller');

const gaoRouter = express.Router();

gaoRouter.post('/llm/playlist', gaoLlmController.gaoGenerate);

module.exports = gaoRouter;
