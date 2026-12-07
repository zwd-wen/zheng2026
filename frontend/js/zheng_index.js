/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：PC 端首页脚本，加载茶类导航、轮播与精选推荐，实现自动播放与左右切换
 */
(function () {
  'use strict';

  var zheng_state = {
    index: 0,
    total: 0,
    timer: null
  };

  var zheng_cat_list_el = document.getElementById('zheng_cat_list');
  var zheng_cat_total_el = document.getElementById('zheng_cat_total');
  var zheng_carousel_el = document.getElementById('zheng_carousel');
  var zheng_carousel_track_el = document.getElementById('zheng_carousel_track');
  var zheng_carousel_dots_el = document.getElementById('zheng_carousel_dots');
  var zheng_carousel_status_el = document.getElementById('zheng_carousel_status');
  var zheng_carousel_prev_el = document.getElementById('zheng_carousel_prev');
  var zheng_carousel_next_el = document.getElementById('zheng_carousel_next');
  var zheng_feature_grid_el = document.getElementById('zheng_feature_grid');
  var zheng_feature_count_el = document.getElementById('zheng_feature_count');

  // 生成提示块
  function zheng_make_tip(zheng_text, zheng_is_error) {
    var zheng_tip = document.createElement('p');
    zheng_tip.className = 'zheng_tip' + (zheng_is_error ? ' zheng_tip--error' : '');
    zheng_tip.textContent = zheng_text;
    return zheng_tip;
  }

  // ---------------- 茶类带 ----------------
  function zheng_render_categories(zheng_list) {
    if (!zheng_cat_list_el) return;
    zheng_cat_list_el.innerHTML = '';
    if (!zheng_list.length) {
      zheng_cat_list_el.appendChild(zheng_make_tip('暂无茶类数据', false));
      if (zheng_cat_total_el) zheng_cat_total_el.textContent = '0 类';
      return;
    }
    var zheng_total_tea = 0;
    zheng_list.forEach(function (zheng_cat) {
      var zheng_count_num = Number(zheng_cat.teaCount) || 0;
      zheng_total_tea += zheng_count_num;

      var zheng_link = document.createElement('a');
      zheng_link.className = 'zheng_cat_card';
      zheng_link.href = 'list.html?categoryId=' + encodeURIComponent(zheng_cat.id);
      if (zheng_cat.slug) {
        zheng_link.setAttribute('data-slug', zheng_cat.slug);
      }

      var zheng_icon = document.createElement('span');
      zheng_icon.className = 'zheng_cat_icon';

      var zheng_name = document.createElement('span');
      zheng_name.className = 'zheng_cat_name';
      zheng_name.textContent = zheng_cat.name;

      var zheng_count = document.createElement('span');
      zheng_count.className = 'zheng_cat_count';
      zheng_count.textContent = zheng_count_num + ' 款';

      zheng_link.appendChild(zheng_icon);
      zheng_link.appendChild(zheng_name);
      zheng_link.appendChild(zheng_count);
      zheng_cat_list_el.appendChild(zheng_link);
    });
    if (zheng_cat_total_el) {
      zheng_cat_total_el.textContent = zheng_list.length + ' 类 · 共 ' + zheng_total_tea + ' 款';
    }
  }

  async function zheng_load_categories() {
    if (!zheng_cat_list_el) return;
    try {
      var zheng_res = await zheng_request('/category/list');
      var zheng_list = (zheng_res.data && zheng_res.data.list) || [];
      zheng_render_categories(zheng_list);
      console.log('[茶韵] 首页茶类数据：', zheng_list);
    } catch (zheng_err) {
      console.error('[茶韵] 首页茶类加载失败：', zheng_err);
      zheng_cat_list_el.innerHTML = '';
      zheng_cat_list_el.appendChild(zheng_make_tip('茶类加载失败：' + (zheng_err.message || '请确认后端服务已启动'), true));
      if (zheng_cat_total_el) zheng_cat_total_el.textContent = '加载失败';
    }
  }

  // ---------------- 轮播 ----------------
  function zheng_render_dots(zheng_total) {
    if (!zheng_carousel_dots_el) return;
    zheng_carousel_dots_el.innerHTML = '';
    if (zheng_total <= 1) {
      zheng_carousel_dots_el.style.display = 'none';
      return;
    }
    zheng_carousel_dots_el.style.display = 'flex';
    for (var zheng_i = 0; zheng_i < zheng_total; zheng_i += 1) {
      var zheng_dot = document.createElement('button');
      zheng_dot.type = 'button';
      zheng_dot.className = 'zheng_carousel_dot' + (zheng_i === 0 ? ' is-active' : '');
      zheng_dot.setAttribute('aria-label', '切换到第 ' + (zheng_i + 1) + ' 张');
      zheng_dot.setAttribute('data-index', String(zheng_i));
      zheng_carousel_dots_el.appendChild(zheng_dot);
    }
  }

  function zheng_go(zheng_index) {
    if (!zheng_carousel_track_el || zheng_state.total === 0) return;
    zheng_state.index = (zheng_index + zheng_state.total) % zheng_state.total;
    zheng_carousel_track_el.style.transform = 'translateX(-' + (zheng_state.index * 100) + '%)';
    if (zheng_carousel_dots_el) {
      Array.prototype.forEach.call(zheng_carousel_dots_el.children, function (zheng_dot, zheng_i) {
        zheng_dot.classList.toggle('is-active', zheng_i === zheng_state.index);
      });
    }
  }

  function zheng_stop_autoplay() {
    if (zheng_state.timer) {
      clearInterval(zheng_state.timer);
      zheng_state.timer = null;
    }
  }

  function zheng_start_autoplay() {
    zheng_stop_autoplay();
    if (zheng_state.total <= 1) return;
    zheng_state.timer = setInterval(function () {
      zheng_go(zheng_state.index + 1);
    }, 4000);
  }

  function zheng_render_carousel(zheng_list) {
    if (!zheng_carousel_track_el) return;
    zheng_carousel_track_el.innerHTML = '';
    zheng_state.total = zheng_list.length;

    if (!zheng_list.length) {
      if (zheng_carousel_status_el) {
        zheng_carousel_status_el.textContent = '暂无轮播茶品，请稍后再来';
      }
      if (zheng_carousel_prev_el) zheng_carousel_prev_el.style.display = 'none';
      if (zheng_carousel_next_el) zheng_carousel_next_el.style.display = 'none';
      return;
    }

    zheng_list.forEach(function (zheng_tea) {
      var zheng_slide = document.createElement('a');
      zheng_slide.className = 'zheng_slide';
      zheng_slide.href = 'detail.html?id=' + encodeURIComponent(zheng_tea.id);

      var zheng_bg = document.createElement('span');
      zheng_bg.className = 'zheng_slide_bg';
      if (zheng_tea.cover) {
        zheng_bg.style.backgroundImage = 'url("' + zheng_tea.cover + '")';
      }

      var zheng_mask = document.createElement('span');
      zheng_mask.className = 'zheng_slide_mask';

      var zheng_top = document.createElement('span');
      zheng_top.className = 'zheng_slide_top';
      var zheng_top_icon = document.createElement('i');
      zheng_top_icon.className = 'zheng_icon zheng_icon_cup';
      var zheng_top_text = document.createElement('span');
      zheng_top_text.textContent = zheng_tea.categoryName || '当季茶品';
      zheng_top.appendChild(zheng_top_icon);
      zheng_top.appendChild(zheng_top_text);

      var zheng_body = document.createElement('span');
      zheng_body.className = 'zheng_slide_body';

      var zheng_title = document.createElement('span');
      zheng_title.className = 'zheng_slide_title';
      zheng_title.textContent = zheng_tea.title || '';

      var zheng_desc = document.createElement('span');
      zheng_desc.className = 'zheng_slide_desc';
      zheng_desc.textContent = zheng_tea.summary || zheng_tea.subtitle || '';

      var zheng_more = document.createElement('span');
      zheng_more.className = 'zheng_slide_more';
      zheng_more.textContent = '阅读全文 →';

      zheng_body.appendChild(zheng_title);
      zheng_body.appendChild(zheng_desc);
      zheng_body.appendChild(zheng_more);

      zheng_slide.appendChild(zheng_bg);
      zheng_slide.appendChild(zheng_mask);
      zheng_slide.appendChild(zheng_top);
      zheng_slide.appendChild(zheng_body);
      zheng_carousel_track_el.appendChild(zheng_slide);
    });

    if (zheng_carousel_status_el && zheng_carousel_status_el.parentNode) {
      zheng_carousel_status_el.parentNode.removeChild(zheng_carousel_status_el);
    }

    zheng_render_dots(zheng_state.total);
    zheng_go(0);
    zheng_start_autoplay();
  }

  async function zheng_load_carousel() {
    if (!zheng_carousel_track_el) return;
    try {
      var zheng_res = await zheng_request('/tea/list?page=1&size=5');
      var zheng_list = (zheng_res.data && zheng_res.data.list) || [];
      zheng_render_carousel(zheng_list);
      console.log('[茶韵] 首页轮播数据：', zheng_list);
    } catch (zheng_err) {
      console.error('[茶韵] 首页轮播加载失败：', zheng_err);
      if (zheng_carousel_status_el) {
        zheng_carousel_status_el.textContent = '轮播加载失败：' + (zheng_err.message || '请确认后端 http://localhost:525 已启动');
        zheng_carousel_status_el.classList.add('zheng_carousel_status--error');
      }
      if (zheng_carousel_prev_el) zheng_carousel_prev_el.style.display = 'none';
      if (zheng_carousel_next_el) zheng_carousel_next_el.style.display = 'none';
    }
  }

  // ---------------- 精选茶品 ----------------
  function zheng_format_views(zheng_views) {
    var zheng_num = Number(zheng_views) || 0;
    try {
      return zheng_num.toLocaleString('zh-CN');
    } catch (zheng_err) {
      return String(zheng_num);
    }
  }

  function zheng_render_featured(zheng_list) {
    if (!zheng_feature_grid_el) return;
    zheng_feature_grid_el.innerHTML = '';
    if (!zheng_list.length) {
      var zheng_empty = document.createElement('div');
      zheng_empty.className = 'zheng_empty';
      zheng_empty.textContent = '暂无推荐茶品';
      zheng_feature_grid_el.appendChild(zheng_empty);
      if (zheng_feature_count_el) zheng_feature_count_el.textContent = '0 款';
      return;
    }

    zheng_list.forEach(function (zheng_tea) {
      var zheng_card = document.createElement('a');
      zheng_card.className = 'zheng_feature_card';
      zheng_card.href = 'detail.html?id=' + encodeURIComponent(zheng_tea.id);

      var zheng_cover = document.createElement('div');
      zheng_cover.className = 'zheng_feature_cover';
      var zheng_img = document.createElement('img');
      zheng_img.src = zheng_tea.cover || '/images/tea_garden_morning.jpg';
      zheng_img.alt = zheng_tea.title || '茶品封面';
      zheng_img.loading = 'lazy';

      var zheng_cat = document.createElement('span');
      zheng_cat.className = 'zheng_feature_cat';
      zheng_cat.textContent = zheng_tea.categoryName || '茶品';

      zheng_cover.appendChild(zheng_img);
      zheng_cover.appendChild(zheng_cat);

      var zheng_body = document.createElement('div');
      zheng_body.className = 'zheng_feature_body';

      var zheng_title = document.createElement('h3');
      zheng_title.className = 'zheng_feature_title';
      zheng_title.textContent = zheng_tea.title || '';

      var zheng_desc = document.createElement('p');
      zheng_desc.className = 'zheng_feature_desc';
      zheng_desc.textContent = zheng_tea.summary || zheng_tea.subtitle || '';

      var zheng_meta = document.createElement('div');
      zheng_meta.className = 'zheng_feature_meta';
      zheng_meta.textContent = zheng_format_views(zheng_tea.views) + ' 阅读';

      zheng_body.appendChild(zheng_title);
      zheng_body.appendChild(zheng_desc);
      zheng_body.appendChild(zheng_meta);
      zheng_card.appendChild(zheng_cover);
      zheng_card.appendChild(zheng_body);
      zheng_feature_grid_el.appendChild(zheng_card);
    });

    if (zheng_feature_count_el) {
      zheng_feature_count_el.textContent = '共 ' + zheng_list.length + ' 款 · 编辑推荐';
    }
  }

  async function zheng_load_featured() {
    if (!zheng_feature_grid_el) return;
    try {
      var zheng_res = await zheng_request('/tea/list?page=1&size=4');
      var zheng_list = (zheng_res.data && zheng_res.data.list) || [];
      zheng_render_featured(zheng_list);
      console.log('[茶韵] 首页精选推荐数据：', zheng_list);
    } catch (zheng_err) {
      console.error('[茶韵] 首页精选推荐加载失败：', zheng_err);
      zheng_feature_grid_el.innerHTML = '';
      var zheng_empty = document.createElement('div');
      zheng_empty.className = 'zheng_empty';
      var zheng_strong = document.createElement('strong');
      zheng_strong.textContent = '推荐加载失败';
      var zheng_span = document.createElement('span');
      zheng_span.textContent = zheng_err.message || '请确认后端服务已启动';
      zheng_empty.appendChild(zheng_strong);
      zheng_empty.appendChild(zheng_span);
      zheng_feature_grid_el.appendChild(zheng_empty);
      if (zheng_feature_count_el) zheng_feature_count_el.textContent = '—';
    }
  }

  // ---------------- 交互绑定 ----------------
  function zheng_bind_carousel() {
    if (zheng_carousel_prev_el) {
      zheng_carousel_prev_el.addEventListener('click', function () {
        zheng_go(zheng_state.index - 1);
        zheng_start_autoplay();
      });
    }
    if (zheng_carousel_next_el) {
      zheng_carousel_next_el.addEventListener('click', function () {
        zheng_go(zheng_state.index + 1);
        zheng_start_autoplay();
      });
    }
    if (zheng_carousel_dots_el) {
      zheng_carousel_dots_el.addEventListener('click', function (zheng_event) {
        var zheng_target = zheng_event.target;
        if (!zheng_target || !zheng_target.classList.contains('zheng_carousel_dot')) return;
        var zheng_index = Number(zheng_target.getAttribute('data-index'));
        if (Number.isNaN(zheng_index)) return;
        zheng_go(zheng_index);
        zheng_start_autoplay();
      });
    }
    if (zheng_carousel_el) {
      zheng_carousel_el.addEventListener('mouseenter', zheng_stop_autoplay);
      zheng_carousel_el.addEventListener('mouseleave', zheng_start_autoplay);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    console.log('[茶韵] 首页加载完成：郑雯迪 · 24001010525');
    zheng_bind_carousel();
    zheng_load_categories();
    zheng_load_carousel();
    zheng_load_featured();
  });
})();
