(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function load(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }

  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* 隐私模式等场景静默失败 */ }
  }

  /* ================= 云端收集（同步给管理员后台） ================= */
  /* 控制台创建云函数并开启 HTTP 访问后，把下面地址替换为真实地址 */
  var API_BASE = 'https://你的环境ID.service.tcloudbase.com/api';

  function sendToCloud(payload) {
    if (!API_BASE || API_BASE.indexOf('你的环境ID') === 0) return;
    fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(function () { /* 网络失败静默处理，不影响本地功能 */ });
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ================= 数据 ================= */

  var PLACES = {
    zhugou: {
      index: '01',
      region: '驻马店 · 确山县竹沟镇',
      name: '确山竹沟',
      epithet: '中原抗战"小延安"',
      intro: '竹沟地处桐柏山腹地。抗战初期，这里先后是中共河南省委、中共中央中原局驻地，走出了新四军多支主力部队，刘少奇、李先念、彭雪枫等一大批革命者在此工作战斗，被誉为中原抗战的"小延安"。',
      stats: [
        { num: 1938, suffix: '年', label: '中共中央中原局在竹沟成立' },
        { num: 3, suffix: '支', label: '新四军主力部队从这里走出' },
        { num: 1927, suffix: '年', label: '确山暴动点燃豫南革命星火' },
        { num: 2, suffix: '大', label: '省委与中原局两大机关驻地' }
      ],
      timeline: [
        { year: '1926年', title: '星火初燃', text: '确山一带建立中共组织，马尚德（杨靖宇）等进步青年投身革命洪流。' },
        { year: '1927年4月', title: '确山暴动', text: '杨靖宇参与领导的农民暴动一举攻克确山县城，建立确山县临时治安委员会。' },
        { year: '1938年1月', title: '省委进驻', text: '中共河南省委由开封迁驻竹沟，竹沟成为河南抗战的指挥中心。' },
        { year: '1938年2月', title: '彭雪枫到竹沟', text: '彭雪枫主持军事工作，开办教导队，培养大批抗日军政骨干。' },
        { year: '1938年11月', title: '中原局成立', text: '中共六届六中全会决定成立中共中央中原局，刘少奇任书记，机关驻竹沟。' },
        { year: '1939年1月', title: '李先念南下', text: '李先念率部从竹沟南下，开辟豫鄂边区抗日根据地。' },
        { year: '1939年11月11日', title: '竹沟惨案', text: '国民党顽固派武装突袭竹沟，制造震惊全国的"竹沟惨案"（确山惨案）。' }
      ],
      stories: [
        {
          tag: '确山骄子', name: '杨靖宇',
          text: '原名马尚德，确山县李湾村人。1927年参与领导确山暴动；后受党组织派遣远赴东北抗日，在冰天雪地中孤身战斗至最后一刻，1940年2月壮烈殉国，时年35岁。',
          source: '来源：确山竹沟革命纪念馆展陈'
        },
        {
          tag: '竹沟掌舵人', name: '彭雪枫',
          text: '1938年来到竹沟主持军事工作，组建教导队、新四军游击支队，率部东进豫东皖北，开辟敌后抗日新局面。1944年9月在战斗中牺牲。',
          source: '来源：确山竹沟革命纪念馆展陈'
        },
        {
          tag: '南下开路者', name: '李先念',
          text: '1939年1月率竹沟留守部队南下，转战豫鄂边区，部队后来发展为新四军第五师，在敌后树起一面抗日旗帜。',
          source: '来源：确山竹沟革命纪念馆展陈'
        }
      ]
    },
    xinxian: {
      index: '02',
      region: '信阳 · 新县（原新集）',
      name: '鄂豫皖苏区首府',
      epithet: '大别山里的"将军县"',
      intro: '新县地处大别山腹地，原称新集。1931年，鄂豫皖苏区党政军领导机关迁驻新集，这里成为鄂豫皖革命根据地的首府与政治中心。红四方面军、红二十五军、红二十八军在此诞生，走出了43位开国将军，是闻名全国的"将军县"。',
      stats: [
        { num: 43, suffix: '位', label: '从这里走出的开国将军' },
        { num: 2, suffix: '大', label: '全国第二大革命根据地' },
        { num: 3, suffix: '支', label: '主力红军部队在此诞生' },
        { num: 1931, suffix: '年', label: '苏区首府迁驻新集' }
      ],
      timeline: [
        { year: '1926年', title: '农运兴起', text: '吴焕先等在新县箭厂河一带建立党组织，农民运动蓬勃兴起。' },
        { year: '1927年11月', title: '黄麻起义', text: '起义受挫后，革命火种在大别山区顽强延续。' },
        { year: '1927年12月', title: '"红田"惨案', text: '敌人疯狂报复，在箭厂河一块约30平方米的稻田里杀害共产党员和革命群众300余人，浸透鲜血的稻田被后人称为"红田"。' },
        { year: '1931年', title: '首府新集', text: '红四军攻克新集，鄂豫皖苏区党政军机关迁驻于此，新集成为苏区首府。' },
        { year: '1931年11月7日', title: '红四方面军成立', text: '红四方面军在黄安七里坪宣告成立，鄂豫皖苏区进入鼎盛时期。' },
        { year: '1932年', title: '红旗不倒', text: '红四方面军转移后，吴焕先等重建红二十五军坚持斗争；1934年红二十五军踏上长征，1935年吴焕先在甘肃泾川牺牲。' },
        { year: '1947年', title: '千里跃进', text: '刘邓大军千里跃进大别山，新县人民迎来解放。' }
      ],
      stories: [
        {
          tag: '一家忠烈', name: '吴焕先',
          text: '新县箭厂河人，家中先后6位亲人为革命献身。重建红二十五军后历任军长、政委，1935年8月在甘肃泾川四坡村战斗中牺牲，年仅28岁。',
          source: '来源：鄂豫皖革命纪念馆展陈'
        },
        {
          tag: '大别山的女儿', name: '晏春山',
          text: '女共产党员，箭厂河乡人。1933年被捕后，敌人逼她带路寻找游击队，她将敌人引上悬崖，纵身跳下，壮烈牺牲。',
          source: '来源：鄂豫皖革命纪念馆展陈'
        },
        {
          tag: '忠孝将军', name: '许世友',
          text: '新县田铺乡人，从大别山走出的开国上将。一生七次参加敢死队、四次负伤；生前为国尽忠，身后归葬家乡陪伴母亲。',
          source: '来源：鄂豫皖革命纪念馆展陈'
        }
      ]
    },
    hongqiqu: {
      index: '03',
      region: '安阳 · 林州市（原林县）',
      name: '红旗渠',
      epithet: '太行山上的"人工天河"',
      intro: '20世纪60年代，林县人民苦战十个春秋，在太行山悬崖峭壁上凿出总长1500公里的"人工天河"红旗渠，彻底改变了十年九旱的命运，孕育出"自力更生、艰苦创业、团结协作、无私奉献"的红旗渠精神。',
      stats: [
        { num: 10, suffix: '年', label: '太行山上苦战十载' },
        { num: 1500, suffix: '公里', label: '干支渠总长' },
        { num: 1250, suffix: '座', label: '削平山头' },
        { num: 81, suffix: '名', label: '献出生命的建设者' }
      ],
      timeline: [
        { year: '1959年', title: '大旱逼出的决心', text: '连年大旱，林县县委作出"引漳入林"重大决策，要把山西漳河水引到林县。' },
        { year: '1960年2月11日', title: '千军万马上太行', text: '红旗渠工程开工，数万民工自带工具、口粮奔赴工地。' },
        { year: '1960年3月', title: '青年洞攻坚', text: '300名青年组成突击队，奋战一年零五个月，在悬崖上凿通616米的青年洞。' },
        { year: '1965年4月5日', title: '总干渠通水', text: '70.6公里的总干渠建成通水，漳河水第一次流进林县。' },
        { year: '1966年4月', title: '三条干渠竣工', text: '三条干渠建成，灌溉面积进一步扩大。' },
        { year: '1969年7月', title: '工程全面完成', text: '配套工程全部竣工，形成引、蓄、提、灌相结合的水利网络。' },
        { year: '2021年', title: '精神永续', text: '红旗渠精神被纳入中国共产党人精神谱系。' }
      ],
      stories: [
        {
          tag: '27岁的设计师', name: '吴祖太',
          text: '原阳县人，红旗渠工程技术负责人之一，为勘测设计日夜奔波。1960年3月28日在王家庄隧洞检查险情时遭遇塌方牺牲，年仅27岁。',
          source: '来源：红旗渠纪念馆展陈'
        },
        {
          tag: '"飞虎神鹰"', name: '任羊成',
          text: '除险队长。腰系麻绳悬在百丈崖壁，凌空除险石、排哑炮，飞荡的身影被工友们称为"飞虎神鹰"。',
          source: '来源：红旗渠纪念馆展陈'
        },
        {
          tag: '十年修渠领路人', name: '杨贵',
          text: '时任林县县委书记，顶住压力坚持十年带领群众修渠，与百姓同吃同住同劳动。',
          source: '来源：红旗渠纪念馆展陈'
        }
      ]
    }
  };

  var QUIZ = [
    {
      q: '抗战时期，确山竹沟被誉为中原地区的什么？',
      options: ['小延安', '小井冈', '小瑞金', '小遵义'],
      a: 0,
      tip: '抗战初期中共河南省委、中共中央中原局先后驻在竹沟，这里成为中原抗战的战略支点，人称"小延安"。'
    },
    {
      q: '1938年11月，中共中央中原局在竹沟成立，由谁担任书记？',
      options: ['周恩来', '刘少奇', '邓小平', '李先念'],
      a: 1,
      tip: '1938年11月，中共中央中原局在竹沟成立，刘少奇任书记，机关驻竹沟。'
    },
    {
      q: '著名抗日民族英雄杨靖宇的家乡在河南哪里？',
      options: ['林州', '新县', '确山', '光山'],
      a: 2,
      tip: '杨靖宇原名马尚德，确山县李湾村人，1927年曾参与领导确山暴动。'
    },
    {
      q: '鄂豫皖苏区是土地革命战争时期全国第几大革命根据地？',
      options: ['第一', '第二', '第三', '第四'],
      a: 1,
      tip: '鄂豫皖苏区是仅次于中央苏区的全国第二大革命根据地，首府设在今天的新县县城。'
    },
    {
      q: '1931年起，鄂豫皖苏区首府设在今天的哪个县？',
      options: ['新县', '确山县', '林州市', '光山县'],
      a: 0,
      tip: '1931年，鄂豫皖苏区党政军机关迁驻新集（今新县县城），新集成为苏区首府。'
    },
    {
      q: '新县被誉为"将军县"，共走出了多少位开国将军？',
      options: ['13位', '43位', '73位', '103位'],
      a: 1,
      tip: '新县走出了许世友、李德生、郑维山等43位开国将军，是闻名全国的"将军县"。'
    },
    {
      q: '红旗渠修建在太行山悬崖峭壁上，它位于今天的哪个市？',
      options: ['林州市', '新乡市', '济源市', '登封市'],
      a: 0,
      tip: '红旗渠位于林州市（原林县），是20世纪60年代林县人民开凿的"人工天河"。'
    },
    {
      q: '红旗渠总干渠全长约多少公里？',
      options: ['40.6公里', '70.6公里', '100.6公里', '150.6公里'],
      a: 1,
      tip: '红旗渠总干渠全长70.6公里，加上支渠总长约1500公里。'
    },
    {
      q: '被称为"飞虎神鹰"的红旗渠除险队长是谁？',
      options: ['杨贵', '吴祖太', '任羊成', '李改云'],
      a: 2,
      tip: '任羊成腰系麻绳悬在崖壁凌空除险，被工友们称为"飞虎神鹰"。'
    },
    {
      q: '红旗渠精神的核心内涵是什么？',
      options: [
        '自力更生、艰苦创业、团结协作、无私奉献',
        '敢为人先、追求卓越、勇攀高峰',
        '艰苦奋斗、勤俭节约、实事求是',
        '不怕牺牲、排除万难、争取胜利'
      ],
      a: 0,
      tip: '红旗渠精神概括为：自力更生、艰苦创业、团结协作、无私奉献。'
    }
  ];

  var SURVEY = [
    { q: '您的身份是？', options: ['中小学生', '大学生 / 青年', '教师', '家长', '普通市民', '其他'] },
    { q: '您了解河南本土的红色故事吗？', options: ['了解较多，能讲出几个', '略知一二', '几乎不了解'] },
    { q: '您主要通过什么渠道接触红色故事？', options: ['课堂与学校活动', '短视频平台', '长辈讲述', '参观纪念馆', '书籍影视', '很少接触'] },
    { q: '您更喜欢哪种红色内容形式？', options: ['3分钟短视频', '互动游戏 / 问答', '漫画绘本', '图文故事', '纪录片'] },
    { q: '家中长辈给您讲过红色小故事吗？', options: ['讲过，印象深刻', '讲过，但记不清了', '没讲过', '不清楚'] }
  ];

  /* ================= 顶部导航 / 进度条 ================= */

  var header = $('#siteHeader');
  var progress = $('#scrollProgress');
  var backTop = $('#backTop');

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    header.classList.toggle('scrolled', y > 30);
    backTop.classList.toggle('show', y > 600);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  var navToggle = $('#navToggle');
  var nav = $('#siteNav');

  navToggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    navToggle.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  $$('#siteNav a').forEach(function (a) {
    a.addEventListener('click', function () {
      nav.classList.remove('open');
      navToggle.classList.remove('active');
    });
  });

  /* 滚动时高亮当前章节 */

  var navLinks = $$('#siteNav a');
  var spyObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        navLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  ['mission', 'map', 'zhugou', 'xinxian', 'hongqiqu', 'memory', 'quiz', 'survey', 'about'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) spyObserver.observe(el);
  });

  /* ================= Hero 粒子 ================= */

  (function () {
    var hero = $('#home');
    for (var i = 0; i < 26; i++) {
      var s = document.createElement('span');
      s.className = 'particle';
      var size = 2 + Math.random() * 4;
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = Math.random() * 100 + '%';
      s.style.animationDuration = 9 + Math.random() * 12 + 's';
      s.style.animationDelay = -Math.random() * 18 + 's';
      hero.appendChild(s);
    }
  })();

  /* ================= 入场动画 ================= */

  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: .12 });

  function observeReveals() {
    $$('.reveal:not(.visible)').forEach(function (el) { revealObserver.observe(el); });
  }

  observeReveals();

  /* ================= 数字滚动 ================= */

  var countObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      countObserver.unobserve(e.target);
      var el = e.target;
      var target = parseInt(el.dataset.count, 10);
      var suffix = el.dataset.suffix || '';
      var start = null;
      var dur = 1200;

      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
    });
  }, { threshold: .5 });

  function observeCounts() {
    $$('.stat-num[data-count]').forEach(function (el) { countObserver.observe(el); });
  }

  /* ================= 红色地图 ================= */

  $$('.map-marker').forEach(function (m) {
    m.addEventListener('click', function () {
      var target = m.getAttribute('data-target');
      var el = document.querySelector(target);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ================= 渲染革命篇章 ================= */

  function renderPlace(section) {
    var p = PLACES[section.getAttribute('data-place')];

    section.innerHTML =
      '<div class="container">' +
      '  <div class="place-head reveal">' +
      '    <span class="place-index">' + p.index + '</span>' +
      '    <div class="place-title">' +
      '      <p class="eyebrow">' + p.region + '</p>' +
      '      <h2>' + p.name + '</h2>' +
      '      <p class="place-epithet">' + p.epithet + '</p>' +
      '    </div>' +
      '  </div>' +
      '  <p class="place-intro reveal">' + p.intro + '</p>' +
      '  <div class="stats reveal">' +
      p.stats.map(function (s) {
        return '<div class="stat"><span class="stat-num" data-count="' + s.num + '" data-suffix="' + s.suffix + '">0</span><span class="stat-label">' + s.label + '</span></div>';
      }).join('') +
      '  </div>' +
      '  <div class="tabs reveal">' +
      '    <button class="tab active" type="button" data-tab="timeline">大事记时间轴</button>' +
      '    <button class="tab" type="button" data-tab="stories">人物 · 小故事</button>' +
      '  </div>' +
      '  <div class="tab-panel panel-timeline active">' +
      '    <div class="timeline">' +
      p.timeline.map(function (t) {
        return '<div class="tl-item">' +
          '<button class="tl-head" type="button" aria-expanded="false">' +
          '<span class="tl-year">' + t.year + '</span>' +
          '<span class="tl-title">' + t.title + '</span>' +
          '<span class="tl-arrow"></span>' +
          '</button>' +
          '<div class="tl-body"><p class="tl-text">' + t.text + '</p></div>' +
          '</div>';
      }).join('') +
      '    </div>' +
      '  </div>' +
      '  <div class="tab-panel panel-stories">' +
      '    <div class="stories">' +
      p.stories.map(function (s) {
        return '<article class="story" tabindex="0" role="button" aria-label="' + esc(s.name) + '的故事">' +
          '<div class="story-inner">' +
          '<div class="story-face story-front">' +
          '<span class="story-tag">' + s.tag + '</span>' +
          '<h3>' + s.name + '</h3>' +
          '<p class="story-hint">点击卡片 · 阅读故事</p>' +
          '</div>' +
          '<div class="story-face story-back">' +
          '<p class="story-text">' + s.text + '</p>' +
          '<p class="story-source">' + s.source + '</p>' +
          '</div>' +
          '</div>' +
          '</article>';
      }).join('') +
      '    </div>' +
      '  </div>' +
      '</div>';

    /* 标签页切换 */
    var tabs = $$('.tab', section);
    var panels = $$('.tab-panel', section);
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('active'); });
        panels.forEach(function (pn) { pn.classList.remove('active'); });
        tab.classList.add('active');
        $('.panel-' + tab.getAttribute('data-tab'), section).classList.add('active');
      });
    });

    /* 时间轴手风琴：点击展开、同一组内只保留一个展开 */
    var items = $$('.tl-item', section);
    items.forEach(function (item) {
      var head = $('.tl-head', item);
      var body = $('.tl-body', item);
      head.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');
        items.forEach(function (it) {
          it.classList.remove('open');
          $('.tl-body', it).style.maxHeight = '0px';
          $('.tl-head', it).setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('open');
          body.style.maxHeight = body.scrollHeight + 'px';
          head.setAttribute('aria-expanded', 'true');
        }
      });
    });

    /* 人物翻转卡 */
    $$('.story', section).forEach(function (card) {
      var flip = function () { card.classList.toggle('flipped'); };
      card.addEventListener('click', flip);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
      });
    });

    observeReveals();
    observeCounts();
  }

  $$('.place').forEach(renderPlace);

  /* ================= 记忆征集 ================= */

  var MEM_KEY = 'ysx_memories';
  var wall = $('#memWall');
  var countEl = $('#memCount');

  function renderWall() {
    var list = load(MEM_KEY, []);
    countEl.textContent = list.length ? '（' + list.length + ' 则）' : '';
    if (!list.length) {
      wall.innerHTML = '<div class="wall-empty"><span>🕊</span><p>墙上还没有故事。<br>第一位讲述者，会是你吗？</p></div>';
      return;
    }
    wall.innerHTML = list.map(function (m) {
      return '<article class="mem-card" data-id="' + esc(m.id) + '">' +
        '<button class="mem-del" type="button" title="删除">✕</button>' +
        '<h4>' + esc(m.title) + '</h4>' +
        '<p>' + esc(m.content) + '</p>' +
        '<div class="mem-meta">' +
        '<span>' + esc(m.place) + '</span>' +
        '<span>讲述人：' + esc(m.teller || '匿名') + '</span>' +
        '<span>' + esc(m.time) + '</span>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  wall.addEventListener('click', function (e) {
    var btn = e.target.closest('.mem-del');
    if (!btn) return;
    var card = btn.closest('.mem-card');
    var id = card.getAttribute('data-id');
    var list = load(MEM_KEY, []).filter(function (m) { return m.id !== id; });
    save(MEM_KEY, list);
    renderWall();
    toast('已从记忆墙移除');
  });

  $('#memoryForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var title = $('#memTitle').value.trim();
    var content = $('#memContent').value.trim();
    var teller = $('#memTeller').value.trim();
    var place = $('#memPlace').value;
    var contact = $('#memContact').value.trim();
    var promised = $('#memPromise').checked;

    if (!title || !content) { toast('请填写故事标题和故事内容'); return; }
    if (!promised) { toast('请先勾选"内容真实"承诺'); return; }

    var list = load(MEM_KEY, []);
    list.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      title: title,
      content: content,
      teller: teller,
      place: place,
      contact: contact,
      time: new Date().toLocaleString('zh-CN', { month: 'numeric', day: 'numeric' })
    });
    save(MEM_KEY, list);
    renderWall();
    e.target.reset();
    var mem = list[0];
    sendToCloud({
      type: 'memory',
      title: mem.title,
      content: mem.content,
      teller: mem.teller,
      place: mem.place,
      contact: mem.contact
    });
    toast('已贴上记忆墙，并已提交给管理员！');
  });

  renderWall();

  /* ================= 知识挑战 ================= */

  var quizApp = $('#quizApp');
  var quizState = { i: 0, score: 0, answered: false };

  function renderQuiz() {
    if (quizState.i >= QUIZ.length) { renderQuizResult(); return; }

    var item = QUIZ[quizState.i];
    quizState.answered = false;

    quizApp.innerHTML =
      '<div class="quiz-shell">' +
      '  <div class="quiz-meta">' +
      '    <span>第 ' + (quizState.i + 1) + ' / ' + QUIZ.length + ' 题</span>' +
      '    <span>已答对 ' + quizState.score + ' 题</span>' +
      '  </div>' +
      '  <div class="quiz-bar"><i style="width:' + (quizState.i / QUIZ.length * 100) + '%"></i></div>' +
      '  <div class="quiz-card">' +
      '    <p class="quiz-question">' + item.q + '</p>' +
      '    <div class="quiz-options">' +
      item.options.map(function (opt, idx) {
        return '<button class="quiz-option" type="button" data-idx="' + idx + '">' +
          '<span class="opt-key">' + 'ABCD'[idx] + '</span>' + opt + '</button>';
      }).join('') +
      '    </div>' +
      '    <div class="quiz-explain hidden"></div>' +
      '    <button class="btn btn-red quiz-next hidden" type="button">下一题</button>' +
      '  </div>' +
      '</div>';

    var options = $$('.quiz-option', quizApp);
    var explain = $('.quiz-explain', quizApp);
    var next = $('.quiz-next', quizApp);

    options.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (quizState.answered) return;
        quizState.answered = true;

        var idx = parseInt(btn.getAttribute('data-idx'), 10);
        options.forEach(function (o) { o.disabled = true; });
        options[item.a].classList.add('right');

        if (idx === item.a) {
          quizState.score++;
          explain.innerHTML = '<strong>回答正确！</strong> ' + item.tip;
        } else {
          btn.classList.add('wrong');
          explain.innerHTML = '<strong>答错了。</strong> ' + item.tip;
        }

        explain.classList.remove('hidden');
        next.classList.remove('hidden');
        next.textContent = (quizState.i === QUIZ.length - 1) ? '查看成绩' : '下一题';
      });
    });

    next.addEventListener('click', function () {
      quizState.i++;
      renderQuiz();
    });
  }

  function renderQuizResult() {
    var score = quizState.score;
    var total = QUIZ.length;
    var grade, note;

    if (score >= 10) { grade = '薪火相传者'; note = '太棒了！你已经可以把这些故事讲给别人听。'; }
    else if (score >= 8) { grade = '红色小达人'; note = '很不错！再读读时间轴，冲击满分吧。'; }
    else if (score >= 6) { grade = '知史好少年'; note = '基础不错，回到三个篇章里找找答案？'; }
    else { grade = '需要补课啦'; note = '别灰心，先把三个篇章的故事读完，再来挑战！'; }

    quizApp.innerHTML =
      '<div class="quiz-shell">' +
      '  <div class="quiz-card quiz-result">' +
      '    <p class="quiz-score">' + score + '<small> / ' + total + '</small></p>' +
      '    <p class="quiz-grade">「' + grade + '」</p>' +
      '    <p class="quiz-grade-note">' + note + '</p>' +
      '    <div class="quiz-actions">' +
      '      <button class="btn btn-ghost" type="button" id="quizShare">分享成绩 · 发起挑战</button>' +
      '      <button class="btn btn-red" type="button" id="quizRetry">再战一次</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    $('#quizShare').addEventListener('click', function () {
      var text = '我在「豫地红音」河南红色知识挑战中答对 ' + score + '/' + total + ' 题，获得「' + grade + '」称号，快来挑战我！';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { toast('成绩已复制，去粘贴分享吧！'); },
          function () { fallbackCopy(text); }
        );
      } else {
        fallbackCopy(text);
      }
    });

    $('#quizRetry').addEventListener('click', function () {
      quizState = { i: 0, score: 0, answered: false };
      renderQuiz();
    });
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast('成绩已复制，去粘贴分享吧！'); }
    catch (e) { toast('复制失败：' + text); }
    document.body.removeChild(ta);
  }

  renderQuiz();

  /* ================= 认知调研 ================= */

  var VOTE_KEY = 'ysx_votes';
  var COUNT_KEY = 'ysx_count';
  var surveyApp = $('#surveyApp');
  var picks = {};

  function renderSurvey() {
    surveyApp.innerHTML =
      '<div class="survey-shell" id="surveyForm">' +
      SURVEY.map(function (s, qi) {
        return '<div class="survey-card">' +
          '<h3><span class="survey-qno">' + (qi + 1) + '</span>' + s.q + '</h3>' +
          '<div class="chips" data-q="' + qi + '">' +
          s.options.map(function (opt, oi) {
            return '<button class="opt-chip" type="button" data-q="' + qi + '" data-opt="' + oi + '">' + opt + '</button>';
          }).join('') +
          '</div>' +
          '</div>';
      }).join('') +
      '  <div class="survey-submit"><button class="btn btn-red" type="button" id="surveySubmit">提交问卷 · 查看结果</button></div>' +
      '</div>' +
      '<div class="survey-result hidden" id="surveyResult"></div>';

    $$('.opt-chip', surveyApp).forEach(function (chip) {
      chip.addEventListener('click', function () {
        var q = chip.getAttribute('data-q');
        var opt = chip.getAttribute('data-opt');
        picks[q] = opt;
        $$('.opt-chip[data-q="' + q + '"]', surveyApp).forEach(function (c) {
          c.classList.toggle('selected', c === chip);
        });
      });
    });

    $('#surveySubmit').addEventListener('click', function () {
      if (Object.keys(picks).length < SURVEY.length) {
        toast('请先回答全部 ' + SURVEY.length + ' 道题');
        return;
      }

      var votes = load(VOTE_KEY, {});
      SURVEY.forEach(function (s, qi) {
        votes[qi] = votes[qi] || {};
        votes[qi][picks[qi]] = (votes[qi][picks[qi]] || 0) + 1;
      });
      save(VOTE_KEY, votes);
      save(COUNT_KEY, load(COUNT_KEY, 0) + 1);
      sendToCloud({ type: 'survey', surveyAnswers: picks });

      $('#surveyForm').classList.add('hidden');
      renderSurveyResult(votes);
      toast('感谢参与！结果已统计，并已提交给管理员');
    });
  }

  function renderSurveyResult(votes) {
    var box = $('#surveyResult');
    var total = load(COUNT_KEY, 0);

    box.innerHTML =
      '<h3>调研结果一览</h3>' +
      '<p>已有 ' + total + ' 份问卷参与本机统计 · 数据仅保存在您的设备上，可用于班级讨论与活动设计参考。</p>' +
      SURVEY.map(function (s, qi) {
        var group = votes[qi] || {};
        var sum = Object.keys(group).reduce(function (acc, k) { return acc + group[k]; }, 0);
        return '<div class="result-group">' +
          '<h4>' + (qi + 1) + '. ' + s.q + '</h4>' +
          s.options.map(function (opt, oi) {
            var cnt = group[oi] || 0;
            var pct = sum ? Math.round(cnt / sum * 100) : 0;
            return '<div class="bar-row">' +
              '<span class="bar-label">' + opt + '</span>' +
              '<span class="bar-track"><i class="bar-fill" data-w="' + pct + '"></i></span>' +
              '<span class="bar-pct">' + pct + '%（' + cnt + '票）</span>' +
              '</div>';
          }).join('') +
          '</div>';
      }).join('') +
      '<div class="survey-submit"><button class="btn btn-ghost" type="button" id="surveyAgain" style="border-color:var(--red);color:var(--red);">再提交一份 · 模拟多人作答</button></div>';

    box.classList.remove('hidden');
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    requestAnimationFrame(function () {
      $$('.bar-fill', box).forEach(function (bar) {
        bar.style.width = bar.getAttribute('data-w') + '%';
      });
    });

    $('#surveyAgain').addEventListener('click', function () {
      picks = {};
      box.classList.add('hidden');
      renderSurvey();
    });
  }

  /* 若已有统计，进入页面即展示结果 */
  (function () {
    var votes = load(VOTE_KEY, {});
    var hasVotes = Object.keys(votes).length > 0;
    if (!hasVotes) {
      renderSurvey();
    } else {
      renderSurvey();
      renderSurveyResult(votes);
      $('#surveyForm').classList.add('hidden');
      $('#surveyResult').classList.remove('hidden');
    }
  })();
})();
