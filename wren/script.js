const find = selector => document.querySelector(selector);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const menu = find('#menu');
const compact = matchMedia('(max-width:740px)');
document.body.classList.add('js');
function resetMenu(){
  menu.hidden = !compact.matches;
  menu.setAttribute('aria-expanded','false');
  find('#nav').classList.remove('open');
}
resetMenu();
compact.onchange = resetMenu;
menu.onclick = () => menu.setAttribute('aria-expanded',find('#nav').classList.toggle('open'));
find('#nav').onclick = resetMenu;
document.addEventListener('keydown', event => {
  if(event.key==='Escape' && find('#nav').classList.contains('open')){
    resetMenu();
    menu.focus();
  }
});
const replay = find('#replay');
if(replay){
  const skip = find('#skip');
  const explicit = new URLSearchParams(location.search).get('intro') === '1';
  const atHome = !location.hash || location.hash === '#home';
  let seen = false;
  let timer;
  try { seen = sessionStorage.getItem('viewed') === 'yes'; } catch {}
  function finish(){
    clearTimeout(timer);
    document.body.classList.remove('opening');

    replay.hidden = false;
    if(document.activeElement===skip) replay.focus({preventScroll:true});
    skip.hidden = true;
  }
  function start(){
    clearTimeout(timer);
    document.body.classList.add('opening');

    skip.hidden = false;
    if(document.activeElement===replay) skip.focus({preventScroll:true});
    replay.hidden = true;
    timer = setTimeout(finish, 2800);
    try { sessionStorage.setItem('viewed','yes'); } catch {}
  }
  function playWhenVisible(){
    if(document.hidden) return;
    document.removeEventListener('visibilitychange',playWhenVisible);
    if(explicit || !motion.matches) start();
  }
  replay.onkeydown = event => {
    if(event.key===' '){event.preventDefault();replay.click()}
  };
  replay.onclick = event => {
    event.preventDefault();
    window.scrollTo(0,0);
    start();
  };
  skip.onclick = finish;
  motion.addEventListener('change',finish);
  finish();
  if(atHome && (explicit || (!seen && !motion.matches))){
    document.addEventListener('visibilitychange',playWhenVisible);
    playWhenVisible();
  }
}
let directory;
const list = find('#work-list');
if(list){
  const filters = document.querySelectorAll('[data-filter]');
  const more=find('#more-works');
  function filterBy(category,expanded=false){
    let count=0;
    list.classList.toggle('cinema',category==='AI 影像实验' && !!list.querySelector('video'));
    for(const button of filters) button.setAttribute('aria-pressed',button.dataset.filter===category);
    for(const card of list.children){
      card.hidden = category!=='全部' && card.dataset.category!==category;
      if(more && category==='全部' && !expanded && count>=6) card.hidden=true;
      if(!card.hidden) count++;
      else card.querySelector('video')?.pause();
    }
    if(more) more.hidden=category!=='全部'||expanded||list.children.length<=6;
    else find('#empty').hidden = count>0;
    directory?.(category);
    list.classList.remove('filtered');
    void list.offsetWidth;
    list.classList.add('filtered');
  }
  for(const button of filters) button.onclick=()=>{
    const category=button.dataset.filter;
    if(!more) history.replaceState(null,'',category==='AI 影像实验'?'#ai':category==='视频作品'?'#videos':category==='设计作品'?'#design':location.pathname);
    filterBy(category);
  };
  if(more){
    filterBy('全部');
    more.onclick=()=>{filterBy('全部',true);list.children[6].querySelector('a').focus({preventScroll:true})};
  }
  if(location.hash==='#videos') filterBy('视频作品');
  if(location.hash==='#ai') filterBy('AI 影像实验');
}
const videos=document.querySelectorAll('video:not(.recap)');
for(const video of videos){
  if(matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0){
    const frame=document.createElement('div');
    frame.className='touch-preview';
    const button=document.createElement('button');
    const sync=()=>{
      button.textContent=video.paused?'播放':'暂停';
      button.setAttribute('aria-label',button.textContent+' '+video.getAttribute('aria-label'));
    };
    video.controls=false;
    video.before(frame);
    frame.append(video,button);
    button.onclick=()=>{
      if(video.paused) video.play().catch(()=>{button.textContent='重试'});
      else video.pause();
    };
    video.addEventListener('play',sync);
    video.addEventListener('pause',sync);
    sync();
  }
  const still=document.createElement('img');
  still.alt='';
  still.src=video.poster;
  still.className='clip-still';
  const wrap=document.createElement('div');
  wrap.className='clip-frame';
  video.before(wrap);
  wrap.append(video,still);
  video.addEventListener('playing',()=>still.hidden=true);
  video.addEventListener('pause',()=>still.hidden=video.ended);
  video.onplay=()=>videos.forEach(other=>{if(other!==video)other.pause()});
  video.onpointerenter=event=>{
    if(event.pointerType==='mouse' && !motion.matches){
      video.muted=true;
      video.play().catch(()=>{});
    }
  };
  video.onpointerleave=event=>{if(event.pointerType==='mouse')video.pause()};
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)video.pause()}).observe(video);
}
if(!motion.matches && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('reveal');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.study,.timeline .row').forEach(el=>observer.observe(el));
}
const viewer = document.querySelector('#viewer');
if (viewer) {
  let photos = [];
  let current = 0;
  let startX;
  const large = viewer.querySelector('#large');
  function show(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    large.src = photo.dataset.photo;
    large.alt = photo.querySelector('img').alt;
    viewer.querySelector('#caption').textContent = (current + 1) + ' / ' + photos.length;
  }
  document.querySelectorAll('[data-photo]').forEach(button => {
    button.addEventListener('click', () => {
      photos = Array.from(button.closest('.album').querySelectorAll('[data-photo]'));
      show(photos.indexOf(button));
      viewer.showModal();
    });
  });
  viewer.setAttribute('aria-label', '摄影作品大图');
  viewer.querySelector('#close').onclick = () => viewer.close();
  viewer.querySelector('#prev').onclick = () => show(current - 1);
  viewer.querySelector('#next').onclick = () => show(current + 1);
  viewer.onkeydown = event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  };
  large.ontouchstart = event => { startX = event.changedTouches[0].clientX; };
  large.ontouchend = event => {
    const distance = event.changedTouches[0].clientX - startX;
    if (Math.abs(distance) > 45) show(current + (distance < 0 ? 1 : -1));
  };
}
for(const album of document.querySelectorAll('.album')){
  album.ontoggle=()=>album.querySelector('.toggle').textContent=album.open?'收起':'展开';
}
if(list&&!find('#more-works')){
 const items=[...list.children], rail=document.createElement('div');
 rail.className='rail';list.after(rail);list.classList.add('showcase');
 const buttons=items.map((card,i)=>{
   const btn=document.createElement('button'), title=card.querySelector('h3').innerText||card.querySelector('h3').textContent;
   const thumb=document.createElement('img');
   thumb.src=card.querySelector('video')?.poster||card.querySelector('img').src;thumb.alt='';
   btn.append(thumb,title);rail.append(btn);
   function pick(){
    items.forEach((el,j)=>{
     el.hidden=i!==j;buttons[j].setAttribute('aria-pressed',String(i===j));
     if(i!==j) el.querySelector('video')?.pause();
    });
   }
   btn.onclick=btn.onfocus=pick;
   btn.onpointerenter=e=>{if(e.pointerType==='mouse')pick()};
   if(card.querySelector('video')){
    let a=card.querySelector('a');a.append('查看详情 →');
   }
   return btn
 });
 directory=category=>{
   buttons.forEach((b,i)=>b.hidden=category!=='全部'&&items[i].dataset.category!==category);
   rail.scrollLeft=0;buttons.find(b=>!b.hidden)?.click()
 };
 if(location.hash==='#design')find('[data-filter="设计作品"]').click();
 else directory(find('[data-filter][aria-pressed=true]').dataset.filter)
}
const paper=find('.detail:has(.diagram)')||find('main>section.wrap:only-child:has(.study)');
if(paper){
 const toc=document.createElement('aside');paper.before(toc);paper.parentElement.classList.add('reader');
 const chapters=[...paper.querySelectorAll('h2,h3')];
 chapters.forEach((h,i)=>{h.id='part-'+i;let a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent;toc.append(a)});
 function sync(){
 let i=Math.max(0,chapters.findLastIndex(h=>h.getBoundingClientRect().top<innerHeight*.35));
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)i=chapters.length-1;
 [...toc.children].forEach((a,j)=>a.setAttribute('aria-current',i===j?'location':'false'))
 }
 addEventListener('scroll',sync,{passive:true});sync();
}
