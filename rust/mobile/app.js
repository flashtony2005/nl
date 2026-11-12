/* 左步旅游 · H5 移动版
 * 小程序功能移植：首页 / 导览地图 / 景点 / 线路 / 资讯 / 我的
 * 数据契约：优先消费 Rust 兼容层 /zb/api/web/**；不可达时自动回退
 * ./data/zuobu.json 并在前端做同源规范化（解决小程序"断网即白屏"）。
 */
(() => {
'use strict';

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const API = '/zb/api/web';
let carouselTimer = null;   // 首页「推荐游线」轮播定时器（切页时由 render 统一停止）

// ── 小程序图标（zbmap-mini/images 移植，见 build_icons.py）──
const ICON_BASE = './assets/icons/';
const ICON = {
  tab_home: 'home/首页-未选中状态.png', tab_home_on: 'home/首页-选中状态.png',
  tab_map: 'home/导览-未选中状态.png', tab_map_on: 'home/导览-选中状态.png',
  tab_my: 'home/未选中-我的.png', tab_my_on: 'home/我的-选中状态.png',
  // ── 首页 8 宫格：按项目方逐条指定的「B 套」(images/ 根目录 123x123 彩色插画) ──
  // A 套（home/ 126x126，小程序源码实际引用）保留为 *_mini 键，可一键切回。
  grid_sight:   '左步景点.png',       grid_sight_mini:   'home/左步景点.png',
  grid_food:    '特色美食.png',       grid_food_mini:    'home/美味餐饮.png',
  grid_stay:    '休憩好地.png',       grid_stay_mini:    'home/智慧导览.png',
  grid_park:    '景区停车.png',       grid_park_mini:    'home/景区停车.png',
  grid_toilet:  '旅游厕所.png',       grid_toilet_mini:  'home/旅游厕所.png',
  grid_route:   '游径导览.png',       grid_route_mini:   'home/推荐路线.png',
  grid_news:    '通知公告.png',       grid_news_mini:    'home/通知公告.png',
  grid_walk:    '手绘地图.png',       grid_walk_mini:    'home/移步换景.png',
  // 首页三个区块标题横幅（小程序原本是图片标题）
  sec_route: 'home/路线推荐/路线推荐.png',
  sec_food: 'home/美食推荐/美食推荐.png',
  sec_famous: 'home/热门推荐/热门推荐.png',
  search: 'home/搜索.png', lang_cn: '内页/景点详情/中.png',
  lang_en: '内页/景点详情/英.png', locate: '当前定位.png',
  // Logo：根目录 258x84 版（与 B 套首页图标成套，项目方指定）；
  // home/ 219x59 版是小程序 index.wxml:9 源码实际引用，保留为 logo_home 可切回。
  logo: '漫游左步.png', logo_home: 'home/漫游左步.png',
};
function iconSrc(key) {
  const rel = ICON[key] || key;
  return (window.ZUOBU_INLINE_ICONS || {})[rel] || ICON_BASE + rel;
}
const iconImg = (key, cls, alt) =>
  `<img class="${cls||''}" src="${esc(iconSrc(key))}" alt="${esc(alt||'')}">`;
const CAT = {
  heritage: {label:'历史建筑', color:'#c2573b'},
  food:     {label:'特色餐饮', color:'#c9922c'},
  sight:    {label:'旅游景点', color:'#2f9d86'},
  service:  {label:'服务设施', color:'#7f8b83'},
};
const HERITAGE_KW = ['大宗祠','公祠','祖居','故居','牌坊','闸门','谒祖门','庙','殿','天后宫','宗祠','井','古码头','风水塘','风水林','展馆','供销社','华侨会','古牛栏','中兴里','北极殿'];
const FOOD_KW = ['饭堂','煲仔饭','云吞','农庄','农家菜','咖啡','小馆','驿站','人家','餐饮','餐厅','美食','烧腊','左步味道'];
const CHANNELS = [
  {id:1,  name:'景点', en:'Sight',      icon:'◆', bg:'#e2f2ee', fg:'#2f9d86'},
  {id:2,  name:'美食', en:'Food',       icon:'●', bg:'#faf1dc', fg:'#c9922c'},
  {id:5,  name:'住宿', en:'Stay',       icon:'▣', bg:'#f1ebff', fg:'#6f45c9'},
  {id:3,  name:'停车', en:'Parking',    icon:'P', bg:'#e7f0e9', fg:'#2f6b52'},
  {id:4,  name:'洗手间', en:'Restroom', icon:'✚', bg:'#e9eff6', fg:'#4a718a'},
  {id:99, name:'游线', en:'Routes',     icon:'➜', bg:'#f9e9e3', fg:'#c2573b'},
];
const CAT_IDS = {hot:1, food:11, introduce:13, mainpage:14, notice:15, mustvisit:27};
// 首页 8 宫格：标题/跳转对齐小程序 pages/index/index.wxml，
// 图标按项目方指定改用 images/ 根目录的 B 套彩色插画（见 ICON 表）。
// 「住宿推荐」对应 B 套「休憩好地.png」；「移步换景」直达地图。
const GRID = [
  {name:'左步景点', en:'Sight',    icon:'grid_sight',  href:'#/list?channel=1'},
  {name:'美味餐饮', en:'Food',     icon:'grid_food',   href:'#/list?channel=2'},
  {name:'住宿推荐', en:'Stay',     icon:'grid_stay',   href:'#/list?channel=5'},
  {name:'景区停车', en:'Parking',  icon:'grid_park',   href:'#/list?channel=3'},
  {name:'旅游厕所', en:'Restroom', icon:'grid_toilet', href:'#/list?channel=4'},
  {name:'推荐路线', en:'Routes',   icon:'grid_route',  href:'#/routes'},
  {name:'通知公告', en:'News',     icon:'grid_news',   href:'#/news'},
  {name:'移步换景', en:'Walk',     icon:'grid_walk',   href:'#/map'},
];

// 图片占位（本地数据模式 / 附件未导出时避免破图）
const PH_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcebd8"/><stop offset="1" stop-color="#8fb98a"/></linearGradient></defs><rect width="240" height="180" fill="url(#g)"/><path d="M0 132 Q60 108 120 124 T240 118 L240 180 L0 180Z" fill="#4a7a52" opacity=".25"/><text x="14" y="32" font-size="18" font-family="sans-serif" fill="#3a5c42" opacity=".8">左步</text></svg>';
const PH = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PH_SVG);

// ── 图片寻址：全部指向后端附件卷 ──────────────────────────────────────
// 2026-11-06 20:45 重构：不再保留「本地压缩副本 / 内联 base64」这套静态副本。
// 数据与资源只有一个来源 —— Rust 后端（/zb/api/web/** 提供数据，
// /file/api/download/** 提供图片与音频），前端不再打包任何图片副本，
// 后台换图后 H5 立即可见，也不会出现「静态副本与库不一致」。
function normRel(u) {
  let x = String(u || '').trim().replace(/\\/g, '/');
  if (x.startsWith('data:') || x.startsWith('http')) return '';
  for (const p of ['/api/file/download/', '/file/api/download/', '/h5/assets/', './assets/']) {
    if (x.startsWith(p)) { x = x.slice(p.length); break; }
  }
  return x.replace(/^\/+/, '');
}
/** 后端附件 URL（H5 与后端同源：/h5/ 与 /file/ 都在 cms-server 上） */
function backendSrc(u) {
  const rel = normRel(u);
  return rel ? '/file/api/download/' + rel : '';
}
function imgSrc(u) {
  let rel = normRel(u);
  if (!rel) return PH;
  // 已经带 thumb 前缀：原样交给后端缩放
  if (/^thumb\/(?:256|512)\//.test(rel)) return '/file/api/download/' + rel;
  // 后台新上传的文件落在 /uploads/ 下：走直链（上传时已压到 100–200KB）
  if (rel.startsWith('uploads/')) return '/' + rel;
  // 老数据集的素材（Upload/Picture/marker/...）：一律取 512 缩略图。
  // 原图最大实测 25.5MB，直接给移动端等于每次进站重下一次高清大图。
  return '/file/api/download/thumb/512/' + rel;
}
const img = (src, cls, alt) => src
  ? `<img class="${cls||''}" src="${esc(imgSrc(src))}" alt="${esc(alt||'')}" loading="lazy">`
  : `<img class="${cls||''}" src="${PH}" alt="${esc(alt||'')}">`;
/** 文章封面：后台新上传的是 /uploads/ 直链（/file/api/download/ 只给老数据集路径，
 *  对 uploads 文件会返回占位 SVG）；老相对路径仍走兼容层。 */
function coverSrc(u) {
  const x = String(u || '').trim().replace(/\\/g, '/');
  const rel = x.replace(/^\/+/, '');
  if (rel.startsWith('uploads/')) return '/' + rel;
  return rel ? '/file/api/download/thumb/512/' + rel : '';
}

// 统一捕获图片加载失败（捕获阶段），不再用内联 onerror 把图直接藏掉。
document.addEventListener('error', e => {
  const el = e.target;
  if (!el || el.tagName !== 'IMG') return;
  if (el.dataset.fb !== '2') { el.dataset.fb = '2'; el.src = PH; }
}, true);

let backendOk = false;

// ───────────────────────── 数据访问层（只有后端一个来源） ─────────────────────────
// 2026-11-06 20:45 重构：删掉「后端不可达就回退 local zuobu.json」的双数据源设计。
// 现在 H5 的景点 / 游线 / 频道 / 栏目 / 资讯正文全部来自 /zb/api/web/**，
// 图片音频全部来自 /file/api/download/**；前端不再持有任何数据快照。
// 后端不可达时明确报错 + 提供重试，而不是悄悄换一份可能过期的静态数据。
function withTimeout(ms) {
  const c = new AbortController();
  setTimeout(()=>c.abort(), ms);
  return c.signal;
}

/** 数据源状态灯：只反映后端连通性，不再提供「切到离线」 */
function setSource(ok, note) {
  backendOk = !!ok;
  const pill = $('#srcPill');
  if (!pill) return;
  pill.className = 'src-pill ' + (ok ? 'ok' : 'off');
  pill.querySelector('span').textContent = ok ? '后端已连接' : '后端未连接';
  pill.title = note || (ok
    ? '数据与素材均来自 Rust 后端，点击可重新连接'
    : 'H5 只读后端数据，点击重试');
}

/** 探活：返回 true/false，不抛异常、不改变任何数据来源 */
async function probe() {
  try {
    const r = await fetch(API + '/health', {signal: withTimeout(2500)});
    if (!r.ok) return false;
    const j = await r.json();
    return !!j;
  } catch (_) { return false; }
}

async function call(path, opts) {
  const r = await fetch(API + path, Object.assign({signal:withTimeout(8000)}, opts||{}));
  if (!r.ok) {
    const err = new Error('接口 ' + path + ' 返回 ' + r.status);
    err.status = r.status;
    throw err;
  }
  return await r.json();
}
function toast(msg) {
  const t=$('#toast'); t.textContent=msg; t.hidden=false;
  clearTimeout(t._timer); t._timer=setTimeout(()=>t.hidden=true, 2200);
}

const api = {
  health:        () => call('/health'),
  scenic:        () => call('/scenic'),
  channels:      () => call('/channels'),
  markers:       () => call('/markers'),
  marker:        id => call('/marker/' + id),
  channelMarkers:id => call('/channel/' + id + '/markers'),
  routers:       () => call('/routers'),
  router:        id => call('/router/' + id),
  routerMarkers: id => call('/router/' + id + '/markers'),
  hots:          cat => call('/markerCategoryMapping/' + cat),
  articlehots:   cat => call('/articleCategoryMapping/' + cat),
  // 首页资讯专用：只返回后台勾了「首页展示」的真实文章，不含数据集占位条目。
  homeArticles:  () => call('/homeArticles'),
  article:       id => call('/article/' + id),
  categories:    () => call('/articles'),
  search:        (kw, ch) => call('/searchMarkers' + (ch ? `?channelId=${ch}` : ''),
    {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({keyword: kw || ''})}),
};

// ───────────────────────── 通用工具 ─────────────────────────
function catOf(m) {
  const ch=String(m.channelId==null?'':m.channelId), name=m.name||'';
  if (ch==='3'||ch==='4'||ch==='5') return 'service';
  if (ch==='2'||FOOD_KW.some(k=>name.includes(k))) return 'food';
  if (HERITAGE_KW.some(k=>name.includes(k))) return 'heritage';
  return 'sight';
}
/** 富文本：Markdown 图片 → 可回退的 <img>，其余文本转义后保留换行。
 *  旧实现把图片写成 onerror="display:none"，预览环境里会静默消失。 */
function rich(s) {
  return String(s || '')
    .split(/(!\[[^\]]*\]\([^)]+\))/g)
    .map(part => {
      const m = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(part);
      if (m) {
        const rel = normRel(m[2]);
        if (!rel) return '';
        return `<img class="rich-img" src="${esc(imgSrc(rel))}" data-backend="${esc(backendSrc(rel))}" alt="${esc(m[1])}" loading="lazy">`;
      }
      // 正文里的 **加粗** 以前会原样显示星号；先转义再替换成 <b>，内容仍是被转义过的。
      return esc(part.replace(/^\s*#+\s*/gm, ''))
        .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
        .replace(/\n/g, '<br>');
    })
    .join('');
}
function sheet(title, sub, body) {
  $('#sheetBody').innerHTML = `<h3>${esc(title)}</h3><div class="sub">${esc(sub||'')}</div>${body}`;
  $('#sheet').hidden = false;
}
function closeSheet(){ $('#sheet').hidden = true; }
function setHeader(title, back) {
  $('#pageTitle').textContent = title;
  $('#btnBack').hidden = !back;
}
function stopCarousel(){ if(carouselTimer){ clearInterval(carouselTimer); carouselTimer=null; } }
function render(html, onMount) {
  stopCarousel();                       // 任何页面重渲染都先停掉上一页的轮播
  const app = $('#app');
  app.innerHTML = html;
  if (onMount) onMount();
  app.scrollTop = 0; window.scrollTo(0,0);
}
function loading(){ render('<div class="loading"><div class="spin"></div><p>加载中…</p></div>'); }
function errBox(e){ render(`<div class="empty">数据加载失败<br><span style="font-size:11px">${esc(e.message||e)}</span></div>`); }

const secH = (title, en, more, href, bannerKey) =>
  `<div class="sec-h">${bannerKey
    ? `<h2 class="with-banner">${iconImg(bannerKey,
        'sec-banner' + (bannerKey === 'logo' ? ' logo-banner' : ''), title)}${
        bannerKey === 'logo' ? `<span class="en">${esc(en||'')}</span>` : ''
      }<span class="sr-only">${esc(title)}</span></h2>`
    : `<h2>${esc(title)}<span class="en">${esc(en||'')}</span></h2>`}${more?`<a class="more" href="${href}">${esc(more)} ›</a>`:''}</div>`;
const pcard = m => `<a class="pcard" href="#/poi/${m.id}">
  ${img(m.thumb256||m.photoUrl,'thumb',m.name)}
  <div class="body"><div class="nm">${esc(m.name||'未命名')}</div>
  <div class="en">${esc(m.nameEn||'')}</div>
  <div class="desc">${esc(String(m.content||m.descCn||'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').slice(0,70))}</div>
  <div class="tags"><span class="chip ${catOf(m)==='heritage'?'red':catOf(m)==='food'?'gold':'teal'}">${CAT[catOf(m)].label}</span>
  ${m.explainCnUrl?'<span class="chip gray">语音讲解</span>':''}</div></div></a>`;

// ── 首页「推荐游线」轮播 ────────────────────────────────────────
// 自动播放 / 指示点 / 左右切换 / 手势拖拽 / 键盘 / 悬停暂停；
// 尊重 prefers-reduced-motion，切页由 render() 统一 stopCarousel()。
function initCarousel(){
  stopCarousel();
  const root = $('#routeCarousel'); if(!root) return;
  const track = root.querySelector('.carousel-track');
  const vp = root.querySelector('.carousel-viewport');
  const slides = [...root.querySelectorAll('.slide')];
  const dots = [...root.querySelectorAll('.cdot')];
  const counter = root.querySelector('#carNow');
  const n = slides.length; if(!n) return;
  let idx = 0, paused = false;

  const go = (i, fromUser) => {
    idx = (i % n + n) % n;
    track.style.transform = `translate3d(-${idx*100}%,0,0)`;
    dots.forEach((d,k)=>d.classList.toggle('on', k===idx));
    if(counter) counter.textContent = String(idx+1);
    if(fromUser) schedule();
  };
  const schedule = () => {
    stopCarousel();
    if (n < 2 || paused) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    carouselTimer = setInterval(()=>go(idx+1), 4800);
  };
  const pause = on => { paused = on; on ? stopCarousel() : schedule(); };

  root.querySelector('.carousel-arrow.next').onclick = ()=>go(idx+1,true);
  root.querySelector('.carousel-arrow.prev').onclick = ()=>go(idx-1,true);
  dots.forEach((d,k)=>d.onclick = ()=>go(k,true));
  root.addEventListener('keydown', e=>{
    if(e.key==='ArrowRight'){ go(idx+1,true); e.preventDefault(); }
    if(e.key==='ArrowLeft'){ go(idx-1,true); e.preventDefault(); }
  });

  // 手势：横向拖拽切页；拖拽后抑制误触发的卡片点击
  let sx=0, dx=0, dragging=false;
  // 链接/图片会触发浏览器原生拖拽并打断 pointer 序列，必须显式关掉
  vp.addEventListener('dragstart', e=>e.preventDefault());
  vp.addEventListener('pointerdown', e=>{ sx=e.clientX; dx=0; dragging=true; stopCarousel(); });
  vp.addEventListener('pointermove', e=>{ if(dragging) dx = e.clientX - sx; });
  vp.addEventListener('pointerup', e=>{
    if(!dragging) return; dragging=false;
    if(!dx) dx = e.clientX - sx;          // 兜底：某些设备 pointerup 才有位移
    if(Math.abs(dx)>40) go(idx + (dx<0?1:-1), true);
    else schedule();
  });
  vp.addEventListener('pointercancel', ()=>{ dragging=false; schedule(); });
  vp.addEventListener('click', e=>{
    if(Math.abs(dx)>10){ e.preventDefault(); e.stopPropagation(); dx=0; }
  }, true);

  root.addEventListener('mouseenter', ()=>pause(true));
  root.addEventListener('mouseleave', ()=>pause(false));
  document.onvisibilitychange = ()=>{ document.hidden ? pause(true) : pause(false); };
  go(0); schedule();
}

// ───────────────────────── 页面：首页 ─────────────────────────
async function pageHome() {
  setHeader('漫游左步', false);
  loading();
  try {
    const [routes, markers, homeNews] = await Promise.all([api.routers(), api.markers(), api.homeArticles().catch(()=>[])]);
    // 首页只认后台「首页展示」勾选过的真实文章；没有勾选时回退到公告栏目，
    // 但同样丢掉占位条目，绝不渲染「公告 · 01 / 原文待补录」这类假内容。
    let news = (homeNews||[]).filter(n=>!n.placeholder);
    if (!news.length) news = (await api.articlehots(CAT_IDS.notice).catch(()=>[])).filter(n=>!n.placeholder);
    const hot = await api.hots(CAT_IDS.hot).catch(()=>[]);
    const picks = (hot.length?hot:markers.filter(m=>m.validCoord)).slice(0,5);
    const cells = GRID.map(c=>`<a class="gcell" href="${c.href}">
      <div class="ic">${iconImg(c.icon,'grid-ic',c.name)}</div>
      <div class="nm">${c.name}</div><div class="en">${c.en}</div></a>`).join('');
    const rcards = routes.map(r=>`<a class="rcard slide" draggable="false" href="#/route/${r.id}">
      <div class="cover">${img(r.thumb512||r.photoUrl,'',r.name)}<span class="badge">推荐游线</span></div>
      <div class="info"><div class="nm">${esc(r.name)}</div>
      <div class="meta">约 ${esc(r.timeLong||'—')} 小时 · ${esc(r.distance||'—')} 米 · ${(r.markers||[]).length||r.markerIds.length} 个景点</div></div></a>`).join('');
    const dots = routes.map((_,i)=>`<button class="cdot${i===0?' on':''}" data-i="${i}" aria-label="第 ${i+1} 条游线"></button>`).join('');
    const carousel = routes.length ? `<div class="carousel" id="routeCarousel" tabindex="0" role="group"
        aria-roledescription="carousel" aria-label="推荐游线轮播">
      <div class="carousel-viewport"><div class="carousel-track">${rcards}</div></div>
      <button class="carousel-arrow prev" aria-label="上一条游线">‹</button>
      <button class="carousel-arrow next" aria-label="下一条游线">›</button>
      <div class="carousel-dots">${dots}</div>
      <div class="carousel-count"><span id="carNow">1</span> / ${routes.length}</div>
    </div>` : '<div class="empty">暂无游线</div>';
    render(`
      <div class="hero"><div class="hero-txt">
        <div class="t">漫游左步</div>
        <div class="s">ZUOBU VILLAGE · GUIDE</div>
        <div class="d">孙中山祖居地 · 阮玲玉故里 · 岭南古村水田画卷</div></div>
        <a class="searchbar" href="#/list?focus=1">
          ${iconImg('search','sb-ic','搜索')}
          <span>搜索景点、美食、游线…</span></a></div>
      <div class="sec">${secH('逛左步','EXPLORE',null,null,'logo')}<div class="grid6">${cells}</div></div>
      <div class="sec">${secH('推荐游线','ROUTES','全部','#/routes','sec_route')}</div>
      ${carousel}
      <div class="sec">${secH('热门景点','HIGHLIGHTS','全部景点','#/list','sec_famous')}
        ${picks.map(pcard).join('')||'<div class="empty">暂无景点</div>'}</div>
      <div class="sec news-sec">${secH('左步资讯','NEWS','更多','#/news')}
        <div class="news-list">${news.slice(0,3).map((n,i)=>`
          <a class="news-row${i===0?' lead':''}" href="#/article/${n.id}">
            <span class="news-no">${String(i+1).padStart(2,'0')}</span>
            ${n.thumbnail ? `<img class="news-thumb" src="${esc(coverSrc(n.thumbnail))}" alt="${esc(n.title)}" style="width:64px;height:48px;object-fit:cover;border-radius:8px;flex:none;margin-right:10px" loading="lazy">` : ''}
            <span class="news-main">
              <span class="news-title">${esc(n.title)}</span>
              <span class="news-sum">${esc(n.summary||(n.placeholder?'原文待补录':''))}</span>
            </span>
            <span class="news-meta">${n.tag?`<span class="news-tag">${esc(n.tag)}</span>`:n.placeholder?'<span class="news-tag">待补录</span>':''}<span class="news-arrow">›</span></span>
          </a>`).join('')||'<div class="empty">暂无资讯</div>'}</div>
        ${news.some(n=>n.demo)?'<div class="news-hint">演示文案 · 待生产库文章正文导出后替换</div>':news.some(n=>n.placeholder)?'<div class="news-hint">文章正文未随数据集导出，条目待从生产库补录</div>':''}
      </div>
      <div class="notice">本页为 H5 移动版移植成果：数据来自左步旅游导览数据集，地图为景区官方手绘示意导览，不用于精确定位导航。</div>
      <div class="footnote">左步旅游 · 中山南朗左步村智慧导览<br>H5 版 · 数据服务 Rust 兼容层</div>
    `, initCarousel);
  } catch(e){ errBox(e); }
}

// ───────────────────────── 页面：导览地图 ─────────────────────────
async function pageMap(params) {
  setHeader('手绘导览图', false);
  loading();
  try {
    const [sc, markers, channels, routes] = await Promise.all([api.scenic(), api.markers(), api.channels(), api.routers()]);
    const ch = params.get('channel') || '';
    const rt = params.get('route') || '';
    const fo = params.get('focus') || '';
    const focusM = fo ? markers.find(m=>String(m.id)===String(fo)) : null;
    const chips = [{id:'',name:'全部'}, ...channels.filter(c=>c.id!==99).map(c=>({id:c.id,name:c.name}))]
      .map(c=>`<a class="fchip ${String(c.id)===String(ch)?'on':''}" href="#/map${c.id?`?channel=${c.id}`:''}">${esc(c.name)}</a>`).join('');
    // 从景点详情点「在地图上查看」进来时，只显示这一个点（其余全部隐藏）
    const head = focusM
      ? `<div class="filters"><span class="fchip on">只看：${esc(focusM.name||'')}</span>
           <a class="fchip" href="#/map${focusM.channelId?`?channel=${focusM.channelId}`:''}">显示全部景点</a>
           <a class="fchip" href="#/routes">游线 ➜</a></div>`
      : `<div class="filters">${chips}<a class="fchip ${rt?'on':''}" href="#/routes">游线 ➜</a></div>`;
    const legend = Object.entries(CAT).map(([k,v])=>`<span><i style="background:${v.color}"></i>${v.label}</span>`).join('');
    render(`
      ${head}
      <div class="mapwrap" id="mapwrap">
        <svg id="mapsvg" viewBox="0 0 1200 1200" xmlns="http://www.w3.org/2000/svg">
          <rect width="1200" height="1200" fill="#dfe7d5"/>
          <image id="mapimg" href="${esc(sc.groundOverlayUrl||'./assets/zuobu-map.jpg')}" x="20" y="20" width="1160" height="1160" preserveAspectRatio="none"/>
          <g id="layerRoutes"></g><g id="layerPins"></g><g id="layerLabels"></g>
        </svg>
        <div class="map-tip">双指/按钮缩放 · 拖动平移 · 点图钉看详情</div>
        <div class="map-tools"><button id="zin" title="放大">+</button><button id="zout" title="缩小">−</button><button id="zreset" title="复位">${iconImg('locate','tool-ic','定位')}</button></div>
      </div>
      <div class="map-legend">${legend}</div>
      <div class="sec">${secH('附近景点','NEARBY','列表查看','#/list'+(ch?`?channel=${ch}`:''))}
        <div id="nearby"></div></div>
      <div class="footnote">手绘导览图为景区自有素材，坐标按实测经纬度线性投影（GCJ-02，待打点验证）<br>不加载第三方在线瓦片，不用于法定地理表达</div>
    `);
    mountMap(sc, markers, routes, {channel:ch, route:rt, focus: focusM ? focusM.id : ''});
  } catch(e){ errBox(e); }
}

function mountMap(sc, markers, routes, opt) {
  const svg=$('#mapsvg'), wrap=$('#mapwrap');
  if (!svg) return;
  const b=sc.bounds||{}, sw=b.southwest||{}, ne=b.northeast||{};
  const LNG0=sw.longitude, LNG1=ne.longitude, LAT0=sw.latitude, LAT1=ne.latitude;
  const P=sc.projection||{n:3201,sx:700,sy:380,sw:2050,dx:20,dy:20,ds:1160};
  const proj=(lat,lng)=>{
    const px=(lng-LNG0)/(LNG1-LNG0)*P.n, py=(LAT1-lat)/(LAT1-LAT0)*P.n;
    return [P.dx+(px-P.sx)/P.sw*P.ds, P.dy+(py-P.sy)/P.sw*P.ds];
  };
  let view={x:0,y:0,w:1200,h:1200};
  // 单点聚焦（从景点详情「在地图上查看」进来）：视图放大并居中到该景点
  if (opt.focus) {
    const fm = markers.find(m=>String(m.id)===String(opt.focus));
    if (fm && fm.validCoord) {
      const [fx,fy] = proj(fm.lat, fm.lng);
      const side = 520;
      const hold = (v) => Math.max(-side*0.15, Math.min(1200-side*0.85, v));
      view = { x: hold(fx-side/2), y: hold(fy-side/2), w: side, h: side };
    }
  }
  const apply=()=>{
    svg.setAttribute('viewBox',`${view.x} ${view.y} ${view.w} ${view.h}`);
    const labels=$('#layerLabels');
    if (labels) labels.style.display = view.w < 900 ? '' : 'none';
    drawPins();   // 缩放后重算像素尺寸，图钉不起缩
  };
  const clamp=()=>{
    view.w=Math.max(320,Math.min(1200,view.w)); view.h=view.w;
    view.x=Math.max(-view.w*0.15,Math.min(1200-view.w*0.85,view.x));
    view.y=Math.max(-view.h*0.15,Math.min(1200-view.h*0.85,view.y));
  };
  const zoom=(factor,cx,cy)=>{
    const nw=view.w*factor, k=nw/view.w;
    view.x=cx-(cx-view.x)*k; view.y=cy-(cy-view.y)*k; view.w=nw; view.h=nw;
    clamp(); apply();
  };
  const toSvgPt=(e)=>{
    const r=svg.getBoundingClientRect();
    return [view.x+(e.clientX-r.left)/r.width*view.w, view.y+(e.clientY-r.top)/r.height*view.h];
  };

  // 线路（默认只画选中的一条，避免视觉混乱）
  const routeLayer=$('#layerRoutes');
  const drawRoutes=()=>{
    const chosen = opt.route ? routes.filter(r=>String(r.id)===String(opt.route)) : routes;
    routeLayer.innerHTML=chosen.map((r,i)=>{
      const pts=(r.points||[]).map(p=>proj(p.latitude,p.longitude).map(n=>n.toFixed(1)).join(',')).join(' ');
      if(!pts) return '';
      const colors=['#c2573b','#2f6b52','#c9922c'];
      return `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="9" opacity=".75" stroke-linejoin="round" stroke-linecap="round"/>
              <polyline points="${pts}" fill="none" stroke="${colors[i%3]}" stroke-width="4.5" stroke-dasharray="14 9" stroke-linejoin="round" stroke-linecap="round"/>`;
    }).join('');
  };
  // POI 图钉 + 标签
  const pinLayer=$('#layerPins'), labelLayer=$('#layerLabels');
  const inChannel=(m,ch)=>!ch
    || String(m.channelId)===String(ch)
    || (Array.isArray(m.channelIds) && m.channelIds.map(String).includes(String(ch)));
  // 单点聚焦：只要这一个点，其余全部隐藏（用户明确要求「只显示当前的」）
  const focusMarker = opt.focus ? markers.find(m=>String(m.id)===String(opt.focus)) : null;
  const visible = focusMarker
    ? (focusMarker.validCoord ? [focusMarker] : [])
    : markers.filter(m=>m.validCoord && inChannel(m,opt.channel));
  /** 当前被点中的景点：放大高亮 + 始终显示中文名（其它点仍按原逻辑） */
  let pinnedId=focusMarker ? focusMarker.id : null;
  // 图钉按**屏幕像素**画：wpp = 1 像素对应多少世界单位。
  // 直接写 r=9 时，手机上（362px 宽 / viewBox 1200）半径只剩 2.7px，等于看不见。
  const drawPins=()=>{
    const box=svg.getBoundingClientRect();
    const side=Math.min(box.width,box.height)||box.width||1;
    const wpp=view.w/side;
    const pts=visible.map(m=>proj(m.lat,m.lng));

    // 重叠散开：坐标相同（或屏幕上 <12px）的景点会互相遮挡，只能点到最上面那个、
    // 其它永远看不见名字。沿小圆均分错开画，虚线连回真实位置（真实坐标不变）。
    const used=new Set(), drawn=[];
    visible.forEach((m,i)=>{
      if(used.has(i)) return;
      const [x,y]=pts[i];
      const cluster=[i]; used.add(i);
      visible.forEach((_,j)=>{
        if(j===i||used.has(j)) return;
        if(Math.hypot(x-pts[j][0], y-pts[j][1])<=12*wpp){ cluster.push(j); used.add(j); }
      });
      if(cluster.length===1){ drawn.push({i, x, y, ox:0, oy:0, spread:false}); return; }
      const cx=cluster.reduce((a,k)=>a+pts[k][0],0)/cluster.length;
      const cy=cluster.reduce((a,k)=>a+pts[k][1],0)/cluster.length;
      const R=(12+cluster.length*2)*wpp;
      cluster.forEach((k,n)=>{
        const ang=-Math.PI/2+(n/cluster.length)*Math.PI*2;
        drawn.push({i:k, x:pts[k][0], y:pts[k][1],
          ox:cx+Math.cos(ang)*R-pts[k][0], oy:cy+Math.sin(ang)*R-pts[k][1], spread:true});
      });
    });

    pinLayer.innerHTML=drawn.map(d=>{
      const m=visible[d.i], c=CAT[catOf(m)].color, svc=catOf(m)==='service';
      const on=String(m.id)===String(pinnedId);
      const r=(svc?4.6:6.2)*(on?1.5:1)*wpp;
      const dx=(d.x+d.ox).toFixed(1), dy=(d.y+d.oy).toFixed(1);
      const link=d.spread
        ? `<line x1="${d.x.toFixed(1)}" y1="${d.y.toFixed(1)}" x2="${dx}" y2="${dy}" stroke="rgba(31,77,58,.32)" stroke-width="${(1*wpp).toFixed(2)}" stroke-dasharray="${(2.5*wpp).toFixed(2)} ${(2.5*wpp).toFixed(2)}"/>`
        : '';
      return `${link}<g class="map-pin" data-id="${m.id}" transform="translate(${dx},${dy})">
        <circle r="${(r+2.6*wpp).toFixed(2)}" fill="${on?'rgba(192,57,43,.22)':'rgba(31,77,58,.16)'}" stroke="none"/>
        <circle r="${r.toFixed(2)}" fill="${on?'#c0392b':c}" stroke="#fff" stroke-width="${(1.8*wpp).toFixed(2)}"/>
        <circle r="${(r*0.34).toFixed(2)}" fill="rgba(255,255,255,.92)" stroke="none"/></g>`;
    }).join('');

    // 名称：放大地图时尽量都显示；未放大时只显示被点中的那一个。
    // 名称之间做避让 —— 55 个名字硬塞必然叠成一团，压住的就不画（被点中的优先）。
    const showAll=view.w<900, fs=11.5*wpp, boxes=[], parts=[];
    const cands=drawn
      .filter(d=>showAll || String(visible[d.i].id)===String(pinnedId))
      .sort((a,b)=>(String(visible[b.i].id)===String(pinnedId)?1:0)-(String(visible[a.i].id)===String(pinnedId)?1:0));
    for(const d of cands){
      const m=visible[d.i], name=(m.name||'').trim();
      if(!name) continue;
      const x=d.x+d.ox, y=d.y+d.oy;
      const bx1=x+9*wpp, bx2=bx1+name.length*fs*0.98, by1=y+4*wpp-fs, by2=y+4*wpp+fs*0.3;
      if(boxes.some(b=>!(bx2<b[0]||bx1>b[1]||by2<b[2]||by1>b[3]))) continue;
      boxes.push([bx1,bx2,by1,by2]);
      parts.push(`<text class="map-label" x="${bx1.toFixed(1)}" y="${(y+4*wpp).toFixed(1)}"
        font-size="${fs.toFixed(2)}" stroke-width="${(3*wpp).toFixed(2)}">${esc(name)}</text>`);
      if(parts.length>=60) break;
    }
    labelLayer.innerHTML=parts.join('');
  };
  drawRoutes(); apply();

  // 点击图钉 → 底部卡片
  pinLayer.addEventListener('click', e=>{
    let g = e.target && e.target.closest ? e.target.closest('.map-pin') : null;
    if (!g && e.clientX != null) {           // 浏览器重定向 click 时的兜底
      const el = document.elementFromPoint(e.clientX, e.clientY);
      g = el && el.closest ? el.closest('.map-pin') : null;
    }
    if(!g) return;
    const m=markers.find(x=>String(x.id)===g.dataset.id); if(!m) return;
    pinnedId=m.id; drawPins();      // 点中的点放大变红并显示中文名
    const c=catOf(m);
    sheet(m.name||'未命名', `${CAT[c].label}${m.nameEn?' · '+m.nameEn:''}`,
      `<div style="display:flex;gap:11px;align-items:center;margin-bottom:10px">
         ${img(m.thumb256||m.photoUrl,'',m.name).replace('class="','style="width:74px;height:74px;border-radius:10px;object-fit:cover;" class="')}
         <div style="font-size:12px;color:#4a564e;line-height:1.6">${esc(String(m.content||m.descCn||'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').slice(0,72))}…</div></div>
       <div class="actrow"><a class="btn primary" href="#/poi/${m.id}" onclick="document.getElementById('sheet').hidden=true">查看详情</a>
       <button class="btn ghost" id="btnLocate">聚焦此点</button></div>`);
    $('#btnLocate').onclick=()=>{
      const [x,y]=proj(m.lat,m.lng);
      view.w=560; view.h=560; view.x=x-280; view.y=y-280; clamp(); apply(); closeSheet();
      toast('已聚焦 '+ (m.name||'该景点'));
    };
  });

  // 拖动 / 双指缩放
  let drag=null, pointers=new Map(), pinch=null;
  wrap.addEventListener('pointerdown', e=>{
    // 命中图钉时不要 setPointerCapture：指针捕获会把后续 click 重定向到 wrap，
    // 使 e.target.closest('.map-pin') 失效（真机点图钉不弹层）。
    if (e.target && e.target.closest && e.target.closest('.map-pin')) return;
    pointers.set(e.pointerId, e);
    if (pointers.size===1) { drag={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y}; svg.classList.add('dragging'); }
    if (pointers.size===2) {
      const [a,b]=[...pointers.values()];
      pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),w:view.w}; drag=null;
    }
    try{wrap.setPointerCapture(e.pointerId);}catch(_){}
  });
  wrap.addEventListener('pointermove', e=>{
    if(!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId,e);
    const r=svg.getBoundingClientRect();
    if (pinch && pointers.size===2) {
      const [a,b]=[...pointers.values()];
      const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      if(pinch.d>0){ const cx=view.x+view.w/2, cy=view.y+view.h/2;
        view.w=pinch.w*pinch.d/d; view.h=view.w; view.x=cx-view.w/2; view.y=cy-view.h/2; clamp(); apply(); }
      return;
    }
    if(drag){
      view.x=drag.vx-(e.clientX-drag.x)/r.width*view.w;
      view.y=drag.vy-(e.clientY-drag.y)/r.height*view.h;
      clamp(); apply();
    }
  });
  const up=e=>{ pointers.delete(e.pointerId); if(pointers.size<2) pinch=null;
    if(pointers.size===0){drag=null;svg.classList.remove('dragging');} };
  wrap.addEventListener('pointerup',up); wrap.addEventListener('pointercancel',up);
  wrap.addEventListener('wheel', e=>{ e.preventDefault();
    const [cx,cy]=toSvgPt(e); zoom(e.deltaY>0?1.14:0.88,cx,cy); }, {passive:false});
  $('#zin').onclick=()=>zoom(0.78,view.x+view.w/2,view.y+view.h/2);
  $('#zout').onclick=()=>zoom(1.28,view.x+view.w/2,view.y+view.h/2);
  $('#zreset').onclick=()=>{view={x:0,y:0,w:1200,h:1200};apply();};

  // 附近列表（按距景区中心排序，纯前端近似）
  const ctr=sc.center||{};
  const near=visible.slice().sort((a,b)=>
    (Math.abs(a.lat-(ctr.latitude||0))+Math.abs(a.lng-(ctr.longitude||0)))
   -(Math.abs(b.lat-(ctr.latitude||0))+Math.abs(b.lng-(ctr.longitude||0)))).slice(0,8);
  const box=$('#nearby'); if(box) box.innerHTML=near.map(pcard).join('')||'<div class="empty">该分类下暂无可定位景点</div>';
}

// ───────────────────────── 页面：景点列表 / 搜索 ─────────────────────────
async function pageList(params) {
  const ch=params.get('channel')||'', kw=params.get('kw')||'';
  setHeader(kw?'搜索结果':(CHANNELS.find(c=>String(c.id)===ch)?.name||'景点列表'), true);
  loading();
  try {
    const channels=await api.channels();
    let list = kw ? await api.search(kw, ch) : (ch ? await api.channelMarkers(ch) : await api.markers());
    list = list.filter(m=>m.name);
    const chips=[{id:'',name:'全部'},...channels.filter(c=>c.id!==99).map(c=>({id:c.id,name:c.name}))]
      .map(c=>`<a class="fchip ${String(c.id)===String(ch)?'on':''}" href="#/list?channel=${c.id}${kw?`&kw=${encodeURIComponent(kw)}`:''}">${esc(c.name)}</a>`).join('');
    render(`
      <form class="sec" id="searchForm" style="margin-top:14px">
        <div class="searchbar" style="position:static;box-shadow:var(--shadow);border:1px solid var(--line)">
          ${iconImg('search','sb-ic','搜索')}
          <input id="kwInput" value="${esc(kw)}" placeholder="搜索景点名称 / 简介" style="flex:1;border:none;outline:none;background:transparent;font-size:13px;color:var(--ink)">
          <button type="submit" style="font-size:12px;color:var(--green);font-weight:700">搜索</button>
        </div></form>
      <div class="filters">${chips}</div>
      <div class="sec" style="margin-top:6px">
        <div style="font-size:11.5px;color:var(--muted);margin:0 2px 10px">共 ${list.length} 个结果</div>
        ${list.map(pcard).join('')||'<div class="empty">没有找到匹配的景点</div>'}</div>
      <div class="footnote">${(!ch && !kw)
        ? `共 ${list.length} 个景点，其中 ${list.filter(m=>m.validCoord).length} 个有有效经纬度；无坐标点位仅在此列表展示，不出现在地图上`
        : '按当前筛选条件列出；无坐标点位只在列表展示，不出现在地图上'}</div>
    `);
    $('#searchForm').onsubmit=e=>{ e.preventDefault();
      const v=$('#kwInput').value.trim();
      location.hash='#/list'+(ch?`?channel=${ch}`:'')+(v?`${ch?'&':'?'}kw=${encodeURIComponent(v)}`:'');
    };
    if (params.get('focus')) setTimeout(()=>$('#kwInput')?.focus(),120);
  } catch(e){ errBox(e); }
}

// ───────────────────────── 页面：景点详情 ─────────────────────────
async function pagePoi(id) {
  setHeader('景点详情', true); loading();
  try {
    const m=await api.marker(id);
    if(!m) return render('<div class="empty">未找到该景点</div>');
    const c=catOf(m);
    render(`
      <div class="detail-hero">${img(m.photoUrl||m.thumb512,'',m.name)}
        <div class="cap"><h1>${esc(m.name||'未命名')}</h1><p>${esc(m.nameEn||'')}</p></div></div>
      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div class="tags"><span class="chip ${c==='heritage'?'red':c==='food'?'gold':c==='service'?'gray':'teal'}">${CAT[c].label}</span>
            ${m.channelName?`<span class="chip gray">${esc(m.channelName)}</span>`:''}
            ${!m.validCoord?'<span class="chip gray">坐标待补录</span>':''}</div>
          <div class="langsw"><button class="on" data-lang="cn">${iconImg('lang_cn','lang-ic','中')}中文</button><button data-lang="en">${iconImg('lang_en','lang-ic','EN')}EN</button></div></div>
        <div id="poiBody" style="margin-top:12px"></div>
        <div class="kv"><b>开放时间</b><span>${esc(m.openTime||'以现场公告为准')}</span></div>
        <div class="kv"><b>联系电话</b><span>${esc(m.phone||'—')}</span></div>
        <div class="kv"><b>地址</b><span>${esc(m.address||'中山南朗左步村')}</span></div>
        ${m.validCoord?`<div class="kv"><b>坐标</b><span>${m.lat.toFixed(6)}, ${m.lng.toFixed(6)} <span style="color:var(--muted)">(GCJ-02 待验证)</span></span></div>`:''}
        <div class="actrow">
          ${m.validCoord?`<a class="btn primary" href="#/map?focus=${m.id}">在地图上查看</a>`:'<button class="btn primary" disabled style="opacity:.5">暂无坐标</button>'}
          <button class="btn ghost" id="btnAudio">语音讲解</button>
          <button class="btn ghost" id="btnCopy" style="flex:0 0 62px">复制坐标</button>
        </div>
      </div>
      <div class="footnote">讲解文本来自导览数据集；中英讲解音频取自 zbfiles 附件卷，点「语音讲解」播放</div>
    `);
    const body=$('#poiBody');
    let audio=null, curLang='cn';
    const audioBtn=$('#btnAudio');
    const hasAudio = !!(m.explainCnUrl || m.explainEnUrl);
    if(!hasAudio){ audioBtn.disabled=true; audioBtn.style.opacity='.5'; audioBtn.textContent='暂无讲解'; }
    const stopAudio=()=>{
      if(audio){ audio.pause(); audio=null; }
      if(hasAudio) audioBtn.textContent='语音讲解';
    };
    const show=(lang)=>{
      curLang=lang; stopAudio();
      const txt = lang==='en' ? (m.descEn||m.descCn) : (m.descCn||m.descEn);
      body.innerHTML = `<div class="rich">${rich(txt)||'<span style="color:var(--muted)">暂无详细介绍</span>'}</div>`;
      document.querySelectorAll('.langsw button').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
    };
    show('cn');
    document.querySelectorAll('.langsw button').forEach(b=>b.onclick=()=>show(b.dataset.lang));
    audioBtn.onclick=()=>{
      if(!hasAudio) return;
      if(audio && !audio.paused){ stopAudio(); return; }
      const url = curLang==='en' ? (m.explainEnUrl||m.explainCnUrl) : (m.explainCnUrl||m.explainEnUrl);
      const abs = new URL(url, location.href).href;
      if(!audio || audio.src!==abs){
        stopAudio();
        audio=new Audio(abs);
        audio.addEventListener('ended',()=>{ audioBtn.textContent='语音讲解'; });
        audio.addEventListener('error',()=>{ toast('音频加载失败（离线版不含音频）'); audioBtn.textContent='语音讲解'; });
      }
      audio.play().then(()=>audioBtn.textContent='停止播放 ■')
        .catch(()=>toast('播放被阻止，请再点一次'));
    };
    $('#btnCopy').onclick=async()=>{
      if(!m.validCoord) return toast('该点位暂无有效坐标');
      const t=`${m.lat}, ${m.lng}`;
      try{ await navigator.clipboard.writeText(t); toast('坐标已复制'); }
      catch(_){ toast(t); }
    };
  } catch(e){ errBox(e); }
}

// ───────────────────────── 页面：线路 ─────────────────────────
async function pageRoutes() {
  setHeader('推荐游线', true); loading();
  try {
    const rs=await api.routers();
    render(`<div class="sec">${secH('三条实测游线','ROUTES')}</div>
      <div class="sec" style="margin-top:6px">${rs.map(r=>`
        <a class="rcard" style="display:block;margin-bottom:12px;flex:none" href="#/route/${r.id}">
          <div class="cover" style="height:130px">${img(r.thumb512||r.photoUrl,'',r.name)}
            <span class="badge">${(r.markers||[]).length||r.markerIds.length} 个景点</span></div>
          <div class="info"><div class="nm">${esc(r.name)}</div>
            <div class="meta" style="margin-bottom:7px">${esc(r.nameEn||'')}</div>
            <div class="meta">约 ${esc(r.timeLong||'—')} 小时 · ${esc(r.distance||'—')} 米 · ${(r.points||[]).length} 个折线点</div>
            <div class="desc" style="font-size:11.5px;color:var(--ink2);margin-top:7px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(r.descCn||'')}</div>
          </div></a>`).join('')||'<div class="empty">暂无游线</div>'}</div>
      <div class="footnote">折线坐标已由数据集展开为结构化点，兼容层同时保留 JSON 字符串形式的 polyline / markerList</div>`);
  } catch(e){ errBox(e); }
}

async function pageRoute(id) {
  setHeader('游线详情', true); loading();
  try {
    const r=await api.router(id);
    if(!r) return render('<div class="empty">未找到该游线</div>');
    const ms=(r.markers&&r.markers.length)?r.markers:await api.routerMarkers(id);
    render(`
      <div class="detail-hero">${img(r.photoUrl||r.thumb512,'',r.name)}
        <div class="cap"><h1>${esc(r.name)}</h1><p>${esc(r.nameEn||'')}</p></div></div>
      <div class="panel">
        <div class="statrow" style="margin:0 0 12px">
          <div class="statbox"><b>${esc(r.timeLong||'—')}</b><span>小时</span></div>
          <div class="statbox"><b>${esc(r.distance||'—')}</b><span>米</span></div>
          <div class="statbox"><b>${ms.length}</b><span>景点</span></div>
          <div class="statbox"><b>${(r.points||[]).length}</b><span>折线点</span></div></div>
        <div class="rich" style="font-size:12.5px">${esc(r.descCn||'')}</div>
        <div class="actrow"><a class="btn primary" href="#/map?route=${r.id}">在地图上看线路</a></div>
      </div>
      <div class="sec">${secH('途经景点','STOPS')}${ms.map((m,i)=>`
        <a class="pcard" href="#/poi/${m.id}"><div style="width:28px;flex:0 0 auto;text-align:center;color:var(--green);font-weight:800;font-size:14px">${i+1}</div>
        ${img(m.thumb256||m.photoUrl,'thumb',m.name)}<div class="body"><div class="nm">${esc(m.name)}</div>
        <div class="en">${esc(m.nameEn||'')}</div></div></a>`).join('')||'<div class="empty">该游线暂无景点</div>'}</div>`);
  } catch(e){ errBox(e); }
}

// ───────────────────────── 页面：资讯 ─────────────────────────
async function pageNews(params) {
  setHeader('左步资讯', true); loading();
  try {
    const cat=params.get('cat')||CAT_IDS.notice;
    const cats=await api.categories();
    // 占位条目只有 article_id、没有正文，点进去是空页 —— 列表一律不展示。
    const list=(await api.articlehots(cat)).filter(n=>!n.placeholder);
    const chips=[15,11,13,14,16,20].map(id=>{
      const c=cats.find(x=>String(x.id)===String(id));
      return `<a class="fchip ${String(id)===String(cat)?'on':''}" href="#/news?cat=${id}">${esc((c&&c.title||('栏目 '+id)).trim())}</a>`;
    }).join('');
    render(`<div class="filters">${chips}</div>
      ${list.some(n=>n.placeholder) ? '<div class="notice">部分历史资讯只有栏目映射、还没录入正文，卡片会标「待补录正文」；在后台「左步旅游 → 内容管理 → 资讯」补录后即刻生效。</div>' : ''}
      <div class="sec" style="margin-top:6px">${list.map(n=>`
        <a class="ncard" href="#/article/${n.id}">
        ${n.thumbnail ? `<img class="ncard-thumb" src="${esc(coverSrc(n.thumbnail))}" alt="${esc(n.title)}" style="width:100%;height:140px;object-fit:cover;border-radius:10px;margin-bottom:10px;display:block" loading="lazy">` : ''}
        <div class="nm">${esc(n.title)}</div>
        <div class="sm">${esc(n.summary)}</div>
        ${n.placeholder ? '<div style="margin-top:7px"><span class="chip gold">待补录正文</span></div>' : ''}</a>`).join('')||'<div class="empty">该栏目暂无内容</div>'}</div>`);
  } catch(e){ errBox(e); }
}
async function pageArticle(id) {
  setHeader('资讯详情', true); loading();
  try {
    const a = await api.article(id);
    if (a.placeholder) {
      render(`<div class="sec"><div class="mecard" style="margin:0">
        <h3>${esc(a.title)}</h3>
        <div class="notice" style="margin:10px 0">这篇资讯暂时没有正文：后台只有栏目映射，还没录入内容。请在后台「左步旅游 → 内容管理 → 资讯」补录后刷新本页。</div>
        <p style="color:var(--muted);font-size:11.5px">条目 ID：${esc(a.id)} · 来源：后端 /zb/api/web/article/${esc(a.id)}</p>
        <div class="actrow"><a class="btn ghost" href="#/news">返回资讯列表</a></div></div></div>`);
      return;
    }
    render(`<div class="sec"><div class="mecard" style="margin:0">
      <h3>${esc(a.title)}</h3>
      ${a.thumbnail ? `<img class="art-cover" src="${esc(coverSrc(a.thumbnail))}" alt="${esc(a.title)}" style="width:100%;height:auto;border-radius:12px;margin:8px 0 12px;display:block" loading="lazy">` : ''}
      ${a.summary ? `<div class="sub" style="color:var(--muted);margin:6px 0 10px">${esc(a.summary)}</div>` : ''}
      <div class="art-body">${rich(a.content || '')}</div>
      <div class="footnote" style="margin-top:14px">${esc(a.created || '')}${a.modified && a.modified !== a.created ? ' · 更新 ' + esc(a.modified) : ''}</div>
      <div class="actrow"><a class="btn ghost" href="#/news">返回资讯列表</a></div></div></div>`);
  } catch(e){ errBox(e); }
}

// ───────────────────────── 页面：我的 ─────────────────────────
async function pageMy() {
  setHeader('关于与设置', false); loading();
  try {
    const [ms,rs,cs,sc]=await Promise.all([api.markers(),api.routers(),api.channels(),api.scenic()]);
    const valid=ms.filter(m=>m.validCoord).length;
    render(`
      <div class="statrow"><div class="statbox"><b>${ms.length}</b><span>景点</span></div>
        <div class="statbox"><b>${rs.length}</b><span>游线</span></div>
        <div class="statbox"><b>${cs.length}</b><span>频道</span></div>
        <div class="statbox"><b>${valid}</b><span>可定位</span></div></div>
      <div class="mecard"><h3>数据来源</h3>
        <p>当前：<b id="curSrc">Rust 后端 /zb/api/web/**</b>（单一数据源，不再有本地副本）</p>
        <p>上面数字来自后台数据库里<b>已发布</b>的内容；草稿与已下线条目在 H5 不出现。图片与讲解音频由后端附件卷按需伺服，后台换图后刷新即生效。</p>
        <p>坐标系：${esc(sc.coordinateSystem||'GCJ-02 待打点验证')}</p>
        <div class="actrow"><button class="btn primary" id="btnReconnect">重新连接后端</button>
        <button class="btn ghost" id="btnPing">测试后端</button></div></div>
      <div class="mecard"><h3>关于这个 H5 版</h3>
        <p>由原微信小程序 <code>zbmap-mini</code> 的 15 个页面功能移植而来，保留首页、手绘导览地图、景点中英讲解、游线、资讯与搜索，去掉海报生成、云开发模板残留与空壳预约页。</p>
        <p>地图使用景区官方手绘导览图与自有素材，不加载第三方在线瓦片；因此不提供精确定位与导航，仅作示意导览。</p>
        <p>后端为 Rust Axum 提供的兼容层，契约与旧 Java 后台保持一致；H5 只读后端，后端不可达时给出明确提示与重试，不使用任何离线快照。</p></div>
      <div class="mecard"><h3>资源与已知缺口</h3>
        <p><b>素材</b>：景点图片、256/512 缩略图、中英讲解音频全部来自后端附件卷（/file/api/download/**），前端不打包任何图片副本；P4.1 已清掉重复与未引用资源。</p>
        <p><b>仍缺</b>：部分历史资讯只有栏目映射、没有正文（后台补录即可，页面会显示空态而非占位正文）；无有效坐标的景点不进地图、只在列表展示。</p></div>
      <div class="footnote">左步旅游 · H5 移动版<br>Rust + Axum · 手绘导览 · 数据来自后台</div>
    `);
    $('#btnReconnect').onclick=async()=>{
      toast('正在重新连接后端 …');
      const ok = await probe();
      setSource(ok);
      toast(ok ? '后端已连接，正在刷新' : '后端仍不可达，请确认 cms-server 已启动');
      if (ok) route();
    };
    $('#btnPing').onclick=async()=>{
      toast('正在测试 /zb/api/web/health …');
      try{ const r=await fetch(API+'/health',{signal:withTimeout(4000)});
        toast(r.ok?'后端连通 · '+JSON.stringify(await r.json()).slice(0,42):'后端返回 '+r.status);
      }catch(e){ toast('后端不可达：'+e.message); }
    };
  } catch(e){ errBox(e); }
}

// ───────────────────────── 路由 ─────────────────────────
function parseHash() {
  const h=(location.hash||'#/home').slice(1);
  const [p,q]=h.split('?');
  return {path:p||'/home', params:new URLSearchParams(q||'')};
}
async function route() {
  closeSheet();
  const {path,params}=parseHash();
  const seg=path.split('/').filter(Boolean);
  const tab = ['home','map','my'].includes(seg[0]) ? seg[0] : '';
  document.querySelectorAll('.tab').forEach(a=>a.classList.toggle('on',a.dataset.tab===tab));
  const root=seg[0]||'home';
  try {
    if(root==='home') await pageHome();
    else if(root==='map') await pageMap(params);
    else if(root==='list') await pageList(params);
    else if(root==='poi') await pagePoi(seg[1]);
    else if(root==='routes') await pageRoutes();
    else if(root==='route') await pageRoute(seg[1]);
    else if(root==='news') await pageNews(params);
    else if(root==='article') await pageArticle(seg[1]);
    else if(root==='my') await pageMy();
    else await pageHome();
  } catch(e){ errBox(e); }
}

// ───────────────── 站内历史（顶部返回键用） ─────────────────
// 为什么不用 history.back()：本页常在预览面板 / iframe 沙箱里运行，那里的
// history 是宿主页面的联合会话历史 —— history.length>1 恒成立，history.back()
// 要么把整个预览框架退走、要么被沙箱直接拦下（表现就是「点了没反应」）；
// 而站内跳转本身走 replaceState（见文末 click 委派），压根不会产生可回退条目。
// 所以自己记一份站内栈，返回键只在这份栈上回退，退无可退才回首页。
const navStack = [];                  // 已走过的站内 hash（不含当前页）
let curHash = location.hash || '#/home';

const tabRootOf = h => (String(h || '').replace(/^#/, '').split('?')[0]
  .split('/').filter(Boolean)[0] || 'home');
const isTabRoot = h => ['home', 'map', 'my'].includes(tabRootOf(h));

/** 记一步前进；到达 tab 根页时清栈（首页→地图→首页，返回不该又回地图） */
function navPush(from, to) {
  if (!to || !from || from === to) return;
  if (isTabRoot(to)) { navStack.length = 0; return; }
  navStack.push(from);
  if (navStack.length > 30) navStack.shift();   // 长浏览别把栈撑成内存垃圾
}

/** 站内跳转：写入 URL（replaceState 不产生宿主历史）并渲染 */
function navGo(h, push) {
  h = h || '#/home';
  const from = curHash;
  let ok = false;
  try { history.replaceState(null, '', h); ok = true; } catch (_) {}
  if (push !== false) navPush(from, h);
  curHash = h;
  if (!ok) { try { location.hash = h; } catch (__) {} }  // file:// 兜底，会触发 hashchange
  route();
}

$('#btnBack').onclick=()=>{
  // 站内栈优先：退回上一页（并出栈，避免返回键在原地打转）
  while (navStack.length) {
    const prev = navStack.pop();
    if (prev && prev !== curHash) { navGo(prev, false); return; }
  }
  // 栈空（直接深链进来的详情页）：回首页，而不是 history.back() 跑出应用
  if ((location.hash || '#/home') !== '#/home') { navGo('#/home', false); return; }
  toast('已经是首页');
};
$('#sheetMask').onclick=closeSheet;
$('#srcPill').onclick=async()=>{
  toast('正在重新连接后端 …');
  const ok = await probe();
  setSource(ok);
  toast(ok ? '后端已连接' : '后端不可达：请确认 cms-server 在运行');
  if (ok) route();
};
// hash 变化（只发生在 location.hash= 这种直接赋值，例如搜索结果跳转；
// navGo 走 replaceState 不会触发本事件）——补记一步站内历史再渲染。
window.addEventListener('hashchange', ()=>{
  const h = location.hash || '#/home';
  if (h === curHash) return;      // navGo 里 replaceState 失败后的兜底，已经处理过
  navPush(curHash, h);
  curHash = h;
  route();
});

/** 把 tabBar 的内联 SVG 换成小程序原生图标（选中/未选中两态）。
 *  JS 未执行时 index.html 里的 SVG 仍可作为降级显示。 */
function initTabIcons() {
  const map = {
    home: ['tab_home', 'tab_home_on'],
    map:  ['tab_map',  'tab_map_on'],
    my:   ['tab_my',   'tab_my_on'],
  };
  document.querySelectorAll('.tab').forEach(a => {
    const pair = map[a.dataset.tab];
    if (!pair) return;
    const label = a.querySelector('span') ? a.querySelector('span').textContent : '';
    a.innerHTML = iconImg(pair[0], 'tab-ic', '') + iconImg(pair[1], 'tab-ic on', '')
      + `<span>${esc(label)}</span>`;
  });
}

// 预览面板 / iframe 沙箱里 hashchange 可能不触发，只靠它会「点了没反应」。
// 改为显式点击委派：拦截站内 #/ 链接，更新 URL 后直接调用 route()，
// 不依赖 hashchange 事件；同时把上一条 hash 记进 navStack，供返回键回退。
document.addEventListener('click', e=>{
  const a = e.target && e.target.closest ? e.target.closest('a[href^="#/"]') : null;
  if (!a) return;
  const h = a.getAttribute('href');
  if (!h) return;
  e.preventDefault();
  navGo(h);
});

(async ()=>{
  initTabIcons();
  setSource(await probe());   // 只探测，不切换数据源
  route();
})();
})();
