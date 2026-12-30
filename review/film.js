(() => {
  'use strict';
  const triggers = document.querySelectorAll('[data-film]');
  const asset = key => window.filmAssets?.[key] || key;
  const english = () => document.documentElement.lang.startsWith('en');
  const chapters = [
    [0, '玉龙概览', 'Overview'],
    [21, '空间电源', 'Space power'],
    [51.67, '推进点火', 'Ignition'],
    [69, '在轨飞行', 'In orbit']
  ];
  let panel = document.getElementById('film');
  // Archived designs share this player and reveal it in the page on first use.
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'film';
    panel.className = 'inline-film archive-film';
    panel.hidden = true;
    const anchor = document.querySelector('#gallery header, #reactors, #research') || document.querySelector('main');
    anchor.after(panel);
  }
  panel.innerHTML = `
    <div class="film-frame">
      <video id="film-video" width="1600" height="900" playsinline webkit-playsinline
        preload="none" controlslist="nodownload noremoteplayback" disablepictureinpicture
        disableremoteplayback draggable="false" tabindex="0"></video>
      <button class="film-play" type="button" aria-controls="film-video">
        <span class="film-ring"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.2v15.6L20 12z"/></svg></span>
        <span class="film-prompt"></span>
      </button>
      <div class="film-message" role="status" hidden></div>
    </div>
    <div class="film-chapters" role="group"></div>
    <p class="film-footnote"><span></span> <a href="https://www.solarsystemscope.com/textures/" rel="noopener noreferrer" target="_blank">Solar System Scope</a> · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer" target="_blank">CC BY 4.0</a></p>`;
  const find = selector => panel.querySelector(selector);
  const video = find('video'), frame = find('.film-frame'), cover = find('.film-play');
  const message = find('.film-message'), list = find('.film-chapters');
  video.poster = asset('assets/film-poster.jpg');
  const subtitles = document.createElement('track');
  subtitles.kind = 'subtitles';
  subtitles.label = 'English';
  subtitles.srclang = 'en';
  subtitles.src = asset('assets/yulong-en.vtt') + (window.filmAssets ? '' : '?v=3');
  video.append(subtitles);
  let hls, pendingTime, started = false, failed = false, ended = false;
  const playlist = 'assets/film/yulong-v7.m3u8';
  const chapterButtons = chapters.map(([t]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls', video.id);
    const time = document.createElement('time');
    time.textContent = '0' + Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2,'0');
    button.append(time, document.createElement('span'));
    button.addEventListener('click', () => start(t));
    list.append(button);
    return button;
  });
  function markChapter() {
    const current = chapters.findLastIndex(([time]) => video.currentTime + .04 >= time);
    chapterButtons.forEach((b,i) => {
      if (i === current && started && !ended && !failed) b.setAttribute('aria-current','true');
      else b.removeAttribute('aria-current');
    });
  }
  function playLabel() {
    const en = english();
    const verb = failed ? (en ? 'Retry' : '重新加载') : ended ? (en ? 'Replay' : '重播影片') : (en ? 'Play film' : '播放影片');
    find('.film-prompt').textContent = verb + '  ·  01:25';
    cover.setAttribute('aria-label', verb + (en ? ' · Yulong-100, 85 seconds' : ' · 玉龙-100，85 秒'));
    message.textContent = failed ? (en ? 'The film could not be loaded.' : '影片暂时无法加载。') : '';
  }
  function translate() {
    const en = english();
    video.setAttribute('aria-label', en ? 'Yulong-100 concept film' : '玉龙-100 空间核电推进平台概念片');
    list.setAttribute('aria-label', en ? 'Film chapters' : '影片章节');
    chapterButtons.forEach((b,i) => b.lastChild.textContent = chapters[i][en ? 2 : 1]);
    find('.film-footnote span').textContent = en ? 'Preliminary design. Earth textures adapted from' : '初步设计。地球纹理经投影、合成及调色，素材来自';
    subtitles.default = en;
    subtitles.track.mode = en ? 'showing' : 'disabled';
    playLabel();
  }
  translate();
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  function resetCover() {
    video.controls = false;
    cover.hidden = false;
    message.hidden = !failed;
    markChapter();
    playLabel();
  }
  function fail() {
    failed = true;
    video.pause();
    pendingTime = undefined;
    resetCover();
  }
  function attach() {
    hls?.destroy();
    hls = null;
    // A self-contained review copy has no web server. The hosted site serves HLS only.
    if (window.filmAssets?.localFilm) {
      video.src = window.filmAssets.localFilm;
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = playlist;
    } else if (window.Hls?.isSupported()) {
      const stream = hls = new Hls({maxBufferLength:22, maxMaxBufferLength:36});
      stream.on(Hls.Events.ERROR, (_, data) => {
        if (hls === stream && data.fatal) fail();
      });
      stream.loadSource(playlist);
      stream.attachMedia(video);
    } else {
      fail();
    }
  }
  function start(seconds) {
    if (failed || !started) {
      failed = false;
      started = true;
      attach();
      if (failed) return;
    }
    if (seconds == null && (ended || video.ended)) seconds = 0;
    ended = false;
    pendingTime = seconds;
    message.hidden = true;
    cover.hidden = true;
    video.controls = true;
    if (seconds != null && video.readyState >= 1) {
      video.currentTime = seconds;
      pendingTime = undefined;
    }
    // Start inside the original gesture, including when the visitor came from the menu.
    video.play().catch(err => {
      if (err.name === 'NotAllowedError') resetCover();
      else if (err.name !== 'AbortError') fail();
    });
  }
  function reveal(animate) {
    panel.hidden = false;
    const smooth = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mast = document.getElementById('mast') || document.querySelector('header');
    const bar = mast && getComputedStyle(mast).position === 'fixed' ? mast.offsetHeight : 0;
    const r = frame.getBoundingClientRect();
    const section = panel.closest('#yulong');
    const introHeight = section ? r.top - section.getBoundingClientRect().top : 0;
    const target = section && introHeight + r.height + 78 <= innerHeight
      ? introHeight : bar + Math.max(6,Math.min(18, (innerHeight - r.height - bar) / 2));
    window.scrollBy({top:r.top - target, behavior:smooth ? 'smooth' : 'instant'});
  }
  triggers.forEach(button => {
    button.setAttribute('aria-controls',video.id);
    button.removeAttribute('aria-haspopup');
    button.addEventListener('click', () => {
      button.closest('dialog[open]')?.close();
      if (location.hash !== '#film' && /^https?:/.test(location.protocol)) history.pushState(null,'','#film');
      reveal(true);
      start();
      video.focus({preventScroll:true});
    });
  });
  cover.addEventListener('click', () => {
    const r = frame.getBoundingClientRect();
    if (r.top < (document.getElementById('mast')?.offsetHeight || 0) || r.bottom > innerHeight) reveal(true);
    start();
    video.focus({preventScroll:true});
  });
  video.addEventListener('loadedmetadata', () => {
    if (pendingTime != null) {video.currentTime = pendingTime;pendingTime = undefined;}
  });
  video.addEventListener('timeupdate',markChapter);
  video.addEventListener('playing', () => { cover.hidden = true; message.hidden = true; markChapter(); });
  video.addEventListener('ended', () => {
    ended = true;
    resetCover();
    if (document.activeElement === video) cover.focus({preventScroll:true});
  });
  video.addEventListener('error', fail);
  for (const action of ['contextmenu','dragstart']) frame.addEventListener(action, e=>e.preventDefault());
  const pause = () => { if (!video.paused) video.pause(); };
  new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting && !document.fullscreenElement && !video.webkitDisplayingFullscreen) pause();
  }).observe(frame);
  new MutationObserver(()=>{
    if(document.querySelector('dialog[open]')) pause();
  }).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',pause);
  function followLink() {
    if (location.hash === '#film') reveal(false);
  }
  window.addEventListener('hashchange',followLink);
  if (location.hash === '#film') {
    followLink();
    document.fonts.ready.then(followLink);
  }
})();
