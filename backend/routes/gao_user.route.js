/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户路由：验证码、注册、登录、个人中心
 */
const express = require('express');
const gaoUserController = require('../controllers/gao_user.controller');
const { gaoAuth } = require('../middleware/gao_auth');

const gaoRouter = express.Router();

gaoRouter.get('/user/captcha', gaoUserController.gaoGetCaptcha);
gaoRouter.post('/user/register', gaoUserController.gaoRegister);
gaoRouter.post('/user/login', gaoUserController.gaoLogin);
gaoRouter.get('/user/profile', gaoAuth, gaoUserController.gaoProfile);

module.exports = gaoRouter;
