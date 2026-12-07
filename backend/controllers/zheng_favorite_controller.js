/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：收藏控制器，查询当前用户收藏列表并切换收藏状态。
 */
const zheng_favorite_model = require('../models/zheng_favorite_model');
const zheng_tea_model = require('../models/zheng_tea_model');
const { zheng_to_positive_int } = require('../utils/zheng_common');

// GET /api/favorite/list
async function zheng_list_favorites(zheng_req, zheng_res) {
  try {
    const zheng_list = await zheng_favorite_model.zheng_get_favorite_list(zheng_req.zheng_user.id);
    zheng_res.json({
      code: 0,
      msg: '获取收藏列表成功',
      data: { total: zheng_list.length, list: zheng_list }
    });
  } catch (zheng_err) {
    console.error('[收藏列表] 查询失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '获取收藏列表失败，请稍后重试', data: null });
  }
}

// POST /api/favorite/toggle
async function zheng_toggle_favorite(zheng_req, zheng_res) {
  try {
    const zheng_tea_id = zheng_to_positive_int((zheng_req.body || {}).teaId, 0);
    if (!zheng_tea_id) {
      return zheng_res.json({ code: 1, msg: '请提供合法的茶品 ID', data: null });
    }
    const zheng_tea = await zheng_tea_model.zheng_get_tea_detail(zheng_tea_id);
    if (!zheng_tea) {
      return zheng_res.json({ code: 1, msg: '茶品不存在，无法收藏', data: null });
    }

    const zheng_user_id = zheng_req.zheng_user.id;
    const zheng_exists = await zheng_favorite_model.zheng_find_favorite(zheng_user_id, zheng_tea_id);
    if (zheng_exists) {
      await zheng_favorite_model.zheng_remove_favorite(zheng_user_id, zheng_tea_id);
      return zheng_res.json({ code: 0, msg: '已取消收藏', data: { favorited: false } });
    }
    await zheng_favorite_model.zheng_add_favorite(zheng_user_id, zheng_tea_id);
    zheng_res.json({ code: 0, msg: '收藏成功', data: { favorited: true } });
  } catch (zheng_err) {
    console.error('[收藏切换] 失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '操作收藏失败，请稍后重试', data: null });
  }
}

module.exports = {
  zheng_list_favorites,
  zheng_toggle_favorite
};
