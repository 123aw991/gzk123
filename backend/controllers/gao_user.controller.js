/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户控制器：图形验证码、注册、登录、个人中心
 */
const gaoUserModel = require('../models/gao_user.model');
const gaoLikeModel = require('../models/gao_like.model');
const gaoCaptcha = require('../utils/gao_captcha');
const gaoToken = require('../utils/gao_token');
const gaoPwd = require('../utils/gao_password');
const { gaoOk, gaoFail } = require('../utils/gao_response');

function gaoPublicUser(gaoUser) {
  return {
    id: gaoUser.id,
    username: gaoUser.username,
    nickname: gaoUser.nickname,
    avatar: gaoUser.avatar,
    role: gaoUser.role,
    created_at: gaoUser.created_at
  };
}

function gaoGetCaptcha(gaoReq, gaoRes) {
  const gaoData = gaoCaptcha.gaoCreateCaptcha();
  // 调试时可在控制台查看真实验证码，线上应移除
  console.log('验证码已生成：', gaoData.captchaCode);
  return gaoOk(gaoRes, { captchaId: gaoData.captchaId, svg: gaoData.svg }, '验证码获取成功');
}

async function gaoRegister(gaoReq, gaoRes) {
  const gaoBody = gaoReq.body || {};
  const gaoUsername = (gaoBody.username || '').trim();
  const gaoPassword = gaoBody.password || '';
  const gaoConfirm = gaoBody.confirmPassword || '';
  const gaoNickname = (gaoBody.nickname || '').trim();

  if (!/^[A-Za-z0-9_]{4,16}$/.test(gaoUsername)) {
    return gaoFail(gaoRes, 400, '用户名需为 4~16 位字母、数字或下划线');
  }
  if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@._-]{6,20}$/.test(gaoPassword)) {
    return gaoFail(gaoRes, 400, '密码需 6~20 位且同时包含字母与数字');
  }
  if (gaoPassword !== gaoConfirm) {
    return gaoFail(gaoRes, 400, '两次输入的密码不一致');
  }
  if (gaoNickname && gaoNickname.length > 20) {
    return gaoFail(gaoRes, 400, '昵称不能超过 20 个字符');
  }

  try {
    const gaoExists = await gaoUserModel.gaoFindByUsername(gaoUsername);
    if (gaoExists) return gaoFail(gaoRes, 400, '该用户名已被注册');

    const gaoId = await gaoUserModel.gaoCreate({
      username: gaoUsername,
      password: gaoPwd.gaoHashPassword(gaoPassword),
      nickname: gaoNickname || gaoUsername
    });
    const gaoUser = await gaoUserModel.gaoFindById(gaoId);
    return gaoOk(gaoRes, { user: gaoPublicUser(gaoUser) }, '注册成功，请登录');
  } catch (gaoError) {
    console.error('注册失败：', gaoError);
    return gaoFail(gaoRes, 500, '注册失败，请稍后重试');
  }
}

async function gaoLogin(gaoReq, gaoRes) {
  const gaoBody = gaoReq.body || {};
  const gaoUsername = (gaoBody.username || '').trim();
  const gaoPassword = gaoBody.password || '';
  const gaoCaptchaId = gaoBody.captchaId || '';
  const gaoCaptchaCode = gaoBody.captchaCode || '';

  if (!gaoUsername || !gaoPassword) {
    return gaoFail(gaoRes, 400, '用户名和密码不能为空');
  }
  if (!gaoCaptcha.gaoCheckCaptcha(gaoCaptchaId, gaoCaptchaCode)) {
    return gaoFail(gaoRes, 400, '图形验证码错误或已过期');
  }

  try {
    const gaoUser = await gaoUserModel.gaoFindByUsername(gaoUsername);
    if (!gaoUser) return gaoFail(gaoRes, 400, '用户名或密码错误');
    if (!gaoPwd.gaoVerifyPassword(gaoPassword, gaoUser.password)) {
      return gaoFail(gaoRes, 400, '用户名或密码错误');
    }
    const gaoSignature = gaoToken.gaoSign({ uid: gaoUser.id, role: gaoUser.role });
    return gaoOk(gaoRes, { token: gaoSignature, user: gaoPublicUser(gaoUser) }, '登录成功');
  } catch (gaoError) {
    console.error('登录失败：', gaoError);
    return gaoFail(gaoRes, 500, '登录失败，请稍后重试');
  }
}

async function gaoProfile(gaoReq, gaoRes) {
  try {
    const gaoUser = await gaoUserModel.gaoFindById(gaoReq.gaoAuthUser.uid);
    if (!gaoUser) return gaoFail(gaoRes, 401, '用户不存在，请重新登录');
    const gaoLikes = await gaoLikeModel.gaoIdsByUser(gaoUser.id);
    const gaoData = gaoPublicUser(gaoUser);
    gaoData.likeCount = gaoLikes.length;
    return gaoOk(gaoRes, gaoData, '个人信息获取成功');
  } catch (gaoError) {
    console.error('个人信息失败：', gaoError);
    return gaoFail(gaoRes, 500, '个人信息获取失败');
  }
}

module.exports = {
  gaoGetCaptcha: gaoGetCaptcha,
  gaoRegister: gaoRegister,
  gaoLogin: gaoLogin,
  gaoProfile: gaoProfile
};
