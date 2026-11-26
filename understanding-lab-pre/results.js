const experimentDesignSlide = 15.3;
const experimentLogicSlide = 15.6;
const mainResultSlides = [13,14,15,experimentDesignSlide,experimentLogicSlide,16,17,18,19,20,21,22,23,24];
const mainResultSection = (n) => n <= 14 ? 13 : n <= 18 ? 15 : n <= 20 ? 19 : n === 21 ? 21 : 22;
const resultTitles = {13:'问卷',15:'实验',19:'访谈',21:'综合讨论',22:'研究总结'};
const details = (title, body) => `<details class="supplement"><summary>${title}</summary><div>${body}</div></details>`;
const escapeTableText = (value) => value.replace(/[&<>"]/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'
}[char]));
const resultTable = (head, rows) => {
  const alpha = head.indexOf('α系数');
  const numeric = head.map((_,i)=>i>0 && rows.some(row=>row[i]) && rows.every(row=>
    !row[i] || /^[<>≤≥]?[+−-]?(?:\d+(?:\.\d+)?|\.\d+)[%*]*$/.test(row[i])));
  const align = (i) => numeric[i] ? ' class="table-number"' : '';
  const headers = head.map((cell,i)=>`<th scope="col"${align(i)}>${escapeTableText(cell)}</th>`).join('');
  const groups = [];
  for (const row of rows) {
    const previous = groups.at(-1);
    if (previous && (alpha<0 || (previous[0][0]===row[0] && previous[0][alpha]===row[alpha]))) previous.push(row);
    else groups.push([row]);
  }
  const body = groups.map(group=>`<tbody>${group.map((row,index)=>{
    const cells = row.map((cell,i)=>{
      const value = escapeTableText(cell);
      if (alpha>=0 && (i===0 || i===alpha)) {
        if (index>0) return '';
        return i===0 ? `<th scope="rowgroup" rowspan="${group.length}">${value}</th>`
          : `<td${align(i)} rowspan="${group.length}">${value}</td>`;
      }
      return i===0 || (alpha>=0 && i===1) ? `<th scope="row">${value}</th>` : `<td${align(i)}>${value}</td>`;
    }).join('');
    return `<tr>${cells}</tr>`;
  }).join('')}</tbody>`).join('');
  return `<div class="result-table${alpha>=0?' grouped-table':''}" tabindex="0" role="region" aria-label="数据表"><table><thead><tr>${headers}</tr></thead>${body}</table></div>`;
};
const besideEvidence = (evidence, explanation, type = 'chart') =>
  `<div class="evidence-pair evidence-pair--${type}"><div class="evidence-pair-content">${evidence}</div>${explanation}</div>`;
const explainedTable = (table, reading, interpretation = '') =>
  besideEvidence(table, chartExplanation([reading,interpretation],'读表提示'),'table');
const finding = (body) => `<div class="takeaway">${body}</div>`;
const resultNav = (n) => {
  const i = resultSlides.indexOf(n);
  const previous = resultSlides[i-1] ?? 12;
  const next = resultSlides[i+1] ?? 0;
  const attachment = appendixById.get(n);
  const nextMain = attachment ? mainResultSlides[mainResultSlides.indexOf(attachment.owner)+1] : undefined;
  const skip = nextMain && next!==nextMain ? `<button class="quiet appendix-skip" data-slide="${nextMain}">跳到下一正文</button>` : '';
  const label = n===resultEnd ? '返回开场' : next===22 ? '进入研究总结' : '下一页';
  return `<div class="lecture-nav"><button class="secondary" data-slide="${previous}">上一页</button><span>${i+1} / ${resultSlides.length}</span>${skip}<button class="primary" data-slide="${next}">${label}</button></div>`;
};
const tabs = (group, labels, active) => `<div class="case-controls result-tabs" role="group" aria-label="${group}">${labels.map((label,i)=>`<button data-result-tab="${i}" aria-pressed="${i===active}" class="${i===active?'selected':''}">${label}</button>`).join('')}</div>`;
const bars = (rows, max, percentageAxis = false, scale = String(max)) => {
  const label = percentageAxis ? ' chart-percent' : '';
  const ticks = max===7 ? [0,7] : [0,max/4,max/2,max*3/4,max];
  const axis = `<div class="bar-axis"><div>${ticks.map(n=>`<span style="left:${n/max*100}%">${n}${percentageAxis?'%':''}</span>`).join('')}</div></div>`;
  const items = rows.map(([name,value,display],i)=>({name,value,display,i}));
  items.sort((a,b)=>b.value-a.value);
  return `<div class="results-bars sorted-bars${label}" data-scale="${scale}">${axis}${items.map(({name,value,display,i})=>`
    <div class="bar-row ${!percentageAxis && i%2 ? 'actual' : ''}">
      <span class="bar-label">${name}</span><div class="bar-track" aria-hidden="true"><span style="width:${Math.min(100,Math.max(0,value/max*100))}%"></span></div><strong>${display}</strong>
    </div>`).join('')}</div>`;
};
const correlations = [
  [['加工流畅性与主观理解感',.645,'r = 0.645'],['主观理解感与自主检验',.526,'r = 0.526'],['加工流畅性与自主检验',.450,'r = 0.450']],
  [['加工流畅性与主观理解感',.554,'r = 0.554'],['主观理解感与自主检验',.423,'r = 0.423'],['加工流畅性与自主检验',.331,'r = 0.331']]
];
const metrics = [
  {name:'实际成绩',values:[1.04,1.04],max:2,unit:'题',p:'1.000',note:'两种顺序的平均成绩都是 1.04 / 2 题。'},
  {name:'预测偏差',values:[.11,.18],max:2,unit:'题',p:'0.713',note:'预测减实际，正值表示高估。解释优先比思考优先平均低 0.07 题，95% CI [−0.47, 0.32]，主假设未获支持。'},
  {name:'绝对误差',values:[.54,.82],max:2,unit:'题',p:'0.043',note:'只看预测离实际有多远。解释优先的误差较小，配对平均差为 −0.29 题。次要指标的 p 值未经多重比较校正，这里作为探索性结果。'},
  {name:'主观理解感',values:[4.86,4.61],max:7,unit:'分',p:'0.409',note:'学习完成后对理解程度的自评，量表为 1–7 分。'},
  {name:'预测成绩',values:[1.14,1.21],max:2,unit:'题',p:'0.490',note:'正式作答前，参与者预测自己能答对的题数。'}
];
const scores = [
  {name:'辛普森悖论',scores:[.93,.71],note:'在这个模块中，解释优先的平均得分较高。思考优先的平均预测高于实际成绩 0.79 题。'},
  {name:'基率忽视',scores:[1.14,1.36],note:'在这个模块中，思考优先的平均得分较高，平均预测比实际成绩低 0.43 题。'}
];
const themes = [
  ['怎么判断自己懂了？','有人看读起来是否顺畅，有人看能否复述，还有人要独立做出题目才觉得掌握。','能用自己的话解释，而且意思正确，才算理解。','访谈转述','这些说法展示了判断标准的差异。哪种标准能更准确地预测表现，仍需要专门比较。'],
  ['先做与先看，分别帮在哪里？','先做题能让部分学习者带着卡点去读解释。先看解释则能让人先获得一个框架，再进入练习。','得自己先做一遍，然后看看自己卡到哪，我才知道他给的这个答案这一步到底是在干什么。','匿名访谈原话','两种体验都出现在访谈中。总体成绩持平，模块拆分后的得分方向相反。'],
  ['自我判断怎样偏离表现？','高估与低估都出现过。即使在同一次实验里，同一人的判断也可能随任务和条件改变。','有参与者谈到，做题时感觉顺利，就以为自己都答对了。','匿名访谈转述','部分参与者对作答的回忆与记录有出入。个案与成绩的对应仍待逐人核查。'],
  ['怎样用 AI 检查自己？','一些参与者让 AI 出题、对照自己原有的想法，或先自评再求助。也有人更习惯跟随 AI 的步骤。','有参与者描述，自己会先搜资料并判断有没有理解，再决定是否继续求助 AI。','匿名访谈转述','报告中提到检验行为的参与者仍出现了不同方向的预测偏差。']
];
function resultSlide(n, active) {
  const attachment = appendixById.get(n);
  if (attachment) {
    return `<section class="lecture-slide results-slide appendix-slide">
      ${lectureHead(resultTitles[resultSection(n)]+' · 图表附页',attachment.title,attachment.subtitle)}
      ${attachment.render(active)}
      ${resultNav(n)}
    </section>`;
  }
  let content = '';
  if(n===13) content = lectureHead('问卷 · 日常学习习惯','大学生通常怎样用 AI 学习？','主分析包含 157 名大学生。问卷采用便利抽样，以下比例描述本样本。')
    + `<div class="survey-summary">
      <article><small>使用频率</small><strong>95.5%</strong><p>每周至少用一次 AI 辅助理解知识点（150 人）。</p></article>
      <article><small>使用顺序</small><strong>36.3%</strong><p>通常先看 AI 解释（57 人），其次是边想边问（51 人）。</p></article>
      <article><small>主要任务</small><strong>33.1%</strong><p>最常用 AI 来解释抽象概念（52 人）。</p></article>
    </div>`
    + appendixLink(13);
  if(n===14) content = lectureHead('问卷 · 三项自我报告指标','觉得解释易懂的人，也更容易觉得自己懂了','三项指标分别对应解释好不好跟、自觉掌握多少，以及是否会主动复述或复核。')
    + tabs('切换样本',['157 人主分析','138 人敏感性分析'],active)
    + besideEvidence('<p class="example-label">Pearson 相关系数 · 此处展示正相关的大小</p>' + bars(correlations[active],1), chartExplanation(chartNotes[14][active]))
    + finding(active===0?'三组关联均为正，主分析的 p 值均小于 0.001。报告理解感较高的人，也倾向于报告更多自主检验行为。':'另行排除 19 名九道量表题均选同一分数的参与者后，三组关联仍为正，相关系数有所下降。')
    + details('查看回归、间接关联与量表限制','<p>同时纳入加工流畅性与主观理解感后，两者与自主检验行为仍呈正向统计关联（标准化 β 分别为 0.190、0.403，R² = 0.298）。主样本探索性间接关联为 0.279，Bootstrap 95% CI [0.117, 0.469]。直接关联的 Bootstrap 区间包含 0。</p><p>数据来自同一时间点的自我报告，变量的先后关系仍待检验。主观理解感量表 α = 0.683，且部分题项与加工流畅性重叠。</p>')
    + appendixLink(14);
  if(n===15) content = lectureHead('实验 · 目的与核心对比','从自评走向实证：检验 AI 介入时机','问卷仅能反映日常自评关联；本实验引入客观作答表现，检验 AI 介入时机是否影响主观理解感、元认知校准与即时应用成绩。')
    + '<div class="experiment-design"><div><div class="comparison"><div><small>解释优先</small><p>先看 AI 完整解释，再独立尝试。</p></div><div><small>思考优先</small><p>先独立尝试，再看 AI 完整解释。</p></div></div>'
    + finding('28 名大学生每人完成<span>辛普森悖论</span>与<span>基率忽视</span>两个模块，共 56 条学习记录；每模块学习 4 分钟。')
    + `</div>
      <aside class="experiment-entry" aria-label="实验演示入口">
        <img src="experiment-demo-qr.png" width="492" height="642" alt="你以为你会了 · 演示。扫码选择一种学习顺序。">
        <a href="https://ra7bk7fd3jhp.web.glbgpt.app/demo" target="_blank" rel="noopener noreferrer">直接打开实验演示</a>
      </aside>
    </div>`;
  if(n===experimentDesignSlide) content = lectureHead('实验 · 随机交叉与变量控制','怎样排除难度与顺序干扰？','采用 2×2 被试内随机交叉设计，将 28 名参与者均衡分配至四个版本（每组 7 人）。')
    + `<div class="exp-balance-wrap">
      ${resultTable(['版本','人数','第一模块','第二模块'],[
        ['V1','7 人','辛普森悖论（解释优先）','基率忽视（思考优先）'],
        ['V2','7 人','辛普森悖论（思考优先）','基率忽视（解释优先）'],
        ['V3','7 人','基率忽视（解释优先）','辛普森悖论（思考优先）'],
        ['V4','7 人','基率忽视（思考优先）','辛普森悖论（解释优先）']
      ])}
    </div>
    <div class="exp-control-grid">
      <article><h3>被试内交叉</h3><p>每人体验两种顺序，消除个体基础差异；四版本抵消题目难度与序列效应。</p></article>
      <article><h3>标准化 AI 文本</h3><p>固定文本替代自由对话，且调整解释参数，不直接给出尝试题答案。</p></article>
      <article><h3>严格盲测与计时</h3><p>每模块限定 4 分钟；先预测后作答，测试期间不可回看解释材料。</p></article>
    </div>`
    + details('查看数据清洗与计分细节','<p>模块 A 第 2 题答案复核为 B。6 名参与者各有 1 题因超时或跳过未答，均按 0 分计入并保留全部 28 人。</p>');
  if(n===experimentLogicSlide) content = lectureHead('实验 · 流程与分析逻辑','单模块流程与元认知校准检验','两种顺序最终汇合至同一套盲测与客观测验，检验学习顺序是否改变校准偏差。') + `
    <div class="exp-timeline" aria-label="单模块实验流程">
      <div class="exp-tracks">
        <div class="exp-track">
          <span class="exp-track-tag">解释优先</span>
          <div class="exp-step"><strong>AI 完整解释</strong><small>2 分钟</small></div>
          <span class="exp-arrow" aria-hidden="true">→</span>
          <div class="exp-step"><strong>独立尝试</strong><small>2 分钟</small></div>
        </div>
        <div class="exp-track">
          <span class="exp-track-tag">思考优先</span>
          <div class="exp-step"><strong>独立尝试</strong><small>2 分钟</small></div>
          <span class="exp-arrow" aria-hidden="true">→</span>
          <div class="exp-step"><strong>AI 完整解释</strong><small>2 分钟</small></div>
        </div>
      </div>
      <span class="exp-converge" aria-hidden="true">→</span>
      <div class="exp-measure">
        <div class="exp-step exp-step--highlight"><strong>盲测自评</strong><small>1–7 分理解感 + 0–2 题预测</small></div>
        <span class="exp-arrow" aria-hidden="true">→</span>
        <div class="exp-step exp-step--highlight"><strong>独立作答</strong><small>2 道新情境应用题</small></div>
      </div>
    </div>
    <div class="exp-metrics-grid">
      <article><h3>预测偏差（预计 − 实际）</h3><p>检验哪种学习顺序更容易出现高估或低估。</p></article>
      <article><h3>绝对校准误差（|预计 − 实际|）</h3><p>检验哪种顺序的考前预测更贴近真实水平。</p></article>
      <article><h3>双侧配对 t 检验</h3><p>结合 95% CI 与效应量 dz，检验个体差值是否显著而非随机波动。</p></article>
    </div>
    <div class="exp-demo-bar">
      <a class="exp-demo-btn" href="https://ra7bk7fd3jhp.web.glbgpt.app/demo" target="_blank" rel="noopener noreferrer">打开实验演示页面 ↗</a>
    </div>`;
  if(n===16) {
    const m = metrics[active];
    content = lectureHead('实验 · 28 人配对比较','先看解释是否更容易高估？','两种顺序的实际成绩持平，预测偏差的差异也未达到统计显著。')
      + tabs('切换实验指标',metrics.map(metric=>metric.name),active)
      + besideEvidence(`<p class="example-label">条件均值（${m.unit}） · 双侧配对 t 检验 · p = ${m.p}</p>` + bars(m.values.map((value,i)=>[i?'思考优先':'解释优先',value,`${m.name==='预测偏差'?'+':''}${value.toFixed(2)} ${m.unit}`]),m.max), chartExplanation(chartNotes[16][active]))
      + finding(m.note)
    + appendixLink(16);
  }
  if(n===17) {
    const m = scores[active];
    content = lectureHead('实验 · 分模块观察','分开看，两个知识模块呈现相反趋势','每个模块的每种条件各有 14 条记录，以下为描述性比较。')
      + tabs('切换知识模块',scores.map(module=>module.name),active)
      + besideEvidence('<p class="example-label">实际答对题数均值 · 满分 2 题</p>' + bars(m.scores.map((value,i)=>[i?'思考优先':'解释优先',value,`${value.toFixed(2)} 题`]),2), chartExplanation(chartNotes[17][active]))
      + finding(m.note)
    + appendixLink(17);
  }
  if(n===18) content = lectureHead('实验 · 结束问卷','先思考更容易发现卡点吗？','实验后，28 名参与者分别评价两种顺序的主观体验。')
    + tabs('切换体验问题',['更有助于理解','更能发现哪里不懂'],active)
    + besideEvidence('<p class="example-label">实验结束后的主观选择 · 分母为 28 人</p>' + bars(active===0?[['思考优先',15,'15 / 28'],['解释优先',11,'11 / 28'],['其余回答',2,'2 / 28']]:[['思考优先',17,'17 / 28'],['解释优先',5,'5 / 28'],['其余回答',6,'6 / 28']],28), chartExplanation(chartNotes[18][active]))
    + finding('更多参与者倾向思考优先。把这个体验与两种顺序均为 1.04 题的即时得分放在一起，可以看到偏好和表现回答了不同的问题。')
    + appendixLink(18);
  if(n===19) {
    const [title,desc,quote,label,limit] = themes[active];
    content = lectureHead('访谈 · 10 名参与者','人们用什么线索判断自己懂了？','9 场半结构化访谈，整理出 47 条有完整含义的片段，并归纳为四个主题。')
      + tabs('切换访谈主题',['理解依据','加工路径','预测偏差','自我检验'],active)
      + `<article class="theme-panel"><h3>${title}</h3><p>${desc}</p><blockquote>${label==='匿名访谈原话'?'“'+quote+'”':quote}<cite>${label}</cite></blockquote><p class="theme-limit">${limit}</p></article>`;
  }
  if(n===20) content = lectureHead('访谈 · 从材料到主题','同一句“我懂了”，可能有不同的标准')
    + '<div class="comparison"><div><small>看片段</small><p>读得顺、能说清楚、能独立做出来，都是参与者提到的理解线索。</p></div><div><small>看不同体验</small><p>有人说先做题后更清楚自己卡在哪里，也有人看完解释后仍需要反复读或找例子。</p></div></div>'
    + finding('访谈补充了学习者如何理解自己的作答过程，也提示同一种顺序可能带来不同体验。')
    + appendixLink(20)
    + details('查看资料整理与证据限制','<p>47 条片段中，27 条涉及本次实验，19 条来自日常经验，1 条属于假设性表达。四个主题分别有 7、18、8、8 条，另有 6 条属于情境因素。片段数用于说明材料构成。</p><p>访谈时长不均，录音包括一场合访，部分回忆和转写存在出入。个体的访谈编号与实验记录对应仍需逐人核对。</p>');
  if(n===21) content = lectureHead('综合讨论','学习时的感觉，怎样和表现对上？')
    + '<div class="research-rows"><article><strong>问卷</strong><div><h3>解释越容易跟上，报告的理解感往往越高。</h3><p>同时，理解感与自主检验的自我报告呈正相关。</p></div></article><article><strong>实验</strong><div><h3>两种顺序的即时得分持平，预测偏差差异不显著。</h3><p>先看解释的绝对误差较小，是值得复核的探索性结果。</p></div></article><article><strong>访谈</strong><div><h3>先尝试可能暴露卡点，先看解释可能提供框架。</h3><p>两种体验如何转化为掌握程度，可能与任务和学习者有关。</p></div></article></div>'
    + finding('对学习策略的启发是，在适合任务的时点请 AI 帮忙，并用一次独立复述或新题检验自己的判断。')
    + appendixLink(21)
    + details('查看局限与下一步','<p>问卷为便利抽样与横断面自报。实验样本 28 人，每模块正式测验仅两题，且使用固定解释、只测即时表现。访谈来自部分实验参与者，受回忆和资料深度限制。</p><p>后续可扩大样本、增加题量与延迟测验，并直接检验任务难度和 AI 介入时机的交互。</p>');
  if(n===22) content = lectureHead('研究总结 · 主要发现','两种顺序下，独立答题都平均答对 1.04 题')
    + `<div class="summary-evidence">
      <section class="summary-experiment"><h3>实验 · 28 人，每个模块满分 2 题</h3>
        <p>先看解释时，平均高估 <strong>0.11 题</strong>；先独立思考时，平均高估 <strong>0.18 题</strong>。两种顺序的平均预测偏差差异未达显著（p = 0.713）。</p>
      </section>
      <div class="sample-columns">
        <section><h3>问卷 · 157 人</h3><p>解释越容易跟上，报告的理解感往往越高（r = 0.645）；理解感也与自报的自主检验行为正相关（r = 0.526）。</p></section>
        <section><h3>访谈 · 10 人</h3><p>47 条编码片段显示，学习者会根据阅读是否顺畅、能否复述、能否独立推导或检验答案来判断自己学会了多少。</p></section>
      </div>
    </div>`
    + details('查看探索性结果与分析边界','<p>解释优先的绝对校准误差为 0.54 题，思考优先为 0.82 题（未经多重比较校正，p = 0.043）。这一结果有待复核。两个模块的平均得分方向相反，属于小样本描述性线索。</p><p>问卷的三个维度均为同一时间收集的自评。间接关联的 Bootstrap 点估计约为 0.279，变量的时间先后和因果关系仍待检验。</p>');
  if(n===23) content = lectureHead('研究总结 · 解释与局限','两种顺序提供了什么判断线索？')
    + `<div class="comparison">
       <div><small>先看解释</small><p>完整解释可以帮助建立框架。本实验中，参与者预测前还做了独立尝试，这一步可能提供了自我检验的线索。</p></div>
       <div><small>先独立思考</small><p>先做题可以暴露具体卡点。28 人中有 17 人认为这种顺序更有助于发现知识缺口，卡点能否解决仍要看后续表现。</p></div>
    </div>
    <div class="takeaway">本次实验测量的是短时学习后的即时应用。每个模块有两题，AI 解释采用统一文本。</div>`
    + details('查看三项研究的局限与后续方向','<p><strong>问卷</strong>采用便利抽样。流畅性和理解感的部分题项内容相近，关联强度也会随样本筛选而变化。</p><p><strong>实验</strong>样本为 28 人。后续可增加题量和难度匹配的模块，纳入延迟测验，并比较统一讲解和针对具体错误的反馈。</p><p><strong>访谈</strong>覆盖部分实验参与者。访谈深度、事后回顾和个案记录核对都会影响解释的范围。</p>');
  if(n===24) content = `<section class="research conclusion-page">
    <p class="eyebrow">研究总结 · 回到开场</p>
    <h2>关掉 AI 之后，<br>你凭什么判断<span>自己已经学会</span>？</h2>
    <p class="lede">开场时，我们先预测能答对几题，再用独立作答来核对。这个步骤也可以带回日常学习。</p>
    <div class="comparison"><div><small>独立复述</small><p>合上解释，用自己的话说清概念和推理过程。</p></div><div><small>换题检验</small><p>先估计自己能做到哪一步，再用一道新题核对。</p></div></div>
    <p class="feedback">下一步值得检验的是，哪些学习线索能让「我觉得会了」更贴近独立应用时的表现。</p>
    </section>`;
  return `<section class="lecture-slide results-slide" data-result-page="${n}">${content}${resultNav(n)}</section>`;
}

const appendixPage = (title, render, subtitle = '') => ({title, render, subtitle});
const surveySample = reportTables.survey[0];
const surveyRows = (variable) => surveySample.rows.filter(([name]) => name===variable);
const surveyBars = (rows) => bars(rows.map(([,label,count,pct]) =>
  [escapeTableText(label),Number(pct),`${pct}% · ${count} 人`]),100,true);
const surveyChartPage = (variable, title, reading) =>
  appendixPage(title, () => besideEvidence(
    '<p class="example-label">人数与占样本比例</p>'+surveyBars(surveyRows(variable)),
    chartExplanation(reading),'ranked'), '问卷表 1 · 样本特征与 AI 使用习惯（N = 157）');

const pieColors = ['#433494','#6251b4','#8575ca','#aa9bdd','#cfc3ed'];
function surveyPie(variable,title,reading) {
  const rows = surveyRows(variable).sort((a,b)=>Number(b[2])-Number(a[2]));
  const total = rows.reduce((sum,row)=>sum+Number(row[2]),0);
  let cumulative = 0;
  const stops = rows.map((row,i)=>{
    const start = cumulative;
    cumulative += Number(row[2])/total*100;
    return `${pieColors[i]} ${start}% ${cumulative}%`;
  }).join(',');
  const legend = rows.map(([,label,count,pct],i)=>`<li><i aria-hidden="true" style="background:${pieColors[i]}"></i><span>${escapeTableText(label)}</span><strong>${pct}%<small>${count} 人</small></strong></li>`).join('');
  return `<section class="pie-panel" aria-label="${title}">
    <h3>${title}</h3>
    <div class="pie-figure"><div class="survey-pie" aria-hidden="true" style="background:conic-gradient(${stops})"></div><ul class="pie-legend">${legend}</ul></div>
    ${chartExplanation([reading],'读图提示')}
  </section>`;
}
const surveyProfile = appendixPage('157 位受访者的样本构成', () => `<div class="survey-profile pie-profile">
  ${surveyPie('性别','性别分布','样本中有 104 名女性和 53 名男性，女性约占三分之二。')}
  ${surveyPie('专业','专业分布','社会科学类最多（76 人）；艺术或体育类与其他专业合计仅 7 人，组间差异需谨慎解释。')}
  <p class="sample-note">两张图均以同一批 157 名受访者为分母。样本通过便利抽样获得。</p>
</div>`, '问卷表 1 · 样本特征与 AI 使用习惯（N = 157）');
const tableAppendix = (table, interpretation) => appendixPage(table.title, () =>
  `<div class="appendix-table">${resultTable(table.head,table.rows)}${table.note ? `<p class="table-note">${escapeTableText(table.note)}</p>` : ''}</div>`
  + chartExplanation([interpretation],'读表提示'));
const reliabilityTable = (table) => appendixPage(table.title, active => {
  const dimensions = [...new Set(table.rows.map(row => row[0]))];
  const labels = dimensions.map(name => {
    const row = table.rows.find(item => item[0] === name);
    return name + '　α = ' + row[6];
  });
  const items = table.rows.filter(row => row[0] === dimensions[active])
    .map(row => [row[1].replace(/^(i[0-9]+)/, '$1　'), ...row.slice(2,6)]);
  return '<div class="sample-stats reliability">' + tabs('选择维度查看题项',labels,active)
    + resultTable(['题项','均值 M','标准差 SD','CITC','删除后 α'],items)
    + chartExplanation(['每个维度包含三道题。α 表示这三题回答的一致程度，CITC 表示某题与其余题项总分的相关程度。主观理解感与加工流畅性的部分题项内容接近，解释两者的关联时需考虑这一点。'],'读表提示') + '</div>';
});
const pairedTable = (table) => appendixPage(table.title, () => {
  const rows = table.rows.map(([metric, ...values]) => {
    const cells = values.map((value,i) => {
      if (i > 1) return '<td>' + escapeTableText(value) + '</td>';
      const [mean, sd] = value.split(' ');
      return '<td class="condition-mean"><b>' + escapeTableText(mean) + '</b> <small>' + escapeTableText(sd) + '</small></td>';
    });
    return '<tr><th scope="row">' + escapeTableText(metric) + '</th>' + cells.join('') + '</tr>';
  });
  return '<div class="sample-stats paired"><div class="result-table"><table><thead><tr>'
    + table.head.map(h => '<th scope="col">' + escapeTableText(h) + '</th>').join('')
    + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'
    + chartExplanation([table.note,tableNotes.experiment[0]],'读表提示') + '</div>';
});
const regressionTable = table => appendixPage(table.title, active => {
  const column = active + 2;
  const names = ['模型 1 · 主观理解感','模型 2 · 自主检验行为','模型 3 · 自主检验行为'];
  const rows = table.rows;
  const predictors = [0,2].filter(i => rows[i][column] !== '—')
    .map(i => [rows[i][0],rows[i][column],rows[i+1][column]]);
  const fit = rows.slice(4).filter(row => row[column] !== '—');
  return '<div class="regression sample-stats">' + tabs('选择回归模型',names,active)
    + resultTable(['预测变量','标准化系数 β','系数 B（标准误 SE）'],predictors)
    + '<dl class="model-fit">' + fit.map(row => '<div><dt>' + row[0] + '</dt><dd>' + row[column] + '</dd></div>').join('') + '</dl>'
    + chartExplanation([['以加工流畅性预测主观理解感。','以加工流畅性预测自主检验行为。','同时纳入加工流畅性和主观理解感，两项标准化系数分别为 0.190 和 0.403。与模型 2 相比，解释率增加 9.5 个百分点（F(1,154) = 20.79，p < 0.001）。'][active],
      '括号内为标准误。* 表示 p < 0.05，*** 表示 p < 0.001。三个模型描述同一时间收集的自评数据之间的关联。'],'读表提示') + '</div>';
});
const appendixGroups = {
  13: [surveyProfile,
    surveyChartPage('使用频率','一周用几次 AI？',['每周至少使用一次的有 150 人（95.5%）。其中 92 人每周用 6 次及以上，43 人每周用 3–5 次。', chartNotes[13][0][1]]),
    surveyChartPage('使用顺序','先自己想，还是先问 AI？',chartNotes[13][1]),
    surveyChartPage('主要任务','受访者主要用 AI 做什么？',chartNotes[13][2])],
  14: reportTables.survey.slice(1).map((table,i) => {
    if (i === 1) return reliabilityTable(table);
    if (i === 3) return regressionTable(table);
    return tableAppendix(table,tableNotes.survey[i+1]);
  }),
  16: [pairedTable(reportTables.experiment[0])],
  17: [tableAppendix(reportTables.experiment[1],tableNotes.experiment[1])],
  20: interviewAppendix(),
  18: [appendixPage('阅读 AI 解释时的做法', () => explainedTable(resultTable(['自报做法','人数'],[['重新推导关键步骤','12'],['跟随解释阅读','7'],['对照原有想法','5'],['视任务调整','4']]),'28 名参与者中，12 人表示会重新推导关键步骤，7 人主要跟随讲解阅读。该表反映自报的阅读做法。'))],
  21: [appendixPage('问卷、实验与访谈的证据对照', () => explainedTable(resultTable(['问题','量化证据','访谈线索与解释'],[['什么让人觉得自己懂了','加工流畅性与主观理解感 r = 0.645（问卷主样本）','理解判断还涉及能否复述、独立作答。线索的准确度需另行比较。'],['先思考如何改变体验','17 / 28 人认为它更能暴露缺口，两种顺序即时成绩均为 1.04 题','部分参与者描述带着卡点读解释。体验偏好和即时得分分别回答不同问题。'],['先看 AI 是否更容易高估','预测偏差 +0.11 对 +0.18 题，p = 0.713','访谈报告出现高估与低估，个案的判断可能随任务而变。']]),'按行追踪同一个研究问题。问卷显示关联，实验比较不同学习顺序，访谈补充参与者用什么线索判断自己是否学会。'))],
};
const appendixById = new Map();
const resultSlides = mainResultSlides.flatMap(owner => [owner, ...(appendixGroups[owner] ?? []).map(attachment => {
  const id = 100 + appendixById.size;
  appendixById.set(id,{...attachment,owner});
  return id;
})]);
const resultEnd = resultSlides.at(-1);
const resultSection = (n) => mainResultSection(appendixById.get(n)?.owner ?? n);
const appendixLink = (owner) => `<button class="quiet appendix-link" data-slide="${resultSlides[resultSlides.indexOf(owner)+1]}">查看${resultTitles[resultSection(owner)]}图表附页（${appendixGroups[owner].length} 页）</button>`;
