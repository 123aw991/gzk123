/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 评论路由：列表免登录，发表与删除需要登录
 */
const express = require('express');
const gaoCommentController = require('../controllers/gao_comment.controller');
const { gaoAuth } = require('../middleware/gao_auth');

const gaoRouter = express.Router();

gaoRouter.get('/comment/list', gaoCommentController.gaoList);
gaoRouter.post('/comment', gaoAuth, gaoCommentController.gaoCreate);
gaoRouter.delete('/comment/:id', gaoAuth, gaoCommentController.gaoRemove);

module.exports = gaoRouter;
