/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：PC 端茶品详情页脚本，负责详情渲染、吸顶目录、收藏切换、浏览足迹与标签权重、
 *          相似推荐以及 AI 茶博士问答，所有接口数据与错误均输出到浏览器控制台
 */
(function () {
  'use strict';

  var zheng_history_key = 'zheng_history';
  var zheng_tags_key = 'zheng_tags';
  var zheng_history_limit = 20;
  var zheng_recent_limit = 5;

  var zheng_el = {};
  var zheng_state = {
    id: 0,
    detail: null,
    history: [],
    favorited: false,
    aiBusy: false,
    greeted: false,
    chart: null
  };
  var zheng_scroll_ticking = false;

  // 创建带类名与文本的元素
  function zheng_make(zheng_tag, zheng_class, zheng_text) {
    var zheng_node = document.createElement(zheng_tag);
    if (zheng_class) {
      zheng_node.className = zheng_class;
    }
    if (zheng_text !== undefined && zheng_text !== null) {
      zheng_node.textContent = String(zheng_text);
    }
    return zheng_node;
  }

  // 读取 URL 中的茶品 ID
  function zheng_get_query_id() {
    var zheng_search = window.location.search || '';
    var zheng_params = new URLSearchParams(zheng_search);
    var zheng_id = Number.parseInt(zheng_params.get('id'), 10);
    return Number.isFinite(zheng_id) && zheng_id > 0 ? zheng_id : 0;
  }

  // 日期格式化（兼容 ISO 字符串）
  function zheng_format_time(zheng_value) {
    if (!zheng_value) {
      return '';
    }
    var zheng_date = new Date(zheng_value);
    if (Number.isNaN(zheng_date.getTime())) {
      zheng_date = new Date(String(zheng_value).replace(/-/g, '/'));
    }
    if (Number.isNaN(zheng_date.getTime())) {
      return String(zheng_value).slice(0, 10);
    }
    var zheng_pad = function (zheng_num) {
      return String(zheng_num).padStart(2, '0');
    };
    return zheng_date.getFullYear() + '-' + zheng_pad(zheng_date.getMonth() + 1) + '-' + zheng_pad(zheng_date.getDate());
  }

  // 阅读量千分位
  function zheng_format_views(zheng_value) {
    var zheng_num = Number(zheng_value);
    if (!Number.isFinite(zheng_num)) {
      return '0';
    }
    return zheng_num.toLocaleString('zh-CN');
  }

  // 读取本地浏览足迹
  function zheng_read_history() {
    try {
      var zheng_raw = localStorage.getItem(zheng_history_key);
      var zheng_list = zheng_raw ? JSON.parse(zheng_raw) : [];
      if (!Array.isArray(zheng_list)) {
        return [];
      }
      return zheng_list.filter(function (zheng_item) {
        return zheng_item && zheng_item.id;
      });
    } catch (zheng_err) {
      console.error('[茶韵] 读取浏览足迹失败：', zheng_err);
      return [];
    }
  }

  // 写入浏览足迹，并同步最近 5 次的标签到 sessionStorage
  function zheng_record_history(zheng_detail) {
    var zheng_list = zheng_read_history().filter(function (zheng_item) {
      return Number(zheng_item.id) !== Number(zheng_detail.id);
    });
    zheng_list.unshift({
      id: zheng_detail.id,
      title: zheng_detail.title || '',
      cover: zheng_detail.cover || '',
      tags: Array.isArray(zheng_detail.tags) ? zheng_detail.tags.slice(0, 8) : [],
      time: Date.now()
    });
    if (zheng_list.length > zheng_history_limit) {
      zheng_list = zheng_list.slice(0, zheng_history_limit);
    }
    try {
      localStorage.setItem(zheng_history_key, JSON.stringify(zheng_list));
    } catch (zheng_err) {
      console.error('[茶韵] 保存浏览足迹失败：', zheng_err);
    }

    var zheng_seen = Object.create(null);
    var zheng_tags = [];
    zheng_list.slice(0, zheng_recent_limit).forEach(function (zheng_item) {
      (Array.isArray(zheng_item.tags) ? zheng_item.tags : []).forEach(function (zheng_tag) {
        var zheng_key = String(zheng_tag).trim();
        if (!zheng_key || zheng_seen[zheng_key]) {
          return;
        }
        zheng_seen[zheng_key] = true;
        zheng_tags.push(zheng_key);
      });
    });
    try {
      sessionStorage.setItem(zheng_tags_key, JSON.stringify(zheng_tags));
    } catch (zheng_err) {
      console.error('[茶韵] 保存最近浏览标签失败：', zheng_err);
    }
    console.log('[茶韵] 浏览足迹已更新：', zheng_list);
    console.log('[茶韵] 最近 5 次浏览标签（供推荐使用）：', zheng_tags);
    zheng_state.history = zheng_list;
    return zheng_tags;
  }

  // 计算最近 5 次浏览的标签权重：0.8 ^ 步数，同标签累加
  function zheng_compute_tag_weights() {
    var zheng_map = Object.create(null);
    zheng_state.history.slice(0, zheng_recent_limit).forEach(function (zheng_item, zheng_index) {
      var zheng_weight = Math.pow(0.8, zheng_index);
      (Array.isArray(zheng_item.tags) ? zheng_item.tags : []).forEach(function (zheng_tag) {
        var zheng_key = String(zheng_tag).trim();
        if (!zheng_key) {
          return;
        }
        zheng_map[zheng_key] = (zheng_map[zheng_key] || 0) + zheng_weight;
      });
    });
    return Object.keys(zheng_map).map(function (zheng_key) {
      return { name: zheng_key, value: Number(zheng_map[zheng_key].toFixed(3)) };
    }).sort(function (zheng_a, zheng_b) {
      return zheng_b.value - zheng_a.value;
    }).slice(0, 6);
  }

  // 缓存页面节点
  function zheng_cache_elements() {
    zheng_el.topbar = document.querySelector('.zheng_topbar');
    zheng_el.layout = document.getElementById('zheng_detail_layout');
    zheng_el.status = document.getElementById('zheng_detail_status');
    zheng_el.breadcrumb = document.getElementById('zheng_breadcrumb');
    zheng_el.article = document.getElementById('zheng_detail_article');
    zheng_el.coverImg = document.getElementById('zheng_detail_cover_img');
    zheng_el.title = document.getElementById('zheng_detail_title');
    zheng_el.subtitle = document.getElementById('zheng_detail_subtitle');
    zheng_el.meta = document.getElementById('zheng_detail_meta');
    zheng_el.tags = document.getElementById('zheng_detail_tags');
    zheng_el.favBtn = document.getElementById('zheng_detail_fav');
    zheng_el.favIcon = document.getElementById('zheng_detail_fav_icon');
    zheng_el.favText = document.getElementById('zheng_detail_fav_text');
    zheng_el.favHint = document.getElementById('zheng_detail_fav_hint');
    zheng_el.toc = document.getElementById('zheng_detail_toc');
    zheng_el.tocList = document.getElementById('zheng_detail_toc_list');
    zheng_el.tocCount = document.getElementById('zheng_detail_toc_count');
    zheng_el.content = document.getElementById('zheng_detail_content');
    zheng_el.chartCard = document.getElementById('zheng_detail_chart_card');
    zheng_el.chart = document.getElementById('zheng_detail_chart');
    zheng_el.chartEmpty = document.getElementById('zheng_detail_chart_empty');
    zheng_el.chartHint = document.getElementById('zheng_detail_chart_hint');
    zheng_el.recommend = document.getElementById('zheng_detail_recommend');
    zheng_el.recGrid = document.getElementById('zheng_detail_rec_grid');
    zheng_el.recStatus = document.getElementById('zheng_detail_rec_status');
    zheng_el.recCount = document.getElementById('zheng_detail_rec_count');
    zheng_el.aiPanel = document.getElementById('zheng_ai_panel');
    zheng_el.aiStream = document.getElementById('zheng_ai_stream');
    zheng_el.aiForm = document.getElementById('zheng_ai_form');
    zheng_el.aiInput = document.getElementById('zheng_ai_input');
    zheng_el.aiSend = document.getElementById('zheng_ai_send');
    zheng_el.aiCollapse = document.getElementById('zheng_ai_collapse');
    zheng_el.aiReopen = document.getElementById('zheng_ai_reopen');
  }

  // 面包屑：首页 / 分类名 / 标题
  function zheng_build_breadcrumb(zheng_category, zheng_title) {
    if (!zheng_el.breadcrumb) {
      return;
    }
    var zheng_box = zheng_el.breadcrumb;
    zheng_box.textContent = '';

    var zheng_home = zheng_make('a', '', '首页');
    zheng_home.href = 'index.html';
    zheng_box.appendChild(zheng_home);
    zheng_box.appendChild(zheng_make('span', 'zheng_breadcrumb_sep', '/'));

    if (zheng_category && zheng_category.name) {
      var zheng_cat = zheng_make('a', '', zheng_category.name);
      zheng_cat.href = 'list.html?categoryId=' + encodeURIComponent(zheng_category.id || '');
      zheng_box.appendChild(zheng_cat);
      zheng_box.appendChild(zheng_make('span', 'zheng_breadcrumb_sep', '/'));
    }

    var zheng_current = zheng_make('span', 'zheng_detail_crumb_current', zheng_title || '茶品详情');
    zheng_box.appendChild(zheng_current);
  }

  // 详情元信息单元
  function zheng_build_meta(zheng_label, zheng_value) {
    var zheng_item = zheng_make('span');
    zheng_item.appendChild(zheng_make('em', '', zheng_label));
    zheng_item.appendChild(document.createTextNode(zheng_value || '—'));
    return zheng_item;
  }

  // 渲染正文与目录
  function zheng_render_sections(zheng_detail) {
    var zheng_content_text = String(zheng_detail.content || '').trim();
    var zheng_blocks = zheng_content_text
      ? zheng_content_text.split(/\n\s*\n/).map(function (zheng_block) {
        return zheng_block.trim();
      }).filter(Boolean)
      : [];
    if (!zheng_blocks.length) {
      zheng_blocks = [zheng_detail.summary || zheng_detail.subtitle || '暂无正文内容。'];
    }

    zheng_el.content.textContent = '';
    zheng_el.tocList.textContent = '';

    zheng_blocks.forEach(function (zheng_block, zheng_index) {
      var zheng_no = zheng_index + 1;
      var zheng_section = zheng_make('section', 'zheng_detail_section');
      zheng_section.id = 'zheng_section_' + zheng_no;

      var zheng_heading = zheng_make('h2', 'zheng_detail_section_title');
      zheng_heading.appendChild(zheng_make('span', 'zheng_detail_section_no', String(zheng_no).padStart(2, '0')));
      zheng_heading.appendChild(document.createTextNode('第 ' + zheng_no + ' 节'));
      zheng_section.appendChild(zheng_heading);

      zheng_block.split(/\n/).forEach(function (zheng_line) {
        var zheng_text = zheng_line.trim();
        if (!zheng_text) {
          return;
        }
        zheng_section.appendChild(zheng_make('p', '', zheng_text));
      });
      zheng_el.content.appendChild(zheng_section);

      var zheng_link = zheng_make('a', 'zheng_detail_toc_link', '第 ' + zheng_no + ' 节');
      zheng_link.href = '#zheng_section_' + zheng_no;
      zheng_link.addEventListener('click', function (zheng_event) {
        zheng_event.preventDefault();
        zheng_scroll_to_section(zheng_no);
      });
      zheng_el.tocList.appendChild(zheng_link);
    });

    zheng_el.tocCount.textContent = zheng_blocks.length + ' 节';
    zheng_el.toc.hidden = false;
    zheng_el.content.hidden = false;
  }

  // 平滑滚动到指定小节，避开吸顶导航与目录
  function zheng_scroll_to_section(zheng_no) {
    var zheng_target = document.getElementById('zheng_section_' + zheng_no);
    if (!zheng_target) {
      return;
    }
    var zheng_topbar_h = zheng_el.topbar ? zheng_el.topbar.offsetHeight : 72;
    var zheng_toc_h = zheng_el.toc ? zheng_el.toc.offsetHeight : 0;
    var zheng_top = zheng_target.getBoundingClientRect().top + window.pageYOffset - (zheng_topbar_h + zheng_toc_h + 26);
    window.scrollTo({ top: Math.max(zheng_top, 0), behavior: 'smooth' });
  }

  // 渲染文章主体
  function zheng_render_detail(zheng_detail) {
    zheng_el.status.hidden = true;
    zheng_el.article.hidden = false;

    document.title = (zheng_detail.title || '茶品详情') + ' · 茶韵';
    zheng_build_breadcrumb(zheng_detail.category, zheng_detail.title);

    zheng_el.coverImg.src = zheng_detail.cover || 'images/tea_ceremony.jpg';
    zheng_el.coverImg.alt = (zheng_detail.title || '茶品') + '封面';
    zheng_el.coverImg.addEventListener('error', function () {
      zheng_el.coverImg.style.visibility = 'hidden';
    });

    zheng_el.title.textContent = zheng_detail.title || '未命名茶品';

    if (zheng_detail.subtitle) {
      zheng_el.subtitle.textContent = zheng_detail.subtitle;
      zheng_el.subtitle.hidden = false;
    } else {
      zheng_el.subtitle.hidden = true;
    }

    zheng_el.meta.textContent = '';
    zheng_el.meta.appendChild(zheng_build_meta('分类', zheng_detail.category ? zheng_detail.category.name : '未分类'));
    zheng_el.meta.appendChild(zheng_build_meta('发布时间', zheng_format_time(zheng_detail.publishTime)));
    zheng_el.meta.appendChild(zheng_build_meta('阅读量', zheng_format_views(zheng_detail.views)));

    zheng_el.tags.textContent = '';
    (Array.isArray(zheng_detail.tags) ? zheng_detail.tags : []).forEach(function (zheng_tag) {
      zheng_el.tags.appendChild(zheng_make('span', 'zheng_tag', zheng_tag));
    });

    zheng_render_sections(zheng_detail);
    zheng_update_favorite_ui();
  }

  // 错误状态
  function zheng_show_error(zheng_title, zheng_message) {
    zheng_el.status.hidden = false;
    zheng_el.status.classList.add('zheng_detail_status--error');
    zheng_el.status.textContent = '';
    zheng_el.status.appendChild(zheng_make('strong', '', zheng_title));
    zheng_el.status.appendChild(zheng_make('p', '', zheng_message));

    var zheng_link = zheng_make('a', 'zheng_btn zheng_btn--ghost zheng_detail_status_link', '← 返回茶品列表');
    zheng_link.href = 'list.html';
    zheng_el.status.appendChild(zheng_link);

    zheng_el.article.hidden = true;
    zheng_el.toc.hidden = true;
    zheng_el.content.hidden = true;
    zheng_el.chartCard.hidden = true;
    zheng_el.recommend.hidden = true;
    zheng_build_breadcrumb(null, '茶品详情');
    document.title = '茶品详情 · 茶韵';
  }

  // 收藏按钮状态
  function zheng_update_favorite_ui() {
    if (!zheng_el.favBtn) {
      return;
    }
    zheng_el.favBtn.classList.toggle('is-active', !!zheng_state.favorited);
    zheng_el.favBtn.setAttribute('aria-pressed', zheng_state.favorited ? 'true' : 'false');
    zheng_el.favText.textContent = zheng_state.favorited ? '已收藏' : '收藏';
    zheng_el.favIcon.textContent = zheng_state.favorited ? '★' : '☆';
    if (zheng_el.favHint) {
      if (!window.zheng_get_token()) {
        zheng_el.favHint.textContent = '登录后可收藏这篇茶品';
      } else {
        zheng_el.favHint.textContent = zheng_state.favorited ? '已加入你的收藏夹' : '点击收藏这篇茶品';
      }
    }
  }

  // 读取登录用户的收藏状态
  async function zheng_load_favorite_state() {
    if (!window.zheng_get_token()) {
      zheng_update_favorite_ui();
      return;
    }
    try {
      var zheng_result = await window.zheng_api('/api/favorite/list');
      console.log('[茶韵] 收藏列表接口返回：', zheng_result);
      if (zheng_result && zheng_result.code === 0 && zheng_result.data && Array.isArray(zheng_result.data.list)) {
        zheng_state.favorited = zheng_result.data.list.some(function (zheng_item) {
          return Number(zheng_item.id) === Number(zheng_state.id);
        });
      }
    } catch (zheng_err) {
      console.error('[茶韵] 获取收藏状态失败：', zheng_err);
    } finally {
      zheng_update_favorite_ui();
    }
  }

  // 点击收藏：未登录时提示并跳转登录页
  async function zheng_on_favorite_click() {
    if (!zheng_state.detail) {
      return;
    }
    if (!window.zheng_get_token()) {
      zheng_el.favHint.textContent = '请先登录，正在前往登录页…';
      var zheng_back = window.location.pathname + window.location.search;
      window.setTimeout(function () {
        window.location.href = 'login.html?redirect=' + encodeURIComponent(zheng_back);
      }, 900);
      return;
    }

    zheng_el.favBtn.disabled = true;
    try {
      var zheng_result = await window.zheng_api('/api/favorite/toggle', {
        method: 'POST',
        body: { teaId: zheng_state.id }
      });
      console.log('[茶韵] 收藏切换接口返回：', zheng_result);
      if (!zheng_result || zheng_result.code !== 0 || !zheng_result.data) {
        throw new Error((zheng_result && zheng_result.msg) || '操作收藏失败，请稍后重试');
      }
      zheng_state.favorited = !!zheng_result.data.favorited;
      zheng_update_favorite_ui();
    } catch (zheng_err) {
      console.error('[茶韵] 收藏切换失败：', zheng_err);
      zheng_el.favHint.textContent = '操作失败：' + zheng_err.message;
    } finally {
      zheng_el.favBtn.disabled = false;
    }
  }

  // 标签权重横向柱状图
  function zheng_render_chart() {
    var zheng_weights = zheng_compute_tag_weights();
    if (!zheng_weights.length) {
      zheng_el.chart.hidden = true;
      zheng_el.chartEmpty.hidden = false;
      return;
    }
    if (!window.echarts) {
      console.error('[茶韵] echarts 未加载，无法绘制标签权重图');
      zheng_el.chart.hidden = true;
      zheng_el.chartEmpty.hidden = false;
      zheng_el.chartEmpty.textContent = '图表组件加载失败，暂时无法展示标签权重。';
      return;
    }

    zheng_el.chart.hidden = false;
    zheng_el.chartEmpty.hidden = true;
    zheng_el.chartHint.textContent = '最近 ' + Math.min(zheng_state.history.length, zheng_recent_limit) + ' 次浏览 · 权重 0.8^步数';

    var zheng_names = zheng_weights.map(function (zheng_item) {
      return zheng_item.name;
    }).reverse();
    var zheng_values = zheng_weights.map(function (zheng_item) {
      return zheng_item.value;
    }).reverse();
    var zheng_max = Math.max.apply(null, zheng_values.concat([1])) * 1.18;

    var zheng_chart = window.echarts.init(zheng_el.chart);
    zheng_state.chart = zheng_chart;
    zheng_chart.setOption({
      grid: { left: 4, right: 46, top: 12, bottom: 6, containLabel: true },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: {
        type: 'value',
        max: zheng_max,
        splitLine: { lineStyle: { color: 'rgba(138, 106, 63, 0.14)', type: 'dashed' } },
        axisLabel: { color: '#55685b', fontSize: 10 }
      },
      yAxis: {
        type: 'category',
        data: zheng_names,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#23352b', fontSize: 12 }
      },
      series: [{
        type: 'bar',
        data: zheng_values,
        barWidth: 13,
        itemStyle: {
          borderRadius: [0, 7, 7, 0],
          color: new window.echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#c2a46d' },
            { offset: 1, color: '#8a6a3f' }
          ])
        },
        label: {
          show: true,
          position: 'right',
          color: '#8a6a3f',
          fontSize: 10,
          formatter: function (zheng_param) {
            return Number(zheng_param.value).toFixed(2);
          }
        }
      }]
    });
  }

  // 推荐卡片
  function zheng_create_rec_card(zheng_item) {
    var zheng_card = zheng_make('a', 'zheng_detail_rec_card');
    zheng_card.href = 'detail.html?id=' + encodeURIComponent(zheng_item.id);

    var zheng_cover = zheng_make('span', 'zheng_detail_rec_cover');
    var zheng_img = document.createElement('img');
    zheng_img.src = zheng_item.cover || 'images/tea_ceremony.jpg';
    zheng_img.alt = (zheng_item.title || '茶品') + '封面';
    zheng_img.loading = 'lazy';
    zheng_img.addEventListener('error', function () {
      zheng_img.style.visibility = 'hidden';
    });
    zheng_cover.appendChild(zheng_img);

    var zheng_body = zheng_make('span', 'zheng_detail_rec_body');
    zheng_body.appendChild(zheng_make('strong', 'zheng_detail_rec_title', zheng_item.title || '未命名茶品'));
    zheng_body.appendChild(zheng_make('span', 'zheng_detail_rec_reason', zheng_item.reason || '为你精选'));

    var zheng_tag_row = zheng_make('span', 'zheng_detail_rec_tags');
    (Array.isArray(zheng_item.tags) ? zheng_item.tags : []).forEach(function (zheng_tag) {
      zheng_tag_row.appendChild(zheng_make('span', 'zheng_tag', zheng_tag));
    });
    if (zheng_tag_row.childNodes.length) {
      zheng_body.appendChild(zheng_tag_row);
    }

    zheng_card.appendChild(zheng_cover);
    zheng_card.appendChild(zheng_body);
    return zheng_card;
  }

  // 拉取相似推荐
  async function zheng_load_recommend(zheng_tags) {
    var zheng_detail = zheng_state.detail;
    var zheng_query_tags = Array.isArray(zheng_tags) && zheng_tags.length
      ? zheng_tags
      : (zheng_detail && Array.isArray(zheng_detail.tags) ? zheng_detail.tags : []);
    var zheng_url = '/api/tea/recommend?tags=' + encodeURIComponent(zheng_query_tags.join(',')) +
      '&excludeId=' + encodeURIComponent(zheng_state.id) + '&limit=6';

    if (zheng_el.recStatus) {
      zheng_el.recStatus.hidden = false;
      zheng_el.recStatus.classList.remove('zheng_detail_rec_status--error');
      zheng_el.recStatus.textContent = '正在根据你的浏览偏好挑选…';
    }

    try {
      var zheng_result = await window.zheng_api(zheng_url);
      console.log('[茶韵] 推荐接口返回：', zheng_result);
      if (!zheng_result || zheng_result.code !== 0 || !zheng_result.data) {
        throw new Error((zheng_result && zheng_result.msg) || '获取推荐失败，请稍后重试');
      }
      var zheng_list = Array.isArray(zheng_result.data.list) ? zheng_result.data.list : [];
      zheng_el.recGrid.textContent = '';
      zheng_list.forEach(function (zheng_item) {
        zheng_el.recGrid.appendChild(zheng_create_rec_card(zheng_item));
      });
      zheng_el.recCount.textContent = '共 ' + zheng_list.length + ' 篇';
      if (zheng_el.recStatus) {
        if (zheng_list.length) {
          zheng_el.recStatus.hidden = true;
          zheng_el.recStatus.textContent = '';
        } else {
          zheng_el.recStatus.hidden = false;
          zheng_el.recStatus.textContent = '暂无符合条件的推荐，先去茶品列表逛逛吧。';
        }
      }
    } catch (zheng_err) {
      console.error('[茶韵] 推荐加载失败：', zheng_err);
      if (zheng_el.recStatus) {
        zheng_el.recStatus.hidden = false;
        zheng_el.recStatus.classList.add('zheng_detail_rec_status--error');
        zheng_el.recStatus.textContent = '推荐加载失败：' + zheng_err.message;
      }
    }
  }

  // ---------------- AI 茶博士 ----------------

  function zheng_ai_scroll_bottom() {
    if (zheng_el.aiStream) {
      zheng_el.aiStream.scrollTop = zheng_el.aiStream.scrollHeight;
    }
  }

  // 追加气泡：role 为 ai / user / error
  function zheng_ai_append(zheng_role, zheng_text, zheng_extra_class) {
    var zheng_class = 'zheng_ai_msg zheng_ai_msg--' + zheng_role + (zheng_extra_class ? ' ' + zheng_extra_class : '');
    var zheng_msg = zheng_make('div', zheng_class);
    zheng_msg.appendChild(zheng_make('p', 'zheng_ai_msg_text', zheng_text));
    zheng_el.aiStream.appendChild(zheng_msg);
    zheng_ai_scroll_bottom();
    return zheng_msg;
  }

  // 冲泡参数表格
  function zheng_ai_append_params(zheng_msg, zheng_params) {
    var zheng_fields = [
      { key: 'water_temp', label: '水温' },
      { key: 'ratio', label: '茶水比' },
      { key: 'time', label: '出汤时间' },
      { key: 'tips', label: '提示' }
    ];
    var zheng_has_value = zheng_fields.some(function (zheng_field) {
      return zheng_params && zheng_params[zheng_field.key];
    });
    if (!zheng_has_value) {
      return;
    }

    var zheng_wrap = zheng_make('div', 'zheng_ai_params');
    var zheng_table = zheng_make('table', 'zheng_table zheng_ai_table');
    var zheng_thead = zheng_make('thead');
    var zheng_tbody = zheng_make('tbody');
    var zheng_head_row = zheng_make('tr');
    var zheng_body_row = zheng_make('tr');

    zheng_fields.forEach(function (zheng_field) {
      zheng_head_row.appendChild(zheng_make('th', '', zheng_field.label));
      zheng_body_row.appendChild(zheng_make('td', '', zheng_params[zheng_field.key] || '—'));
    });

    zheng_thead.appendChild(zheng_head_row);
    zheng_tbody.appendChild(zheng_body_row);
    zheng_table.appendChild(zheng_thead);
    zheng_table.appendChild(zheng_tbody);
    zheng_wrap.appendChild(zheng_table);
    zheng_msg.appendChild(zheng_wrap);
    zheng_ai_scroll_bottom();
  }

  // 进入页面自动问候（结合标题与标签）
  function zheng_ai_greeting() {
    if (zheng_state.greeted || !zheng_el.aiStream) {
      return;
    }
    zheng_state.greeted = true;
    var zheng_detail = zheng_state.detail;
    var zheng_text;
    if (zheng_detail) {
      var zheng_tags = Array.isArray(zheng_detail.tags) ? zheng_detail.tags.slice(0, 3) : [];
      var zheng_tag_text = zheng_tags.length ? '它被标注为「' + zheng_tags.join(' · ') + '」。' : '';
      zheng_text = '我看你正在了解《' + zheng_detail.title + '》，' + zheng_tag_text + '需要我解释它的冲泡方法吗？';
    } else {
      zheng_text = '你好，我是 AI 茶博士。有任何关于茶的问题，都可以直接问我。';
    }
    zheng_ai_append('ai', zheng_text);
  }

  // 发送问题
  async function zheng_ai_submit(zheng_message) {
    if (!zheng_message || zheng_state.aiBusy) {
      return;
    }
    zheng_state.aiBusy = true;
    zheng_el.aiSend.disabled = true;

    zheng_ai_append('user', zheng_message);
    var zheng_loading = zheng_ai_append('ai', '茶博士正在查阅茶书…', 'zheng_ai_msg--loading');

    try {
      var zheng_detail = zheng_state.detail;
      var zheng_result = await window.zheng_api('/api/ai/chat', {
        method: 'POST',
        body: {
          pageTitle: zheng_detail ? zheng_detail.title : '茶品详情',
          tags: zheng_detail && Array.isArray(zheng_detail.tags) ? zheng_detail.tags.join(',') : '',
          message: zheng_message
        }
      });
      console.log('[茶韵] AI 问答接口返回：', zheng_result);
      if (!zheng_result || zheng_result.code !== 0 || !zheng_result.data) {
        throw new Error((zheng_result && zheng_result.msg) || 'AI 服务暂时不可用，请稍后重试');
      }

      if (zheng_loading.parentNode) {
        zheng_loading.parentNode.removeChild(zheng_loading);
      }
      var zheng_reply = String(zheng_result.data.reply || '').replace(/```(?:json)?[\s\S]*?```/gi, '').trim();
      var zheng_msg = zheng_ai_append('ai', zheng_reply || '冲泡参数已经整理好了，见下表。');
      if (zheng_result.data.params) {
        zheng_ai_append_params(zheng_msg, zheng_result.data.params);
      }
    } catch (zheng_err) {
      console.error('[茶韵] AI 问答失败：', zheng_err);
      if (zheng_loading.parentNode) {
        zheng_loading.parentNode.removeChild(zheng_loading);
      }
      zheng_ai_append('error', '抱歉，暂时没能回答你的问题：' + zheng_err.message);
    } finally {
      zheng_state.aiBusy = false;
      zheng_el.aiSend.disabled = false;
    }
  }

  // 侧边栏展开 / 收起
  function zheng_toggle_ai(zheng_collapsed) {
    var zheng_is_collapsed = typeof zheng_collapsed === 'boolean'
      ? zheng_collapsed
      : !zheng_el.layout.classList.contains('is_ai_collapsed');
    zheng_el.layout.classList.toggle('is_ai_collapsed', zheng_is_collapsed);

    if (zheng_is_collapsed) {
      zheng_el.aiReopen.focus();
      return;
    }
    zheng_el.aiPanel.style.animation = 'none';
    void zheng_el.aiPanel.offsetWidth;
    zheng_el.aiPanel.style.animation = '';
    zheng_el.aiInput.focus();
  }

  // 滚动监听：目录吸顶（>200px）与小节高亮
  function zheng_on_scroll() {
    var zheng_scroll_top = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (zheng_el.toc) {
      zheng_el.toc.classList.toggle('is-stuck', zheng_scroll_top > 200);
    }

    var zheng_links = zheng_el.tocList ? zheng_el.tocList.querySelectorAll('.zheng_detail_toc_link') : [];
    if (!zheng_links.length) {
      return;
    }
    var zheng_sections = zheng_el.content ? zheng_el.content.querySelectorAll('.zheng_detail_section') : [];
    if (!zheng_sections.length) {
      return;
    }

    var zheng_topbar_h = zheng_el.topbar ? zheng_el.topbar.offsetHeight : 72;
    var zheng_toc_h = zheng_el.toc ? zheng_el.toc.offsetHeight : 0;
    var zheng_offset = zheng_topbar_h + zheng_toc_h + 40;
    var zheng_active = 0;
    Array.prototype.forEach.call(zheng_sections, function (zheng_section, zheng_index) {
      if (zheng_section.getBoundingClientRect().top - zheng_offset <= 0) {
        zheng_active = zheng_index;
      }
    });
    Array.prototype.forEach.call(zheng_links, function (zheng_link, zheng_index) {
      zheng_link.classList.toggle('is-active', zheng_index === zheng_active);
    });
  }

  function zheng_schedule_scroll() {
    if (zheng_scroll_ticking) {
      return;
    }
    zheng_scroll_ticking = true;
    window.requestAnimationFrame(function () {
      zheng_scroll_ticking = false;
      zheng_on_scroll();
    });
  }

  // 绑定事件
  function zheng_bind_events() {
    zheng_el.favBtn.addEventListener('click', zheng_on_favorite_click);
    zheng_el.aiCollapse.addEventListener('click', function () {
      zheng_toggle_ai(true);
    });
    zheng_el.aiReopen.addEventListener('click', function () {
      zheng_toggle_ai(false);
    });
    zheng_el.aiForm.addEventListener('submit', function (zheng_event) {
      zheng_event.preventDefault();
      var zheng_value = zheng_el.aiInput.value.trim();
      if (!zheng_value) {
        zheng_el.aiInput.focus();
        return;
      }
      zheng_el.aiInput.value = '';
      zheng_ai_submit(zheng_value);
    });
    window.addEventListener('scroll', zheng_schedule_scroll, { passive: true });
    window.addEventListener('resize', function () {
      if (zheng_state.chart) {
        zheng_state.chart.resize();
      }
    });
  }

  // 加载详情
  async function zheng_load_detail() {
    var zheng_id = zheng_get_query_id();
    if (!zheng_id) {
      zheng_show_error('缺少茶品 ID', '当前链接中没有有效的 id 参数，请从茶品列表重新进入详情页。');
      zheng_ai_greeting();
      return;
    }
    zheng_state.id = zheng_id;

    try {
      var zheng_result = await window.zheng_api('/api/tea/detail?id=' + encodeURIComponent(zheng_id));
      console.log('[茶韵] 茶品详情接口返回：', zheng_result);
      if (!zheng_result || zheng_result.code !== 0 || !zheng_result.data) {
        throw new Error((zheng_result && zheng_result.msg) || '茶品不存在或已下架');
      }

      zheng_state.detail = zheng_result.data;
      zheng_render_detail(zheng_result.data);

      zheng_state.history = zheng_read_history();
      var zheng_tags = zheng_record_history(zheng_result.data);

      zheng_el.chartCard.hidden = false;
      zheng_el.recommend.hidden = false;
      zheng_render_chart();
      zheng_load_recommend(zheng_tags);
      zheng_load_favorite_state();
    } catch (zheng_err) {
      console.error('[茶韵] 茶品详情加载失败：', zheng_err);
      zheng_show_error('茶品加载失败', zheng_err.message);
    }

    zheng_ai_greeting();
    zheng_on_scroll();
  }

  document.addEventListener('DOMContentLoaded', function () {
    zheng_cache_elements();
    zheng_bind_events();
    zheng_load_detail();
  });
})();
