/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：茶品列表页脚本，读取分类与分页茶品数据，实现筛选、分页与 URL 状态同步
 */
(function () {
  'use strict';

  var ZHENG_PAGE_SIZE = 9;
  var ZHENG_MAX_PAGE_BTN = 5;

  var zheng_state = {
    page: 1,
    size: ZHENG_PAGE_SIZE,
    categoryId: 0,
    kw: '',
    total: 0,
    totalPages: 0
  };

  var zheng_categories = [];

  var zheng_filter_el = document.getElementById('zheng_list_filters');
  var zheng_grid_el = document.getElementById('zheng_list_grid');
  var zheng_pager_el = document.getElementById('zheng_list_pager');
  var zheng_result_el = document.getElementById('zheng_list_result');
  var zheng_hint_el = document.getElementById('zheng_list_hint');

  // 正整数解析，非法值返回 0
  function zheng_to_positive_int(zheng_value) {
    var zheng_num = parseInt(zheng_value, 10);
    return !isNaN(zheng_num) && zheng_num > 0 ? zheng_num : 0;
  }

  // 读取 URL 参数，保持刷新后的筛选与页码
  function zheng_read_url() {
    var zheng_params = new URLSearchParams(window.location.search);
    zheng_state.page = zheng_to_positive_int(zheng_params.get('page')) || 1;
    zheng_state.categoryId = zheng_to_positive_int(zheng_params.get('categoryId'));
    zheng_state.kw = (zheng_params.get('kw') || '').trim();
  }

  // 使用 replaceState 同步地址栏，不产生历史堆栈
  function zheng_sync_url() {
    var zheng_params = new URLSearchParams();
    if (zheng_state.page > 1) {
      zheng_params.set('page', String(zheng_state.page));
    }
    if (zheng_state.categoryId) {
      zheng_params.set('categoryId', String(zheng_state.categoryId));
    }
    if (zheng_state.kw) {
      zheng_params.set('kw', zheng_state.kw);
    }
    var zheng_query = zheng_params.toString();
    window.history.replaceState(
      null,
      '',
      window.location.pathname + (zheng_query ? '?' + zheng_query : '')
    );
  }

  function zheng_make_tip(zheng_text) {
    var zheng_tip = document.createElement('p');
    zheng_tip.className = 'zheng_tip zheng_tip--error';
    zheng_tip.textContent = zheng_text;
    return zheng_tip;
  }

  // ---------------- 分类筛选 ----------------
  function zheng_make_filter_btn(zheng_id, zheng_name, zheng_count) {
    var zheng_btn = document.createElement('button');
    zheng_btn.type = 'button';
    zheng_btn.className = 'zheng_filter_btn';
    zheng_btn.setAttribute('data-id', String(zheng_id));
    zheng_btn.textContent = zheng_name;
    if (typeof zheng_count === 'number' && zheng_count >= 0) {
      var zheng_count_el = document.createElement('span');
      zheng_count_el.className = 'zheng_filter_count';
      zheng_count_el.textContent = zheng_count + ' 款';
      zheng_btn.appendChild(zheng_count_el);
    }
    return zheng_btn;
  }

  function zheng_render_filters() {
    if (!zheng_filter_el) return;
    zheng_filter_el.innerHTML = '';
    zheng_filter_el.appendChild(zheng_make_filter_btn(0, '全部', null));
    zheng_categories.forEach(function (zheng_cat) {
      zheng_filter_el.appendChild(
        zheng_make_filter_btn(zheng_cat.id, zheng_cat.name, Number(zheng_cat.teaCount) || 0)
      );
    });
    zheng_update_filter_active();
  }

  function zheng_update_filter_active() {
    if (!zheng_filter_el) return;
    Array.prototype.forEach.call(
      zheng_filter_el.querySelectorAll('.zheng_filter_btn'),
      function (zheng_btn) {
        zheng_btn.classList.toggle(
          'is-active',
          zheng_to_positive_int(zheng_btn.getAttribute('data-id')) === zheng_state.categoryId
        );
      }
    );
  }

  async function zheng_load_categories() {
    if (!zheng_filter_el) return;
    try {
      var zheng_res = await zheng_request('/category/list');
      zheng_categories = (zheng_res.data && zheng_res.data.list) || [];
      zheng_render_filters();
      console.log('[茶韵] 列表页茶类数据：', zheng_categories);
    } catch (zheng_err) {
      console.error('[茶韵] 列表页茶类加载失败：', zheng_err);
      zheng_filter_el.innerHTML = '';
      zheng_filter_el.appendChild(zheng_make_filter_btn(0, '全部', null));
      zheng_filter_el.appendChild(
        zheng_make_tip('茶类加载失败：' + (zheng_err.message || '请确认后端服务已启动'))
      );
    }
  }

  // ---------------- 骨架屏与卡片 ----------------
  function zheng_show_skeletons() {
    if (!zheng_grid_el) return;
    zheng_grid_el.innerHTML = '';
    for (var zheng_i = 0; zheng_i < ZHENG_PAGE_SIZE; zheng_i += 1) {
      var zheng_card = document.createElement('div');
      zheng_card.className = 'zheng_list_skeleton_card';

      var zheng_cover = document.createElement('span');
      zheng_cover.className = 'zheng_skeleton zheng_list_skeleton_cover';

      var zheng_body = document.createElement('div');
      zheng_body.className = 'zheng_list_skeleton_body';

      var zheng_sm = document.createElement('span');
      zheng_sm.className = 'zheng_skeleton zheng_list_skeleton_line zheng_list_skeleton_line--sm';
      var zheng_line_a = document.createElement('span');
      zheng_line_a.className = 'zheng_skeleton zheng_list_skeleton_line';
      var zheng_line_b = document.createElement('span');
      zheng_line_b.className = 'zheng_skeleton zheng_list_skeleton_line';
      var zheng_xs = document.createElement('span');
      zheng_xs.className = 'zheng_skeleton zheng_list_skeleton_line zheng_list_skeleton_line--xs';

      zheng_body.appendChild(zheng_sm);
      zheng_body.appendChild(zheng_line_a);
      zheng_body.appendChild(zheng_line_b);
      zheng_body.appendChild(zheng_xs);
      zheng_card.appendChild(zheng_cover);
      zheng_card.appendChild(zheng_body);
      zheng_grid_el.appendChild(zheng_card);
    }
    if (zheng_pager_el) {
      zheng_pager_el.innerHTML = '';
      zheng_pager_el.hidden = true;
    }
    if (zheng_result_el) {
      zheng_result_el.textContent = '正在加载茶品…';
    }
    if (zheng_hint_el) {
      zheng_hint_el.textContent = '数据来源 /api/tea/list';
    }
  }

  function zheng_make_tag(zheng_text) {
    var zheng_tag = document.createElement('span');
    zheng_tag.className = 'zheng_tag';
    zheng_tag.textContent = zheng_text;
    return zheng_tag;
  }

  function zheng_render_cards(zheng_list) {
    if (!zheng_grid_el) return;
    zheng_grid_el.innerHTML = '';

    if (!zheng_list.length) {
      var zheng_empty = document.createElement('div');
      zheng_empty.className = 'zheng_empty zheng_list_empty';
      var zheng_strong = document.createElement('strong');
      zheng_strong.textContent = '没有找到相关茶品';
      var zheng_span = document.createElement('span');
      zheng_span.textContent = '试试切换其他茶类，或检查链接中的筛选条件。';
      zheng_empty.appendChild(zheng_strong);
      zheng_empty.appendChild(zheng_span);
      zheng_grid_el.appendChild(zheng_empty);
      return;
    }

    zheng_list.forEach(function (zheng_tea) {
      var zheng_card = document.createElement('a');
      zheng_card.className = 'zheng_list_card';
      zheng_card.href = 'detail.html?id=' + encodeURIComponent(zheng_tea.id);

      var zheng_cover = document.createElement('div');
      zheng_cover.className = 'zheng_list_card_cover';
      var zheng_img = document.createElement('img');
      zheng_img.src = zheng_tea.cover || '/images/tea_garden_morning.jpg';
      zheng_img.alt = zheng_tea.title || '茶品封面';
      zheng_img.loading = 'lazy';
      zheng_cover.appendChild(zheng_img);

      var zheng_cat = document.createElement('span');
      zheng_cat.className = 'zheng_list_card_cat';
      zheng_cat.textContent = zheng_tea.categoryName || '茶品';
      zheng_cover.appendChild(zheng_cat);

      var zheng_body = document.createElement('div');
      zheng_body.className = 'zheng_list_card_body';

      var zheng_title = document.createElement('h3');
      zheng_title.className = 'zheng_list_card_title';
      zheng_title.textContent = zheng_tea.title || '';

      var zheng_summary = document.createElement('p');
      zheng_summary.className = 'zheng_list_card_summary';
      zheng_summary.textContent = zheng_tea.summary || zheng_tea.subtitle || '';

      var zheng_tags = document.createElement('div');
      zheng_tags.className = 'zheng_list_card_tags';
      (zheng_tea.tags || []).slice(0, 3).forEach(function (zheng_tag) {
        zheng_tags.appendChild(zheng_make_tag(zheng_tag));
      });

      var zheng_meta = document.createElement('div');
      zheng_meta.className = 'zheng_list_card_meta';
      var zheng_views = document.createElement('span');
      zheng_views.className = 'zheng_list_views';
      zheng_views.textContent = '阅读 ' + (Number(zheng_tea.views) || 0).toLocaleString('zh-CN');
      var zheng_date = document.createElement('span');
      zheng_date.textContent = zheng_format_date(zheng_tea.publishTime);
      zheng_meta.appendChild(zheng_views);
      zheng_meta.appendChild(zheng_date);

      zheng_body.appendChild(zheng_title);
      zheng_body.appendChild(zheng_summary);
      zheng_body.appendChild(zheng_tags);
      zheng_body.appendChild(zheng_meta);

      zheng_card.appendChild(zheng_cover);
      zheng_card.appendChild(zheng_body);
      zheng_grid_el.appendChild(zheng_card);
    });
  }

  // ---------------- 结果信息与分页 ----------------
  function zheng_current_category_name() {
    for (var zheng_i = 0; zheng_i < zheng_categories.length; zheng_i += 1) {
      if (zheng_categories[zheng_i].id === zheng_state.categoryId) {
        return zheng_categories[zheng_i].name;
      }
    }
    return '全部茶类';
  }

  function zheng_render_result() {
    if (!zheng_result_el) return;
    zheng_result_el.textContent = '';
    zheng_result_el.appendChild(
      document.createTextNode('当前：' + zheng_current_category_name() + ' · 共 ')
    );
    var zheng_total = document.createElement('b');
    zheng_total.textContent = String(zheng_state.total);
    zheng_result_el.appendChild(zheng_total);
    zheng_result_el.appendChild(document.createTextNode(' 条茶品'));
    if (zheng_state.kw) {
      zheng_result_el.appendChild(document.createTextNode(' · 关键词：' + zheng_state.kw));
    }
    if (zheng_hint_el) {
      zheng_hint_el.textContent = zheng_state.totalPages > 1
        ? '第 ' + zheng_state.page + ' / ' + zheng_state.totalPages + ' 页 · 每页 ' + zheng_state.size + ' 条'
        : '每页 ' + zheng_state.size + ' 条';
    }
  }

  // 页码窗口，最多显示 max 个连续页码
  function zheng_page_numbers(zheng_current, zheng_total, zheng_max) {
    var zheng_numbers = [];
    if (zheng_total <= zheng_max) {
      for (var zheng_i = 1; zheng_i <= zheng_total; zheng_i += 1) {
        zheng_numbers.push(zheng_i);
      }
      return zheng_numbers;
    }
    var zheng_start = zheng_current - Math.floor(zheng_max / 2);
    if (zheng_start < 1) {
      zheng_start = 1;
    }
    if (zheng_start + zheng_max - 1 > zheng_total) {
      zheng_start = zheng_total - zheng_max + 1;
    }
    for (var zheng_j = 0; zheng_j < zheng_max; zheng_j += 1) {
      zheng_numbers.push(zheng_start + zheng_j);
    }
    return zheng_numbers;
  }

  function zheng_make_pager_btn(zheng_text, zheng_page, zheng_active, zheng_disabled) {
    var zheng_btn = document.createElement('button');
    zheng_btn.type = 'button';
    zheng_btn.className = 'zheng_pager_btn' + (zheng_active ? ' is-active' : '');
    zheng_btn.textContent = zheng_text;
    zheng_btn.setAttribute('data-page', String(zheng_page));
    zheng_btn.disabled = !!zheng_disabled;
    if (zheng_active) {
      zheng_btn.setAttribute('aria-current', 'page');
    }
    return zheng_btn;
  }

  function zheng_render_pager() {
    if (!zheng_pager_el) return;
    zheng_pager_el.innerHTML = '';

    var zheng_total_el = document.createElement('span');
    zheng_total_el.className = 'zheng_pager_total';
    zheng_total_el.appendChild(document.createTextNode('共 '));
    var zheng_total_num = document.createElement('b');
    zheng_total_num.textContent = String(zheng_state.total);
    zheng_total_el.appendChild(zheng_total_num);
    zheng_total_el.appendChild(document.createTextNode(' 条'));
    zheng_pager_el.appendChild(zheng_total_el);

    if (zheng_state.totalPages <= 1) {
      return;
    }

    zheng_pager_el.appendChild(
      zheng_make_pager_btn('上一页', zheng_state.page - 1, false, zheng_state.page <= 1)
    );

    zheng_page_numbers(zheng_state.page, zheng_state.totalPages, ZHENG_MAX_PAGE_BTN).forEach(
      function (zheng_num) {
        zheng_pager_el.appendChild(
          zheng_make_pager_btn(String(zheng_num), zheng_num, zheng_num === zheng_state.page, false)
        );
      }
    );

    zheng_pager_el.appendChild(
      zheng_make_pager_btn(
        '下一页',
        zheng_state.page + 1,
        false,
        zheng_state.page >= zheng_state.totalPages
      )
    );
  }

  // ---------------- 数据加载 ----------------
  async function zheng_load_teas() {
    if (!zheng_grid_el) return;
    zheng_show_skeletons();

    var zheng_query = '/tea/list?page=' + zheng_state.page + '&size=' + zheng_state.size;
    if (zheng_state.categoryId) {
      zheng_query += '&categoryId=' + zheng_state.categoryId;
    }
    if (zheng_state.kw) {
      zheng_query += '&kw=' + encodeURIComponent(zheng_state.kw);
    }

    try {
      var zheng_res = await zheng_request(zheng_query);
      var zheng_data = zheng_res.data || {};
      var zheng_list = zheng_data.list || [];

      zheng_state.total = Number(zheng_data.total) || 0;
      zheng_state.totalPages = Number(zheng_data.totalPages) || 0;

      // 页码越界时回退到最后一页
      if (zheng_state.totalPages && zheng_state.page > zheng_state.totalPages) {
        zheng_state.page = zheng_state.totalPages;
        zheng_sync_url();
        zheng_load_teas();
        return;
      }

      zheng_render_cards(zheng_list);
      zheng_render_result();
      zheng_render_pager();
      zheng_pager_el.hidden = false;
      console.log('[茶韵] 茶品列表数据：', zheng_data);
    } catch (zheng_err) {
      console.error('[茶韵] 茶品列表加载失败：', zheng_err);
      zheng_grid_el.innerHTML = '';
      zheng_grid_el.appendChild(
        zheng_make_tip('茶品加载失败：' + (zheng_err.message || '请确认后端 http://localhost:525 已启动'))
      );
      if (zheng_result_el) {
        zheng_result_el.textContent = '茶品加载失败';
      }
      if (zheng_hint_el) {
        zheng_hint_el.textContent = '请稍后重试';
      }
      if (zheng_pager_el) {
        zheng_pager_el.innerHTML = '';
        zheng_pager_el.hidden = true;
      }
    }
  }

  // ---------------- 交互绑定 ----------------
  function zheng_go_page(zheng_page) {
    if (zheng_page === zheng_state.page) return;
    zheng_state.page = zheng_page;
    zheng_sync_url();
    zheng_load_teas();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function zheng_bind_events() {
    if (zheng_filter_el) {
      zheng_filter_el.addEventListener('click', function (zheng_event) {
        var zheng_btn = zheng_event.target.closest('.zheng_filter_btn');
        if (!zheng_btn) return;
        var zheng_id = zheng_to_positive_int(zheng_btn.getAttribute('data-id'));
        if (zheng_id === zheng_state.categoryId) return;
        zheng_state.categoryId = zheng_id;
        zheng_state.page = 1;
        zheng_sync_url();
        zheng_update_filter_active();
        zheng_load_teas();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (zheng_pager_el) {
      zheng_pager_el.addEventListener('click', function (zheng_event) {
        var zheng_btn = zheng_event.target.closest('.zheng_pager_btn');
        if (!zheng_btn || zheng_btn.disabled || zheng_btn.classList.contains('is-active')) return;
        var zheng_page = zheng_to_positive_int(zheng_btn.getAttribute('data-page'));
        if (!zheng_page || zheng_page < 1 || zheng_page > zheng_state.totalPages) return;
        zheng_go_page(zheng_page);
      });
    }
  }

  function zheng_init() {
    zheng_read_url();
    zheng_bind_events();
    zheng_load_categories();
    zheng_load_teas();
    console.log('[茶韵] 茶品列表页初始化：', {
      page: zheng_state.page,
      categoryId: zheng_state.categoryId,
      kw: zheng_state.kw
    });
  }

  zheng_init();
})();
