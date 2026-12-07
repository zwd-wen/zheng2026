/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：茶品搜索页脚本，实现防抖搜索、两列结果渲染与 localStorage 搜索历史
 */
(function () {
  'use strict';

  var ZHENG_HISTORY_KEY = 'zheng_search_history';
  var ZHENG_HISTORY_MAX = 8;
  var ZHENG_DEBOUNCE = 400;

  var zheng_state = {
    kw: '',
    seq: 0,
    timer: null
  };

  var zheng_form_el = document.getElementById('zheng_search_form');
  var zheng_input_el = document.getElementById('zheng_search_input');
  var zheng_grid_el = document.getElementById('zheng_search_grid');
  var zheng_count_el = document.getElementById('zheng_search_count');
  var zheng_history_wrap_el = document.getElementById('zheng_search_history_wrap');
  var zheng_history_list_el = document.getElementById('zheng_search_history');

  // 地址栏同步关键词，刷新后可直接复用
  function zheng_sync_url() {
    var zheng_params = new URLSearchParams();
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

  // ---------------- 搜索历史 ----------------
  function zheng_read_history() {
    try {
      var zheng_raw = localStorage.getItem(ZHENG_HISTORY_KEY);
      var zheng_list = zheng_raw ? JSON.parse(zheng_raw) : [];
      if (!Array.isArray(zheng_list)) return [];
      return zheng_list
        .filter(function (zheng_item) {
          return typeof zheng_item === 'string' && zheng_item.trim() !== '';
        })
        .slice(0, ZHENG_HISTORY_MAX);
    } catch (zheng_err) {
      console.error('[茶韵] 读取搜索历史失败：', zheng_err);
      return [];
    }
  }

  function zheng_render_history(zheng_list) {
    if (!zheng_history_wrap_el || !zheng_history_list_el) return;
    var zheng_items = zheng_list || zheng_read_history();
    zheng_history_list_el.innerHTML = '';
    zheng_history_wrap_el.hidden = zheng_items.length === 0;
    zheng_items.forEach(function (zheng_kw) {
      var zheng_btn = document.createElement('button');
      zheng_btn.type = 'button';
      zheng_btn.className = 'zheng_search_history_item';
      zheng_btn.setAttribute('data-kw', zheng_kw);
      zheng_btn.textContent = zheng_kw;
      zheng_history_list_el.appendChild(zheng_btn);
    });
  }

  function zheng_add_history(zheng_kw) {
    var zheng_list = zheng_read_history().filter(function (zheng_item) {
      return zheng_item !== zheng_kw;
    });
    zheng_list.unshift(zheng_kw);
    zheng_list = zheng_list.slice(0, ZHENG_HISTORY_MAX);
    try {
      localStorage.setItem(ZHENG_HISTORY_KEY, JSON.stringify(zheng_list));
    } catch (zheng_err) {
      console.error('[茶韵] 保存搜索历史失败：', zheng_err);
    }
    zheng_render_history(zheng_list);
  }

  // ---------------- 结果渲染 ----------------
  function zheng_make_tag(zheng_text) {
    var zheng_tag = document.createElement('span');
    zheng_tag.className = 'zheng_tag';
    zheng_tag.textContent = zheng_text;
    return zheng_tag;
  }

  function zheng_show_skeletons() {
    if (!zheng_grid_el) return;
    zheng_grid_el.innerHTML = '';
    for (var zheng_i = 0; zheng_i < 4; zheng_i += 1) {
      var zheng_card = document.createElement('div');
      zheng_card.className = 'zheng_search_skeleton_card';

      var zheng_cover = document.createElement('span');
      zheng_cover.className = 'zheng_skeleton zheng_search_skeleton_cover';

      var zheng_body = document.createElement('div');
      zheng_body.className = 'zheng_search_skeleton_body';

      var zheng_sm = document.createElement('span');
      zheng_sm.className = 'zheng_skeleton zheng_search_skeleton_line zheng_search_skeleton_line--sm';
      var zheng_line_a = document.createElement('span');
      zheng_line_a.className = 'zheng_skeleton zheng_search_skeleton_line';
      var zheng_line_b = document.createElement('span');
      zheng_line_b.className = 'zheng_skeleton zheng_search_skeleton_line';
      var zheng_xs = document.createElement('span');
      zheng_xs.className = 'zheng_skeleton zheng_search_skeleton_line zheng_search_skeleton_line--xs';

      zheng_body.appendChild(zheng_sm);
      zheng_body.appendChild(zheng_line_a);
      zheng_body.appendChild(zheng_line_b);
      zheng_body.appendChild(zheng_xs);
      zheng_card.appendChild(zheng_cover);
      zheng_card.appendChild(zheng_body);
      zheng_grid_el.appendChild(zheng_card);
    }
  }

  function zheng_show_empty(zheng_title, zheng_desc) {
    if (!zheng_grid_el) return;
    zheng_grid_el.innerHTML = '';
    var zheng_empty = document.createElement('div');
    zheng_empty.className = 'zheng_empty zheng_search_empty';
    var zheng_strong = document.createElement('strong');
    zheng_strong.textContent = zheng_title;
    var zheng_span = document.createElement('span');
    zheng_span.textContent = zheng_desc;
    zheng_empty.appendChild(zheng_strong);
    zheng_empty.appendChild(zheng_span);
    zheng_grid_el.appendChild(zheng_empty);
  }

  function zheng_show_error(zheng_message) {
    if (!zheng_grid_el) return;
    zheng_grid_el.innerHTML = '';
    var zheng_tip = document.createElement('p');
    zheng_tip.className = 'zheng_tip zheng_tip--error';
    zheng_tip.textContent = zheng_message;
    zheng_grid_el.appendChild(zheng_tip);
  }

  function zheng_render_cards(zheng_list) {
    if (!zheng_grid_el) return;
    zheng_grid_el.innerHTML = '';
    zheng_list.forEach(function (zheng_tea) {
      var zheng_card = document.createElement('a');
      zheng_card.className = 'zheng_search_card';
      zheng_card.href = 'detail.html?id=' + encodeURIComponent(zheng_tea.id);

      var zheng_cover = document.createElement('div');
      zheng_cover.className = 'zheng_search_card_cover';
      var zheng_img = document.createElement('img');
      zheng_img.src = zheng_tea.cover || '/images/tea_garden_morning.jpg';
      zheng_img.alt = zheng_tea.title || '茶品封面';
      zheng_img.loading = 'lazy';
      zheng_cover.appendChild(zheng_img);

      var zheng_cat = document.createElement('span');
      zheng_cat.className = 'zheng_search_card_cat';
      zheng_cat.textContent = zheng_tea.categoryName || '茶品';
      zheng_cover.appendChild(zheng_cat);

      var zheng_body = document.createElement('div');
      zheng_body.className = 'zheng_search_card_body';

      var zheng_title = document.createElement('h3');
      zheng_title.className = 'zheng_search_card_title';
      zheng_title.textContent = zheng_tea.title || '';

      var zheng_desc = document.createElement('p');
      zheng_desc.className = 'zheng_search_card_desc';
      zheng_desc.textContent = zheng_tea.summary || zheng_tea.subtitle || '';

      var zheng_tags = document.createElement('div');
      zheng_tags.className = 'zheng_search_card_tags';
      (zheng_tea.tags || []).slice(0, 3).forEach(function (zheng_tag) {
        zheng_tags.appendChild(zheng_make_tag(zheng_tag));
      });

      zheng_body.appendChild(zheng_title);
      zheng_body.appendChild(zheng_desc);
      zheng_body.appendChild(zheng_tags);
      zheng_card.appendChild(zheng_cover);
      zheng_card.appendChild(zheng_body);
      zheng_grid_el.appendChild(zheng_card);
    });
  }

  function zheng_render_count(zheng_kw, zheng_total) {
    if (!zheng_count_el) return;
    zheng_count_el.textContent = '';
    zheng_count_el.appendChild(document.createTextNode('关键词 '));
    var zheng_kw_el = document.createElement('span');
    zheng_kw_el.className = 'zheng_search_keyword';
    zheng_kw_el.textContent = '「' + zheng_kw + '」';
    zheng_count_el.appendChild(zheng_kw_el);
    zheng_count_el.appendChild(document.createTextNode(' · 共 '));
    var zheng_total_el = document.createElement('b');
    zheng_total_el.textContent = String(zheng_total);
    zheng_count_el.appendChild(zheng_total_el);
    zheng_count_el.appendChild(document.createTextNode(' 条结果'));
  }

  // ---------------- 搜索流程 ----------------
  function zheng_reset() {
    if (zheng_state.timer) {
      clearTimeout(zheng_state.timer);
      zheng_state.timer = null;
    }
    zheng_state.seq += 1;
    zheng_state.kw = '';
    zheng_sync_url();
    zheng_show_empty('输入关键词，开始寻茶', '支持茶名、产地与标签，例如「白茶」「武夷山」「乌龙」。');
    if (zheng_count_el) {
      zheng_count_el.textContent = '输入关键词开始搜索';
    }
  }

  async function zheng_do_search(zheng_value, zheng_record) {
    var zheng_kw = (zheng_value || '').trim();
    if (!zheng_kw) {
      zheng_reset();
      return;
    }
    if (zheng_state.timer) {
      clearTimeout(zheng_state.timer);
      zheng_state.timer = null;
    }
    if (zheng_record) {
      zheng_add_history(zheng_kw);
    }

    zheng_state.kw = zheng_kw;
    zheng_state.seq += 1;
    var zheng_seq = zheng_state.seq;
    zheng_sync_url();
    zheng_show_skeletons();
    if (zheng_count_el) {
      zheng_count_el.textContent = '正在搜索「' + zheng_kw + '」…';
    }

    try {
      var zheng_res = await zheng_request('/tea/search?kw=' + encodeURIComponent(zheng_kw));
      if (zheng_seq !== zheng_state.seq) return;

      var zheng_data = zheng_res.data || {};
      var zheng_list = zheng_data.list || [];
      var zheng_total = typeof zheng_data.total === 'number' ? zheng_data.total : zheng_list.length;

      if (!zheng_list.length) {
        zheng_show_empty('没有找到相关茶品', '换个关键词试试，例如「白茶」「武夷山」或「兰花香」。');
      } else {
        zheng_render_cards(zheng_list);
      }
      zheng_render_count(zheng_kw, zheng_total);
      console.log('[茶韵] 搜索结果：', zheng_data);
    } catch (zheng_err) {
      if (zheng_seq !== zheng_state.seq) return;
      console.error('[茶韵] 搜索失败：', zheng_err);
      zheng_show_error('搜索失败：' + (zheng_err.message || '请确认后端 http://localhost:525 已启动'));
      if (zheng_count_el) {
        zheng_count_el.textContent = '搜索失败';
      }
    }
  }

  // ---------------- 交互绑定 ----------------
  function zheng_bind_events() {
    if (zheng_form_el) {
      zheng_form_el.addEventListener('submit', function (zheng_event) {
        zheng_event.preventDefault();
        zheng_do_search(zheng_input_el ? zheng_input_el.value : '', true);
      });
    }

    if (zheng_input_el) {
      zheng_input_el.addEventListener('input', function () {
        var zheng_value = zheng_input_el.value.trim();
        if (zheng_state.timer) {
          clearTimeout(zheng_state.timer);
          zheng_state.timer = null;
        }
        if (!zheng_value) {
          zheng_reset();
          return;
        }
        zheng_state.timer = setTimeout(function () {
          zheng_do_search(zheng_value, false);
        }, ZHENG_DEBOUNCE);
      });
    }

    if (zheng_history_list_el) {
      zheng_history_list_el.addEventListener('click', function (zheng_event) {
        var zheng_btn = zheng_event.target.closest('.zheng_search_history_item');
        if (!zheng_btn) return;
        var zheng_kw = zheng_btn.getAttribute('data-kw') || '';
        if (zheng_input_el) {
          zheng_input_el.value = zheng_kw;
        }
        zheng_do_search(zheng_kw, true);
      });
    }
  }

  function zheng_init() {
    zheng_bind_events();
    zheng_render_history();

    var zheng_params = new URLSearchParams(window.location.search);
    var zheng_kw = (zheng_params.get('kw') || '').trim();
    if (zheng_kw) {
      if (zheng_input_el) {
        zheng_input_el.value = zheng_kw;
      }
      zheng_do_search(zheng_kw, true);
    }
    console.log('[茶韵] 搜索页初始化，历史记录：', zheng_read_history());
  }

  zheng_init();
})();
