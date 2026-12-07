/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后台统计控制器，返回分类分布、近 7 天收藏趋势与各表总量。
 */
const zheng_stat_model = require('../models/zheng_stat_model');

// 生成本地时区的 YYYY-MM-DD
function zheng_format_date(zheng_date) {
  const zheng_pad = (zheng_num) => String(zheng_num).padStart(2, '0');
  return `${zheng_date.getFullYear()}-${zheng_pad(zheng_date.getMonth() + 1)}-${zheng_pad(zheng_date.getDate())}`;
}

// GET /api/admin/stat/overview
async function zheng_get_overview(zheng_req, zheng_res) {
  try {
    const zheng_category_stats = await zheng_stat_model.zheng_get_category_stats();
    const zheng_trend_rows = await zheng_stat_model.zheng_get_favorite_trend();
    const zheng_totals = await zheng_stat_model.zheng_get_totals();

    const zheng_trend_map = new Map(zheng_trend_rows.map((zheng_row) => [zheng_row.date, Number(zheng_row.count)]));
    const zheng_favorite_trend = [];
    for (let zheng_i = 6; zheng_i >= 0; zheng_i -= 1) {
      const zheng_date = new Date();
      zheng_date.setDate(zheng_date.getDate() - zheng_i);
      const zheng_key = zheng_format_date(zheng_date);
      zheng_favorite_trend.push({ date: zheng_key, count: zheng_trend_map.get(zheng_key) || 0 });
    }

    zheng_res.json({
      code: 0,
      msg: '获取统计数据成功',
      data: {
        categoryStats: zheng_category_stats,
        favoriteTrend: zheng_favorite_trend,
        totals: zheng_totals
      }
    });
  } catch (zheng_err) {
    console.error('[后台统计] 查询失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '获取统计数据失败，请稍后重试', data: null });
  }
}

module.exports = {
  zheng_get_overview
};
