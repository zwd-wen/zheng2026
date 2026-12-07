/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后台统计数据访问层（Model），提供分类分布、近 7 天收藏趋势与总量统计。
 */
const { zheng_query } = require('./zheng_db');

// 各分类下茶品数量
async function zheng_get_category_stats() {
  const zheng_rows = await zheng_query(
    `SELECT c.zheng_name AS name, COUNT(t.zheng_id) AS value
       FROM zheng_category c
       LEFT JOIN zheng_tea t ON t.zheng_category_id = c.zheng_id
      GROUP BY c.zheng_id, c.zheng_name, c.zheng_sort
      ORDER BY c.zheng_sort ASC, c.zheng_id ASC`
  );
  return zheng_rows.map((zheng_row) => ({
    name: zheng_row.name,
    value: Number(zheng_row.value)
  }));
}

// 近 7 天每日收藏数量（缺失日期由控制器补 0）
async function zheng_get_favorite_trend() {
  return zheng_query(
    `SELECT DATE_FORMAT(zheng_created_time, '%Y-%m-%d') AS date, COUNT(*) AS count
       FROM zheng_favorite
      WHERE zheng_created_time >= CURDATE() - INTERVAL 6 DAY
      GROUP BY DATE_FORMAT(zheng_created_time, '%Y-%m-%d')
      ORDER BY date ASC`
  );
}

async function zheng_get_totals() {
  const zheng_rows = await zheng_query(
    `SELECT (SELECT COUNT(*) FROM zheng_category) AS category,
            (SELECT COUNT(*) FROM zheng_tea) AS tea,
            (SELECT COUNT(*) FROM zheng_user) AS user,
            (SELECT COUNT(*) FROM zheng_favorite) AS favorite`
  );
  const zheng_row = zheng_rows[0];
  return {
    category: Number(zheng_row.category),
    tea: Number(zheng_row.tea),
    user: Number(zheng_row.user),
    favorite: Number(zheng_row.favorite)
  };
}

module.exports = {
  zheng_get_category_stats,
  zheng_get_favorite_trend,
  zheng_get_totals
};
