/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接测试页逻辑
 */
(function () {
  var gaoForm = document.getElementById('gao_db_form');
  var gaoResult = document.getElementById('gao_result');
  var gaoSubmit = document.getElementById('gao_submit');
  var gaoReset = document.getElementById('gao_reset');

  function gaoShowResult(gaoIsSuccess, gaoMessage) {
    gaoResult.className = 'gao_result gao_result_show ' + (gaoIsSuccess ? 'gao_result_success' : 'gao_result_error');
    gaoResult.textContent = gaoMessage;
  }

  function gaoCollectParams() {
    return {
      gaoUser: document.getElementById('gao_user').value.trim(),
      gaoPassword: document.getElementById('gao_password').value,
      gaoHost: document.getElementById('gao_host').value.trim(),
      gaoPort: Number(document.getElementById('gao_port').value) || 3306,
      gaoDatabase: document.getElementById('gao_database').value.trim()
    };
  }

  function gaoTestConnection(gaoEvent) {
    gaoEvent.preventDefault();

    var gaoParams = gaoCollectParams();
    if (!gaoParams.gaoUser) {
      gaoShowResult(false, '请先填写数据库用户名');
      return;
    }

    gaoSubmit.disabled = true;
    gaoShowResult(true, '正在连接数据库，请稍候...');

    fetch('/api/database/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(gaoParams)
    })
      .then(function (gaoResponse) {
        return gaoResponse.json();
      })
      .then(function (gaoData) {
        console.log('数据库连接测试响应：', gaoData);
        if (gaoData.code === 0) {
          var gaoInfo = gaoData.data || {};
          gaoShowResult(
            true,
            '连接成功\n数据库版本：' + (gaoInfo.gaoVersion || '-') +
            '\n当前用户：' + (gaoInfo.gaoUser || '-') +
            '\n当前数据库：' + (gaoInfo.gaoDatabase || '未指定') +
            '\n服务器地址：' + (gaoInfo.gaoHost || '-') +
            '\n耗时：' + (gaoInfo.gaoCost || 0) + ' ms'
          );
        } else {
          gaoShowResult(false, '连接失败\n' + (gaoData.msg || '未知错误'));
        }
      })
      .catch(function (gaoError) {
        console.error('数据库连接测试请求异常：', gaoError);
        gaoShowResult(false, '连接失败\n请求后端接口出错：' + gaoError.message);
      })
      .finally(function () {
        gaoSubmit.disabled = false;
      });
  }

  function gaoResetForm() {
    document.getElementById('gao_user').value = 'root';
    document.getElementById('gao_password').value = 'root';
    document.getElementById('gao_host').value = '127.0.0.1';
    document.getElementById('gao_port').value = '3306';
    document.getElementById('gao_database').value = '';
    gaoResult.className = 'gao_result';
    gaoResult.textContent = '';
    console.log('数据库连接测试表单已重置');
  }

  gaoForm.addEventListener('submit', gaoTestConnection);
  gaoReset.addEventListener('click', gaoResetForm);
})();
