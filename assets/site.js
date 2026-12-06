(function(){
  /* 与 App 壳通信（网页版没有这个对象，自动跳过） */
  window.__appPost = function(name, val){
    try {
      var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers[name];
      if (h) h.postMessage(val == null ? '1' : String(val));
    } catch(e){}
  };
  window.__appReady = function(){
    if (window.__appReadySent) return;
    window.__appReadySent = true;
    var reveal = function(){
      try { document.documentElement.classList.remove('booting'); } catch(e){}
    };
    if (window.requestAnimationFrame) requestAnimationFrame(reveal); else setTimeout(reveal, 16);
    window.__appPost('ready', '1');
  };

  /* 主题：始终跟随系统；手动切换只在本次会话内有效，重开就回到跟随系统 */
  var THEME_KEY = 'appindex.theme';
  (function themeInit(){
    var sysDark = function(){ try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch(e){ return false; } };
    var saved = null;
    try { saved = sessionStorage.getItem(THEME_KEY); } catch(e){}
    var apply = function(){
      var dark = (saved === 'dark') || (saved !== 'light' && sysDark());
      document.documentElement.dataset.theme = dark ? 'dark' : '';
      try{
        var m = document.querySelector('meta[name="theme-color"]');
        if(m) m.setAttribute('content', dark ? '#000000' : '#ffffff');
      }catch(e){}
      window.__appPost('theme', dark ? 'dark' : 'light');
    };
    apply();
    try {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function(){ if(saved !== 'dark' && saved !== 'light') apply(); };
      if(mq.addEventListener) mq.addEventListener('change', onChange);
      else if(mq.addListener) mq.addListener(onChange);
    } catch(e){}
  })();
  var LOGO = 'data:image/png;base64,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';
  var DATA = window.APP_DATA || { apps: [] };
  var BUILD_ID = '20261124-1335';
  try{ if(DATA.site && DATA.site.title) document.title = DATA.site.title; }catch(e){}
  function isLive(a){
    if(!a) return false;
    if(a.offline) return false;
    if(a.expireAt){
      var end = new Date(String(a.expireAt) + 'T23:59:59');
      if(!isNaN(end.getTime()) && Date.now() > end.getTime()) return false;
    }
    return true;
  }
  var ALL = (DATA.apps || []).filter(function(a){ return a && a.name && isLive(a); });
  var COLOR = { '游戏':'#2b6e37', '应用':'#2f5fbf', '软件':'#15489c', '插件':'#5b3aa8', '其他':'#3a3a3c', '影视':'#7c2a38', '未分类':'#3a3a3c' };
  var state = { tab:'today', screen:'home', listTitle:'', detail:null, q:'', sort:'default', homeScroll:0, genre:'' };

  /* 回到列表时把滚动位置还回去（iOS 里 pop 回上一页必须停在原位，不能回顶） */
  function restoreScroll(y){
    window.scrollTo(0, y || 0);
    requestAnimationFrame(function(){ window.scrollTo(0, y || 0); });   // 布局刚重建时再校一次
  }

  function catOf(a){ return a.category || '未分类'; }

  /* 从图标提取主色，作为卡片底色（失败则回退分类色） */
  var ICON_BG = {}, ICON_BUSY = {};
  function colorFromIcon(a){
    if(!a || !a.icon) return null;
    if(ICON_BG[a.id]) return ICON_BG[a.id];
    if(ICON_BUSY[a.id]) return null;
    ICON_BUSY[a.id] = true;

    function paint(src, isRetry){
      var img = new Image();
      img.onload = function(){
        try{
          var cv = document.createElement('canvas');
          cv.width = 24; cv.height = 24;
          var x = cv.getContext('2d');
          x.drawImage(img, 0, 0, 24, 24);
          var d = x.getImageData(0, 0, 24, 24).data;

          // 统计所有不透明像素的颜色桶，取「出现次数最多」的那个
          var bucket = {}, list = [];
          for(var i = 0; i < d.length; i += 4){
            if(d[i + 3] < 140) continue;
            var r = d[i], g = d[i + 1], b = d[i + 2];
            var key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4);
            if(!bucket[key]) bucket[key] = { n: 0, r: 0, g: 0, b: 0 };
            bucket[key].n++; bucket[key].r += r; bucket[key].g += g; bucket[key].b += b;
          }
          for(var k in bucket){
            var o = bucket[k];
            var R = o.r / o.n, G = o.g / o.n, B = o.b / o.n;
            // 亮度：0 黑 → 1 白
            var lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255;
            var mx = Math.max(R, G, B), mn = Math.min(R, G, B);
            var sat = mx === 0 ? 0 : (mx - mn) / mx;
            list.push({ n: o.n, r: R, g: G, b: B, lum: lum, sat: sat });
          }
          list.sort(function(p1, p2){ return p2.n - p1.n; });

          ICON_BUSY[a.id] = false;
          if(!list.length) return;

          // 从最多的开始找：太黑/太白/太灰的都跳过，取第一个能用的
          var pick = null;
          for(var j = 0; j < list.length; j++){
            var c = list[j];
            if(c.lum < 0.12 || c.lum > 0.9) continue;   // 太黑 / 太白
            if(c.sat < 0.12) continue;                  // 太灰
            pick = c; break;
          }
          if(!pick){
            // 整张图都是黑白灰 → 用最深/最浅之外的那个最多次要色
            for(var m = 0; m < list.length; m++){
              if(list[m].lum >= 0.12 && list[m].lum <= 0.9){ pick = list[m]; break; }
            }
          }
          if(!pick) pick = list[0];

          // 稍微压暗一点，保证白字可读
          var f = 0.84;
          ICON_BG[a.id] = 'rgb(' + Math.round(pick.r * f) + ',' + Math.round(pick.g * f) + ',' + Math.round(pick.b * f) + ')';

          if(!colorFromIcon._t){
            colorFromIcon._t = setTimeout(function(){ colorFromIcon._t = null; try{ render(); }catch(e){} }, 60);
          }
        }catch(e){
          if(isRetry){ ICON_BUSY[a.id] = false; return; }
          fetch(src).then(function(r){ return r.blob(); }).then(function(bl){
            paint(URL.createObjectURL(bl), true);
          }).catch(function(){ ICON_BUSY[a.id] = false; });
        }
      };
      img.onerror = function(){ ICON_BUSY[a.id] = false; };
      img.src = src;
    }

    paint(fixPath(a.icon), false);
    return null;
  }

  /* 从详情大图取主色（有就用它，最贴合内容） */
  var SHOT_BG = {}, SHOT_BUSY = {};
  function colorFromShot(a){
    if(!a || !a.shots || !a.shots.length) return null;
    if(SHOT_BG[a.id]) return SHOT_BG[a.id];
    if(SHOT_BUSY[a.id]) return null;
    SHOT_BUSY[a.id] = true;

    function paint(src, isRetry){
      var img = new Image();
      img.onload = function(){
        try{
          var cv = document.createElement('canvas');
          cv.width = 32; cv.height = 32;
          var x = cv.getContext('2d');
          x.drawImage(img, 0, 0, 32, 32);
          var d = x.getImageData(0, 0, 32, 32).data;

          var bucket = {}, list = [];
          for(var i = 0; i < d.length; i += 4){
            if(d[i + 3] < 140) continue;
            var r = d[i], g = d[i + 1], b = d[i + 2];
            var key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4);
            if(!bucket[key]) bucket[key] = { n: 0, r: 0, g: 0, b: 0 };
            bucket[key].n++; bucket[key].r += r; bucket[key].g += g; bucket[key].b += b;
          }
          for(var k in bucket){
            var o = bucket[k];
            var R = o.r / o.n, G = o.g / o.n, B = o.b / o.n;
            var lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255;
            var mx = Math.max(R, G, B), mn = Math.min(R, G, B);
            var sat = mx === 0 ? 0 : (mx - mn) / mx;
            list.push({ n: o.n, r: R, g: G, b: B, lum: lum, sat: sat });
          }
          list.sort(function(p1, p2){ return p2.n - p1.n; });

          SHOT_BUSY[a.id] = false;
          if(!list.length) return;

          var pick = null;
          for(var j = 0; j < list.length; j++){
            var c = list[j];
            if(c.lum < 0.10 || c.lum > 0.88) continue;
            if(c.sat < 0.10) continue;
            pick = c; break;
          }
          if(!pick){
            for(var m = 0; m < list.length; m++){
              if(list[m].lum >= 0.10 && list[m].lum <= 0.88){ pick = list[m]; break; }
            }
          }
          if(!pick) pick = list[0];

          var f = 0.80;
          SHOT_BG[a.id] = 'rgb(' + Math.round(pick.r * f) + ',' + Math.round(pick.g * f) + ',' + Math.round(pick.b * f) + ')';

          if(!colorFromShot._t){
            colorFromShot._t = setTimeout(function(){ colorFromShot._t = null; try{ render(); }catch(e){} }, 60);
          }
        }catch(e){
          if(isRetry){ SHOT_BUSY[a.id] = false; return; }
          fetch(src).then(function(r){ return r.blob(); }).then(function(bl){
            paint(URL.createObjectURL(bl), true);
          }).catch(function(){ SHOT_BUSY[a.id] = false; });
        }
      };
      img.onerror = function(){ SHOT_BUSY[a.id] = false; };
      img.src = src;
    }

    paint(fixPath(a.shots[0]), false);
    return null;
  }

  function color(a){
    if(a.color) return a.color;            // ⓪ 后台算好的固定色（两端完全一致）
    var sh = colorFromShot(a);            // ① 详情大图主色（最贴合内容）
    if(sh) return sh;
    var ic = colorFromIcon(a);            // ② 图标主色
    if(ic) return ic;
    var c = COLOR[catOf(a)];              // ③ 分类固定色
    if(c) return c;
    // ④ 名称哈希 → 16 色调色板（稳定、不随机）
    var PAL = [
      '#2f5fbf', '#5b3aa8', '#2b6e37', '#b0462f',
      '#1f7a8c', '#7a4b1f', '#8c2f6b', '#3d6b1f',
      '#2f4b8c', '#6b2f8c', '#8c5a2f', '#1f5f6b',
      '#8c2f3d', '#4b2f6b', '#2f8c5a', '#6b5a2f'
    ];
    var h = 0, nm = String(a.name || '');
    for(var i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) % 9979;
    return PAL[h % PAL.length];
  }
  function sub(a){
    var t = (a.description || '').replace(/\s+/g,' ').trim();
    return t ? t.slice(0, 48) : ((a.platform || '') + (a.size ? ' · ' + a.size : ''));
  }
  function fixPath(u){ if(!u) return ''; if(/^https?:|^data:/.test(u)) return u; return u.replace(/^\/+/, ''); }
  window.fp = fixPath;
  window.__RENDER = function(){ try{ render(); }catch(e){} };
  function iconHTML(a){
    if(a.icon) return '<img src="' + fixPath(a.icon) + '" alt="">';
    return '<span>' + (a.iconText || a.name || '?').slice(0,2) + '</span>';
  }
  function bgLayer(a){
    var shot = (a.shots && a.shots.length) ? a.shots[0] : null;
    if(shot){
      var u = fixPath(shot);
      return '<div class="bg" style="background-image:url(\'' + u + '\')"></div>' +
             '<img class="shotlb" src="' + u + '" alt="" draggable="false">' +
             '<div class="veil soft"></div>';
    }
    if(!a.icon) return '<div class="veil"></div>';
    return '<div class="bg" style="background-image:url(\'' + fixPath(a.icon) + '\')"></div><div class="veil"></div>';
  }

  function color(a){
    var ic = colorFromIcon(a);
    if(ic) return ic;
    var c = COLOR[catOf(a)];
    if(c) return c;
    var PAL = ['#2f5fbf', '#5b3aa8', '#2b6e37', '#b0462f', '#1f7a8c', '#7a4b1f'];
    var h = 0, nm = String(a.name || '');
    for(var i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) % 997;
    return PAL[h % PAL.length];
  }
  function sub(a){
    var t = (a.description || '').replace(/\s+/g,' ').trim();
    return t ? t.slice(0, 48) : ((a.platform || '') + (a.size ? ' · ' + a.size : ''));
  }
  function fixPath(u){ if(!u) return ''; if(/^https?:|^data:/.test(u)) return u; return u.replace(/^\/+/, ''); }
  window.fp = fixPath;
  function iconHTML(a){
    if(a.icon) return '<img src="' + fixPath(a.icon) + '" alt="">';
    return '<span>' + (a.iconText || a.name || '?').slice(0,2) + '</span>';
  }
  
  function sizeNum(s){ var m = String(s||'').match(/[\d.]+/); return m ? m[0] : '—'; }
  function sizeUnit(s){ var m = String(s||'').match(/[a-zA-Z]+/); return m ? m[0].toUpperCase() : ''; }
  function ago(v){
    var t = Date.parse(String(v || '').replace(' ', 'T'));
    if(!t) return '';
    var d = Date.now() - t;
    if(d < 0) d = 0;
    var m = Math.floor(d / 60000), hh = Math.floor(m / 60), dd = Math.floor(hh / 24), ww = Math.floor(dd / 7);
    if(m < 1) return '刚刚';
    if(m < 60) return m + ' 分钟前';
    if(hh < 24) return hh + ' 小时前';
    if(dd < 7) return dd + ' 天前';
    if(ww < 5) return ww + ' 周前';
    return fmtDay(v).slice(0, 10);
  }
  function fmtDay(v){
    var s = String(v || '').trim();
    if(!s) return '—';
    return s.replace('T',' ').slice(0,16);
  }
  function latest(a){ return String(a.updatedAt || a.addedAt || a.date || ''); }
  function todayKey(){
    var d = new Date(), p = function(n){ return ('0'+n).slice(-2); };
    return d.getFullYear() + '-' + p(d.getMonth()+1) + '-' + p(d.getDate());
  }
  function listFor(tab){
    if(tab === 'games') return ALL.filter(function(a){ return catOf(a) === '游戏'; });
    if(tab === 'movies') return ALL.filter(function(a){ return catOf(a) === '影视'; });
    if(tab === 'apps')  return ALL.filter(function(a){ var c = catOf(a); return c !== '游戏' && c !== '影视'; });
    if(tab === 'today'){
      var t = todayKey();
      return ALL.filter(function(a){ return latest(a).slice(0,10) === t; })
        .sort(function(x, y){ return String(latest(y)).localeCompare(String(latest(x))); });
    }
    return ALL;
  }
  var TABL = { today:'Today', games:'游戏', apps:'App', movies:'影视', search:'搜索' };
  function tabLabel(t){ return TABL[t || ''] || 'App'; }

  /* ---------- 头部 ---------- */
  function renderHead(){
    var box = document.getElementById('head');
    if(state.screen === 'home'){
      var t = tabLabel(state.tab);
      box.innerHTML =
        '<h1>' + t + '</h1>' +
        '<div class="avatar" id="avabtn" role="button" aria-label="设置"><img src="' + LOGO + '" alt=""></div>' +
        '<div class="menu" id="menu">' +
          '<button class="mi" data-act="theme">' +
            '<svg class="ic" viewBox="0 0 24 24"><path d="M20.5 14.3A8.6 8.6 0 0 1 9.7 3.5a8.6 8.6 0 1 0 10.8 10.8Z"/></svg>' +
            '<span>暗黑模式</span><span class="sw' + (document.documentElement.dataset.theme === 'dark' ? ' on' : '') + '"></span>' +
          '</button>' +
          '<button class="mi" data-act="share">' +
            '<svg class="ic" viewBox="0 0 24 24"><path d="M12 3.5v10"/><path d="m8.5 7 3.5-3.5L15.5 7"/><path d="M6 11.5V19a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19v-7.5"/></svg>' +
            '<span>分享给朋友</span></button>' +
          '<button class="mi" data-act="help">' +
            '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .9-1 1.6v.4"/></svg>' +
            '<span>使用说明</span></button>' +
        '</div>';
      return;
    }
    var label = state.screen === 'help' ? '使用说明' : tabLabel(state.tab);
    box.innerHTML = '<button class="back" data-act="back">' +
      '<svg viewBox="0 0 24 24"><path d="m14.5 6-6 6 6 6"/></svg>' + label + '</button>' +
      '<div class="avatar" id="avabtn2" role="button" aria-label="设置"><img src="' + LOGO + '" alt=""></div>' +
      '<div class="menu" id="menu">' +
          '<button class="mi" data-act="theme"><svg class="ic" viewBox="0 0 24 24"><path d="M20.5 14.3A8.6 8.6 0 0 1 9.7 3.5a8.6 8.6 0 1 0 10.8 10.8Z"/></svg>' +
            '<span>暗黑模式</span><span class="sw' + (document.documentElement.dataset.theme === 'dark' ? ' on' : '') + '"></span></button>' +
          '<button class="mi" data-act="share"><svg class="ic" viewBox="0 0 24 24"><path d="M12 3.5v10"/><path d="m8.5 7 3.5-3.5L15.5 7"/><path d="M6 11.5V19a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19v-7.5"/></svg><span>分享给朋友</span></button>' +
          '<button class="mi" data-act="help"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .9-1 1.6v.4"/></svg><span>使用说明</span></button>' +
        '</div>';
  }

  /* ---------- 卡片 ---------- */
  // Today 大卡第二行：只显示 平台 · 版本 · 大小，不显示简介
  function meta(a){
    var bits = [];
    if(a.platform) bits.push(a.platform);
    if(a.version) bits.push('v' + a.version);
    if(a.size) bits.push(a.size);
    return bits.length ? bits.join(' · ') : '—';
  }
  function todayCard(a){
    return '<div class="card" data-open="' + a.id + '" style="background:' + color(a) + '">' +
      '<div class="art">' + bgLayer(a) +
        ((a.shots && a.shots.length) ? '' : iconHTML(a)) +
      '</div>' +
      '<div class="txt"><div class="kick">' + catOf(a) + '</div>' +
        '<h2>' + a.name + '</h2><p>' + (a.note || '') + '</p>' +
        '<div class="foot"><div class="ic">' + iconHTML(a) + '</div>' +
          '<div class="m"><b>' + a.name + '</b><span>' + meta(a) + '</span></div>' +
          '<button class="get" data-dl="' + dlState(a) + '">' + dlLabel(a) + '</button></div>' +
      '</div></div>';
  }
  function featBlock(a){
    return '<div class="feat" data-open="' + a.id + '">' +
      '<div class="kick">' + (state.tab === 'games' ? '本周热玩' : (state.tab === 'movies' ? '热门影视' : '现已推出')) + '</div>' +
      '<h2>' + a.name + '</h2><p class="sub1">' + (a.note || '') + '</p>' +
      '<div class="visual" style="background:' + color(a) + '">' + bgLayer(a) +
        iconHTML(a).replace('<img ', '<img class="big" ').replace('<span>', '<span class="big">') +
        '<div class="overlay"><div class="ic">' + iconHTML(a) + '</div>' +
          '<div class="m"><b>' + a.name + '</b><span>' + (a.note || '') + '</span></div>' +
          '<button class="get" data-dl="' + dlState(a) + '">' + dlLabel(a) + '</button></div>' +
      '</div></div>';
  }
  var QKEY = 'appindex.qlog';
  function qLog(){
    try{ return JSON.parse(localStorage.getItem(QKEY) || '{}'); }catch(e){ return {}; }
  }
  function qAdd(w){
    w = String(w || '').trim();
    if(w.length < 1) return;
    var o = qLog();
    o[w] = (o[w] || 0) + 1;
    try{ localStorage.setItem(QKEY, JSON.stringify(o)); }catch(e){}
  }
  function qTop(n){
    var o = qLog();
    var arr = Object.keys(o).sort(function(x, y){ return o[y] - o[x]; });
    return arr.slice(0, n);
  }
  function exploreWords(n){
    var t = qTop(n);
    if(t.length >= n) return t.slice(0, n);
    // 不够就用分类名 + 应用名补
    var cats = {};
    ALL.forEach(function(a){ cats[catOf(a)] = (cats[catOf(a)] || 0) + 1; });
    var rest = Object.keys(cats).sort(function(x, y){ return cats[y] - cats[x]; });
    t.forEach(function(w){ rest = rest.filter(function(r){ return r !== w; }); });
    var out = t.concat(rest).slice(0, n);
    if(out.length < n){
      ALL.slice().sort(function(x, y){ return String(latest(y)).localeCompare(String(latest(x))); })
        .forEach(function(a){
          if(out.length < n && out.indexOf(a.name) === -1) out.push(a.name);
        });
    }
    return out;
  }

  var DLKEY = 'appindex.dl';
  function dlAll(){
    try{ return JSON.parse(localStorage.getItem(DLKEY) || '{}'); }catch(e){ return {}; }
  }
  function dlGet(id){ return dlAll()[id] || null; }
  function dlSet(id, ver){
    var o = dlAll(); o[id] = String(ver || '');
    try{ localStorage.setItem(DLKEY, JSON.stringify(o)); }catch(e){}
  }
  function dlState(a){
    var rec = dlGet(a.id);
    if(rec === null) return 'get';
    return String(rec) === String(a.version || '') ? 'got' : 'update';
  }
  function dlLabel(a){
    var st = dlState(a);
    return st === 'got' ? '已获取' : (st === 'update' ? '更新' : '获取');
  }
  function dlUpdates(){
    var o = dlAll(), out = [];
    ALL.forEach(function(a){
      var rec = o[a.id];
      if(rec === undefined) return;
      if(String(rec) !== String(a.version || '')) out.push({ app: a, from: rec });
    });
    return out;
  }
  function dlCount(){ try { return dlUpdates().length; } catch(e){ return 0; } }
  window.__BUILD = BUILD_ID;
  var NICKKEY = 'appindex.nick';
  function getNick(){ try{ return localStorage.getItem(NICKKEY) || ''; }catch(e){ return ''; } }
  function setNick(v){ try{ localStorage.setItem(NICKKEY, String(v || '').slice(0, 16)); }catch(e){} }
  function makeCode(){
    var items = {};
    var all = dlAll();
    Object.keys(all).forEach(function(id){
      var r = all[id];
      items[id] = (typeof r === 'string') ? { v: r } : { v: r.v, at: r.at || null };
    });
    var payload = { n: getNick(), t: Date.now(), items: items };
    var b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    return b64.replace(/=+$/, '');
  }
  function readCode(code){
    var clean = String(code || '').replace(/\s+/g, '');
    var pad = clean.length % 4 ? '='.repeat(4 - clean.length % 4) : '';
    var json = decodeURIComponent(escape(atob(clean + pad)));
    var obj = JSON.parse(json);
    if(!obj || typeof obj !== 'object' || !obj.items) throw new Error('码无效');
    return obj;
  }
  function applyCode(code){
    var obj = readCode(code);
    var all = dlAll();
    Object.keys(obj.items).forEach(function(id){
      var it = obj.items[id] || {};
      all[id] = { v: String(it.v || ''), at: it.at || new Date().toISOString() };
    });
    try{ localStorage.setItem(DLKEY, JSON.stringify(all)); }catch(e){}
    if(obj.n) setNick(obj.n);
    return Object.keys(obj.items).length;
  }
  window.__ME = { nick: getNick, setNick: setNick, makeCode: makeCode, applyCode: applyCode };

    window.__shotFail = function(img){
    var item = img.closest('.shotitem');
    if(item){ var bg = item.querySelector('.shotbg'); if(bg) bg.style.backgroundImage = 'none'; item.classList.add('shotdead'); }
    var wrap = img.closest('.shots');
    if(!wrap) return;
    setTimeout(function(){
      if(wrap.querySelector('.shotitem:not(.shotdead)')) return;
      var a = state.detail; if(!a) return;
      var holder = document.createElement('div');
      holder.className = 'dshot';
      holder.innerHTML = bgLayer(a) + (a.icon ? '<img src="' + fixPath(a.icon) + '" alt="">' : '<span class="tile">' + (a.iconText || a.name || '?').slice(0,2) + '</span>');
      if(wrap.parentNode) wrap.parentNode.replaceChild(holder, wrap);
    }, 80);
  };

window.__DL = { updates: dlUpdates, set: dlSet, get: dlGet, state: dlState, label: dlLabel, all: dlAll };
  window.gotoHelp = function(){
    state.screen = 'help'; state.listTitle = '使用说明';
    render(); window.scrollTo(0, 0);
  };
  window.APP_NAV = {
    help: function(){
      state.screen = 'help'; state.listTitle = '使用说明';
      render(); window.scrollTo(0, 0);
    },
    detail: function(a){
      if(!a) return;
      state.detail = a; state.screen = 'detail'; state.listTitle = '账户';
      render(); window.scrollTo(0, 0);
    }
  };

  function clearLockIfIdle(){
    var g = document.getElementById('gate2');
    var p = document.querySelector('.spnl');
    var openPanel = p && p.classList.contains('on');
    if(!g && !openPanel) document.documentElement.classList.remove('locked');
  }
  window.clearLockIfIdle = clearLockIfIdle;

  function paintBadge(){
    var n = 0;
    try { n = (window.__DL ? window.__DL.updates().length : 0); } catch(e){ n = 0; }
    document.querySelectorAll('.avatar').forEach(function(av){
      var b = av.querySelector('.badge');
      if(!n){ if(b) b.remove(); return; }
      if(!b){
        b = document.createElement('span');
        b.className = 'badge';
        av.appendChild(b);
      }
      b.textContent = n > 99 ? '99+' : n;
    });
  }
  window.paintBadge = paintBadge;

  function row(a){
    return '<div class="row" data-open="' + a.id + '"><div class="ic">' + iconHTML(a) + '</div>' +
      '<div class="tx' + (a.note ? ' has-note' : '') + '">' +
        '<div class="l1">' + a.name + '</div>' +
        (a.note ? '<div class="l2">' + a.note + '</div>' : '') +
      '</div>' +
      '<button class="btn" data-dl="' + dlState(a) + '">' + dlLabel(a) + '</button></div>';
  }

  /* ---------- 影视页（Apple TV 风：满幅剧照 + 超大剧名） ---------- */
  function mvTitleCls(name){
    var n = 0, s = String(name || '');
    for(var i = 0; i < s.length; i++) n += (/[\x00-\xff]/.test(s.charAt(i)) ? 1 : 2);
    if(n <= 9) return 's1';
    if(n <= 16) return 's2';
    return 's3';
  }
  function mvMeta(a){
    var bits = [];
    if(a.note) bits.push(a.note);
    if(a.version) bits.push('v' + a.version);
    var sz = a.size ? '<em class="mvsz">' + a.size + '</em>' : '';
    if(!bits.length) return sz || catOf(a);
    return bits.join(' · ') + sz;
  }
  function mvHeroPic(a){
    var bd = a.backdrop || (a.shots && a.shots.length ? a.shots[0] : '');
    if(bd) return '<img class="mvpic" src="' + fixPath(bd) + '" alt="" draggable="false">';
    if(a.icon) return '<div class="mvbg" style="background-image:url(\'' + fixPath(a.icon) + '\')"></div><div class="mvblur"></div>';
    return '<div class="mvno" style="background:linear-gradient(155deg,' + color(a) + ' 0%,#131317 78%)"></div><div class="mvblur"></div>';
  }
  function mvSlide(a){
    var st = dlState(a);
    return '<div class="mvslide" data-open="' + a.id + '">' +
      mvHeroPic(a) +
      '<div class="mvveil"></div>' +
      '<div class="mvinfo">' +
        '<div class="mvttl ' + mvTitleCls(a.name) + '">' + a.name + '</div>' +
        '<div class="mvmeta">' + mvMeta(a) + '</div>' +
        (a.description ? '<div class="mvtag">' + String(a.description).replace(/\n/g, ' ') + '</div>' : '') +
        '<button class="mvplay' + (st === 'got' ? ' got' : '') + '" data-dl="' + st + '">' +
          '<svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12 8 5.2Z"/></svg>' + dlLabel(a) +
        '</button>' +
      '</div>' +
    '</div>';
  }
  var MV_GENRES = ['电影','电视剧','综艺'];
function mvGenre(a){
  if(a.genre) return a.genre;
  var n = (a.note || '').split(/[·\/|,，]/)[0].trim();
  if(MV_GENRES.indexOf(n) > -1) return n;
  if(!n) return '';
  if(n.indexOf('影') > -1) return '电影';
  if(n.indexOf('剧') > -1) return '电视剧';
  if(n.indexOf('综艺') > -1 || n.indexOf('秀') > -1) return '综艺';
  return '';
}
function mvChips(all){
  var set = [];
  all.forEach(function(a){
    var g = mvGenre(a);
    if(g && set.indexOf(g) < 0) set.push(g);
  });
  set.sort(function(x, y){
    var ix = MV_GENRES.indexOf(x), iy = MV_GENRES.indexOf(y);
    return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy);
  });
  if(set.length < 2) return '';
  if(state.genre && set.indexOf(state.genre) < 0) state.genre = '';
  return '<div class="mvseg">' + ['全部'].concat(set).map(function(g){
    var v = (g === '全部') ? '' : g;
    return '<button data-genre="' + v + '"' + (state.genre === v ? ' class="on"' : '') + '>' + g + '</button>';
  }).join('') + '</div>';
}function mvPoster(a){
    var img = a.poster || (a.shots && a.shots.length ? a.shots[0] : '') || a.backdrop || a.icon;
    var g = mvGenre(a);
    return '<div class="mvcard" data-open="' + a.id + '"><div class="p">' +
      (img ? '<img src="' + fixPath(img) + '" alt="" draggable="false">'
           : '<div class="ph" style="background:' + color(a) + '">' + ((a.iconText || a.name || '?').slice(0, 2)) + '</div>') +
      '</div><b>' + a.name + '</b>' + (g ? '<span class="mvgl">' + g + '</span>' : '') + '</div>';
  }
  function renderMoviesHome(){
    var stage = document.getElementById('stage');
    var all = listFor('movies');
    var list = state.genre ? all.filter(function(a){ return mvGenre(a) === state.genre; }) : all;
    if(!all.length){
      stage.innerHTML =
        '<div class="empty mvempty">影视区还没上片</div>' +
        '<div class="empty mvempty sub">新片会在群里通知，先看游戏和 App 吧</div>';
      return;
    }
    if(!list.length){
      stage.innerHTML = '<div class="empty mvempty">这个分类还没片</div>';
      return;
    }
    var pinned = list.filter(function(a){ return a.pinned; });
    var hero = pinned.length ? pinned.slice(0, 8) : list.slice().sort(function(x, y){
      return String(latest(y)).localeCompare(String(latest(x)));
    }).slice(0, 1);

    stage.innerHTML =
      '<div class="mvhero"><div class="mvtrack" id="mvtrack">' + hero.map(mvSlide).join('') + '</div>' +
        (hero.length > 1 ? '<div class="mvdots" id="mvdots">' +
          hero.map(function(_, i){ return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="sect"><h3>全部影视</h3>' +
        '<button class="more" data-act="all">查看全部</button></div>' +
      '<div class="mvgrid">' + list.map(mvPoster).join('') + '</div>';

    (function(){
      var tr = document.getElementById('mvtrack'), dt = document.getElementById('mvdots');
      if(!tr) return;
      var busy = false;
      tr.addEventListener('scroll', function(){
        if(busy || !dt) return; busy = true;
        requestAnimationFrame(function(){
          busy = false;
          var w = tr.clientWidth || 1;
          var idx = Math.round(tr.scrollLeft / w);
          for(var i = 0; i < dt.children.length; i++){
            dt.children[i].className = (i === idx ? 'on' : '');
          }
        });
      }, { passive: true });

      /* 电脑端鼠标拖拽：和 App 页精选卡同一套手感 —— 轴向锁定、rAF 节流、
         松手按速度做动量投影，再平滑吸附到最近一张（拖动期间关掉 snap，收尾再开）。 */
      var down = false, moved = false, axis = null, sx = 0, sy = 0, sl = 0;
      var raf = 0, tgt = 0, lastX = 0, lastT = 0, vel = 0, pid = null, settle = 0;

      tr.addEventListener('pointerdown', function(e){
        if(e.pointerType !== 'mouse' || tr.children.length < 2) return;
        down = true; moved = false; axis = null;
        sx = e.clientX; sy = e.clientY; sl = tr.scrollLeft; tgt = sl;
        lastX = e.clientX; lastT = performance.now(); vel = 0; pid = e.pointerId;
        clearTimeout(settle); tr.style.scrollSnapType = 'none';
        try{ tr.setPointerCapture(pid); }catch(err){}
      });

      tr.addEventListener('pointermove', function(e){
        if(!down) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if(!axis){
          if(Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
          if(axis === 'y'){ down = false; tr.style.scrollSnapType = ''; return; }   // 竖着滑交给页面
          tr.classList.add('dragging');
        }
        moved = true;
        if(e.cancelable) e.preventDefault();
        var now = performance.now();
        vel = (e.clientX - lastX) / Math.max(1, now - lastT);
        lastX = e.clientX; lastT = now;
        tgt = sl - dx;
        if(!raf){ raf = requestAnimationFrame(function(){ raf = 0; if(down) tr.scrollLeft = tgt; }); }
      });

      function end(){
        if(!down) return;
        down = false;
        if(raf){ cancelAnimationFrame(raf); raf = 0; }
        tr.classList.remove('dragging');
        var w = tr.clientWidth || 1;
        var projected = tr.scrollLeft - vel * 260;               // 松手速度 × 惯性折算
        var idx = Math.max(0, Math.min(tr.children.length - 1, Math.round(projected / w)));
        tr.scrollTo({ left: idx * w, behavior: 'smooth' });
        settle = setTimeout(function(){ tr.style.scrollSnapType = ''; }, 460);
        if(moved){ tr._dragEnd = Date.now(); }                    // 拖完别把这次算点击
      }
      tr.addEventListener('pointerup', end);
      tr.addEventListener('pointercancel', end);
      tr.addEventListener('lostpointercapture', function(){ if(down) end(); });
    })();
  }

  /* ---------- 三个页面 ---------- */
  function renderHome(){
    if(state.tab === 'today' && !listFor('today').length){
      document.getElementById('stage').innerHTML =
        '<div class="empty" style="padding:120px 0;text-align:center;color:var(--sub);font-size:15px">今日暂无更新</div>';
      var tbE = document.querySelector('.tabbar'); if(tbE) tbE.classList.add('ready');
      return;
    }
    if(state.tab === 'movies'){ renderMoviesHome(); return; }
    var stage = document.getElementById('stage');
    var list = listFor(state.tab);

    if(state.tab === 'today'){
      stage.innerHTML = list.length
        ? list.map(todayCard).join('')
        : '<div class="empty">今天还没有更新</div>';
      return;
    }
    if(state.tab === 'search'){
      if(!String(state.q || '').trim() && !state.catf){
        var words;
        try { words = exploreWords(6); } catch(e){ words = []; }
        if(!words || !words.length) words = ['游戏', 'App', '插件'];
        var rec = ALL.slice().sort(function(x, y){ return String(latest(y)).localeCompare(String(latest(x))); }).slice(0, 6);
        stage.innerHTML =
          '<div class="searchwrap"><div class="searchbar"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.6 4.6"/></svg>' +
          '<input id="q" placeholder="游戏、App、关键词" value="">' +
          '<button class="sclear" type="button" data-clear hidden><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
          '</div><button class="scancel" type="button" data-cancel>取消</button></div>' +
          '<div class="sect"><h3>探索更多</h3></div>' +
          '<div class="explore">' + words.map(function(w, i){
            return '<button class="exrow' + (i % 2 ? ' r' : '') + '" data-word="' + w.replace(/"/g, '') + '">' +
              '<svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.6 4.6"/></svg>' +
              '<span>' + w + '</span></button>';
          }).join('') + '</div>' +
          '<div class="sect"><h3>为你推荐</h3></div>' +
          '<div class="list">' + rec.map(row).join('') + '</div>';
        var inp0 = document.getElementById('q');
        (function(){
          var c0 = document.querySelector('.scancel');
          if(c0 && inp0){
            c0.onmousedown = function(ev){ ev.preventDefault(); };
            c0.onclick = function(ev){
              ev.preventDefault(); ev.stopPropagation();
              inp0.blur();
              state.q = '';
              render();
            };
          }
          var x0 = document.querySelector('.sclear');
          if(x0 && inp0){
            x0.onmousedown = function(ev){ ev.preventDefault(); };
            x0.onclick = function(ev){
              ev.preventDefault(); ev.stopPropagation();
              inp0.value = ''; state.q = ''; x0.hidden = true; inp0.focus();
            };
          }
        })();
        var wrap0 = inp0 ? inp0.closest('.searchwrap') : null;
        if(inp0){
          inp0.addEventListener('focus', function(){ if(wrap0) wrap0.classList.add('focus'); });
          inp0.addEventListener('blur', function(){ if(wrap0) wrap0.classList.remove('focus'); });
        }
        inp0.addEventListener('input', function(){
          state.q = this.value;
          var clr = document.querySelector('.sclear'); if(clr) clr.hidden = !this.value;
          if(this.value.trim()) qAdd(this.value.trim());
          render();
          var el = document.getElementById('q');
          if(el){ el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
        });
        return;
      }
      if(state.catf){
        var cf = state.catf;
        var cl = ALL.filter(function(x){
          return cf === '应用' ? catOf(x) !== '游戏' : catOf(x) === cf;
        });
        stage.innerHTML =
          '<div class="searchwrap"><div class="searchbar"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.6 4.6"/></svg>' +
            '<input id="q" placeholder="' + cf + '" value="">' +
          '</div></div>' +
          '<p class="sectsub">' + cl.length + ' 个' + cf + '</p>' +
          '<div class="list">' + cl.map(row).join('') + '</div>' +
          '<div class="sect"><button class="more" data-clearcat="1" style="color:var(--blue);background:none;border:0;font-size:15px">显示全部</button></div>';
        var qc = document.getElementById('q');
        if(qc) qc.addEventListener('input', function(){
          state.catf = ''; state.q = this.value; render();
        });
        return;
      }
      stage.innerHTML =
        '<div class="searchwrap"><div class="searchbar"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.6 4.6"/></svg>' +
        '<input id="q" placeholder="游戏、App、关键词" value="' + state.q.replace(/"/g, '') + '">' +
        '<button class="sclear" type="button" data-clear><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '</div><button class="scancel" type="button" data-cancel>取消</button></div>' +
        '<p class="sectsub" id="srcount">' + (list.length ? list.length + ' 个应用' : '没有匹配的应用') + '</p>' +
        '<div class="list" id="srlist">' + list.map(row).join('') + '</div>' + (list.length ? '' : '<div class="empty" id="srempty">换个词试试</div>');
      var inp = document.getElementById('q');
      var wrap1 = inp ? inp.closest('.searchwrap') : null;
      var cancelBtn = document.querySelector('.scancel');
      if(cancelBtn && inp){
        var exitInput = function(ev){
          if(ev){ ev.stopPropagation(); }
          try{ inp.blur(); }catch(e){}
          state.q = ''; state.catf = '';      // 退出搜索
          render();                        // 回到探索页
          // iOS 有时会在重绘后再把焦点塞回输入框，这里多次兜底清除
          [0, 60, 160, 320].forEach(function(t){
            setTimeout(function(){
              var w = document.querySelector('.searchwrap'); if(w) w.classList.remove('focus');
              var q = document.getElementById('q');
              if(q && document.activeElement === q) q.blur();
            }, t);
          });
        };
        cancelBtn.addEventListener('pointerdown', exitInput, true);
        cancelBtn.addEventListener('click', exitInput, true);
      }
      var clrBtn = document.querySelector('.sclear');
      if(clrBtn && inp){
        clrBtn.onmousedown = function(ev){ ev.preventDefault(); };
        clrBtn.onclick = function(ev){
          ev.preventDefault(); ev.stopPropagation();
          inp.value = ''; state.q = '';
          var c2 = document.querySelector('.sclear'); if(c2) c2.hidden = true;
          render();
          var q9 = document.getElementById('q'); if(q9) q9.focus();
        };
      }
      if(inp){
        inp.addEventListener('focus', function(){ if(wrap1) wrap1.classList.add('focus'); });
        inp.addEventListener('blur', function(){ if(wrap1) wrap1.classList.remove('focus'); });
      }
      inp.addEventListener('input', function(){
        state.q = this.value;
        var v = this.value.trim().toLowerCase();
        var r = v ? ALL.filter(function(x){
          return (x.name + ' ' + (x.description || '') + ' ' + (x.version || '') + ' ' + catOf(x) + ' ' + (x.note || '')).toLowerCase().indexOf(v) > -1;
        }) : ALL;
        var box = document.getElementById('srlist');
        var cnt = document.getElementById('srcount');
        if(cnt) cnt.textContent = r.length ? r.length + ' 个应用' : '没有匹配的应用';
        if(box) box.innerHTML = r.map(row).join('');
      });
      return;
    }

    /* ---------- 游戏 / App 首页：顶部置顶精选 + 最近 10 款 ---------- */
    var pinned = list.filter(function(a){ return a.pinned; });
    var feats = pinned.length ? pinned : list.slice(0, 1);
    var rest = list.filter(function(a){ return feats.indexOf(a) === -1; }).slice(0, 10);
    var secTitle = state.tab === 'games' ? (list.length + ' 款近期佳作')
      : (state.tab === 'movies' ? (list.length + ' 部影视') : (list.length + ' 款大家都在用'));
    stage.innerHTML =
      '<div class="hscroll">' + feats.map(featBlock).join('') + '</div>' +
      '<div class="sect"><h3>' + secTitle + '</h3>' +
        '<button class="more" data-act="all">查看全部</button></div>' +
      '<p class="sectsub">向下滑动 查看更多</p>' +
      '<div class="list">' + rest.map(row).join('') + '</div>';
    setTimeout(function(){
      fitCards();
      // 直接绑定「查看全部」，不依赖事件委托
      var moreBtn = document.querySelector('.sect .more[data-act="all"]');
      if(moreBtn && !moreBtn._bound){
        moreBtn._bound = true;
        moreBtn.addEventListener('click', function(ev){
          ev.preventDefault(); ev.stopPropagation();
          state.screen = 'list';
          state.q = ''; state.catf = '';
          state.listTitle = tabLabel(state.tab);
          render(); window.scrollTo(0, 0);
        });
      }
    }, 0);
  }

  var PY_PAIRS = [['阿','A'],['八','B'],['擦','C'],['搭','D'],['蛾','E'],['发','F'],['噶','G'],['哈','H'],
    ['击','J'],['喀','K'],['拉','L'],['妈','M'],['拿','N'],['哦','O'],['啪','P'],['期','Q'],['然','R'],['撒','S'],
    ['塌','T'],['挖','W'],['昔','X'],['压','Y'],['匝','Z']];
  var PY_COL = null;
  try { PY_COL = new Intl.Collator('zh-Hans-CN', { sensitivity: 'base' }); } catch(e){}
  function nameMeta(str){
    var t = String(str || '').trim();
    var ch = t ? Array.from(t)[0] : '';
    var out = { letter: '#', ascii: false, rest: t.toLowerCase() };
    if(!ch) return out;
    if(/[0-9]/.test(ch)){ out.letter = '0'; out.ascii = true; return out; }
    if(/[a-zA-Z]/.test(ch)){ out.letter = ch.toUpperCase(); out.ascii = true; return out; }
    if(!PY_COL) return out;
    for(var i = 0; i < PY_PAIRS.length; i++){
      if(PY_COL.compare(ch, PY_PAIRS[i][0]) >= 0) out.letter = PY_PAIRS[i][1]; else break;
    }
    return out;
  }
  function byName(x, y){
    var a = nameMeta(x.name), b = nameMeta(y.name);
    if(a.letter !== b.letter) return a.letter < b.letter ? -1 : 1;
    if(a.ascii !== b.ascii) return a.ascii ? 1 : -1;
    return a.rest.localeCompare(b.rest, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' });
  }
  function sortItems(items){
    var arr = items.slice();
    if(state.sort === 'name'){
      arr.sort(byName);
    } else if(state.sort === 'date'){
      arr.sort(function(a, b){
        return String(latest(b)).localeCompare(String(latest(a)));
      });
    } else {
      // 收录顺序：按收录时间（addedAt 优先，其次 date），新的在前
      arr.sort(function(a, b){
        var ka = String(a.addedAt || a.date || '');
        var kb = String(b.addedAt || b.date || '');
        return kb.localeCompare(ka);
      });
    }
    return arr;
  }

  function renderHelp(){
    var stage = document.getElementById('stage');
    stage.innerHTML =
      '<div class="helpwrap">' +
        '<div class="helpgroup">' +
          '<div class="helprow"><b>①</b><div>点应用卡片查看详情，点「获取」打开网盘链接。</div></div>' +
          '<div class="helprow"><b>②</b><div>「复制链接」或「复制+提取码」，到夸克 App 里打开即可转存。</div></div>' +
          '<div class="helprow"><b>③</b><div>转存后就能在自己的网盘里下载；链路有有效期，过期等群里补。</div></div>' +
        '</div>' +
        '<div class="helptag">已获取与更新</div>' +
        '<div class="helpgroup">' +
          '<div class="helprow"><b>·</b><div>点过「获取」的应用会记在本机，按钮变成「已获取」。</div></div>' +
          '<div class="helprow"><b>·</b><div>该应用发布新版本后，按钮显示「更新」，账户页也会列出可用更新。</div></div>' +
          '<div class="helprow"><b>·</b><div>记录只存在你自己的浏览器里，换设备或清缓存会清空。</div></div>' +
        '</div>' +
        '<div class="helptag">免责声明</div>' +
        '<div class="helpgroup">' +
          '<div class="helprow"><b>1</b><div>本站所有资源均收集于互联网，仅供学习和研究使用，版权归原作者或原公司所有。</div></div>' +
          '<div class="helprow"><b>2</b><div>用户下载后请于 24 小时内删除，如果觉得资源满意，请务必购买正版支持开发者。</div></div>' +
          '<div class="helprow"><b>3</b><div>本站不承担任何因使用本站资源而产生的法律责任。如有侵权，请联系管理员，我们将第一时间核实并删除。</div></div>' +
          '<div class="helprow"><b>4</b><div>访问本站即视为您同意并接受本免责声明的所有条款。</div></div>' +
        '</div>' +
      '</div>';
  }

  function renderListScreen(){
    var stage = document.getElementById('stage');
    var base = listFor(state.tab);
    var items = sortItems(state.tab === 'movies' && state.genre
      ? base.filter(function(a){ return mvGenre(a) === state.genre; })
      : base);
    stage.innerHTML =
      (state.tab === 'movies' ? mvChips(base) : '') +
      '<div class="segwrap"><div class="seg">' +
        [['default','收录顺序'],['name','名称 A–Z'],['date','最近更新']].map(function(o){
          return '<button class="segbtn' + (state.sort === o[0] ? ' on' : '') + '" data-sort="' + o[0] + '">' + o[1] + '</button>';
        }).join('') +
      '</div></div>' +
      (state.tab === 'movies'
        ? '<div class="mvgrid mvwall">' + items.map(mvPoster).join('') + '</div>'
        : '<div class="list">' + items.map(row).join('') + '</div>');
  }

  function renderDetail(){
    var stage = document.getElementById('stage');
    var a = state.detail;
    if(!a){ stage.innerHTML = ''; return; }
    var plat = a.platform || '—';
    var cat = catOf(a);
    stage.innerHTML =
      '<div class="dtop">' +
        '<div class="iconbox">' + (a.icon ? '<img src="' + fp(a.icon) + '" alt="">' : (a.iconText || a.name).slice(0,2)) + '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<h2>' + a.name + '</h2>' +
          '<p class="dline">' + (a.note || '') + '</p>' +
          '<div class="drow"><button class="dbtn" data-dl="' + dlState(a) + '">' + dlLabel(a) + '</button>' +
            '<span class="dshare" data-act="copypwd"><svg viewBox="0 0 24 24"><path d="M12 3.5v10"/><path d="m8.5 7 3.5-3.5L15.5 7"/><path d="M6 11.5V19a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19v-7.5"/></svg></span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="dstats">' +
        '<div><em>版本</em><b>' + (a.version ? 'v' + a.version : '—') + '</b><small>当前版本</small></div>' +
        '<div><em>平台</em><b>' + String(plat).split('/').map(function(x){return x.trim();}).join('<br>') + '</b><small>系统</small></div>' +
        '<div><em>分类</em><b>' + (mvGenre(a) || cat) + '</b><small>类别</small></div>' +
        '<div><em>大小</em><b>' + sizeNum(a.size) + '</b><small>' + sizeUnit(a.size) + '</small></div>' +
      '</div>' +
      (a.shots && a.shots.length
        ? '<div class="shots' + (a.shots.length === 1 ? ' single' : '') + '">' + a.shots.map(function(sh){
            return '<div class="shotitem">' +
              '<div class="shotbg" style="background-image:url(' + fixPath(sh) + ')"></div>' +
              '<img src="' + fixPath(sh) + '" alt="" draggable="false" onerror="window.__shotFail&&window.__shotFail(this)">' +
            '</div>';
          }).join('') + '</div>'
        : '<div class="dshot">' + bgLayer(a) +
        (a.icon
          ? '<img src="' + fixPath(a.icon) + '" alt="">'
          : '<span class="tile">' + (a.iconText || a.name || '?').slice(0,2) + '</span>') +
      '</div>') +
      (String(a.description || '').trim() ? '<div class="ddesc">' + a.description + '</div>' : '') +

      (a.whatsNew ? '<div class="dnew">' +
        '<div class="nt"><h3>新功能</h3></div>' +
        '<div class="ver"><span>版本 ' + (a.version || '—') + '</span>' +
        '<em>' + ago(a.updatedAt || a.addedAt || a.date) + '</em></div>' +
        '<p>' + String(a.whatsNew).replace(/\n/g, '<br>') + '</p></div>' : '') +
      '<div class="ddev">' +
        '<div class="v"><span class="blue">' + (a.updatedAt ? '更新时间' : '收录时间') + '</span>' +
        '<b>' + fmtDay(a.updatedAt || a.addedAt || a.date) + '</b></div>' +
      '</div>';;
  }

  // 让横滑卡片左右露出完全一致
  function fitCards(){
    return;   // 宽度改由 CSS 控制（桌面/手机各自的百分比），这里不再算像素

    /* eslint-disable */
    // 1) 详情页多图：左对齐 + 右侧露出 12px
    document.querySelectorAll('.shots').forEach(function(sh){
      var n = sh.children.length;
      if(!n) return;
      if(innerWidth >= 900){
        for(var w0 = 0; w0 < n; w0++) sh.children[w0].style.flex = '';
        sh.style.scrollSnapType = '';
        return;
      }
      // 与游戏页精选卡完全一致：左内边距 18、间距 6、右露 12
      // clientWidth 已含左右各 18 内边距 → 可见宽 = clientWidth - 36
      // 多张：可见宽 = 18(左) + W + 6(间距) + 12(右露) → W = clientWidth - 72
      var W2 = sh.clientWidth - 36;   // 左 18 + W + 6 + 右露 12 = clientWidth
      for(var q = 0; q < n; q++) sh.children[q].style.flex = '0 0 ' + W2 + 'px';
      sh.style.scrollSnapType = (n === 1) ? 'none' : '';
      if(!sh.dataset.init){ sh.dataset.init = '1'; sh.scrollLeft = 0; }
    });

    // 2) 首页精选卡
    var hs = document.querySelector('.hscroll');
    if(!hs) return;
    if(innerWidth >= 900){
      for(var k = 0; k < hs.children.length; k++) hs.children[k].style.flex = '';
      return;
    }
    var GAP = 6, PEEK = 12, SIDE = 36;
    var W = (hs.children.length === 1)
      ? hs.clientWidth - SIDE
      : hs.clientWidth - SIDE - GAP - PEEK;
    hs.style.scrollSnapType = (hs.children.length === 1) ? 'none' : '';
    for(var i = 0; i < hs.children.length; i++){
      hs.children[i].style.flex = '0 0 ' + W + 'px';
      hs.children[i].style.borderRadius = '20px';
    }
  }

  window.addEventListener('resize', function(){
    clearTimeout(fitCards._t);
    fitCards._t = setTimeout(fitCards, 120);
  });
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', function(){
      clearTimeout(fitCards._t);
      fitCards._t = setTimeout(fitCards, 120);
    });
  }

  function render(){
    document.documentElement.dataset.page = (state.tab === 'movies' && state.screen === 'home') ? 'movies' : '';
    renderHead();
    // 公告（noticeOnlyToday）只在 Today 展示
    var nb = document.getElementById('notice');
    if(nb){ nb.style.display = (state.tab === 'today' && state.screen === 'home') ? '' : 'none'; }
    if(state.screen === 'home') renderHome();
    else if(state.screen === 'list') renderListScreen();
    else if(state.screen === 'help'){
      renderHelp();
      if(!state._helpShown){
        state._helpShown = true;
        var stg = document.getElementById('stage');
        if(stg){ stg.classList.remove('page-in'); void stg.offsetWidth; stg.classList.add('page-in'); }
      }
    }
    else { renderDetail(); setTimeout(fitCards, 0); }
    document.getElementById('tabbar').style.display = (state.screen === 'help') ? 'none' : '';
    var tb = document.querySelector('.tabbar');
    if(tb) tb.classList.add('ready');
    var hd = document.querySelector('.headdiv');
    if(hd) hd.style.display = (state.screen === 'home') ? '' : 'none';
    if(state.screen === 'home' && (state.tab === 'games' || state.tab === 'apps' || state.tab === 'movies')) setTimeout(fitCards, 0);
    try{ if(window.paintBadge) window.paintBadge(); }catch(e){}
    try{ if(window.clearLockIfIdle) window.clearLockIfIdle(); }catch(e){}
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', function(e){
    var t = e.target.closest('[data-tab]');
    if(t){
      state.tab = t.getAttribute('data-tab');
      state.screen = 'home'; state.q = '';
      document.querySelectorAll('.tab').forEach(function(x){ x.classList.remove('on'); });
      t.classList.add('on');
      render(); window.scrollTo(0,0); return;
    }
    if(e.target.id === 'sheet'){ e.target.classList.remove('open'); return; }

    var av = e.target.closest('#avabtn, #avabtn2');
    if(av){ var m = document.getElementById('menu'); if(m) m.classList.toggle('open'); e.stopPropagation(); return; }
    if(!e.target.closest('#menu')){ var mm = document.getElementById('menu'); if(mm) mm.classList.remove('open'); }

    var gb = e.target.closest('[data-genre]');
    if(gb){
      state.genre = gb.getAttribute('data-genre') || '';
      render(); return;
    }

    var act = e.target.closest('[data-act]');
    if(act){
      var a2 = act.getAttribute('data-act');
      if(a2 === 'theme'){
        var dark = document.documentElement.dataset.theme === 'dark';
        document.documentElement.dataset.theme = dark ? '' : 'dark';
        try{ sessionStorage.setItem('appindex.theme', dark ? 'light' : 'dark'); }catch(err){}
        window.__appPost && window.__appPost('theme', dark ? 'light' : 'dark');
        var sw = act.querySelector('.sw'); if(sw) sw.classList.toggle('on', !dark);
        return;
      }
      if(a2 === 'copypwd'){
        var cur2 = state.detail;
        if(!cur2){ toast('没有可复制的链接'); return; }
        copyText(fullLink(cur2) + (cur2.pwd ? ' 提取码 ' + cur2.pwd : ''), '链接和提取码已复制');
        return;
      }
      if(a2 === 'share'){ if(navigator.share){ navigator.share({ title: document.title, url: location.href }).catch(function(){}); } else { location.href = 'mailto:?body=' + encodeURIComponent(location.href); } return; }
      if(a2 === 'help'){ return; }
      if(a2 === 'closesheet'){ var sh2 = document.getElementById('sheet'); if(sh2) sh2.classList.remove('open'); return; }
      if(a2 === 'all'){
        state.screen = 'list';
        state.q = ''; state.catf = '';
        state.listTitle = tabLabel(state.tab);
        render(); window.scrollTo(0, 0);
        return;
      }
      if(a2 === 'back'){
        var wasHelp = state.screen === 'help';
        if(wasHelp){
          state._helpShown = false;
          var stg0 = document.getElementById('stage');
          // 复制当前页作为幽灵层，向右滑出
          if(stg0){
            var r0 = stg0.getBoundingClientRect();
            var ghost = stg0.cloneNode(true);
            ghost.className = 'stage-ghost page-out';
            ghost.style.left = r0.left + 'px';
            ghost.style.top = r0.top + 'px';
            ghost.style.width = r0.width + 'px';
            ghost.style.minHeight = r0.height + 'px';
            document.body.appendChild(ghost);
            setTimeout(function(){ ghost.remove(); }, 300);
          }
          // 底下立刻变成账户页
          state.screen = 'home';
          render(); window.scrollTo(0, 0);
          if(window.openAccountSheet) window.openAccountSheet();
          return;
        }
        state.screen = (state._prevScreen === 'list') ? 'list' : 'home';
        render(); window.scrollTo(0, 0);
        return;
        state.screen = 'home';
        render(); window.scrollTo(0, 0);
        return;
      }
    }

    if(e.target.closest('[data-clear]')){
      state.q = ''; render();
      var q1 = document.getElementById('q'); if(q1) q1.focus();
      return;
    }
    if(e.target.closest('[data-cancel]')){
      state.q = '';
      var wc = document.querySelector('.searchwrap'); if(wc) wc.classList.remove('focus');
      render();
      var q2 = document.getElementById('q'); if(q2) q2.blur();
      return;
    }

    if(e.target.closest('[data-clearcat]')){ state.catf = ''; render(); return; }

    var wd = e.target.closest('[data-word]');
    if(wd){
      var word = wd.getAttribute('data-word');
      qAdd(word);
      var CAT_WORDS = ['游戏', '应用', '插件', '其他'];
      if(CAT_WORDS.indexOf(word) > -1){
        state.catf = word; state.q = '';
        render(); window.scrollTo(0, 0);
        return;
      }
      var hit = ALL.filter(function(x){ return x.name === word; })[0];
      if(hit){
        state.detail = hit; state.screen = 'detail';
        state.listTitle = '搜索';
        render(); window.scrollTo(0, 0);
        return;
      }
      state.q = word; render(); return;
    }

    var s = e.target.closest('[data-sort]');
    if(s){ state.sort = s.getAttribute('data-sort'); render(); return; }

    var b = e.target.closest('[data-act="back"]');
    if(b){
      state.screen = 'home'; state.detail = null;
      render(); restoreScroll(state.homeScroll); return;
    }

    var all = e.target.closest('[data-act="all"]');
    if(all){
      state.listTitle = state.tab === 'games' ? (listFor('games').length + ' 款近期佳作') : (state.tab === 'movies' ? (listFor('movies').length + ' 部影视') : (listFor(state.tab).length + ' 款大家都在用'));
      state.screen = 'list'; render(); window.scrollTo(0,0); return;
    }

    // 「获取 / 下载」按钮：直接打开网盘链接
    var gbtn = e.target.closest('.get,.btn,.dbtn,.mvplay');
    if(gbtn){
      e.stopPropagation();
      var host = gbtn.closest('[data-open]');
      var target = null;
      if(host){ target = ALL.filter(function(x){ return x.id === host.getAttribute('data-open'); })[0]; }
      if(!target && state.screen === 'detail') target = state.detail;
      if(target && target.url){
        window.open(fullLink(target), '_blank');
        dlSet(target.id, target.version);
        var lb = dlLabel(target);
        gbtn.textContent = lb;
        gbtn.setAttribute('data-dl', dlState(target)); gbtn.textContent = dlLabel(target);
        try{ if(window.paintBadge) window.paintBadge(); }catch(e){}
      }
      else toast('这条还没有链接');
      return;
    }

    var db = e.target.closest('.dact');
    if(db){
      var kind = db.getAttribute('data-act');
      var cur = state.detail;
      if(!cur) return;
      if(kind === 'open'){ if(cur.url) window.open(fullLink(cur), '_blank'); else toast('这条没有链接'); return; }
      if(kind === 'copy'){ copyText(fullLink(cur), '链接已复制'); return; }
      if(kind === 'copypwd'){ copyText(fullLink(cur) + (cur.pwd ? ' 提取码 ' + cur.pwd : ''), '链接和提取码已复制'); return; }
    }

    var card = e.target.closest('[data-open]');
    var hsw = card ? card.closest('.hscroll, .shots, .mvtrack') : null;
    if(hsw && hsw._dragEnd && Date.now() - hsw._dragEnd < 260) return;   // 刚拖过，忽略这次点击
    if(card && !e.target.closest('.btn,.get,.mvplay')){
      var id = card.getAttribute('data-open');
      var app = ALL.filter(function(x){ return x.id === id; })[0];
      if(app){
        if(state.screen === 'home') state.homeScroll = window.pageYOffset || 0;   // 进详情前记下列表滚到哪了
        state._prevScreen = state.screen; state.detail = app; state.screen = 'detail';
        if(!state.listTitle) state.listTitle = state.tab === 'apps' ? '应用' : tabLabel(state.tab);
        render(); window.scrollTo(0,0);
      }
      return;
    }
  });

  /* ================= iOS 边缘右滑返回（详情 / 二级页） =================
     UIScreenEdgePan 的思路：左边缘 26px 起手 → 把当前页做成一张跟着手指走的
     快照层（背景立刻切回上一页），松手按位移/速度决定「关掉」还是「弹回去」。 */
  (function edgeBack(){
    var EDGE = 26;
    var drag = false, live = false, st = null, ghost = null, base = null, settling = false;
    var dx = 0, ww = 1, lastX = 0, lastT = 0, vx = 0;
    var prevScreen = 'detail', prevDetail = null, prevScroll = 0;

    function blocked(){
      if(state.screen === 'home') return true;
      // 影视详情是满幅深色页，快照层跟手会和底层片单页拼在一起（底栏浮在深色页上方、白底透出），
      // 这块不再接管边缘右滑，返回走页头的「‹ 影视」。
      if(state.tab === 'movies' && state.screen === 'detail') return true;
      if(document.documentElement.classList.contains('gate-lock')) return true;
      return !!document.querySelector('.spnl.on, .mebox.on, .sbg.on, #gate2');
    }

    var raf = 0;

    function begin(){
      base = document.querySelector('.app');
      if(!base) return false;
      var sy = window.pageYOffset || 0;
      ghost = base.cloneNode(true);
      Array.prototype.forEach.call(ghost.querySelectorAll('[id]'), function(n){ n.removeAttribute('id'); });
      ghost.removeAttribute('id');
      ghost.className = 'app pageghost';
      ghost.style.top = (-sy) + 'px';
      document.body.appendChild(ghost);
      void ghost.offsetWidth;                          // 先建好合成层，第一帧就跟手

      state.screen = 'home'; state.detail = null;      // 底下立刻是上一页
      render();
      restoreScroll(state.homeScroll);                 // 底下这一页也停在上次离开的位置
      document.documentElement.classList.add('edge-swiping');   // 底栏浮到滑动页之上
      ww = window.innerWidth || document.documentElement.clientWidth || 320;
      return true;
    }

    function follow(x){
      dx = Math.max(0, Math.min(ww, x));
      if(raf) return;                                  // 每个动画帧只写一次 transform
      raf = requestAnimationFrame(function(){
        raf = 0;
        if(ghost) ghost.style.transform = 'translate3d(' + dx + 'px,0,0)';  // 只有上层跟手，底层不动
      });
    }

    function reduced(){
      try{ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; }
    }

    function finish(commit){
      if(raf){ cancelAnimationFrame(raf); raf = 0; }
      var g = ghost, b = base, from = dx, v0 = vx * 1000;   // px/s：接住松手瞬间的速度
      ghost = null; base = null; live = false; drag = false;
      if(!g) return;
      settling = true;

      function cleanup(){
        settling = false;
        g.remove();
        document.documentElement.classList.remove('edge-swiping');
        if(b){ b.style.transition = ''; b.style.transform = ''; }
        if(!commit){                                   // 取消：把详情页还原回来
          state.screen = prevScreen; state.detail = prevDetail;
          render();
          restoreScroll(prevScroll);
        }
      }

      if(reduced()){                                   // 减弱动态：交叉淡出，不滑动
        var f0 = 0;
        requestAnimationFrame(function fade(ts){
          if(!g.parentNode) return;
          if(!f0) f0 = ts;
          var p = Math.min(1, (ts - f0) / 160);
          g.style.opacity = String(1 - p);
          if(p < 1) requestAnimationFrame(fade); else cleanup();
        });
        return;
      }

      var target = commit ? (ww + 12) : 0;             // 关掉：整屏滑出；取消：归位
      var response = commit ? 0.34 : 0.3;              // 临界阻尼 damping 1.0 / response 0.3–0.4
      var omega = 2 * Math.PI / response;
      var d0 = from - target, t0 = 0;

      function step(ts){                               // 解析弹簧：起始值 + 初速度，途中可被打断
        if(!g.parentNode) return;
        if(!t0) t0 = ts;
        var t = (ts - t0) / 1000;
        var e = Math.exp(-omega * t);
        var x = target + (d0 + (v0 + omega * d0) * t) * e;
        dx = x;
        g.style.transform = 'translate3d(' + x + 'px,0,0)';   // 只写 transform，合成层内完成
        if(Math.abs(x - target) < 1 || t > 0.55){ cleanup(); return; }
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    function abort(){                                  // 手势被系统/切后台打断时兜底清场
      if(raf){ cancelAnimationFrame(raf); raf = 0; }
      drag = false; live = false; settling = false;
      document.documentElement.classList.remove('edge-swiping');
      if(ghost){ ghost.remove(); ghost = null; }
      if(base){ base.style.transition = ''; base.style.transform = ''; base = null; }
    }
    window.addEventListener('blur', abort);
    document.addEventListener('visibilitychange', function(){ if(document.hidden) abort(); });

    document.addEventListener('touchstart', function(e){
      if(drag || ghost || settling || blocked()) return;
      var t = e.touches[0];
      if(!t || t.clientX > EDGE) return;
      drag = true; live = false;
      prevScreen = state.screen; prevDetail = state.detail;
      prevScroll = window.pageYOffset || 0;
      st = { x: t.clientX, y: t.clientY };
      dx = 0; vx = 0; lastX = t.clientX; lastT = Date.now();
    }, { passive: true });

    document.addEventListener('touchmove', function(e){
      if(!drag) return;
      var t = e.touches[0];
      if(!t) return;
      var ddx = t.clientX - st.x, ddy = t.clientY - st.y;
      if(!live){
        if(Math.abs(ddx) < 10 && Math.abs(ddy) < 10) return;
        if(ddy > Math.abs(ddx) * .8 || ddx <= 0){ drag = false; return; }   // 竖滑/左滑，不接管
        if(!begin()){ drag = false; return; }
        live = true;
      }
      if(e.cancelable) e.preventDefault();
      var now = Date.now();
      if(now - lastT > 10){ vx = (t.clientX - lastX) / (now - lastT); lastX = t.clientX; lastT = now; }
      follow(t.clientX - st.x);
    }, { passive: false });

    document.addEventListener('touchend', function(e){
      if(!drag) return;
      drag = false;
      if(!live) return;
      if(dx < 8){ finish(false); return; }
      if(Date.now() - lastT > 90) vx = 0;              // 松手前停住了，不算甩动
      if(vx > 1) vx = 1; if(vx < -1) vx = -1;          // 单帧抖动别把它算成飞出去
      // 动量投影：按松手速度推算还会滑多远，再由投影点决定关掉/弹回（Apple: v/1000·d/(1-d), d≈0.998）
      var projected = dx + vx * 499;
      finish(projected > ww * 0.5);
    }, { passive: true });

    document.addEventListener('touchcancel', function(){
      if(!drag) return;
      drag = false;
      if(live) finish(false);
    }, { passive: true });
  })();

  /* 影视详情：满幅深色页不做跟手快照（会和底层片单页拼成两页），
     左边缘右滑改为「淡出返回」，手感干净也不会有半截卡住的画面。 */
  (function mvBackFade(){
    var EDGE = 26, sx = 0, sy = 0, live = false, busy = false;
    function onDetail(){ return state.tab === 'movies' && state.screen === 'detail'; }
    document.addEventListener('touchstart', function(e){
      if(busy || !onDetail()) return;
      var t = e.touches[0];
      if(!t || t.clientX > EDGE) return;
      sx = t.clientX; sy = t.clientY; live = true;
    }, { passive: true });
    document.addEventListener('touchmove', function(e){
      if(!live) return;
      var t = e.touches[0];
      if(!t) return;
      var ddx = t.clientX - sx, ddy = t.clientY - sy;
      if(ddy > Math.abs(ddx) * .8) live = false;        // 竖着滑的不算
    }, { passive: true });
    document.addEventListener('touchend', function(e){
      if(!live) return;
      live = false;
      var t = e.changedTouches && e.changedTouches[0];
      if(!t || t.clientX - sx < 60) return;             // 滑太短当误触
      var app = document.querySelector('.app');
      if(!app){ if(window.__appBack) window.__appBack(); return; }
      busy = true;
      app.classList.add('mvback');
      setTimeout(function(){
        app.classList.remove('mvback');
        busy = false;
        if(window.__appBack) window.__appBack();
      }, 160);
    }, { passive: true });
    document.addEventListener('touchcancel', function(){ live = false; }, { passive: true });
  })();

  /* 给原生壳（iOS / Android）用：系统返回键 / 返回手势先问网页要不要自己消化 */
  window.__appBack = function(){
    try{
      if(state.screen !== 'home'){
        state.screen = 'home'; state.detail = null;
        render(); restoreScroll(state.homeScroll);
        return true;
      }
    }catch(e){}
    return false;
  };

  render();
})();

  /* ================= 公共：toast / 复制 / 公告 / 密码门 ================= */
  function toast(msg){
    var t = document.getElementById('toast');
    if(!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function(){ t.classList.remove('on'); }, 2000);
  }

  window.toast = toast;

  function copyText(text, okMsg){
    var done = function(){ toast(okMsg || '已复制'); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, function(){ fallback(); });
    } else fallback();
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:-999px;left:-999px';
      document.body.appendChild(ta);
      ta.select();
      try{ document.execCommand('copy'); done(); }catch(e){ toast('复制失败，请长按选择'); }
      ta.remove();
    }
  }

  function fullLink(a){
    var u = a.url || '';
    if(a.pwd && u.indexOf('pwd=') === -1) u += (u.indexOf('?') > -1 ? '&' : '?') + 'pwd=' + encodeURIComponent(a.pwd);
    return u;
  }

  function sha256hex(str){
    var K = [1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];
    function rotr(x,n){ return (x>>>n)|(x<<(32-n)); }
    var H = [1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225];
    var bytes = new TextEncoder().encode(str);
    var l = bytes.length;
    var withOne = new Uint8Array((((l + 9) >> 6) + 1) << 6);
    withOne.set(bytes); withOne[l] = 0x80;
    var dv = new DataView(withOne.buffer);
    dv.setUint32(withOne.length - 4, (l * 8) >>> 0);
    dv.setUint32(withOne.length - 8, Math.floor(l / 536870912));
    var w = new Uint32Array(64);
    for(var i = 0; i < withOne.length; i += 64){
      for(var t = 0; t < 16; t++) w[t] = dv.getUint32(i + t * 4);
      for(t = 16; t < 64; t++){
        var s0 = rotr(w[t-15],7) ^ rotr(w[t-15],18) ^ (w[t-15] >>> 3);
        var s1 = rotr(w[t-2],17) ^ rotr(w[t-2],19) ^ (w[t-2] >>> 10);
        w[t] = (w[t-16] + s0 + w[t-7] + s1) >>> 0;
      }
      var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
      for(t = 0; t < 64; t++){
        var S1 = rotr(e,6) ^ rotr(e,11) ^ rotr(e,25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
        var S0 = rotr(a,2) ^ rotr(a,13) ^ rotr(a,22);
        var mj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + mj) >>> 0;
        h=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=b; b=a; a=(t1+t2)>>>0;
      }
      H[0]=(H[0]+a)>>>0; H[1]=(H[1]+b)>>>0; H[2]=(H[2]+c)>>>0; H[3]=(H[3]+d)>>>0;
      H[4]=(H[4]+e)>>>0; H[5]=(H[5]+f)>>>0; H[6]=(H[6]+g)>>>0; H[7]=(H[7]+h)>>>0;
    }
    return H.map(function(x){ return ('00000000' + x.toString(16)).slice(-8); }).join('');
  }

  // 公告
  (function renderNotice(){
    var n = (window.APP_DATA && window.APP_DATA.site && window.APP_DATA.site.notice) || null;
    var box = document.getElementById('notice');
    if(!n || n.on === false || !box) return;
    var hasText = !!(n.text && String(n.text).trim());
    if(!(hasText || n.image || n.file)) return;
    if(n.title) box.querySelector('.notice-head b').textContent = n.title;
    if(n.text) document.getElementById('notice-text').textContent = n.text;
    if(n.updated) document.getElementById('notice-time').textContent = '更新于 ' + String(n.updated).replace('T',' ').slice(0,16);
    box.hidden = false;
    box.classList.add('shown');
  })();

  // （旧密码门已停用）



/* ================= 密码门（自建 DOM，iOS 锁屏风） ================= */
(function gateBoot(){
  var SITE = (window.APP_DATA && window.APP_DATA.site) || {};
  var hashes = SITE.passwordHash;
  if(!hashes){ if(window.__appReady) window.__appReady(); return; }
  var KEY = 'appindex.unlocked';
  try{ if(sessionStorage.getItem(KEY) === hashes){ if(window.__appReady) window.__appReady(); return; } }catch(e){}
  if(document.getElementById('gate2')){ if(window.__appReady) window.__appReady(); return; }   // 只建一次

  var LEN = Number(SITE.pwdLen) > 0 ? Math.min(12, Number(SITE.pwdLen)) : 4;
  var val = '';

  var wrap = document.createElement('div');
  wrap.id = 'gate2';
  wrap.className = 'gate2';
  wrap.innerHTML =
    '<div class="g2-in">' +
      '<div class="g2-title">输入密码</div>' +
      '<div class="g2-dots" id="g2dots"></div>' +
      '<div class="g2-err" id="g2err"></div>' +
      '<div class="g2-pad" id="g2pad"></div>' +
      '<div class="g2-foot"><button type="button" id="g2help">获取密码</button><button type="button" id="g2clear">取消</button></div>' +
    '</div>';
  document.body.appendChild(wrap);

  document.documentElement.classList.add('gate-lock');

  var dots = wrap.querySelector('#g2dots');
  var err = wrap.querySelector('#g2err');
  var clearBtn = wrap.querySelector('#g2clear');
  for(var i = 0; i < LEN; i++) dots.appendChild(document.createElement('i'));

  function paint(){
    var ks = dots.children;
    for(var j = 0; j < ks.length; j++) ks[j].className = j < val.length ? 'on' : '';
    if(clearBtn) clearBtn.textContent = val.length ? '删除' : '取消';
  }
  paint();

  /* 密码界面真正画上去之后，再告诉 App 撤启动图：交接处不会出现空白页 */
  (function(){
    var done = function(){ if(window.__appReady) window.__appReady(); };
    if(window.requestAnimationFrame){
      requestAnimationFrame(function(){ requestAnimationFrame(done); });
    } else {
      setTimeout(done, 60);
    }
    setTimeout(done, 500);   // 兜底，防止个别机型首帧回调被拖住
  })();

  function sha(str){
    // 复用页面里的实现
    try { return sha256hex(str); } catch(e){ return ''; }
  }
  var LOCK_KEY = 'appindex.pwlock';
  var LOCK_STEPS = { 3: 60, 4: 300, 5: 900, 6: 3600 };   // 3次=1分钟 4次=5分钟 5次=15分钟 6次以上=1小时
  function lockGet(){ try { return JSON.parse(localStorage.getItem(LOCK_KEY) || '{}'); } catch(e){ return {}; } }
  function lockSet(o){ try { localStorage.setItem(LOCK_KEY, JSON.stringify(o)); } catch(e){} }
  function lockLeft(){ var o = lockGet(); return Math.max(0, Math.round(((o.until || 0) - Date.now()) / 1000)); }
  var lockTimer = null;
  function startCountdown(){
    clearInterval(lockTimer);
    function tick(){
      var l = lockLeft();
      if(l <= 0){ clearInterval(lockTimer); err.textContent = ''; wrap.classList.remove('locked'); return; }
      var m = Math.floor(l / 60), ss = l % 60;
      var txt = (m && ss) ? (m + ' 分 ' + ss + ' 秒') : (m ? (m + ' 分钟') : (ss + ' 秒'));
      err.textContent = '密码错误次数过多，请 ' + txt + ' 后重试';
    }
    tick();
    lockTimer = setInterval(tick, 1000);
  }
  if(lockLeft() > 0){ wrap.classList.add('locked'); startCountdown(); }

  function check(){
    if(sha(val) === hashes){
      try{ sessionStorage.setItem(KEY, hashes); localStorage.removeItem('appindex.pwlock'); }catch(e){}
      wrap.remove();
      document.documentElement.classList.remove('gate-lock');
      try{ render(); }catch(e){}
    } else {
      var st = lockGet();
      st.fails = (Number(st.fails) || 0) + 1;
      var pen = LOCK_STEPS[st.fails] || (st.fails > 6 ? 3600 : 0);
      st.until = pen ? (Date.now() + pen * 1000) : 0;
      lockSet(st);
      val = '';
      paint();
      if(pen){
        wrap.classList.add('locked');
        startCountdown();
      } else {
        var left = st.fails < 3 ? (3 - st.fails) : 0;
        err.textContent = '密码错误，请重试' + (left ? '（还可尝试 ' + left + ' 次）' : '');
      }
    }
  }

  var keys = [['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ'],['',''],['0',''],['','']];
  var pad = wrap.querySelector('#g2pad');
  keys.forEach(function(k){
    var num = k[0], lab = k[1];
    if(num === ''){
      var sp = document.createElement('span');   // 空位只占格子，不是按钮，不画任何底
      sp.className = 'ks';
      pad.appendChild(sp);
      return;
    }
    var b = document.createElement('button');
    b.type = 'button';
    if(num === 'del'){ b.className = 'k del'; b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 6H9L3 12l6 6h11a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1Z"/><path d="m12 9.5 5 5M17 9.5l-5 5"/></svg>'; }
    else { b.className = 'k'; b.innerHTML = '<b>' + num + '</b>' + (lab ? '<i>' + lab + '</i>' : ''); }
    b.onclick = function(){
      if(wrap.classList.contains('locked')) return;
      err.textContent = '';
      if(num === 'del') val = val.slice(0, -1);
      else if(num && val.length < LEN) val += num;
      paint();
      if(val.length === LEN) setTimeout(check, 130);
    };
    pad.appendChild(b);
  });

  wrap.querySelector('#g2clear').onclick = function(){
    if(wrap.classList.contains('locked')) return;
    err.textContent = '';
    if(val.length) val = val.slice(0, -1);
    paint();
  };

  wrap.querySelector('#g2help').onclick = function(){
    var st = (window.APP_DATA && window.APP_DATA.site) || {};
    var link = st.qqLink || '';
    var grp  = st.qqGroup || '';
    if(link){ window.open(link, '_blank'); return; }
    if(grp){
      var isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
      window.open(isMobile
        ? 'mqqapi://card/show_pslcard?src_type=internal&version=1&uin=' + grp + '&card_type=group&source=qrcode'
        : 'https://qun.qq.com/', '_blank');
      return;
    }
    err.textContent = '还没配置 QQ 群，请在数据里填 site.qqGroup';
  };
})();

/* ===== 底栏：长按左右滑动切换 ===== */
(function tabbarSwipe(){
  var bar = document.querySelector('.tabbar');
  if(!bar) return;
  var startX = 0, startIdx = 0, dragging = false, timer = null;
  var tabs = function(){ return Array.prototype.slice.call(bar.querySelectorAll('.tab')); };

  function idx(){ return tabs().findIndex(function(t){ return t.classList.contains('on'); }); }
  function pick(i){
    var list = tabs();
    i = Math.max(0, Math.min(list.length - 1, i));
    if(list[i]) list[i].click();
  }

  bar.addEventListener('pointerdown', function(e){
    if(e.pointerType === 'mouse') return;
    startX = e.clientX; startIdx = idx();
    timer = setTimeout(function(){ dragging = true; }, 260);   // 长按 260ms 才进入滑动
  });
  bar.addEventListener('pointermove', function(e){
    if(!dragging) return;
    var dx = e.clientX - startX;
    var step = bar.clientWidth / tabs().length;
    var move = Math.round(dx / step);
    if(move !== 0){
      pick(startIdx - move * -1);
      startIdx = idx(); startX = e.clientX;
    }
  });
  function end(){ clearTimeout(timer); dragging = false; }
  bar.addEventListener('pointerup', end);
  bar.addEventListener('pointercancel', end);
  bar.addEventListener('pointerleave', end);
})();

/* ================= 右上角 logo → 账户抽屉 ================= */
(function accountSheet(){
  var built = false, bg = null, panel = null;

  function fp(u){
    if(!u) return '';
    if(/^(https?:|data:)/.test(u)) return u;
    return String(u).replace(/^\/+/, '');
  }

  function updBlock(){
    var list = [];
    try { list = (window.__DL ? window.__DL.updates() : []); } catch(e){ list = []; }
    if(!list.length) return '';

    function cnDate(v){
      var d = new Date(String(v || '').replace(' ', 'T'));
      if(isNaN(d.getTime())) return '';
      return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
    }

    var rows = list.map(function(o){
      var a = o.app;
      var ic = a.icon
        ? '<img src="' + fp(a.icon) + '" alt="">'
        : '<span class="t">' + (a.iconText || a.name).slice(0, 2) + '</span>';
      var note = String(a.whatsNew || '').replace(/\n/g, ' ');
      return '<div class="updrow">' +
        '<div class="updtop" data-upd="' + a.id + '">' +
          '<div class="uic">' + ic + '</div>' +
          '<div class="utx"><b>' + a.name + '</b><em>' + cnDate(a.updatedAt || a.addedAt || a.date) + '</em></div>' +
          '<span class="ubtn">更新</span>' +
        '</div>' +
        (note ? '<div class="unote"><span>' + note + '</span>' +
          '<button class="umore" data-goto="' + a.id + '">更多</button></div>' : '') +
      '</div>';
    }).join('');

    return '<div class="updwrap">' +
      '<div class="updtag">可用更新</div>' +
      '<div class="updcard">' +
        '<div class="updhead"><button class="uall" data-allupd="1">全部更新</button>' +
          '<span class="ubadge">' + list.length + '</span></div>' +
        rows +
      '</div></div>';
  }

  function build(){
    var st = (window.APP_DATA && window.APP_DATA.site) || {};
    var siteName = st.title || 'IPA&APK';
    var grp = st.qqGroup || '';
    var av = document.querySelector('.avatar img');
    var logo = av ? av.getAttribute('src') : '';
    var syncShort = '';
    try{
      var full = (window.__ME && window.__ME.makeCode) ? window.__ME.makeCode() : '';
      syncShort = full ? (full.slice(0, 10) + '…') : '';
    }catch(e){ syncShort = ''; }

    if(!bg){
      bg = document.createElement('div');
      bg.className = 'sbg';
      bg.onclick = close;
      panel = document.createElement('div');
      panel.className = 'spnl';
      document.body.appendChild(bg);
      document.body.appendChild(panel);
    }
    panel.innerHTML =
      '<div class="shead"><span>账户</span><button type="button" class="sdone">完成</button></div>' +
      '<div class="sbody">' +
        '<div class="sgroup">' +
          '<div class="suser" data-sact="qq">' +
            '<div class="suav">' + (logo ? '<img src="' + logo + '" alt="">' : '') + '</div>' +
            '<div class="suinfo"><b>' + siteName + '</b>' +
              '<span>' + (grp ? grp : '未设置群号') + '</span></div>' +
            '<i class="chev">›</i>' +
          '</div>' +
          '<button class="srow sync" data-sact="sync">' +
            '<span>备份码</span>' +
            '<span class="sright"><em class="scode">' + (syncShort || '点击生成') + '</em><i class="chev">›</i></span>' +
          '</button>' +
        '</div>' +
        '<div class="sgroup">' +
          '<button class="srow" data-sact="theme"><span>暗黑模式</span><span class="sw' + (document.documentElement.dataset.theme === 'dark' ? ' on' : '') + '"></span></button>' +
        '</div>' +
        '<div class="sgroup">' +
          '<button class="srow" data-sact="share"><span>分享给朋友</span><i class="chev">›</i></button>' +
          '<button class="srow" data-sact="restore"><span>恢复记录</span><i class="chev">›</i></button>' +
          '<button class="srow" data-sact="help" onclick="try{window.gotoHelp&&window.gotoHelp();document.documentElement.classList.remove(\'locked\');}catch(e){}"><span>使用说明</span><i class="chev">›</i></button>' +
        '</div>' +
        updBlock() +
        '<div class="sver">IPA&APK · ' + (((window.APP_DATA && window.APP_DATA.site && window.APP_DATA.site.version) || 'V0.1')) + '</div>' +

      '</div>';

    panel.querySelector('.sdone').onclick = close;

    // 暗黑模式：统一由文档级 pointerdown 处理（见文件末尾）


    // 「使用说明」直接绑事件，避免委托失效
    var helpRow = panel.querySelector('[data-sact="help"]');
    if(helpRow){
      helpRow.addEventListener('click', function(ev){
        ev.preventDefault(); ev.stopPropagation();
        close();
        if(window.APP_NAV) window.APP_NAV.help();
      }, true);
    }
    panel.addEventListener('click', function(e){
      if(e.target.closest('[data-allupd]')){
        var lst = (window.__DL ? window.__DL.updates() : []);
        lst.forEach(function(o){ if(window.__DL) window.__DL.set(o.app.id, o.app.version); });
        close();
        toast('已全部更新');
        return;
      }
      if(e.target.closest('[data-goto]')){
        var gid = e.target.closest('[data-goto]').getAttribute('data-goto');
        close();
        var ga = (window.APP_DATA.apps || []).filter(function(x){ return x.id === gid; })[0];
        if(ga && window.APP_NAV){ window.APP_NAV.detail(ga); }
        return;
      }

      var up = e.target.closest('[data-upd]');
      if(up){
        var id = up.getAttribute('data-upd');
        var app = (window.APP_DATA.apps || []).filter(function(x){ return x.id === id; })[0];
        if(app && app.url){
          var u = app.url + (app.pwd && app.url.indexOf('pwd=') === -1 ? (app.url.indexOf('?') > -1 ? '&' : '?') + 'pwd=' + app.pwd : '');
          window.open(u, '_blank');
          if(window.__DL) window.__DL.set(app.id, app.version);
          close();
          try{ render(); }catch(e){}          /* 全局按钮同步成「已获取」 */
          try{ if(window.paintBadge) window.paintBadge(); }catch(e){}
        }
        return;
      }

      var row = e.target.closest('[data-sact]');
      if(!row) return;
      var act = row.getAttribute('data-sact');
      if(act === 'theme'){
        return;   // 已由文档级 pointerdown 处理
      }
      if(act === 'share'){
        if(navigator.share){ navigator.share({ title: document.title, url: location.href }).catch(function(){}); }
        else { try{ copyText(location.href, '链接已复制'); }catch(err){} }
        return;
      }
      if(act === 'help'){
        close();
        if(window.APP_NAV) window.APP_NAV.help();
        return;
      }
      if(act === 'qq'){
        var st2 = (window.APP_DATA && window.APP_DATA.site) || {};
        if(st2.qqLink){ window.open(st2.qqLink, '_blank'); return; }
        if(st2.qqGroup){
          var mob = /iPhone|iPad|Android/i.test(navigator.userAgent);
          window.open(mob ? 'mqqapi://card/show_pslcard?src_type=internal&version=1&uin=' + st2.qqGroup + '&card_type=group&source=qrcode' : 'https://qun.qq.com/', '_blank');
        }
        return;
      }
    });
  }

  function open(){
    build();
    if(panel){
      var old = panel.querySelector('.sbody');
      if(old) old.innerHTML = old.innerHTML; // 保留结构
    }
    document.documentElement.classList.add('locked');
    bg.classList.add('on'); panel.classList.add('on');
  }
  function close(){
    if(!bg || !panel) return;
    bg.classList.remove('on'); panel.classList.remove('on');
    document.documentElement.classList.remove('locked');
  }

  window.openAccountSheet = open;
  document.addEventListener('click', function(e){
    if(e.target.closest('#avabtn, #avabtn2, #avabtn3')){ e.preventDefault(); e.stopPropagation(); open(); }
  }, true);
})();

/* 注册 Service Worker（可添加到主屏 / 离线打开） */
if('serviceWorker' in navigator && location.protocol !== 'file:'){
  window.addEventListener('load', function(){
    navigator.serviceWorker.register('sw.js').catch(function(){});
  });
}

/* 横滑改为原生滚动（更顺滑） */


/* 使用说明：文档级捕获，保证一次点击就跳转 */
document.addEventListener('click', function(e){
  if(!e.target.closest('[data-sact="help"]')) return;
  e.preventDefault(); e.stopPropagation();
  var pl = document.querySelector('.spnl');
  if(pl) pl.classList.remove('on');
  var bg = document.querySelector('.sbg');
  if(bg) bg.classList.remove('on');
  document.documentElement.classList.remove('locked');
  if(window.gotoHelp) window.gotoHelp();
}, true);

/* ================= 昵称 / 同步码 弹层 ================= */
(function meUI(){
  var box = null, bg = null;

  function ensure(){
    if(box) return;
    bg = document.createElement('div');
    bg.className = 'mebg';
    bg.onclick = close;
    box = document.createElement('div');
    box.className = 'mebox';
    document.body.appendChild(bg);
    document.body.appendChild(box);
  }

  function close(){
    if(!box) return;
    bg.classList.remove('on'); box.classList.remove('on');
    document.documentElement.classList.remove('locked');
  }

  function open(mode){
    ensure();
    var ME = window.__ME || {};
    var nick = ME.nick ? ME.nick() : '';

    if(mode === 'nick'){
      box.innerHTML =
        '<h3>修改昵称</h3>' +
        '<input id="me-nick" maxlength="16" placeholder="最多 16 个字" value="' + String(nick).replace(/"/g,'') + '">' +
        '<div class="mefoot"><button class="mebtn ghost" data-me="cancel">取消</button>' +
        '<button class="mebtn" data-me="savenick">保存</button></div>';
    } else if(mode === 'backup'){
      var code = '';
      try{ code = ME.makeCode ? ME.makeCode() : ''; }catch(e){ code = ''; }
      box.innerHTML =
        '<h3>同步码</h3>' +
        '<p class="metip">复制这串码保存好。换设备后在「恢复记录」里粘贴，就能把获取记录和昵称带过去。</p>' +
        '<textarea id="me-code" readonly>' + code + '</textarea>' +
        '<div class="mefoot"><button class="mebtn ghost" data-me="cancel">关闭</button>' +
        '<button class="mebtn" data-me="copycode">复制</button></div>';
    } else {
      box.innerHTML =
        '<h3>恢复记录</h3>' +
        '<p class="metip">粘贴之前备份的同步码，会合并到本机记录。</p>' +
        '<textarea id="me-in" placeholder="粘贴同步码"></textarea>' +
        '<div class="mefoot"><button class="mebtn ghost" data-me="cancel">取消</button>' +
        '<button class="mebtn" data-me="dorestore">恢复</button></div>';
    }

    bg.classList.add('on'); box.classList.add('on');
    document.documentElement.classList.add('locked');

    box.querySelectorAll('[data-me]').forEach(function(b){
      b.onclick = function(){
        var act = b.getAttribute('data-me');
        if(act === 'cancel') return close();
        if(act === 'savenick'){
          var v = (document.getElementById('me-nick').value || '').trim();
          if(window.__ME) window.__ME.setNick(v);
          close(); if(window.openAccountSheet) setTimeout(window.openAccountSheet, 120);
          return;
        }
        if(act === 'copycode'){
          var ta = document.getElementById('me-code');
          ta.focus(); ta.select();
          try{ document.execCommand('copy'); }catch(e){}
          b.textContent = '已复制';
          return;
        }
        if(act === 'dorestore'){
          var code2 = document.getElementById('me-in').value || '';
          try{
            var n = window.__ME.applyCode(code2);
            close();
            alert('已恢复 ' + n + ' 条记录');
            if(window.openAccountSheet) setTimeout(window.openAccountSheet, 120);
          }catch(e){
            alert('同步码无效，请检查是否完整');
          }
          return;
        }
      };
    });
  }

  window.ME_UI = { open: open, close: close };
})();

/* 昵称 / 恢复记录：文档级捕获，确保一次点击生效 */
document.addEventListener('click', function(e){
  var row = e.target.closest('[data-sact]');
  if(!row) return;
  var act = row.getAttribute('data-sact');

  // 备份码：直接复制并提示
  if(act === 'sync'){
    e.preventDefault(); e.stopPropagation();
    var code = '';
    try{ code = window.__ME ? window.__ME.makeCode() : ''; }catch(err){ code = ''; }
    if(!code){ if(window.toast) window.toast('暂无可备份的记录'); return; }
    var ta = document.createElement('textarea');
    ta.value = code;
    ta.style.cssText = 'position:fixed;top:-999px;left:-999px';
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand('copy'); }catch(err){}
    ta.remove();
    if(window.toast) window.toast('复制成功');
    return;
  }

  if(act !== 'restore') return;
  e.preventDefault(); e.stopPropagation();

  var pl = document.querySelector('.spnl'); if(pl) pl.classList.remove('on');
  var bg = document.querySelector('.sbg'); if(bg) bg.classList.remove('on');
  document.documentElement.classList.remove('locked');

  if(window.ME_UI) window.ME_UI.open('restore');
}, true);

/* 电脑端：Shift + 滚轮横向滑动（精选卡 / 详情多图） */
document.addEventListener('wheel', function(e){
  if(!e.shiftKey) return;
  var el = e.target.closest('.hscroll, .shots, .mvtrack');
  if(!el) return;
  e.preventDefault();
  el.scrollLeft += (e.deltaY || e.deltaX);
}, { passive: false });

/* 横滑区域里禁止浏览器原生拖图，否则鼠标一拖会把图片拽出来 */
document.addEventListener('dragstart', function(e){
  if(e.target.closest('.hscroll, .shots, .mvtrack')) e.preventDefault();
}, true);

/* ===== 横滑拖拽：鼠标 + 触屏，轴向锁定 ===== */
(function dragBoot(){
  var drag = null, raf = 0, lastX = 0, lastT = 0, vel = 0;

  document.addEventListener('pointerdown', function(e){
    if(e.pointerType && e.pointerType !== 'mouse') return;   // 触屏走原生滚动
    var el = e.target.closest('.hscroll, .shots');
    if(!el) return;
    drag = {
      el: el, x: e.clientX, y: e.clientY, left: el.scrollLeft,
      moved: false, axis: null, id: e.pointerId
    };
    lastX = e.clientX; lastT = performance.now(); vel = 0;
  }, true);

  document.addEventListener('pointermove', function(e){
    if(!drag) return;
    var dx = e.clientX - drag.x;
    var dy = e.clientY - drag.y;

    // 先判断方向：竖向就放弃接管，让页面正常滚
    if(!drag.axis){
      if(Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if(drag.axis === 'y'){ drag = null; return; }
      drag.el.classList.add('dragging');
    }
    if(drag.axis !== 'x') return;

    drag.moved = true;
    if(e.cancelable) e.preventDefault();

    var now = performance.now();
    var dt = Math.max(1, now - lastT);
    vel = (e.clientX - lastX) / dt;
    lastX = e.clientX; lastT = now;

    var target = drag.left - dx;
    if(!raf){
      raf = requestAnimationFrame(function(){
        raf = 0;
        if(drag) drag.el.scrollLeft = target;
      });
    }
  }, { capture: true, passive: false });

  function end(){
    if(!drag) return;
    var el = drag.el;
    var moved = drag.moved && Math.abs(el.scrollLeft - drag.left) > 2;
    el.classList.remove('dragging');
    drag = null;
    if(raf){ cancelAnimationFrame(raf); raf = 0; }
    if(moved){
      var glide = -vel * 220;
      if(Math.abs(glide) > 12){
        try{ el.scrollBy({ left: glide, behavior: 'smooth' }); }catch(err){ el.scrollLeft += glide; }
      }
      var stop = function(ev){ ev.stopPropagation(); ev.preventDefault(); };
      document.addEventListener('click', stop, true);
      setTimeout(function(){ document.removeEventListener('click', stop, true); }, 0);
    }
  }
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
})();





/* ===== 桌面端鼠标拖拽：rAF 节流 + 惯性，更顺滑 ===== */
(function mouseDragBoot(){
  var drag = null, raf = 0, lastX = 0, lastT = 0, vel = 0;

  document.addEventListener('pointerdown', function(e){
    if(e.pointerType && e.pointerType !== 'mouse') return;
    var el = e.target.closest('.hscroll, .shots');
    if(!el) return;
    drag = { el: el, x: e.clientX, left: el.scrollLeft, moved: false };
    lastX = e.clientX; lastT = performance.now(); vel = 0;
    el.classList.add('dragging');
  }, true);

  document.addEventListener('pointermove', function(e){
    if(!drag) return;
    var dx = e.clientX - drag.x;
    if(Math.abs(dx) > 10){
      drag.moved = true;
      e.preventDefault();
      var now = performance.now();
      var dt = Math.max(1, now - lastT);
      vel = (e.clientX - lastX) / dt;      // px/ms
      lastX = e.clientX; lastT = now;
      var target = drag.left - dx;
      if(!raf){
        raf = requestAnimationFrame(function(){
          raf = 0;
          if(drag) drag.el.scrollLeft = target;
        });
      }
    }
  }, true);

  function end(){
    if(!drag) return;
    var el = drag.el, moved = drag.moved && Math.abs(el.scrollLeft - drag.left) > 2;
    el.classList.remove('dragging');
    drag = null;
    if(raf){ cancelAnimationFrame(raf); raf = 0; }
    if(moved){
      // 惯性：按松手瞬间的速度滑一小段
      var glide = -vel * 220;
      if(Math.abs(glide) > 12){
        try{ el.scrollBy({ left: glide, behavior: 'smooth' }); }catch(err){ el.scrollLeft += glide; }
      }
      var stop = function(ev){ ev.stopPropagation(); ev.preventDefault(); };
      document.addEventListener('click', stop, true);
      setTimeout(function(){ document.removeEventListener('click', stop, true); }, 0);
    }
  }
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
})();

/* 横滑交给原生滚动（最快最顺） */


/* ===== 暗黑模式：文档级 pointerdown 捕获（最优先，不会被吃掉） ===== */
(function themeGlobalBoot(){
  var last = 0;
  function apply(){
    var dark = document.documentElement.dataset.theme === 'dark';
    document.documentElement.dataset.theme = dark ? '' : 'dark';
    try{ sessionStorage.setItem('appindex.theme', dark ? 'light' : 'dark'); }catch(e){}
    window.__appPost && window.__appPost('theme', dark ? 'light' : 'dark');
    var sw = document.querySelector('.spnl [data-sact="theme"] .sw');
    if(sw) sw.classList.toggle('on', !dark);
    try{ if(window.__RENDER) window.__RENDER(); }catch(e){}
    try{ if(window.paintBadge) window.paintBadge(); }catch(e){}
  }

  document.addEventListener('pointerdown', function(e){
    var row = e.target.closest && e.target.closest('[data-sact="theme"]');
    if(!row) return;
    var now = Date.now();
    if(now - last < 220) return;
    last = now;
    e.preventDefault();
    e.stopPropagation();
    apply();
  }, true);
})();

/* 兜底：无论哪条路径，1.2 秒内一定露出界面，避免极端情况卡在首帧渐变上 */
setTimeout(function(){ if(window.__appReady) window.__appReady(); }, 1200);