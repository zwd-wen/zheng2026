/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：茶文化图文列表控制器（Controller），返回统一 JSON 格式
 */
const { zheng_get_gallery_list } = require('../models/zheng_gallery_model');

async function zheng_list_gallery(zheng_req, zheng_res) {
  try {
    const zheng_list = await zheng_get_gallery_list();
    zheng_res.json({
      code: 0,
      msg: '获取图文列表成功',
      data: {
        total: zheng_list.length,
        list: zheng_list
      }
    });
  } catch (zheng_err) {
    console.error('[图文列表] 查询失败：', zheng_err);
    zheng_res.json({
      code: 1,
      msg: '获取图文列表失败，请稍后重试',
      data: null
    });
  }
}

module.exports = {
  zheng_list_gallery
};
