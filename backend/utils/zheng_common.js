/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：控制器通用小工具，统一处理分页参数与基础校验。
 */

// 转为正整数，非法时返回默认值
function zheng_to_positive_int(zheng_value, zheng_default) {
  const zheng_num = Number.parseInt(zheng_value, 10);
  if (!Number.isFinite(zheng_num) || zheng_num <= 0) return zheng_default;
  return zheng_num;
}

// 解析分页参数，page 从 1 开始，size 限制在 1 到 100 之间
function zheng_parse_paging(zheng_query, zheng_default_size = 8) {
  const zheng_page = zheng_to_positive_int(zheng_query.page, 1);
  const zheng_size = Math.min(zheng_to_positive_int(zheng_query.size, zheng_default_size), 100);
  return { zheng_page, zheng_size };
}

// 判断是否为空字符串
function zheng_is_blank(zheng_value) {
  return typeof zheng_value !== 'string' || zheng_value.trim() === '';
}

// 标签统一为逗号分隔字符串
function zheng_normalize_tags(zheng_tags) {
  if (Array.isArray(zheng_tags)) {
    return zheng_tags
      .map((zheng_item) => String(zheng_item).trim())
      .filter(Boolean)
      .join(',');
  }
  return String(zheng_tags || '')
    .split(',')
    .map((zheng_item) => zheng_item.trim())
    .filter(Boolean)
    .join(',');
}

module.exports = {
  zheng_to_positive_int,
  zheng_parse_paging,
  zheng_is_blank,
  zheng_normalize_tags
};
