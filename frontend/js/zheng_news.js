/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：科技新闻列表页脚本，请求 /api/news 并渲染列表，结果输出到浏览器控制台
 */
(function () {
  const zheng_api_url = '/api/news';
  const zheng_api_link = document.getElementById('zheng_api_link');
  const zheng_total = document.getElementById('zheng_news_total');
  const zheng_status = document.getElementById('zheng_news_status');
  const zheng_list_box = document.getElementById('zheng_news_list');

  function zheng_format_time(zheng_value) {
    const zheng_date = new Date(zheng_value);
    if (Number.isNaN(zheng_date.getTime())) return zheng_value || '';
    const zheng_pad = function (zheng_num) {
      return String(zheng_num).padStart(2, '0');
    };
    return zheng_date.getFullYear() + '-' + zheng_pad(zheng_date.getMonth() + 1) + '-' +
      zheng_pad(zheng_date.getDate()) + ' ' + zheng_pad(zheng_date.getHours()) + ':' +
      zheng_pad(zheng_date.getMinutes());
  }

  function zheng_create_meta_item(zheng_text) {
    const zheng_el = document.createElement('span');
    zheng_el.textContent = zheng_text;
    return zheng_el;
  }

  function zheng_create_item(zheng_item, zheng_index) {
    const zheng_item_el = document.createElement('article');
    zheng_item_el.className = 'zheng_news_item';

    const zheng_no = document.createElement('span');
    zheng_no.className = 'zheng_news_no';
    zheng_no.textContent = String(zheng_index + 1).padStart(2, '0');

    const zheng_body = document.createElement('div');
    zheng_body.className = 'zheng_news_body';

    const zheng_head = document.createElement('div');
    zheng_head.className = 'zheng_news_head';

    const zheng_category = document.createElement('span');
    zheng_category.className = 'zheng_news_category';
    zheng_category.textContent = zheng_item.category;

    const zheng_title = document.createElement('h2');
    zheng_title.className = 'zheng_news_item_title';
    zheng_title.textContent = zheng_item.title;

    zheng_head.appendChild(zheng_category);
    zheng_head.appendChild(zheng_title);

    const zheng_summary = document.createElement('p');
    zheng_summary.className = 'zheng_news_summary';
    zheng_summary.textContent = zheng_item.summary;

    const zheng_meta = document.createElement('div');
    zheng_meta.className = 'zheng_news_meta';
    zheng_meta.appendChild(zheng_create_meta_item('来源：' + zheng_item.source));
    zheng_meta.appendChild(zheng_create_meta_item(zheng_format_time(zheng_item.publishTime)));
    zheng_meta.appendChild(zheng_create_meta_item('阅读 ' + zheng_item.views));

    if (zheng_item.url) {
      const zheng_link = document.createElement('a');
      zheng_link.className = 'zheng_news_link';
      zheng_link.href = zheng_item.url;
      zheng_link.target = '_blank';
      zheng_link.rel = 'noopener';
      zheng_link.textContent = '原文 →';
      zheng_meta.appendChild(zheng_link);
    }

    zheng_body.appendChild(zheng_head);
    zheng_body.appendChild(zheng_summary);
    zheng_body.appendChild(zheng_meta);
    zheng_item_el.appendChild(zheng_no);
    zheng_item_el.appendChild(zheng_body);
    return zheng_item_el;
  }

  async function zheng_load_news() {
    zheng_status.classList.remove('zheng_news_status--error');
    zheng_status.hidden = false;
    zheng_status.textContent = '正在加载新闻数据...';
    zheng_list_box.textContent = '';

    try {
      const zheng_response = await fetch(zheng_api_url);
      const zheng_result = await zheng_response.json();
      console.log('[茶韵] 新闻接口返回数据：', zheng_result);

      if (zheng_result.code !== 0 || !zheng_result.data) {
        throw new Error(zheng_result.msg || '接口返回异常');
      }

      const zheng_items = zheng_result.data.list || [];
      zheng_total.textContent = zheng_result.data.total;

      if (!zheng_items.length) {
        zheng_status.textContent = '暂无新闻数据';
        return;
      }

      zheng_status.hidden = true;
      zheng_items.forEach(function (zheng_item, zheng_index) {
        zheng_list_box.appendChild(zheng_create_item(zheng_item, zheng_index));
      });
    } catch (zheng_error) {
      console.error('[茶韵] 新闻列表加载失败：', zheng_error);
      zheng_status.hidden = false;
      zheng_status.classList.add('zheng_news_status--error');
      zheng_status.textContent = '加载失败：' + zheng_error.message;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    zheng_api_link.textContent = window.location.origin + zheng_api_url;
    zheng_load_news();
  });
})();
