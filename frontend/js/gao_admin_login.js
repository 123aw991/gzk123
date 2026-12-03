/**
 * 文件名：gao_admin_login.js
 * 功能：管理员登录，校验 role=admin 后才写入登录态
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
let gaoAdminCaptchaId = '';

async function gaoAdminRefreshCaptcha() {
  const gaoBox = document.getElementById('gao_captcha_box');
  gaoBox.innerHTML = '<span class="gao_spinner"></span>';
  const gaoResult = await gaoGet('/api/user/captcha', { gaoSilent401: true });
  if (gaoResult.code !== 0) return;
  gaoAdminCaptchaId = gaoResult.data.captchaId;
  gaoBox.innerHTML = gaoResult.data.svg;
}

async function gaoAdminSubmit(gaoEvent) {
  gaoEvent.preventDefault();
  const gaoUsername = document.getElementById('gao_username').value.trim();
  const gaoPassword = document.getElementById('gao_password').value;
  const gaoCaptcha = document.getElementById('gao_captcha').value.trim();

  if (!gaoUsername || !gaoPassword) {
    gaoToast('账号和密码不能为空');
    return;
  }
  if (!/^[A-Za-z0-9]{4}$/.test(gaoCaptcha)) {
    gaoToast('请输入 4 位图形验证码');
    return;
  }

  const gaoBtn = document.getElementById('gao_admin_login_submit');
  gaoBtn.disabled = true;
  gaoBtn.textContent = '登录中…';

  const gaoResult = await gaoPost('/api/user/login', {
    username: gaoUsername,
    password: gaoPassword,
    captchaId: gaoAdminCaptchaId,
    captchaCode: gaoCaptcha
  }, { gaoSilent401: true });

  gaoBtn.disabled = false;
  gaoBtn.textContent = '登录后台';

  if (gaoResult.code !== 0) {
    gaoToast(gaoResult.msg);
    document.getElementById('gao_captcha').value = '';
    gaoAdminRefreshCaptcha();
    return;
  }

  if (gaoResult.data.user.role !== 'admin') {
    gaoToast('该账号不是管理员，无法进入后台');
    document.getElementById('gao_captcha').value = '';
    gaoAdminRefreshCaptcha();
    return;
  }

  gaoStorage.gaoSetToken(gaoResult.data.token);
  gaoStorage.gaoSetUser(gaoResult.data.user);
  gaoToast('登录成功，正在进入后台');
  setTimeout(() => { location.href = 'dashboard.html'; }, 600);
}

document.addEventListener('DOMContentLoaded', () => {
  gaoAdminRefreshCaptcha();
  document.getElementById('gao_captcha_box').addEventListener('click', gaoAdminRefreshCaptcha);
  document.getElementById('gao_admin_login_form').addEventListener('submit', gaoAdminSubmit);
});
