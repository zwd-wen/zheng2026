/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：首页交互脚本，请求 /api/health 并将服务状态输出到浏览器控制台
 */
(function () {
  const zheng_health_url = '/api/health';

  async function zheng_load_health() {
    try {
      const zheng_response = await fetch(zheng_health_url);
      const zheng_result = await zheng_response.json();
      console.log('[茶韵] 接口返回数据：', zheng_result);
    } catch (zheng_error) {
      console.error('[茶韵] 接口请求失败：', zheng_error);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    console.log('[茶韵] 首页加载完成：郑雯迪 · 24001010525');
    zheng_load_health();
  });
})();
