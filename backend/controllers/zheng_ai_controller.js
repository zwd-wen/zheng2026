/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：AI 茶艺问答控制器，代理硅基流动 Chat Completions 接口，并解析冲泡参数。
 */
const { zheng_is_blank } = require('../utils/zheng_common');

const ZHENG_AI_TIMEOUT = 45000;

// 组装 System Prompt，注入当前页面标题与标签
function zheng_build_system_prompt(zheng_page_title, zheng_tags) {
  return [
    '你是「茶韵」网站的专业中文茶文化顾问，正在回答用户在当前页面提出的问题。',
    `当前页面标题：${zheng_page_title || '茶韵 · 传统茶文化展示网站'}。`,
    `当前页面的茶品标签：${zheng_tags || '无'}。`,
    '回答要求：使用中文，专业、准确、简洁友好，控制在 300 字以内，可以分点说明。',
    '当用户询问冲泡方法（水温、茶水比、冲泡时间、注意事项等）时，请在回复末尾附加一个 JSON 代码块，格式严格为：',
    '```json',
    '{"water_temp":"85℃","ratio":"1:50","time":"2分钟","tips":"一句话补充说明"}',
    '```',
    '不是冲泡类问题时不要输出该 JSON 代码块。'
  ].join('\n');
}

// 从模型回复中提取冲泡参数 JSON
function zheng_extract_params(zheng_reply) {
  const zheng_blocks = [...String(zheng_reply).matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)].map((zheng_item) => zheng_item[1]);
  const zheng_sources = zheng_blocks.concat([String(zheng_reply)]);
  for (const zheng_source of zheng_sources) {
    const zheng_objects = zheng_source.match(/\{[\s\S]*?\}/g) || [];
    for (const zheng_raw of zheng_objects) {
      try {
        const zheng_obj = JSON.parse(zheng_raw);
        if (zheng_obj && (zheng_obj.water_temp || zheng_obj.ratio || zheng_obj.time || zheng_obj.tips)) {
          return {
            water_temp: zheng_obj.water_temp ? String(zheng_obj.water_temp) : '',
            ratio: zheng_obj.ratio ? String(zheng_obj.ratio) : '',
            time: zheng_obj.time ? String(zheng_obj.time) : '',
            tips: zheng_obj.tips ? String(zheng_obj.tips) : ''
          };
        }
      } catch (zheng_err) {
        // 非标准 JSON 片段直接跳过
      }
    }
  }
  return null;
}

// POST /api/ai/chat
async function zheng_chat(zheng_req, zheng_res) {
  const zheng_body = zheng_req.body || {};
  const zheng_message = String(zheng_body.message || '').trim();
  if (zheng_is_blank(zheng_message)) {
    return zheng_res.json({ code: 1, msg: '请输入想咨询的茶艺问题', data: null });
  }
  if (zheng_message.length > 1000) {
    return zheng_res.json({ code: 1, msg: '问题内容过长，请控制在 1000 字以内', data: null });
  }

  const zheng_api_key = process.env.SILICONFLOW_API_KEY;
  if (!zheng_api_key) {
    return zheng_res.json({
      code: 1,
      msg: '未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写后重试',
      data: null
    });
  }

  const zheng_base_url = (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
  const zheng_model = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
  const zheng_page_title = String(zheng_body.pageTitle || '').trim();
  const zheng_tags = String(zheng_body.tags || '').trim();

  const zheng_controller = new AbortController();
  const zheng_timer = setTimeout(() => zheng_controller.abort(), ZHENG_AI_TIMEOUT);

  try {
    const zheng_response = await fetch(`${zheng_base_url}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${zheng_api_key}`
      },
      body: JSON.stringify({
        model: zheng_model,
        messages: [
          { role: 'system', content: zheng_build_system_prompt(zheng_page_title, zheng_tags) },
          { role: 'user', content: zheng_message }
        ],
        temperature: 0.6,
        max_tokens: 1024
      }),
      signal: zheng_controller.signal
    });

    if (!zheng_response.ok) {
      console.error('[AI 问答] 硅基流动接口返回异常状态：', zheng_response.status);
      return zheng_res.json({
        code: 1,
        msg: `AI 服务暂时不可用（HTTP ${zheng_response.status}），请稍后重试`,
        data: null
      });
    }

    const zheng_result = await zheng_response.json();
    const zheng_reply = (zheng_result.choices && zheng_result.choices[0] && zheng_result.choices[0].message
      && zheng_result.choices[0].message.content) || '';
    if (!zheng_reply.trim()) {
      return zheng_res.json({ code: 1, msg: 'AI 返回内容为空，请稍后重试', data: null });
    }

    zheng_res.json({
      code: 0,
      msg: 'AI 回复成功',
      data: {
        reply: zheng_reply,
        params: zheng_extract_params(zheng_reply)
      }
    });
  } catch (zheng_err) {
    if (zheng_err.name === 'AbortError') {
      console.error('[AI 问答] 请求超时');
      return zheng_res.json({ code: 1, msg: 'AI 服务响应超时，请稍后重试', data: null });
    }
    console.error('[AI 问答] 请求异常：', zheng_err.message);
    zheng_res.json({ code: 1, msg: 'AI 服务暂时不可用，请稍后重试', data: null });
  } finally {
    clearTimeout(zheng_timer);
  }
}

module.exports = {
  zheng_chat
};
