/**
 * 文件名：gao_database.js
 * 功能：读取项目数据库配置、按表单凭据测试 MySQL 连接
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
function gaoFillConfig(gaoConfig) {
  document.getElementById('gao_db_user').value = gaoConfig.gaoUser || '';
  document.getElementById('gao_db_password').value = gaoConfig.gaoPassword || '';
  document.getElementById('gao_db_host').value = gaoConfig.gaoHost || '127.0.0.1';
  document.getElementById('gao_db_port').value = gaoConfig.gaoPort || 3306;
  document.getElementById('gao_db_name').value = gaoConfig.gaoDatabase || '';
}

async function gaoLoadConfig() {
  const gaoResult = await gaoGet('/api/database/config', { gaoSilent401: true });
  if (gaoResult.code !== 0) {
    document.getElementById('gao_db_result').textContent = gaoResult.msg;
    return;
  }
  gaoFillConfig(gaoResult.data);
}

function gaoShowResult(gaoOkFlag, gaoMsg) {
  const gaoBox = document.getElementById('gao_db_result');
  gaoBox.innerHTML = '<strong style="color:' + (gaoOkFlag ? '#2e9e5b' : '#e64545') + ';">' +
    (gaoOkFlag ? '✔ ' : '✘ ') + gaoEscape(gaoMsg) + '</strong>';
}

async function gaoSubmitDb(gaoEvent) {
  gaoEvent.preventDefault();
  const gaoBtn = document.getElementById('gao_db_submit');
  gaoBtn.disabled = true;
  gaoBtn.textContent = '连接中…';
  document.getElementById('gao_db_result').textContent = '正在连接…';

  const gaoResult = await gaoPost('/api/database/test', {
    gaoUser: document.getElementById('gao_db_user').value.trim(),
    gaoPassword: document.getElementById('gao_db_password').value,
    gaoHost: document.getElementById('gao_db_host').value.trim(),
    gaoPort: Number(document.getElementById('gao_db_port').value) || 3306,
    gaoDatabase: document.getElementById('gao_db_name').value.trim()
  }, { gaoSilent401: true });

  gaoBtn.disabled = false;
  gaoBtn.textContent = '测试连接';

  if (gaoResult.code === 0) {
    const gaoData = gaoResult.data;
    gaoShowResult(true, gaoResult.msg + '：MySQL ' + gaoData.gaoVersion + '，当前库 ' +
      (gaoData.gaoDatabase || '未指定') + '，耗时 ' + gaoData.gaoCost + 'ms');
  } else {
    gaoShowResult(false, gaoResult.msg);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  gaoLoadConfig();
  document.getElementById('gao_db_form').addEventListener('submit', gaoSubmitDb);
  document.getElementById('gao_db_reset').addEventListener('click', () => {
    gaoLoadConfig();
    gaoToast('已重置为项目配置');
  });
});
