(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const asset=path=>window.filmAssets?.[path]||path;
  const root=document.documentElement, mast=$('#mast'), menu=$('#nav-sheet');
  const stage=$('.stage'), biology=$('.biology'), geology=$('.geology'), gate=$('.planet');
  const title=$('.lockup'),lower=$('.lower'),words=all('.words'), nav=all('.route a');
  const filmSection=$('#zhurong-film');
  const scenes=[$('#zhurong'),$('#xinghuo'),$('#xinghuo-overview')];
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const activeDialog=()=>!!$('dialog[open]');
  let calm=reduced.matches,english=false;
  const online=/^https?:/.test(location.protocol);
  function motionLabel(){
    $('.motion').textContent=english?(calm?'Enable motion':'Pause motion'):(calm?'开启动效':'暂停动效');
    root.classList.toggle('still',calm);
  }
  const text=all('[data-en]').map(el=>[el,el.textContent,el.dataset.en]);
  const descriptions=all('[data-name],[data-alt]').map(el=>{
    const key=el.hasAttribute('data-alt')?'alt':'aria-label';
    return [el,key,el.getAttribute(key),el.dataset.name||el.dataset.alt];
  });
  const meta=$('meta[name=description]'),zhMeta=meta.content,zhTitle=document.title;
  function language(en){
    english=en;
    root.lang=en?'en':'zh-CN';
    document.title=en?'Sino-Power | Advanced nuclear energy and isotope materials':zhTitle;
    meta.content=en?'Discover the Zhurong, Xinghuo and Yulong programmes, Jinwu floating nuclear power, reactor concepts and isotope materials at Sino-Power.':zhMeta;
    text.forEach(([node,zh,us])=>node.textContent=en?us:zh);
    descriptions.forEach(([node,key,zh,us])=>node.setAttribute(key,en?us:zh));
    all('.d-logo img').forEach(img=>{
      img.src=asset('assets/'+(en?'logo_en':'logo_white')+'.png');
      img.alt=en?'SINO-POWER':'金潮核能 SINO-POWER';
      img.parentNode.setAttribute('aria-label',img.alt);
    });
    all('.leaves img').forEach((img,i)=>img.src=asset('assets/book/'+(en?'en':'zh')+'-'+['08','04','01'][i]+'.webp')+(online?'?v=3':''));
    all('.schematic').forEach(img=>{
      img.src=asset('assets/illustrations/'+img.dataset.art+(en?'-en':'')+'.svg');
    });
    all('.zoom-drawing').forEach(zoomLabel);
    motionLabel();
  }
  function zoomLabel(btn){
    const zoomed=btn.getAttribute('aria-pressed')==='true';
    btn.querySelector('span').textContent=english?(zoomed?'Fit view':'Enlarge'):(zoomed?'适应屏幕':'放大查看');
  }
  all('.zoom-drawing').forEach(btn=>{
    const area=btn.closest('figure').querySelector('.drawing');
    const views=btn.closest('figure').querySelectorAll('[data-view]');
    const centreX=area.id==='xinghuo-drawing' ? .4 : .5;
    const zoom=(on,x=centreX,y=.5)=>{
      area.classList.toggle('zoomed',on);
      btn.setAttribute('aria-pressed',String(on));zoomLabel(btn);
      area.scrollLeft=on?area.scrollWidth*x-area.clientWidth/2:0;
      area.scrollTop=on?area.scrollHeight*y-area.clientHeight/2:0;
    };
    const toggle=()=>zoom(!area.classList.contains('zoomed'));
    views.forEach(view=>view.addEventListener('click',()=>{
      if(view.getAttribute('aria-pressed')==='true')return;
      zoom(false);
      views.forEach(v=>{
        v.setAttribute('aria-pressed',String(v===view));
        area.querySelector('.'+v.dataset.view).hidden=v!==view;
      });
    }));
    btn.addEventListener('click',toggle);
    // Touch uses native scrolling. On desktop the enlarged image is also draggable.
    let drag=null,moved=false;
    area.addEventListener('pointerdown',e=>{
      moved=false;
      if(e.button!==0||e.pointerType!=='mouse'||!area.classList.contains('zoomed'))return;
      area.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,left:area.scrollLeft,top:area.scrollTop};
    });
    area.addEventListener('pointermove',e=>{
      if(!drag)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!moved&&Math.hypot(dx,dy)<4)return;
      moved=true;
      area.classList.add('dragging');
      area.scrollTo(drag.left-dx,drag.top-dy);
    });
    area.addEventListener('lostpointercapture',()=>{drag=null;area.classList.remove('dragging')});
    area.addEventListener('click',e=>{
      if(moved)return;
      if(!e.detail||area.classList.contains('zoomed'))return toggle();
      const box=area.getBoundingClientRect();
      zoom(true,(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height);
    });
    area.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '||(e.key==='Escape'&&area.classList.contains('zoomed'))){e.preventDefault();toggle()}
    });
    area.addEventListener('contextmenu',e=>e.preventDefault());
  });
  const centreImages=all('#centre-photo img');
  const centreViews=all('.centre-gallery button');
  centreViews.forEach((button,index)=>button.addEventListener('click',()=>{
    centreViews.forEach((view,i)=>{
      view.setAttribute('aria-pressed',String(i===index));
      centreImages[i].hidden=i!==index;
    });
  }));
  let messageTimer;
  const requested=new URLSearchParams(location.search).get('lang');
  language(requested==='en');
  $('#lang').addEventListener('click',()=>{
    const anchors=all('main section,footer');
    const here=anchors.findLast(section=>section.getBoundingClientRect().top<=innerHeight*.32)||$('#home');
    const before=here.getBoundingClientRect().top;
    clearTimeout(messageTimer);
    $('.copied').textContent='';
    language(!english);
    if(online){
      const url=new URL(location.href);
      if(english)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
      history.replaceState(history.state,'',url);
    }
    const shift=here.getBoundingClientRect().top-before;
    if(Math.abs(shift)>1)window.scrollBy({top:shift,behavior:'instant'});
    fit();
  });
  $('#directory').addEventListener('click',()=>{menu.showModal();menu.scrollTop=0});
  all('[data-detail]').forEach(btn=>btn.addEventListener('click',()=>{
    const dialog=document.getElementById(btn.dataset.detail);
    dialog.showModal();dialog.scrollTop=0;
  }));
  all('dialog').forEach(dialog=>{
    dialog.addEventListener('click',ev=>{
      if(ev.target.closest('.dismiss,nav a'))dialog.close();
      else if(ev.target===dialog){
        const b=dialog.getBoundingClientRect();
        if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)dialog.close();
      }
    });
  });
  $('.mail-copy').addEventListener('click',async()=>{
    const address=$('.contact-top a').textContent;
    let done=false;
    try{await navigator.clipboard.writeText(address);done=true}catch{
      const range=new Range();range.selectNodeContents($('.contact-top a'));const selection=window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      try{done=document.execCommand('copy')}catch{}
      if(done)selection.removeAllRanges();
    }
    const status=$('.copied');
    status.textContent=done?(english?'Copied':'已复制'):(english?'Email selected':'邮箱已选中');
    clearTimeout(messageTimer);messageTimer=setTimeout(()=>status.textContent='',2400);
  });

  const panels=all('.sea-panels>div'), tabs=all('.sea-tabs button'), views=all('.seascape img');
  let activeSea=0;
  function sea(i,focus=false){
    activeSea=(i+tabs.length)%tabs.length;
    tabs.forEach((tab,n)=>{
      const selected=n===activeSea;
      tab.setAttribute('aria-selected',String(selected));
      tab.tabIndex=selected?0:-1;
      views[n].classList.toggle('is-on',selected);
      panels[n].hidden=!selected;
    });
    if(focus)tabs[activeSea].focus({preventScroll:true});
    if(online && Math.abs($('#marine').getBoundingClientRect().top)<innerHeight*.6){
      const id=activeSea?panels[activeSea].id:'marine';
      if(location.hash!=='#'+id)history.replaceState(null,'','#'+id);
    }
  }
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>sea(i);
    tab.onkeydown=e=>{
      const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1};
      if(e.key in next){e.preventDefault();sea(next[e.key],true)}
    };
  });
  let origin;
  $('#marine').addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
  $('#marine').addEventListener('touchcancel',()=>origin=null,{passive:true});
  $('#marine').addEventListener('touchend',e=>{
    if(!origin||!e.changedTouches.length)return;
    const delta=e.changedTouches[0].clientX-origin.clientX;
    if(Math.abs(delta)>50&&Math.abs(delta)>Math.abs(e.changedTouches[0].clientY-origin.clientY)*1.6)sea(activeSea+(delta>0?-1:1));
    origin=null;
  },{passive:true});
  const articles=all('.lab-list article'), charts=all('.lab-image'), caps=all('.lab-art figcaption span');
  function research(i){
    articles.forEach((article,n)=>{
      const btn=article.querySelector('button'), on=n===i;
      btn.setAttribute('aria-expanded',String(on));
      btn.setAttribute('aria-disabled',String(on));
      article.querySelector('p').hidden=!on;
      charts[n].classList.toggle('active',on);
      caps[n].hidden=!on;
      charts[n].setAttribute('aria-hidden',String(!on));
    });
  }
  articles.forEach((a,i)=>a.querySelector('button').addEventListener('click',()=>{
    if(a.querySelector('button').getAttribute('aria-disabled')==='true')return;
    research(i);
    if(online)history.replaceState(null,'','#'+a.id);
    const panel=$('.lab-show');
    if(innerWidth<=950 && panel.getBoundingClientRect().top<mast.offsetHeight-50 && innerHeight>600){
      const b=a.getBoundingClientRect();
      const y=Math.max(b.bottom-innerHeight+32,panel.getBoundingClientRect().top-mast.offsetHeight-12);
      if(y<0)window.scrollBy({top:y,behavior:calm?'instant':'smooth'});
    }
  }));
  research(0);
  // These two abstract illustrations use the same wave and orbital motifs as the brochure.
  ['warm','cold'].forEach((kind,index)=>{
    const colours=index?['#12abc6','#c1faf4','#2aa9e6']:['#a34b27','#ffda9a','#ff822f'];
    const svg=$('#'+kind);
    const id=kind+'-stroke';
    let diagram='<defs><linearGradient id="'+id+'">'+colours.map((c,i)=>'<stop offset="'+i*.5+'" stop-color="'+c+'"/>').join('')+'</linearGradient></defs>';
    diagram+='<g stroke="url(#'+id+')" stroke-width="1.25" fill="none">';
    for(let j=0;j<=104;j++){
      const f=j/104;
      if(!index){
        const d='M -90 '+(230+f*280)+' C 210 '+(295-450*f)+' 270 '+(560-f*165)+' 384 '+(230-f*60)+' S 580 '+(60+404*f)+' 820 '+(38+214*f);
        diagram+='<path d="'+d+'" opacity="'+(.33+.64*f)+'"/>';
      }else{
        diagram+='<ellipse cx="350" cy="260" rx="'+(245+46*Math.sin(f*Math.PI))+'" ry="'+(25+86*f)+'" transform="rotate('+((f-.5)*90)+' 350 260)" opacity="'+(.4+.43*Math.sin(f*Math.PI))+'"/>';
      }
    }
    svg.innerHTML=diagram+'</g>';
  });
  function focusSection(id){
    if(id==='zhengxin')id='high-flux'; // Preserve older links to this research topic.
    const section=document.getElementById(id);
    if(!section)return;
    const i=articles.indexOf(section);
    if(i>=0)research(i);
    const n=panels.indexOf(section);
    if(n>=0)sea(n);
    if(n>=0||i>=0)requestAnimationFrame(()=>$(n>=0?'#marine':'#research').scrollIntoView({behavior:'instant'}));
  }
  all('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const target=document.getElementById(link.hash.slice(1));
    if(!target)return;
    if(link.closest('dialog'))link.closest('dialog').close();
    if(target.id==='marine')sea(0);
    if(target.matches('.overview')){
      target.querySelector('[data-view="render"][aria-pressed="false"]')?.click();
      target.querySelector('.zoom-drawing[aria-pressed="true"]')?.click();
    }
    // An initial deep link must land immediately. Animate only visitor-initiated jumps.
    event.preventDefault();
    if(online && location.hash!==link.hash) history.pushState(null,'',link.hash);
    if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:calm?'instant':'smooth'});
  }));
  window.addEventListener('hashchange',()=>{
    focusSection(location.hash.slice(1));
  });
  focusSection(location.hash.slice(1));
  // Render tiny points in perspective, with their depth tied to the distance travelled.
  const canvas=$('#dust'),ctx=canvas.getContext('2d');
  let w=1,h=1,dpr=1,clock=0,last=0,tick=0,scrollFrame=0;
  let scroll=0,exposure=0,progress=0,mouseX=0,mouseY=0,px=0,py=0;
  let seed=765912;
  function random(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
  const points=Array.from({length:860},()=>({x:2*random()-1,y:2*random()-1,z:random(),spin:random()*6.28,r:.35+1.4*random(),temp:random()}));
  // The small travelling glint follows the inner edge of the machined ring.
  let rim;
  const plate=$('.planet img');
  function measureRim(){
    const a=plate.getBoundingClientRect(),b=stage.getBoundingClientRect();
    rim={x:a.left-b.left+a.width*.496,y:a.top-b.top+a.height*.48,r:a.height*.339};
  }
  plate.addEventListener('load',measureRim);
  function glint(){
    if(!rim?.r||scroll>.7)return;
    const t=(clock%18)/18;
    const theta=2.26+4.91*t;
    const arc=(offset=0,gap=0)=>[rim.x+(rim.r+gap)*Math.cos(theta-offset),rim.y+(rim.r+gap)*Math.sin(theta-offset)];
    const opacity=smooth(0,.055,t)*(1-smooth(.94,1,t))*(1-smooth(.04,.68,scroll));
    const [x,y]=arc();
    const gold=smooth(.38,.79,t);
    const color=[Math.round(153+102*gold),Math.round(215-25*gold),Math.round(252-143*gold)].join(',');
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const size=Math.min(1.5,rim.r/230);
    const gradient=ctx.createRadialGradient(x,y,0,x,y,50*size);
    gradient.addColorStop(0,'rgba('+color+',.91)');
    gradient.addColorStop(.055,'rgba('+color+',.55)');
    gradient.addColorStop(.26,'rgba('+color+',.12)');
    gradient.addColorStop(1,'rgba('+color+',0)');
    ctx.fillStyle=gradient;ctx.globalAlpha=opacity;
    ctx.fillRect(x-50*size,y-50*size,100*size,100*size);
    ctx.strokeStyle='rgb('+color+')';
    for(let n=0;n<32;n++){
      ctx.beginPath();ctx.lineWidth=Math.max(1,size);
      ctx.globalAlpha=opacity*.73*(1-n/32)**2;
      const u=n/75;
      ctx.arc(rim.x,rim.y,rim.r,theta-u-.014,theta-u);
      ctx.stroke();
    }
    ctx.fillStyle='rgb('+color+')';
    for(let i=0;i<82;i++){
      const p=points[i],u=(clock*.19+p.z)%1;
      const [a,b]=arc(u*.36,(p.y+p.x*.4)*u*size*13);
      ctx.globalAlpha=opacity*(1-u)*.72;
      ctx.beginPath();ctx.arc(a,b,p.r*size*.68,0,6.283);ctx.fill();
    }
    ctx.restore();
  }
  function fit(){
    w=stage.clientWidth;h=stage.clientHeight;
    dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(3400000/(w*h)));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx?.setTransform(dpr,0,0,dpr,0,0);
    measureRim();update();
  }
  function particles(){
    if(!ctx)return;
    ctx.clearRect(0,0,w,h);
    if(calm||scroll>2.62)return;
    px+=(mouseX-px)*.045;py+=(mouseY-py)*.045;
    const distance=clock*.008+progress*.47;
    const originX=w*.5,originY=h*.47,zoom=Math.min(w,h)*1.03;
    const drift=Math.min(1,scroll*.95);
    const warm=scroll>1.45;
    const amount=w<650?460:points.length;
    for(let i=0;i<amount;i++){
      const p=points[i];
      const z=.16+((p.z+100-distance%1)%1)*1.84;
      const k=zoom/z;
      const x=originX+k*(p.x+px*.008+Math.sin(p.spin+clock*.19)*(.002+.012*drift));
      const y=originY+k*(p.y+py*.008+Math.cos(p.spin+clock*.24)*.005-clock*.00045*drift%1);
      if(x<0||x>w||y<0||y>h)continue;
      const alpha=Math.min(1,(z-.16)*2,(2-z)*1.7)*(.54+.38*Math.sin(clock*.75+p.spin));
      const radius=Math.min(3,p.r*(.64+.37*drift)/z);
      ctx.fillStyle=warm?'#ffd497':p.temp>.75?'#ffe3b6':'#c5eaff';
      ctx.globalAlpha=alpha*(.56+exposure*.43);
      ctx.beginPath();ctx.arc(x,y,radius,0,6.28319);ctx.fill();
      if(radius>1.3){
        ctx.globalAlpha=alpha*.085;
        ctx.beginPath();ctx.arc(x,y,radius*3.3,0,6.28319);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    glint();
  }
  function animate(now){
    if(now-last>=39){
      if(last)clock+=Math.min(.08,(now-last)*.001);
      last=now;particles();
    }
    tick=requestAnimationFrame(animate);
  }
  function schedule(){
    const running=!calm&&!document.hidden&&!activeDialog()&&scroll<2.65;
    if(running&&!tick){last=0;tick=requestAnimationFrame(animate)}
    if(!running&&tick){cancelAnimationFrame(tick);tick=0}
    if(calm)ctx?.clearRect(0,0,w,h);
  }
  function smooth(a,b,x){
    const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return t*t*(3-2*t);
  }
  function update(){
    scrollFrame=0;
    const y=window.scrollY;
    const starts=scenes.map(el=>el.offsetTop);
    const reelTop=filmSection.offsetTop;
    const end=$('#research').offsetTop;
    const i=y<starts[0]?0:y<starts[1]?1:2;
    const a=i===0?0:starts[i-1];
    scroll=i+(y-a)/(starts[i]-a);
    if(y>starts[2])scroll=3+(y-starts[2])/h;
    // The film fills the interval between the original two sticky chapters.
    // Fade out the text before its chapter leaves, then bring up the next one.
    if (i===1) {
      const top=reelTop;
      if (y<=top) scroll=1+.5*(y-a)/(top-a);
      else scroll=1.5+.5*(y-top)/(starts[1]-top);
    }
    const portal=smooth(.05,.795,scroll);
    const rock=smooth(1.24,1.72,scroll);
    const black=smooth(2.09,2.8,scroll);
    progress=portal+rock+black;
    exposure=Math.sin(portal*Math.PI);
    gate.style.opacity=String(1-smooth(.4,.77,scroll));
    title.style.opacity=String(calm?1:1-smooth(.02,.35,scroll));
    title.style.pointerEvents=Number(title.style.opacity)<.15?'none':'';
    const leave=1-smooth(.08,.32,scroll);
    lower.style.opacity=String(leave);
    lower.style.pointerEvents=leave<.2?'none':'';
    words.forEach((node,index)=>{
      const delta=scroll-1-index;
      const fadeOut=smooth(.2,.55,delta);
      const fadeIn=smooth(-.59,-.22,delta);
      const alpha=(1-fadeOut)*fadeIn;
      node.style.opacity=String(alpha);
      node.style.pointerEvents=alpha<.1?'none':'';
      node.style.transform=calm?'none':'translate3d(0,'+Math.round(h*.56*Math.max(-.5,Math.min(.5,delta)))+'px,0)';
    });
    biology.style.opacity=String((calm?portal:smooth(.09,.48,scroll))*(1-rock));
    biology.style.clipPath=calm||portal>=1||portal<=0?'none':'circle('+Math.round(portal*Math.hypot(w*.51,h*.57))+'px at 50% 47%)';
    geology.style.opacity=String(rock*(1-black));
    mast.classList.toggle('beyond',scroll>.64);
    mast.classList.toggle('fixed',y+mast.offsetHeight>=starts[2] || (y+mast.offsetHeight>reelTop && y<starts[1]));
    const at=y+h*.32;
    const navStops=[starts[0],$('#marine').offsetTop,end,$('#about').offsetTop];
    let active=navStops.findLastIndex(pos=>pos<=at);
    nav.forEach((link,n)=>{
      if(n===active)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    schedule();
  }
  const onScroll=()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(update)};
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',fit);
  window.addEventListener('pageshow',fit);
  window.addEventListener('pointermove',event=>{
    if(event.pointerType==='mouse'){mouseX=event.clientX/w-.5;mouseY=event.clientY/h-.5;}
  },{passive:true});
  document.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible')&&!activeDialog()){
      const group=e.target.closest('.lower,.words,.lockup');
      if(group&&Number(group.style.opacity)<.15)group.closest('section').scrollIntoView({behavior:'instant'});
    }
  });
  document.fonts.ready.then(fit);
  const initialAnchor=location.hash.slice(1);
  let userMoved=false;
  const touched=()=>{userMoved=true};
  ['wheel','touchstart','pointerdown','keydown'].forEach(type=>addEventListener(type,touched,{once:true,passive:true}));
  window.addEventListener('load',()=>{
    document.fonts.ready.then(()=>{
      if(userMoved||!initialAnchor||location.hash.slice(1)!==initialAnchor)return;
      const section=document.getElementById(initialAnchor);
      if(section?.matches('main section,footer'))section.scrollIntoView({behavior:'instant'});
      else focusSection(initialAnchor);
    });
  },{once:true});
  new ResizeObserver(fit).observe(stage);
  fit();
  function setCalm(value){
    calm=value;
    motionLabel();update();schedule();
  }
  $('.motion').addEventListener('click',()=>setCalm(!calm));
  reduced.addEventListener('change',e=>setCalm(e.matches));
  document.addEventListener('visibilitychange',schedule);
  new MutationObserver(schedule).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
})();
