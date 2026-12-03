/**
 * 文件名：gao_dashboard.js
 * 功能：仪表盘统计卡片与 ECharts 图表（数据来自统计接口）
 * 作者：高梓括 | 学号：24001011019 | 日期：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */
const gaoChartTheme = {
  gaoRed: '#c20c0c',
  gaoPurple: '#7b2ff7',
  gaoBlue: '#0057ff',
  gaoGold: '#ffb400',
  gaoGreen: '#2e9e5b'
};

function gaoRenderStats(gaoData) {
  const gaoBox = document.getElementById('gao_stats');
  const gaoItems = [
    { gaoLabel: '歌曲总数', gaoValue: gaoData.songTotal },
    { gaoLabel: '歌单总数', gaoValue: gaoData.playlistTotal },
    { gaoLabel: '用户总数', gaoValue: gaoData.userTotal },
    { gaoLabel: '收藏总数', gaoValue: gaoData.likeTotal }
  ];
  gaoBox.innerHTML = gaoItems.map((gaoItem) =>
    '<div class="gao_admin_stat">' +
    '<div class="gao_admin_stat_value">' + gaoItem.gaoValue + '</div>' +
    '<div class="gao_admin_stat_label">' + gaoItem.gaoLabel + '</div>' +
    '</div>'
  ).join('');
}

function gaoRenderChartGenre(gaoList) {
  const gaoChart = echarts.init(document.getElementById('gao_chart_genre'));
  gaoChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 30, bottom: 30 },
    xAxis: { type: 'category', data: gaoList.map((gaoItem) => gaoItem.name) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{
      type: 'bar',
      barWidth: 22,
      data: gaoList.map((gaoItem) => gaoItem.value),
      itemStyle: {
        borderRadius: [6, 6, 0, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#ff4d6d' },
          { offset: 1, color: gaoChartTheme.gaoRed }
        ])
      }
    }]
  });
  return gaoChart;
}

function gaoRenderChartWeek(gaoList) {
  const gaoChart = echarts.init(document.getElementById('gao_chart_week'));
  gaoChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 30, bottom: 30 },
    xAxis: { type: 'category', boundaryGap: false, data: gaoList.map((gaoItem) => gaoItem.date) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{
      type: 'line',
      smooth: true,
      symbolSize: 7,
      data: gaoList.map((gaoItem) => gaoItem.count),
      lineStyle: { width: 3, color: gaoChartTheme.gaoPurple },
      itemStyle: { color: gaoChartTheme.gaoPurple },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(123,47,247,0.35)' },
          { offset: 1, color: 'rgba(123,47,247,0.02)' }
        ])
      }
    }]
  });
  return gaoChart;
}

function gaoRenderChartTop(gaoList) {
  const gaoChart = echarts.init(document.getElementById('gao_chart_top'));
  const gaoSorted = gaoList.slice().reverse();
  gaoChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 90, right: 30, top: 20, bottom: 30 },
    xAxis: { type: 'value', minInterval: 1 },
    yAxis: { type: 'category', data: gaoSorted.map((gaoItem) => gaoItem.name) },
    series: [{
      type: 'bar',
      barWidth: 14,
      data: gaoSorted.map((gaoItem) => gaoItem.value),
      itemStyle: { borderRadius: [0, 7, 7, 0], color: gaoChartTheme.gaoGold }
    }]
  });
  return gaoChart;
}

function gaoRenderChartLanguage(gaoList) {
  const gaoChart = echarts.init(document.getElementById('gao_chart_language'));
  gaoChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [{
      type: 'pie',
      radius: ['45%', '68%'],
      center: ['50%', '45%'],
      data: gaoList,
      itemStyle: { borderColor: '#fff', borderWidth: 2 },
      color: [gaoChartTheme.gaoBlue, gaoChartTheme.gaoGreen, gaoChartTheme.gaoRed, gaoChartTheme.gaoPurple],
      label: { formatter: '{b}\n{d}%' }
    }]
  });
  return gaoChart;
}

let gaoCharts = [];

async function gaoLoadDashboard() {
  const gaoResult = await gaoGet('/api/admin/stat/overview');
  if (gaoResult.code !== 0) {
    gaoToast(gaoResult.msg);
    return;
  }

  const gaoData = gaoResult.data;
  gaoRenderStats(gaoData);

  gaoCharts.forEach((gaoChart) => gaoChart.dispose());
  gaoCharts = [
    gaoRenderChartGenre(gaoData.categoryStat || []),
    gaoRenderChartWeek(gaoData.weekNew || []),
    gaoRenderChartTop(gaoData.topSongs || []),
    gaoRenderChartLanguage(gaoData.languageStat || [])
  ];
}

document.addEventListener('DOMContentLoaded', () => {
  if (!gaoAdminInit('dashboard')) return;
  gaoLoadDashboard();
  document.getElementById('gao_refresh').addEventListener('click', () => {
    gaoLoadDashboard();
    gaoToast('数据已刷新');
  });
  window.addEventListener('resize', () => {
    gaoCharts.forEach((gaoChart) => gaoChart.resize());
  });
});
