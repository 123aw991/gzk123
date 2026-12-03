/**
 * 文件名：gao_register.js
 * 功能：注册表单正则校验、调用注册接口、成功跳转登录页
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
function gaoSetRegisterError(gaoField, gaoMsg) {
  const gaoFieldBox = document.getElementById('gao_field_' + gaoField);
  const gaoErrorBox = document.getElementById('gao_error_' + gaoField);
  if (gaoFieldBox) gaoFieldBox.classList.toggle('gao_field_error', !!gaoMsg);
  if (gaoErrorBox) gaoErrorBox.textContent = gaoMsg || '';
}

function gaoValidateRegister(gaoData) {
  let gaoPass = true;
  ['username', 'nickname', 'password', 'confirm'].forEach((gaoKey) => gaoSetRegisterError(gaoKey, ''));

  if (!/^[A-Za-z0-9_]{4,16}$/.test(gaoData.username)) {
    gaoSetRegisterError('username', '用户名需为 4~16 位字母、数字或下划线');
    gaoPass = false;
  }
  if (gaoData.nickname.length > 20) {
    gaoSetRegisterError('nickname', '昵称不能超过 20 个字符');
    gaoPass = false;
  }
  if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@._-]{6,20}$/.test(gaoData.password)) {
    gaoSetRegisterError('password', '密码需 6~20 位且同时包含字母与数字');
    gaoPass = false;
  }
  if (gaoData.password !== gaoData.confirm) {
    gaoSetRegisterError('confirm', '两次输入的密码不一致');
    gaoPass = false;
  }
  return gaoPass;
}

async function gaoSubmitRegister(gaoEvent) {
  gaoEvent.preventDefault();
  const gaoData = {
    username: document.getElementById('gao_username').value.trim(),
    nickname: document.getElementById('gao_nickname').value.trim(),
    password: document.getElementById('gao_password').value,
    confirm: document.getElementById('gao_confirm').value
  };

  if (!gaoValidateRegister(gaoData)) return;

  const gaoBtn = document.getElementById('gao_register_submit');
  gaoBtn.disabled = true;
  gaoBtn.textContent = '注册中…';

  const gaoResult = await gaoPost('/api/user/register', {
    username: gaoData.username,
    nickname: gaoData.nickname,
    password: gaoData.password,
    confirmPassword: gaoData.confirm
  }, { gaoSilent401: true });

  gaoBtn.disabled = false;
  gaoBtn.textContent = '注册';

  if (gaoResult.code !== 0) {
    gaoToast(gaoResult.msg);
    if (gaoResult.msg.indexOf('用户名') > -1) gaoSetRegisterError('username', gaoResult.msg);
    return;
  }

  gaoToast('注册成功，即将跳转登录');
  setTimeout(() => { location.href = 'login.html'; }, 900);
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('gao_register_form').addEventListener('submit', gaoSubmitRegister);
});
