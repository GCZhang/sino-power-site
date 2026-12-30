(() => {
  'use strict';
  const triggers = document.querySelectorAll('[data-book]');
  if (!triggers.length || document.getElementById('book-reader')) return;

  const languages = {
    zh: {
      title: '正昕与金潮 · 画册', close: '关闭画册',
      language: '画册语言', previous: '上一页', next: '下一页', page: '选择页码',
      zoom: '放大阅读', fit: '适应屏幕', loading: '正在载入画册…',
      missing: '此页暂时无法显示，请重试。', retry: '重新载入',
      titles: ['封面', '关于正昕与金潮', '核素材料', '祝融堆', '星火堆', '玉龙堆', '前沿研究', '金乌堆 · 海上浮动核能', '海湾地区的电与水', '联系我们'],
      descriptions: [
        '正昕实验室与金潮核能。核医疗、工业供热、海上能源与空间核动力。',
        '正昕实验室位于深圳，金潮核能总部位于上海。双方共同开展先进反应堆设计和关键核素材料研发。金潮核能与中国核动力研究设计院开展技术合作。先进核能技术全国重点实验室联合创新中心已正式挂牌。',
        '新疆石河子的锂同位素材料中试项目，湖北宜昌的硼材料项目。',
        '祝融堆是湖南衡阳规划中的多功能科研实验堆，拟为硼中子俘获治疗研究提供中子源。2026 年 12 月，团队完成项目申请报告初稿。',
        '星火堆研究在油藏附近利用核热产生蒸汽，服务稠油热采。项目团队已与吐哈油田签署合作协议。',
        '玉龙-100 是近地轨道空间核电推进平台的初步设计。',
        '熔盐高温堆面向工业供热，正昕高通量研究堆面向同位素制备和材料研究。',
        '金乌堆是面向海岛、海上设施和沿海淡化厂的浮动核能方案。方案评估需考虑用电需求、海况与港口条件。',
        '金潮核能希望与阿联酋伙伴探讨海上油气、海岛供能和海水淡化三类应用。',
        '正昕实验室位于深圳市宝安区新安街道兴东社区雪花路 5 号润智研发中心 2 栋 1401。金潮核能上海总部位于虹口区东大名路558号15层05B单元。商务与科研交流邮箱 guangchun.zhang@jcnuclear.com。'
      ]
    },
    en: {
      title: 'Company profile', close: 'Close brochure',
      language: 'Brochure language', previous: 'Previous', next: 'Next', page: 'Select page',
      zoom: 'Zoom in', fit: 'Fit to screen', loading: 'Loading page…',
      missing: 'This page could not load. Please try again.', retry: 'Retry',
      titles: ['Cover', 'About Sino-Power', 'Isotope materials', 'Zhurong', 'Xinghuo', 'Yulong', 'Further research', 'Jinwu · Floating nuclear power', 'Power and water in the Gulf', 'Contact'],
      descriptions: [
        'Sino-Power. Advanced nuclear energy for medicine, industry, marine power and space.',
        'Based in Shanghai, Sino-Power develops advanced reactor concepts and isotope materials with engineering and project partners. Sino-Power works with the Nuclear Power Institute of China. The State Key Laboratory of Advanced Nuclear Energy Technology and its partners have established a joint innovation centre.',
        'Lithium isotope materials in Shihezi, Xinjiang, and boron isotope materials in Yichang, Hubei.',
        'The proposed Zhurong research reactor in Hengyang would provide neutrons for boron neutron capture therapy research.',
        'The Xinghuo project studies nuclear heat for heavy oil recovery in cooperation with Tuha Oilfield.',
        'Yulong-100 is a preliminary design for nuclear electric propulsion in orbit.',
        'Our high-temperature reactor studies focus on industrial heat. The proposed high-flux research reactor would support isotope production and materials testing.',
        'Jinwu is a floating nuclear power concept for coastal and offshore users. Local power demand, sea conditions and port facilities would guide the assessment.',
        'Potential areas for collaboration with UAE partners include offshore operations, island electricity and desalination.',
        'Email guangchun.zhang@jcnuclear.com. Headquarters at Unit 05B, 15F, 558 East Daming Road, Hongkou District, Shanghai, China.'
      ]
    }
  };
  const sheet = document.createElement('dialog');
  sheet.id = 'book-reader';
  sheet.className = 'book-reader';
  sheet.setAttribute('aria-labelledby', 'book-heading');
  sheet.innerHTML = `
    <div class="book-shell">
      <div class="book-bar">
        <h2 id="book-heading"></h2>
        <div class="book-langs" role="group">
          <button type="button" lang="zh-CN" data-edition="zh">中文</button>
          <button type="button" lang="en" aria-label="English" data-edition="en">EN</button>
        </div>
        <button type="button" class="book-zoom">
          <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.25"/><path d="M15.4 15.4 21 21M6.7 10h6.6"/><path class="book-plus" d="M10 6.7v6.6"/></svg>
        </button>
        <button type="button" class="book-close" autofocus>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5 19 19M5 19 19 5"/></svg>
        </button>
      </div>
      <div class="book-stage">
        <div class="book-loading" role="status"></div>
        <div class="book-error" hidden><span role="alert"></span><button type="button"></button></div>
      </div>
      <div class="book-controls">
        <button type="button" class="book-prev"></button>
        <div class="book-place" aria-live="polite" aria-atomic="true">
          <span class="book-count"></span><span class="book-caption"></span>
        </div>
        <input type="range" class="book-range" min="1" step="1" value="1">
        <button type="button" class="book-next"></button>
      </div>
    </div>`;
  document.body.append(sheet);
  const find = name => sheet.querySelector('.book-' + name);
  const stage = find('stage'), slider = find('range'), loading = find('loading'), error = find('error');
  const prev = find('prev'), next = find('next'), zoom = find('zoom'), close = find('close');
  // Suppress only the context menu on brochure artwork. Keep link and text actions available.
  for(const area of [stage, document.querySelector('.leaves')]){
    area?.addEventListener('contextmenu', event=>event.preventDefault());
    area?.addEventListener('dragstart', event=>event.preventDefault());
  }
  const editions = [...sheet.querySelectorAll('[data-edition]')];
  const pad = n => String(n).padStart(2, '0');
  const asset = path => window.filmAssets?.[path] || path;
  let edition = 'zh', number = 1, image = null, focusBefore, swiping;
  const strings = () => languages[edition];
  const enlarged = () => sheet.classList.contains('book-enlarged');

  function setZoom(on) {
    sheet.classList.toggle('book-enlarged', on);
    const label = on ? strings().fit : strings().zoom;
    zoom.setAttribute('aria-label', label);
    zoom.title = label;
    if (on) stage.setAttribute('tabindex', '0');
    else stage.removeAttribute('tabindex');
    stage.scrollTop = stage.scrollLeft = 0;
  }

  function render() {
    const lang = strings();
    const total = lang.titles.length;
    const title = lang.titles[number - 1];
    const pos = pad(number) + ' / ' + pad(total);
    find('count').textContent = pos;
    find('caption').textContent = title;
    slider.max = String(total);
    slider.value = String(number);
    slider.setAttribute('aria-valuetext', pos + ' · ' + title);
    slider.style.setProperty('--book-position', ((number - 1) * 100 / (total - 1)) + '%');
    prev.setAttribute('aria-disabled', String(number === 1));
    next.setAttribute('aria-disabled', String(number === total));
    // Each request owns its image. A late load must never replace a newer selection.
    image?.remove();
    const pic = new Image();
    image = pic;
    pic.alt = lang.descriptions[number - 1];
    pic.width = 1600;
    pic.height = 900;
    pic.draggable = false;
    pic.hidden = true;
    loading.hidden = false;
    loading.textContent = lang.loading;
    error.hidden = true;
    zoom.disabled = true;
    setZoom(false);
    pic.onload = () => {
      if (image !== pic) return;
      pic.hidden = false;
      loading.hidden = true;
      zoom.disabled = false;
    };
    pic.onerror = () => {
      if (image !== pic) return;
      loading.hidden = true;
      error.hidden = false;
      error.querySelector('span').textContent = lang.missing;
    };
    stage.append(pic);
    pic.src = asset('assets/book/' + edition + '-' + pad(number) + '.webp') +
      (!window.filmAssets ? (number === 2 ? '?v=4' : '?v=3') : '');
  }

  function changeEdition(key) {
    edition = key;
    const lang = strings();
    sheet.lang = key === 'en' ? 'en' : 'zh-CN';
    sheet.querySelector('#book-heading').textContent = lang.title;
    find('langs').setAttribute('aria-label',lang.language);
    editions.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.edition === key)));
    close.setAttribute('aria-label',lang.close);
    close.title = lang.close;
    slider.setAttribute('aria-label',lang.page);
    prev.textContent = lang.previous;
    next.textContent = lang.next;
    error.querySelector('button').textContent = lang.retry;
    render();
  }
  function go(n) {
    const page = Math.max(1, Math.min(strings().titles.length, n));
    if (page !== number) { number = page; render(); }
  }

  function openReader(trigger) {
    if (sheet.open) return;
    const parentDialog = trigger?.closest('dialog');
    if (parentDialog?.open) parentDialog.close();
    focusBefore = parentDialog ? document.activeElement : trigger || document.activeElement;
    const initial=Number(trigger?.dataset.page || new URLSearchParams(location.search).get('page'));
    number = Number.isInteger(initial)&&initial>0&&initial<=10?initial:1;
    changeEdition(document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'zh');
    sheet.showModal();
    close.focus({preventScroll:true});
  }
  triggers.forEach(button => {
    button.setAttribute('aria-controls',sheet.id);
    button.setAttribute('aria-haspopup','dialog');
    button.addEventListener('click',event => { event.preventDefault(); openReader(button); });
  });
  close.addEventListener('click',()=>sheet.close());
  sheet.addEventListener('click',event => { if (event.target === sheet) sheet.close(); });
  sheet.addEventListener('close',()=>{
    if (sheet.open) return;
    if (location.hash === '#brochure' && /^https?:/.test(location.protocol)) {
      const url=new URL(location.href);
      url.hash='';url.searchParams.delete('page');
      history.replaceState(history.state,'',url);
    }
    swiping = null;
    if (focusBefore?.isConnected) focusBefore.focus({preventScroll:true});
  });
  prev.addEventListener('click',()=>go(number-1));
  next.addEventListener('click',()=>go(number+1));
  slider.addEventListener('input',()=>go(Number(slider.value)));
  editions.forEach(button => button.addEventListener('click',()=>{
    if (edition !== button.dataset.edition) changeEdition(button.dataset.edition);
  }));
  error.querySelector('button').addEventListener('click',render);
  zoom.addEventListener('click',()=>{
    setZoom(!enlarged());
    if (enlarged()) stage.focus({preventScroll:true});
  });
  sheet.addEventListener('keydown',event=>{
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.target === stage && enlarged() && !['PageDown','PageUp'].includes(event.key)) return;
    const keys = {ArrowLeft:number-1, ArrowRight:number+1, PageDown:number+1, PageUp:number-1, Home:1, End:strings().titles.length};
    if (!Object.prototype.hasOwnProperty.call(keys,event.key)) return;
    event.preventDefault();
    if (event.target === stage) slider.focus({preventScroll:true});
    go(keys[event.key]);
  });
  stage.addEventListener('touchstart',event=>{
    swiping = (!enlarged() && event.touches.length === 1 && !event.target.closest('button')) ? event.touches[0] : null;
  },{passive:true});
  stage.addEventListener('touchcancel',()=>swiping=null,{passive:true});
  stage.addEventListener('touchend',event=>{
    if (!swiping || !event.changedTouches.length || event.touches.length || enlarged()) return;
    const dx = event.changedTouches[0].clientX - swiping.clientX;
    const dy = event.changedTouches[0].clientY - swiping.clientY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(number + (dx < 0 ? 1 : -1));
    swiping = null;
  },{passive:true});
  function route(){
    if (location.hash === '#brochure') openReader();
    else if (sheet.open) sheet.close();
  }
  window.addEventListener('hashchange',route);
  route();
})();
