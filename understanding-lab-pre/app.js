const main=document.querySelector('main');
const audience=new URLSearchParams(location.search).get('mode')==='audience';
document.body.classList.add(audience ? 'audience' : 'presentation');
function fitSlide(viewport) {
  const content = viewport.firstElementChild;
  content.style.removeProperty('zoom');
  if (viewport.scrollHeight <= viewport.clientHeight + 1) return;

  // Most slides fit at their CSS font sizes. Adjust dense or expanded
  // content only when its reflowed layout exceeds the available height.
  let fits = 0;
  let overflows = 1;
  for (let i = 0; i < 9; i++) {
    const size = (fits + overflows) / 2;
    content.style.zoom = size;
    if (viewport.scrollHeight <= viewport.clientHeight + 1) fits = size;
    else overflows = size;
  }
  content.style.zoom = fits || 0.002;
}

const slideObserver = audience ? null : new ResizeObserver(([entry]) => fitSlide(entry.target));

function arrangeSlide() {
  const navigation = main.querySelector('.lecture-nav');
  navigation?.remove();
  const viewport = document.createElement('div');
  viewport.className = 'slide-viewport';
  viewport.addEventListener('toggle', () => fitSlide(viewport), true);
  const content = document.createElement('div');
  content.className = 'slide-content';
  content.append(...main.childNodes);
  viewport.append(content);
  main.append(viewport);
  if (navigation?.querySelector('.appendix-skip')) {
    navigation.firstElementChild.remove();
    navigation.lastElementChild.remove();
    main.append(navigation);
  }
  slideObserver.disconnect();
  slideObserver.observe(viewport);
  fitSlide(viewport);
}
const state={screen:0,prediction:null,answers:[null,null],detail:false,calibration:0,resultTabs:{}};
const questions=[{title:'连续掷两次公平的六面骰子，至少出现一次 6 的概率是多少？',options:['1/6','1/3','11/36','25/36'],correct:2,explain:'一次没有出现 6 的概率是 5/6，两次都没有出现 6 的概率是 25/36。因此，至少出现一次 6 的概率为 1 − 25/36 = 11/36。'},{title:'连续抛三次公平硬币，至少出现一次正面的概率是多少？',options:['1/2','3/4','7/8','1'],correct:2,explain:'三次都没有出现正面，即三次均为反面，概率为 1/2 × 1/2 × 1/2 = 1/8。因此，至少出现一次正面的概率为 1 − 1/8 = 7/8。'}];
const button=(text,action,cls='primary',disabled=false)=>`<button class="${cls}" data-action="${action}" ${disabled?'disabled':''}>${text}</button>`;
function chapterOf(n) {
  if (resultSlides.includes(n)) return resultSection(n);
  if (theorySlides.includes(n)) return n === 7 || n === 12 ? n : 8;
  return n === 5 ? 5 : 0;
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const lectureOrder = [0,5,...theorySlides,...resultSlides];
const arrowButtons = [...document.querySelectorAll('.slide-arrows [data-turn]')];
const variantSelector = 'button[data-result-tab], button[data-calibration]';

function activeVariant(screen) {
  return screen===monitoringOverviewSlide ? state.calibration : (state.resultTabs[screen] ?? 0);
}

function setVariant(screen,index) {
  if (screen===monitoringOverviewSlide) state.calibration=index;
  else state.resultTabs[screen]=index;
}

function lastVariant(screen) {
  if (screen===monitoringOverviewSlide) return calibrationExamples.length-1;
  if (!resultSlides.includes(screen)) return 0;
  const template = document.createElement('template');
  template.innerHTML = resultSlide(screen,0);
  return Math.max(0,template.content.querySelectorAll(variantSelector).length-1);
}

function turnTarget(direction) {
  const {screen} = state;
  const page = lectureOrder.indexOf(screen);
  if (page<0) return null;
  const variant = activeVariant(screen)+direction;
  const options = main.querySelectorAll(variantSelector);
  if (options[variant]) return {variant};
  const slide = lectureOrder[page+direction];
  return slide===undefined ? null : {slide};
}

function turnPage(direction) {
  const target = turnTarget(direction);
  if (!target) return;
  if (target.variant!==undefined) selectVariant(target.variant);
  else {
    setVariant(target.slide,direction<0 ? lastVariant(target.slide) : 0);
    go(target.slide);
  }
}

function animateEvidenceEntry(content) {
  for (const table of content.querySelectorAll('.result-table table')) {
    const stagger = Math.min(115,950/Math.max(1,table.rows.length-1));
    Array.from(table.rows).forEach((row,index)=>{
      row.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],
        {delay:index*stagger,duration:230,fill:'backwards',easing:'ease-out'});
    });
  }

  const pies = [...content.querySelectorAll('.survey-pie')];
  if (!pies.length) return;
  const setSweep = angle => {
    for (const pie of pies) {
      pie.style.maskImage = `conic-gradient(from 0deg, #000 0deg ${angle}deg, transparent ${angle}deg 360deg)`;
    }
  };
  const started = performance.now();
  const duration = 900;
  function sweep(now) {
    if (!content.isConnected) return;
    const progress = (now-started)/duration;
    if (progress>=1) {
      for (const pie of pies) pie.style.removeProperty('mask-image');
      return;
    }
    setSweep(360*Math.max(0,progress));
    requestAnimationFrame(sweep);
  }
  setSweep(0);
  requestAnimationFrame(sweep);
}

function go(n) {
  const previous = state.screen;
  const subtitle = main.querySelector('.eyebrow')?.textContent.trim();
  state.screen = n;
  render();
  if (!audience && n!==previous && !reducedMotion.matches) {
    const content = main.querySelector('.slide-content');
    content.dataset.evidenceEntry = '';
    animateEvidenceEntry(content);
    if (subtitle!==main.querySelector('.eyebrow')?.textContent.trim()) {
      const forward = lectureOrder.indexOf(n)>=lectureOrder.indexOf(previous);
      content.animate(
        [{opacity:.7,transform:forward?'translateX(8px)':'translateX(-8px)'},{opacity:1,transform:'none'}],
        {duration:180,easing:'ease-out'}
      );
    }
  }
  main.focus({preventScroll:true});
  window.scrollTo(0,0);
}

function chartBars(chart) {
  return [...chart.querySelectorAll('.bar-row, .monitoring-bar')].map(row => [
    row.firstElementChild.textContent,
    row.querySelector('.bar-track > span, .monitoring-track > span')
  ]);
}

function selectVariant(index, focusButton = false) {
  const screen = state.screen;
  if (activeVariant(screen)===index) return;
  const chartSelector = '.sorted-bars, .monitoring-example';
  const oldChart = main.querySelector(chartSelector);
  const oldWidths = new Map(oldChart ? chartBars(oldChart).map(([label,bar])=>[label,bar.style.width]) : []);
  const changedContent = '.theme-panel blockquote, .sample-stats table :is(th,td)';
  const oldText = [...main.querySelectorAll(changedContent)].map(element=>element.textContent.trim());
  setVariant(screen,index);
  render();
  if (focusButton) {
    main.querySelectorAll(variantSelector)[index].focus({preventScroll:true});
  }
  if (reducedMotion.matches) return;
  const chart = main.querySelector(chartSelector);
  if (chart && oldChart) {
    const sameScale = oldChart.dataset.scale===chart.dataset.scale;
    for (const [label,bar] of chartBars(chart)) {
      const previous = oldWidths.get(label);
      if (previous===bar.style.width) continue;
      const frames = sameScale && previous ? [{width:previous},{width:bar.style.width}] : [{opacity:.45},{opacity:1}];
      bar.animate(frames,{duration:240,easing:'cubic-bezier(.2,.6,.25,1)'});
    }
  } else {
    main.querySelectorAll(changedContent).forEach((element,i)=>{
      if (element.textContent.trim()!==oldText[i]) {
        element.animate([{opacity:.65},{opacity:1}],{duration:160,easing:'ease-out'});
      }
    });
  }
}

function updatePresentationNavigation() {
  const position = Math.max(0,lectureOrder.indexOf(state.screen));
  document.querySelector('header').style.setProperty('--deck-progress',((position+1)/lectureOrder.length*100)+'%');
  for (const button of document.querySelectorAll('header nav [data-go]')) {
    const active = Number(button.dataset.go)===chapterOf(state.screen);
    button.classList.toggle('active',active);
    if (active) button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  }
  for (const button of arrowButtons) button.disabled = !turnTarget(Number(button.dataset.turn));
}

function render(){let n=state.screen;main.classList.toggle('lecture-main',n>=7);const active=n===0?0:n===5?5:n===7?7:n>=8&&n<=11?8:n===12?12:n>=13?resultSection(n):-1;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',Number(b.dataset.go)===active));document.querySelector('#steps').innerHTML=n>=13?`<span class="lecture-position">${resultSlides.indexOf(n)+1} / ${resultSlides.length} · ${resultTitles[resultSection(n)]}</span>`:n>=7?`<span class="lecture-position">${theorySlides.indexOf(n)+1} / ${theorySlides.length} · 文献与理论</span>`:Array.from({length:6},(_,i)=>`<span class="${i===n?'on':''}"></span>`).join('');
if(n===0)main.innerHTML=`<div class="hero"><section><p class="eyebrow">A small test of understanding</p><h1>我以为，<br>我<em>会了。</em></h1><p class="lede">看完一段清楚的解释，我们常常觉得自己懂了。<br>把解释收起来，再试一次呢。</p>${audience?button('先来试一试','start'):button('开始汇报','research')}${!audience?'<div class="demo-link"><button class="quiet" data-action="start">大屏演示小游戏</button></div>':''}<p class="meta">约 3–5 分钟 · 两道小题 · 无需登录</p></section><div class="art" aria-hidden="true"><div class="orbit"></div><div class="sheet back"><small>阅读解释时</small><strong>嗯，我懂了。</strong><span class="fake-line"></span><span class="fake-line short"></span></div><div class="sheet front"><small>独立作答时</small><strong>…</strong><span class="fake-line short"></span></div><div class="art-caption">THE FEELING OF KNOWING</div></div></div>`;
if(n===0 && !audience){const art=main.querySelector('.art');art.classList.add('qr-art');art.removeAttribute('aria-hidden');art.innerHTML=`<div class="scan-card"><p class="eyebrow">课堂开场 · 扫码参与</p><img src="experiment-qr.png" alt="扫码进入开场互动" width="280" height="280"><h3>你觉得，自己学会了吗？</h3><p>用手机独立完成两道小题<br>无需登录 · 约 3–5 分钟</p><a class="audience-link" href="?mode=audience" target="_blank" rel="noopener">在新页面打开观众入口</a></div>`;}
if(n===1)main.innerHTML=`<section class="section-head"><p class="eyebrow">先看一段讲解</p><h2>“至少一次”，怎么算？</h2><p>按自己的节奏阅读。看懂后，收起这段解释。</p></section><div class="workspace"><article class="paper"><span class="pill">预设 AI 讲解 · 演示材料</span><h3>连续抛两次公平硬币，至少一次正面的概率。</h3><p>把两次抛掷看作相互独立的事件。“至少一次正面”的反面，是“两次都没有正面”，也就是两次都是反面。</p><p>每次反面的概率是 1/2，两次都是反面的概率是 1/2 × 1/2 = 1/4。从所有可能中减去它，就得到答案。</p><div class="formula">至少一次正面<br>= 1 − 两次都是反面 = 3/4</div></article><aside class="aside"><div class="rule"></div><h3>一种可以复用的思路</h3>先计算“一次都没有”的概率，<br>再用 1 减去它。<p>接下来，你会独立完成两道新题。<br>讲解会暂时收起。</p></aside></div><div class="actions">${button('看懂了，收起讲解','predict')}${button('返回开场','home','secondary')}</div>`;
if(n===2)main.innerHTML=`<section class="section-head"><p class="eyebrow">作答之前，先做一个预测</p><h2>接下来两题，你能答对几题？</h2><p>凭刚刚的理解作判断。这个预测会在答题后与你的实际表现放在一起。</p></section><div class="prediction"><div class="choices" role="group" aria-label="预测正确题数">${[0,1,2].map(v=>`<button class="choice ${state.prediction===v?'selected':''}" aria-pressed="${state.prediction===v}" data-predict="${v}"><strong>${v} 题</strong><span>${['还没有把握','大概掌握了','可以独立完成'][v]}</span></button>`).join('')}</div><div class="actions">${button('确定，开始答题','test','primary',state.prediction===null)}${button('再读一遍讲解','read','secondary')}</div><p class="note">选择只保留在当前页面中，不上传或收集个人信息。</p></div>`;
if(n===3){const i=state.answers[0]===null?0:1;main.innerHTML=`<section class="section-head"><p class="eyebrow">独立作答 · 第 ${i+1} 题，共 2 题</p><h2>${questions[i].title}</h2><p>每次投掷相互独立。请选择一个答案。</p></section><div class="question"><div class="options">${questions[i].options.map((v,j)=>`<button class="option" data-answer="${j}" data-question="${i}"><small>${'ABCD'[j]}</small>${v}</button>`).join('')}</div><p class="note">${i===0?'选定后进入下一题，两题完成后一起揭晓。':'选定后揭晓结果。'}</p></div>`}
if(n===4){const score=state.answers.filter((a,i)=>a===questions[i].correct).length;const diff=state.prediction-score;let feedback=diff>0?`你预测答对 ${state.prediction} 题，实际答对 ${score} 题。这次预测高出了 ${diff} 题。刚刚的理解感，可能需要一次独立应用来检验。`:diff<0?`你预测答对 ${state.prediction} 题，实际答对 ${score} 题。这次表现比你的预测更好。我们对自己的判断，也可能偏低。`:'这一次，你的预测与实际表现一致。独立作答，为刚刚的理解感提供了一个检验。';main.innerHTML=`<section class="section-head"><p class="eyebrow">把感觉与表现，放在一起</p><h2>${diff>0?'这一次，你高估了自己的表现。':diff<0?'这一次，你比想象中做得更好。':'这一次，你判断得很准。'}</h2></section><div class="result-grid"><div class="stat"><label>作答前的预测</label><strong>${state.prediction}<span> / 2 题</span></strong></div><div class="stat purple"><label>独立作答的结果</label><strong>${score}<span> / 2 题</span></strong></div></div><p class="feedback">${feedback}</p><div><button class="detail-toggle" data-action="detail" aria-expanded="${state.detail}">${state.detail?'收起':'查看'}答案与解析</button></div>${state.detail?`<div class="answer-detail">${questions.map((q,i)=>`<strong>第 ${i+1} 题 · ${state.answers[i]===q.correct?'答对了':'答错了'}</strong><p>你的答案 ${q.options[state.answers[i]]}，正确答案 ${q.options[q.correct]}。<br>${q.explain}</p>`).join('')}</div>`:''}<div class="actions">${audience?button('完成体验','done'):button('从这次体验，进入研究','research')}</div><p class="note">这是课堂演示，只有两题；单次结果不能说明长期学习效果，也不能据此判断 AI 的作用。</p>`}
if(n===6)main.innerHTML=`<section class="research"><p class="eyebrow">体验完成</p><h2>刚刚，你是怎样判断<br>自己已经学会的？</h2><p class="lede">请回到课堂，一起讨论刚才的体验。可以记下自己的预测和答题结果，分享时再回看。</p><p class="note">本次选择仅保留在当前页面，刷新后会清空。结果没有上传，也未加入正式研究数据。</p><div class="actions">${button('回看我的结果','results','secondary')}</div></section>`;
if(n===5)main.innerHTML=`<section class="research"><p class="eyebrow">我以为我会了 · AI 辅助学习中的理解幻觉</p><h2>先看 AI 解释，还是先自己想？</h2><p class="lede">同样看一份 AI 解释，学习顺序会影响我们判断自己学会了多少吗？</p><div class="comparison"><div><small>解释优先</small><p>先看 AI 的完整解释，<br>再尝试独立练习。</p></div><div><small>思考优先</small><p>先尝试独立思考，<br>再看 AI 的完整解释。</p></div></div><p class="feedback">接下来，我们将通过问卷、交叉实验与访谈，考察学习者的主观理解感、表现预测与即时知识应用之间的关系。</p><p class="note">开场互动演示的是“预测与表现的比较”。AI 介入时机的作用，需要由后续正式实验检验。</p><div class="actions">${button('看看已有研究','literature')}${button('返回开场','home','secondary')}</div></section>`;
if(n>=7 && n<=12)main.innerHTML=lectureSlide(n,state.calibration);
if(resultSlides.includes(n))main.innerHTML=resultSlide(n,state.resultTabs[n]??0);
if(!audience){
  arrangeSlide();
  updatePresentationNavigation();
}
}
main.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.matches(variantSelector)){selectVariant(Number(b.dataset.resultTab??b.dataset.calibration),true);return}if(b.dataset.slide!==undefined){go(Number(b.dataset.slide));return}if(b.dataset.predict!==undefined){state.prediction=Number(b.dataset.predict);render();return}if(b.dataset.answer!==undefined){const i=Number(b.dataset.question);state.answers[i]=Number(b.dataset.answer);go(i===0?3:4);return}switch(b.dataset.action){case'start':case'read':go(1);break;case'home':go(0);break;case'predict':go(2);break;case'test':if(state.prediction!==null){state.answers=[null,null];go(3)}break;case'detail':state.detail=!state.detail;render();break;case'research':go(5);break;case'literature':go(7);break;case'done':go(6);break;case'results':go(4);break;case'restart':reset();break}});
function reset(){state.prediction=null;state.answers=[null,null];state.detail=false;state.calibration=0;state.resultTabs={};go(0)}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{const n=Number(b.dataset.go);go(n)}));document.querySelector('#brand').onclick=e=>{e.preventDefault();go(0)};
const dialog=document.querySelector('dialog');document.querySelector('#reset').onclick=()=>dialog.showModal();document.querySelector('#cancelReset').onclick=()=>dialog.close();document.querySelector('#confirmReset').onclick=()=>{dialog.close();reset()};
const presentButton = document.querySelector('#present');
const nativeScreen = () => document.fullscreenElement || document.webkitFullscreenElement;
function syncPresentationButton() {
  const active = Boolean(nativeScreen()) || document.body.classList.contains('window-presentation');
  presentButton.textContent = active ? '退出全屏' : '全屏演示';
  presentButton.setAttribute('aria-pressed', String(active));
}
presentButton.onclick = async () => {
  const root = document.documentElement;
  if (nativeScreen()) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    await exit?.call(document);
  } else if (document.body.classList.contains('window-presentation')) {
    document.body.classList.remove('window-presentation');
  } else {
    const enter = root.requestFullscreen || root.webkitRequestFullscreen;
    try {
      if (enter) await enter.call(root);
      else document.body.classList.add('window-presentation');
    } catch {
      document.body.classList.add('window-presentation');
    }
  }
  syncPresentationButton();
};
document.addEventListener('fullscreenchange', syncPresentationButton);
document.addEventListener('webkitfullscreenchange', syncPresentationButton);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('window-presentation')) {
    document.body.classList.remove('window-presentation');
    syncPresentationButton();
  }
});
syncPresentationButton();
render();

if (!audience) document.fonts?.ready.then(() => fitSlide(main.querySelector('.slide-viewport')));
for (const button of arrowButtons) button.onclick = () => turnPage(Number(button.dataset.turn));
document.addEventListener('keydown',event=>{
  if (audience || document.querySelector('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
      || (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable]'))) return;
  if (event.key!=='ArrowLeft' && event.key!=='ArrowRight') return;
  const direction = event.key==='ArrowLeft' ? -1 : 1;
  if (!turnTarget(direction)) return;
  event.preventDefault();
  turnPage(direction);
});
