/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：茶文化图文数据访问层（Model）
 */
const { zheng_query } = require('./zheng_db');

async function zheng_get_gallery_list() {
  return zheng_query(
    `SELECT zheng_id AS id,
            zheng_title AS title,
            zheng_description AS description,
            zheng_category AS category,
            zheng_image_url AS imageUrl,
            zheng_views AS views,
            zheng_publish_time AS publishTime
       FROM zheng_gallery
      ORDER BY zheng_publish_time DESC`
  );
}

module.exports = {
  zheng_get_gallery_list
};
