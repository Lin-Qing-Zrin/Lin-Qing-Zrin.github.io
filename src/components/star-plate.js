// The existing Base.astro frame drives every instance; this module owns no rAF.
const instances = new Map();
const DEG = Math.PI / 180;
const names = '春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒 立春 雨水 惊蛰'.split(' ');
// UTC+08 date-level 2026 calendar, also used by the reviewed prototype.
const dates2026 = [[105,19],[120,20],[204,21],[218,22],[305,23],[320,0],[405,1],[420,2],[505,3],[521,4],[605,5],[621,6],[707,7],[723,8],[807,9],[823,10],[907,11],[923,12],[1008,13],[1023,14],[1107,15],[1122,16],[1207,17],[1222,18]];

function sphere(lon, lat, r = 255) {
  lon *= DEG; lat *= DEG;
  return [Math.sin(lon) * Math.cos(lat) * r, Math.sin(lat) * r, Math.cos(lon) * Math.cos(lat) * r];
}
function orient([x, y, z], tilt, turn) {
  const a = tilt * DEG, b = turn * DEG;
  const yy = y * Math.cos(a) - z * Math.sin(a), zz = y * Math.sin(a) + z * Math.cos(a);
  return [x * Math.cos(b) - yy * Math.sin(b), x * Math.sin(b) + yy * Math.cos(b), zz];
}

function mount(root) {
  const $ = s => root.querySelector(s);
  const works = JSON.parse(root.dataset.works || '[]');
  const stage = $('[data-stage]'), scroll = $('[data-scroll]');
  const nodes = [...root.querySelectorAll('[data-star]')], indexes = [...root.querySelectorAll('[data-index]')];
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController(), options = { signal: controller.signal };
  let rotation = -8, target = -8, selected = -1, scale = .5, width = 400;
  let paused = false, hover = false, visible = true, ready = false, last = 0, dirty = true;
  let reduced = media.matches, forced = false, day = '';
  let entrance = 0, entered = false, revealStarted = false;
  let drag=null, momentum=0, direction=1, suppressClick=false;
  const sensitivity=()=>180/Math.max(width,280);
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    const moved=drag.active; suppressClick=moved;
    if(e.type!=='pointerup'||performance.now()-drag.time>100||reduced)momentum=0;
    if(moved){hover=false;paused=false;if(Math.abs(momentum)>1)direction=Math.sign(momentum)}
    drag=null;root.dataset.dragging='false';root.dataset.coasting=String(moved&&!reduced&&Math.abs(momentum)>5);
    if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
    controls();
  }
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag||e.target.closest('[data-spin]'))return;
    suppressClick=false;momentum=0;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:performance.now(),active:false};
  },options);
  window.addEventListener('pointerup',release,options);
  window.addEventListener('pointercancel',release,options);
  window.addEventListener('blur',()=>{if(drag)release({pointerId:drag.id,type:'cancel'})},options);
  stage.addEventListener('lostpointercapture',release,options);
  stage.addEventListener('dragstart',e=>e.preventDefault(),options);
  stage.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false}}, {...options,capture:true});
  function move(e){
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y,now=performance.now();
    if(!drag.active){
      if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
      if(Math.abs(dx)<7)return;
      drag.active=true;stage.setPointerCapture(e.pointerId);finishEntrance();select(-1,true);paused=false;hover=false;
      root.dataset.dragging='true';root.dataset.coasting='false';
    }
    const delta=(e.clientX-drag.last)*sensitivity(),elapsed=Math.max(8,now-drag.time)/1000;
    momentum=momentum*.25+Math.max(-240,Math.min(240,delta/elapsed))*.75;
    rotation+=delta;target=rotation;drag.last=e.clientX;drag.time=now;dirty=true;
  }
  root.dataset.motionMounted = 'true';
  const revealLayers = [$('[data-volume]'),$('[data-nodes]')];
  function finishEntrance(){entrance=1;entered=true;root.dataset.entered='true';dirty=true}
  root.addEventListener('focusin',finishEntrance,options);
  const lines = [], stars = [], labels = [];
  const longitudes = works.map((_, i) => -58 + i * 360 / Math.max(1, works.length));
  const latitudes = works.map((_, i) => [-23,24,-12,18][i % 4]);
  const WORK_R = 302;
  const positions = longitudes.map((lon, i) => sphere(lon, latitudes[i], WORK_R));
  const pinPosition = orient([Math.cos(DEG * 60) * 329, Math.sin(DEG * 60) * 329, 0], 66, -18);
  const element = (cls, parent) => {
    const e = document.createElement('div'); e.className = cls; $(parent).append(e); return e;
  };
  const line = (a,b,weight,owner=-1) => lines.push({a,b,weight,owner,e:element('sp-line','[data-lines]')});
  const point = (p,size,owner=-1) => stars.push({p,size,owner,e:element('sp-dot','[data-stars]')});
  for (const [r,tilt,turn,weight] of [[304,66,-18,.78],[276,-34,52,.5],[320,24,-63,.48]]) {
    const pts = Array.from({length:73}, (_,i) => orient([Math.cos(i*Math.PI/36)*r,Math.sin(i*Math.PI/36)*r,0],tilt,turn));
    for (let i=0;i<72;i++) line(pts[i],pts[i+1],weight);
  }
  for (let i=0;i<96;i++) {
    const a=i*Math.PI/48, r=i%4===0?294:299;
    line(orient([Math.cos(a)*r,Math.sin(a)*r,0],66,-18),orient([Math.cos(a)*306,Math.sin(a)*306,0],66,-18),i%4===0?.8:.34);
  }
  names.forEach((t,i) => {
    const a=i*Math.PI/12,e=element('sp-term','[data-terms]'); e.textContent=t;
    labels.push({p:orient([Math.cos(a)*329,Math.sin(a)*329,0],66,-18),e});
  });
  for(let i=0;i<70;i++) point(sphere(i*137.508,Math.asin(1-2*(i+.5)/70)/DEG,230+(i%7)*10),i%9===0?2:1);
  const shapes=[[[0,0],[-37,-14],[-65,16],[-40,44],[4,31],[28,52]],[[0,0],[28,-39],[64,-17],[45,24],[75,52],[103,34]],[[0,0],[-32,36],[-8,67],[34,43],[70,57],[84,19]],[[0,0],[-37,-31],[-72,-15],[-89,24],[-54,57],[-15,39]]];
  works.forEach((_,i) => {
    const pts=shapes[i%4].map(([x,y])=>sphere(longitudes[i]+x*.16,latitudes[i]+y*.16,WORK_R));
    pts.forEach((p,j)=>{point(p,j?2.5:4,i);if(j)line(pts[j-1],p,.85,i)});
  });

  function project([x,y,z]) {
    const unfold=1-Math.pow(1-entrance,3),fold=1-unfold;
    [x,y,z]=orient([x,y,z],fold*76,fold*-24);
    const a=(rotation-fold*105)*DEG,xx=x*Math.cos(a)+z*Math.sin(a),zz=-x*Math.sin(a)+z*Math.cos(a);
    const [X,Y,Z]=orient([xx,y,zz],-15,-18),k=920/(920-Z);
    return {x:X*k*(1+fold*.3),y:Y*k*(1+fold*.3)+fold*72,k,depth:Math.max(0,Math.min(1,(Z+330)/660))};
  }
  function render() {
    revealLayers.forEach(e=>e.style.opacity=String(Math.min(1,entrance*4)));
    for(const l of lines) {
      const a=project(l.a),b=project(l.b),dx=b.x-a.x,dy=b.y-a.y,depth=(a.depth+b.depth)/2,active=l.owner===selected&&selected>=0;
      l.e.style.transform=`translate(${a.x}px,${a.y}px) rotate(${Math.atan2(dy,dx)}rad) scale(${Math.hypot(dx,dy)},${active?1.25:.65+depth*.65})`;
      l.e.style.opacity=String((.15+.85*depth)*l.weight*(l.owner<0?1:active?1.6:.7));
    }
    for(const s of stars) {
      const p=project(s.p),active=s.owner===selected&&selected>=0;
      s.e.style.transform=`translate(${p.x}px,${p.y}px) scale(${s.size/3*p.k*(active?1.3:1)})`;
      s.e.style.opacity=String((.13+.8*p.depth)*(s.owner<0?.6:active?1:.7));
    }
    for(const l of labels) {
      const p=project(l.p);l.e.style.transform=`translate(${p.x}px,${p.y}px) scale(${p.k})`;l.e.style.opacity=String(.12+.65*p.depth);
    }
    nodes.forEach((b,i)=>{
      const p=project(positions[i]),px=p.x*scale;
      b.style.transform=`translate(${px}px,${p.y*scale}px) scale(${.72+.32*p.k})`;
      b.style.opacity=String(i===selected?1:.4+.6*p.depth);
      b.classList.toggle('west',px>width/2-70||(px<0&&px>-width/2+70));
    });
    const pin=project(pinPosition);
    $('[data-pin]').style.transform=`translate(${pin.x*scale}px,${pin.y*scale}px)`;
    dirty=false;
  }
  function controls() {
    const b=$('[data-spin]');b.disabled=reduced;
    b.textContent=reduced?'Static · 减少动态':selected>=0?'Orbit · 回到自转':paused?'Play · 继续自转':'Pause · 暂停自转';
    b.setAttribute('aria-pressed',String(reduced||paused||selected>=0));
  }
  function select(i,instant=false,sync=true) {
    momentum=0;root.dataset.coasting="false";
    i=Math.max(-1,Math.min(works.length-1,i));
    if(i!==selected) {
      selected=i;root.dataset.selected=String(i);
      nodes.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      indexes.forEach((a,j)=>{if(j===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
      const work=works[i];
      $('[data-meta]').textContent=work?`${String(i+1).padStart(2,'0')} / ${works.length} · ${work.cat}`:`${works.length} PIECES / 创作星图`;
      $('[data-work-link]').textContent=(work?work.title:'探索作品')+' ↗';
      $('[data-work-link]').href=work?work.href:'/work/';
      $('[data-record]').textContent=work?`素材记录 ${work.date} · 星位为艺术化编排`:'星形与空间位置为艺术化编排';
      if(work){const desired=22-longitudes[i];target=desired+360*Math.round((rotation-desired)/360)}else target=rotation;
      controls();dirty=true;
    }
    if(reduced||instant){rotation=target;render()}
    if(sync)scroll.scrollTop=(i+1)*360;
  }
  nodes.forEach((node,i)=>{
    node.addEventListener('click',e=>select(i,e.detail===0),options);
    node.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=true},options);
    node.addEventListener('pointerleave',()=>{hover=false},options);
  });
  root.addEventListener('focusin',e=>{hover=e.target.matches(':focus-visible')},options);
  root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))hover=false},options);
  scroll.addEventListener('scroll',()=>select(Math.round(scroll.scrollTop/360)-1,false,false),{...options,passive:true});
  scroll.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const keys=['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End'];if(!keys.includes(e.key))return;
    e.preventDefault();select(e.key==='Home'?-1:e.key==='End'?works.length-1:selected+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1),true);
  },options);
  $('[data-prev]').addEventListener('click',e=>select(selected<=0?works.length-1:selected-1,e.detail===0),options);
  $('[data-next]').addEventListener('click',e=>select(selected>=works.length-1?0:selected+1,e.detail===0),options);
  $('[data-home]').addEventListener('click',e=>{paused=false;hover=false;select(-1,e.detail===0);controls()},options);
  $('[data-spin]').addEventListener('click',()=>{if(selected>=0){paused=false;select(-1)}else paused=!paused;momentum=0;hover=false;controls()},options);
  $('[data-pin]').addEventListener('click',()=>window.dsFound?.('pin'),options);
  // Explicit per-widget reduced motion control also supports previewing the static state.
  const motionButton=document.createElement('button');motionButton.type='button';motionButton.className='sp-motion';
  motionButton.style.cssText='background:none;border:0;color:inherit;font:inherit;cursor:pointer;min-height:28px';
  $('.sp-time').append(motionButton);
  function motion(){reduced=media.matches||forced;if(reduced){momentum=0;finishEntrance()}root.dataset.reduced=String(reduced);motionButton.textContent=media.matches?'系统静态':forced?'Motion off · 动态关':'Motion on · 动态开';motionButton.disabled=media.matches;motionButton.setAttribute('aria-pressed',String(reduced));controls();rotation=target;dirty=true;render()}
  motionButton.addEventListener('click',()=>{forced=!forced;motion()},options);media.addEventListener('change',motion,options);
  function clock() {
    const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
    const iso=`${p.year}-${p.month}-${p.day}`;if(iso===day)return;day=iso;
    let index=18;for(const[d,i]of dates2026)if(d<=Number(p.month)*100+Number(p.day))index=i;
    const valid=p.year==='2026',name=valid?names[index]:'待更新',deg=valid?String(index*15):'—';
    root.dataset.liveTerm=name;root.dataset.liveDeg=deg;
    $('[data-current-term]').textContent=name;$('[data-current-date]').textContent=iso.replaceAll('-','.');$('[data-current-date]').dateTime=iso;
    document.querySelectorAll('[data-term]').forEach(e=>e.textContent=name);
    document.querySelectorAll('[data-deg]').forEach(e=>e.textContent=deg+(valid?'°':''));
    window.dispatchEvent(new CustomEvent('dial:today',{detail:{name,deg}}));
  }
  function resize(){width=stage.clientWidth;scale=Math.min(width/810,stage.clientHeight/820,1);root.dataset.dense=String(scale<0.5);$('[data-volume]').style.transform=`translate(-50%,-50%) scale(${scale})`;$('.sp-runway').style.height=`calc(100% + ${works.length*360}px)`;dirty=true;render()}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;dirty=true;if(e.intersectionRatio>=.32)revealStarted=true},{threshold:[0,.05,.32]});observer.observe(stage);
  const start=()=>{ready=true;root.dataset.ready='true';dirty=true};
  document.addEventListener('ds:preloaded',start,options);
  const pre=document.querySelector('[data-preloader]');
  if(reduced||!pre||pre.classList.contains('is-done')||getComputedStyle(pre).display==='none')start();
  clock();resize();motion();
  let clockAt=0;
  return {
    move,
    frame(now){
      if(!entered&&ready&&!document.hidden){const r=stage.getBoundingClientRect();if(r.top<innerHeight*.72&&r.bottom>0){revealStarted=true;visible=true}}
      if(document.hidden||!visible||!ready){last=0;momentum=0;return}
      if(now-clockAt>1000){clock();clockAt=now}
      const dt=Math.min((now-(last||now-16))/1000,.045);last=now;
      if(!entered&&revealStarted){entrance=Math.min(1,entrance+dt/.68);dirty=true;if(entrance===1)finishEntrance()}
      const spinning=entered&&!drag&&selected<0&&!paused&&!hover&&!reduced;
      if(spinning){
        if(Math.abs(momentum)>5){momentum*=Math.exp(-dt*2.4);target+=dt*momentum;rotation=target;dirty=true}
        else {momentum=0;target+=dt*5*direction;rotation=target;dirty=true;root.dataset.coasting='false'}
      }
      if(reduced)rotation=target;else if(Math.abs(target-rotation)>.025){rotation+=(target-rotation)*(1-Math.exp(-dt*9));dirty=true}else if(rotation!==target){rotation=target;dirty=true}
      if(dirty||spinning)render();
    },
    destroy(){controller.abort();resizeObserver.disconnect();observer.disconnect()}
  };
}

export function initStarPlates(){
  document.querySelectorAll('[data-starplate]').forEach(root=>{if(!instances.has(root))instances.set(root,mount(root))});
}
export function updateStarPlates(now){for(const instance of instances.values())instance.frame(now)}
export function destroyStarPlates(){for(const instance of instances.values())instance.destroy();instances.clear()}

export function moveStarPlates(event){for(const instance of instances.values())instance.move(event)}
