/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：科技新闻控制器（Controller），返回统一 JSON 格式的新闻列表
 */
const { zheng_get_news_list } = require('../models/zheng_news_model');

async function zheng_list_news(zheng_req, zheng_res) {
  try {
    const zheng_list = await zheng_get_news_list();
    zheng_res.json({
      code: 0,
      msg: '获取科技新闻成功',
      data: {
        total: zheng_list.length,
        list: zheng_list
      }
    });
  } catch (zheng_err) {
    console.error('[新闻列表] 查询失败：', zheng_err);
    zheng_res.json({
      code: 1,
      msg: '获取科技新闻失败，请稍后重试',
      data: null
    });
  }
}

module.exports = {
  zheng_list_news
};
