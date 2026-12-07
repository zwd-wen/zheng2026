/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：茶文化图文列表页脚本，请求 /api/gallery 并渲染图文卡片，结果输出到控制台
 */
(function () {
  const zheng_api_url = '/api/gallery';
  const zheng_api_link = document.getElementById('zheng_api_link');
  const zheng_total = document.getElementById('zheng_gallery_total');
  const zheng_status = document.getElementById('zheng_gallery_status');
  const zheng_grid = document.getElementById('zheng_gallery_list');

  function zheng_format_time(zheng_value) {
    const zheng_date = new Date(zheng_value);
    if (Number.isNaN(zheng_date.getTime())) return zheng_value || '';
    const zheng_pad = function (zheng_num) {
      return String(zheng_num).padStart(2, '0');
    };
    return zheng_date.getFullYear() + '-' + zheng_pad(zheng_date.getMonth() + 1) + '-' +
      zheng_pad(zheng_date.getDate());
  }

  function zheng_create_card(zheng_item) {
    const zheng_card = document.createElement('article');
    zheng_card.className = 'zheng_gallery_card';

    const zheng_thumb = document.createElement('div');
    zheng_thumb.className = 'zheng_gallery_thumb';

    const zheng_image = document.createElement('img');
    zheng_image.src = zheng_item.imageUrl;
    zheng_image.alt = zheng_item.title;
    zheng_image.loading = 'lazy';
    zheng_image.addEventListener('error', function () {
      console.error('[茶韵] 图片加载失败：', zheng_item.imageUrl);
      zheng_image.style.display = 'none';
    });

    const zheng_category = document.createElement('span');
    zheng_category.className = 'zheng_gallery_category';
    zheng_category.textContent = zheng_item.category;

    zheng_thumb.appendChild(zheng_image);
    zheng_thumb.appendChild(zheng_category);

    const zheng_body = document.createElement('div');
    zheng_body.className = 'zheng_gallery_body';

    const zheng_title = document.createElement('h2');
    zheng_title.className = 'zheng_gallery_card_title';
    zheng_title.textContent = zheng_item.title;

    const zheng_desc = document.createElement('p');
    zheng_desc.className = 'zheng_gallery_card_desc';
    zheng_desc.textContent = zheng_item.description;

    const zheng_meta = document.createElement('div');
    zheng_meta.className = 'zheng_gallery_meta';

    const zheng_date_el = document.createElement('span');
    zheng_date_el.textContent = zheng_format_time(zheng_item.publishTime);

    const zheng_views_el = document.createElement('span');
    zheng_views_el.textContent = '浏览 ' + zheng_item.views;

    zheng_meta.appendChild(zheng_date_el);
    zheng_meta.appendChild(zheng_views_el);

    zheng_body.appendChild(zheng_title);
    zheng_body.appendChild(zheng_desc);
    zheng_body.appendChild(zheng_meta);

    zheng_card.appendChild(zheng_thumb);
    zheng_card.appendChild(zheng_body);
    return zheng_card;
  }

  async function zheng_load_gallery() {
    zheng_status.classList.remove('zheng_gallery_status--error');
    zheng_status.hidden = false;
    zheng_status.textContent = '正在加载图文数据...';
    zheng_grid.textContent = '';

    try {
      const zheng_response = await fetch(zheng_api_url);
      const zheng_result = await zheng_response.json();
      console.log('[茶韵] 图文接口返回数据：', zheng_result);

      if (zheng_result.code !== 0 || !zheng_result.data) {
        throw new Error(zheng_result.msg || '接口返回异常');
      }

      const zheng_items = zheng_result.data.list || [];
      zheng_total.textContent = zheng_result.data.total;

      if (!zheng_items.length) {
        zheng_status.textContent = '暂无图文数据';
        return;
      }

      zheng_status.hidden = true;
      zheng_items.forEach(function (zheng_item) {
        zheng_grid.appendChild(zheng_create_card(zheng_item));
      });
    } catch (zheng_error) {
      console.error('[茶韵] 图文列表加载失败：', zheng_error);
      zheng_status.hidden = false;
      zheng_status.classList.add('zheng_gallery_status--error');
      zheng_status.textContent = '加载失败：' + zheng_error.message;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    zheng_api_link.textContent = window.location.origin + zheng_api_url;
    zheng_load_gallery();
  });
})();
