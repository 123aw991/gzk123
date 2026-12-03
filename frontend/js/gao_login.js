/**
 * 文件名：gao_login.js
 * 功能：登录表单校验、图形验证码刷新、登录态写入 localStorage
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
let gaoCaptchaId = '';

async function gaoRefreshCaptcha() {
  const gaoBox = document.getElementById('gao_captcha_box');
  gaoBox.innerHTML = '<span class="gao_spinner"></span>';
  const gaoResult = await gaoGet('/api/user/captcha', { gaoSilent401: true });
  if (gaoResult.code !== 0) {
    gaoBox.innerHTML = '<span style="font-size:11px;color:#999;">点击重试</span>';
    return;
  }
  gaoCaptchaId = gaoResult.data.captchaId;
  gaoBox.innerHTML = gaoResult.data.svg;
}

function gaoSetError(gaoField, gaoMsg) {
  const gaoFieldBox = document.getElementById('gao_field_' + gaoField);
  const gaoErrorBox = document.getElementById('gao_error_' + gaoField);
  if (gaoFieldBox) gaoFieldBox.classList.toggle('gao_field_error', !!gaoMsg);
  if (gaoErrorBox) gaoErrorBox.textContent = gaoMsg || '';
}

function gaoValidate(gaoUsername, gaoPassword, gaoCaptcha) {
  let gaoPass = true;
  gaoSetError('username', '');
  gaoSetError('password', '');
  gaoSetError('captcha', '');

  if (!/^[A-Za-z0-9_]{4,16}$/.test(gaoUsername)) {
    gaoSetError('username', '用户名需为 4~16 位字母、数字或下划线');
    gaoPass = false;
  }
  if (gaoPassword.length < 6) {
    gaoSetError('password', '密码长度不能少于 6 位');
    gaoPass = false;
  }
  if (!/^[A-Za-z0-9]{4}$/.test(gaoCaptcha)) {
    gaoSetError('captcha', '请输入 4 位图形验证码');
    gaoPass = false;
  }
  return gaoPass;
}

async function gaoSubmitLogin(gaoEvent) {
  gaoEvent.preventDefault();
  const gaoUsername = document.getElementById('gao_username').value.trim();
  const gaoPassword = document.getElementById('gao_password').value;
  const gaoCaptcha = document.getElementById('gao_captcha').value.trim();

  if (!gaoValidate(gaoUsername, gaoPassword, gaoCaptcha)) return;

  const gaoBtn = document.getElementById('gao_login_submit');
  gaoBtn.disabled = true;
  gaoBtn.textContent = '登录中…';

  const gaoResult = await gaoPost('/api/user/login', {
    username: gaoUsername,
    password: gaoPassword,
    captchaId: gaoCaptchaId,
    captchaCode: gaoCaptcha
  }, { gaoSilent401: true });

  gaoBtn.disabled = false;
  gaoBtn.textContent = '登录';

  if (gaoResult.code !== 0) {
    gaoToast(gaoResult.msg);
    document.getElementById('gao_captcha').value = '';
    gaoRefreshCaptcha();
    return;
  }

  gaoStorage.gaoSetToken(gaoResult.data.token);
  gaoStorage.gaoSetUser(gaoResult.data.user);
  gaoToast('登录成功，欢迎回来');

  const gaoFrom = gaoQuery('from');
  setTimeout(() => {
    if (gaoFrom) {
      location.href = decodeURIComponent(gaoFrom);
    } else if (gaoResult.data.user.role === 'admin') {
      location.href = 'admin/dashboard.html';
    } else {
      location.href = 'profile.html';
    }
  }, 600);
}

document.addEventListener('DOMContentLoaded', () => {
  gaoRefreshCaptcha();
  document.getElementById('gao_captcha_box').addEventListener('click', gaoRefreshCaptcha);
  document.getElementById('gao_login_form').addEventListener('submit', gaoSubmitLogin);

  if (gaoStorage.gaoGetToken()) {
    gaoToast('你已登录，可直接进入个人中心');
  }
});
