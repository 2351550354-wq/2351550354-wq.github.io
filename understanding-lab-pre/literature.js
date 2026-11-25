const refLink=(name,doi)=>`<a href="https://doi.org/${doi}" target="_blank" rel="noopener">${name}</a>`;
const sourceLine=html=>`<p class="source-line">${html}</p>`;
const offloadingSlide = 10.5;
const monitoringOverviewSlide = 8.5;
const calibrationExamples = [
  {label:'高估', prediction:80, score:50, gap:'+30', text:'预测高于实际表现，说明这次判断出现了高估。'},
  {label:'低估', prediction:50, score:80, gap:'−30', text:'预测低于实际表现，说明这次判断出现了低估。'},
  {label:'匹配', prediction:80, score:80, gap:'0', text:'预测与实际表现一致。'}
];
const theorySlides = [7,8,monitoringOverviewSlide,10,offloadingSlide,11,12];
const lectureNav = (n) => {
  const i = theorySlides.indexOf(n);
  const previous = theorySlides[i-1] ?? 5;
  const next = theorySlides[i+1] ?? 13;
  const label = n===12 ? '进入问卷结果' : n===11 ? '进入研究设计' : '下一页';
  return `<div class="lecture-nav"><button class="secondary" data-slide="${previous}">上一页</button><span>${i+1} / ${theorySlides.length}</span><button class="primary" data-slide="${next}">${label}</button></div>`;
};
const lectureHead=(label,title,sub='')=>`<div class="lecture-head"><p class="eyebrow">${label}</p><h2>${title}</h2>${sub?`<p class="lecture-sub">${sub}</p>`:''}</div>`;
function lectureSlide(n,calibration){let content='';
if(n===7)content=lectureHead('文献线索 · 从完成任务，到掌握知识','AI 帮我们完成任务，我们真正学会了吗？')+`<div class="evidence-list"><article><div class="study-name"><span class="study-method">随机对照试验</span><strong>AI 导师的教学效果</strong><small><i>Scientific Reports</i><span class="study-year">2025</span></small></div><div><h3>经过教学设计的 AI 导师，可以帮助学生学到更多。</h3><p>真实课程中的实验发现，AI 导师有助于学习；效果与教学设计、具体任务有关。</p></div></article><article><div class="study-name"><span class="study-method">辅助写作研究</span><strong>ChatGPT 辅助写作</strong><small><i>British Journal of Educational Technology</i><span class="study-year">2025</span></small></div><div><h3>用 AI 把任务完成得更好，不代表知识掌握得更多。</h3><p>研究发现，任务表现提高，知识掌握和解决新问题的能力未必同步提高。</p></div></article></div><div class="takeaway">对我们的启发：除了看任务是否完成得好，还要看<span>离开 AI 后，能否独立解释和运用知识。</span></div>`+sourceLine(`${refLink('Kestin et al., 2025','10.1038/s41598-025-97652-6')}；${refLink('Fan et al., 2025','10.1111/bjet.13544')}；表现与学习的区分见 ${refLink('Soderstrom & Bjork, 2015','10.1177/1745691615569000')}`);
if(n===8) content = lectureHead(
  '加工流畅性 · Processing fluency',
  '为什么“容易看懂”不等于“真正掌握”？',
  '加工流畅性是个体加工信息时体验到的主观容易程度。这种体验可能成为判断自身学习程度的线索。'
) + `<div class="fluency-steps" aria-label="从信息呈现到主观理解判断">
  <div><span>信息呈现</span><strong>结构清晰<br>推理连贯</strong></div>
  <div><span>加工流畅性</span><strong>容易跟上<br>感觉轻松</strong></div>
  <div class="fluency-judgment"><span>主观理解判断</span><strong>我理解了<br>我掌握了</strong></div>
</div>
<div class="fluency-distinction">
  <span aria-hidden="true">↓</span>
  <h3>主观理解感 ≠ 实际知识掌握</h3>
  <p>加工容易不一定意味着能够独立回忆、解释和应用。</p>
</div>
<div class="fluency-studies" aria-label="两项加工流畅性研究">
  <article>
    ${refLink('Rhodes &amp; Castel（2008）','10.1037/a0013684')}
    <h3>知觉流畅性</h3>
    <p>记忆预测提高，实际记忆表现未相应提高。</p>
  </article>
  <article>
    ${refLink('Carpenter et al.（2013）','10.3758/s13423-013-0442-z')}
    <h3>讲授流畅性</h3>
    <p>主观学习评价提高，实际测验成绩未相应提高。</p>
  </article>
</div>
<aside class="takeaway fluency-implication">
  <h3>AI 学习情境下的理论启示</h3>
  <p>AI 的流畅解释有助于初步理解。学习者也可能把理解过程中的轻松感当作已经掌握知识的依据，从而高估自己的掌握程度。</p>
</aside>`;
if(n===monitoringOverviewSlide){
  const example = calibrationExamples[calibration];
  const rows = [
    ['表现预测',example.prediction,''],
    ['实际表现',example.score,' monitoring-bar--actual']
  ].sort((a,b)=>b[1]-a[1]);
  content=lectureHead('元认知监控 · Metacognitive Monitoring','我凭什么觉得会了？判断准确吗？','元认知监控指学习者判断自己理解了多少、掌握了什么，以及接下来可能表现如何。')+`
  <section class="monitoring-block">
    <h3>判断如何形成？</h3>
    <dl class="monitoring-cues">
      <div><dt>内在线索</dt><dd>材料难度</dd></div>
      <div><dt>外在线索</dt><dd>学习方式、呈现条件</dd></div>
      <div><dt>记忆线索</dt><dd>加工流畅性、提取体验</dd></div>
    </dl>
    <p class="monitoring-judgment">学习者利用这些线索，评价自己的理解程度，并预测接下来的表现。</p>
  </section>
  <section class="monitoring-block">
    <h3>判断是否准确？用元认知校准来衡量</h3>
    <div class="monitoring-example" data-scale="100">
      <figure>
        ${rows.map(([label,value,cls])=>`<div class="monitoring-bar${cls}"><span>${label}</span><span class="monitoring-track" aria-hidden="true"><span style="width:${value}%"></span></span><strong>${value}%</strong></div>`).join('')}
        <figcaption>概念示例 · 非本研究数据</figcaption>
      </figure>
      <div class="monitoring-gap"><strong>${example.gap} 个百分点</strong><p>${example.text}</p></div>
    </div>
    <div class="case-controls monitoring-controls" role="group" aria-label="选择校准示例">
      ${calibrationExamples.map(({label},index)=>`<button type="button" data-calibration="${index}" aria-pressed="${index===calibration}" class="${index===calibration?'selected':''}">${label}</button>`).join('')}
    </div>
  </section>
  <div class="takeaway monitoring-takeaway"><span>不同线索提供的信息有多可靠，需要用实际表现来检验。</span></div>
  `+sourceLine(`${refLink('Koriat, 1997','10.1037/0096-3445.126.4.349')}；${refLink('Bjork et al., 2013','10.1146/annurev-psych-113011-143823')}。单凭理解感的高低，无法判断是否高估。`);
}
if(n===10)content=lectureHead('生成学习与生产性失败 · Generative Learning &amp; Productive Failure','为什么先尝试，再接受解释？','学习也是主动组织、整合与建构知识的过程。')+`
  <div class="generative-steps" aria-label="从独立尝试到修正理解">
    <div><small>独立尝试</small><h3>主动生成解释</h3><p>激活已有知识，建立知识联系。</p></div>
    <div class="generative-gap"><small>缺口识别</small><h3>发现理解不足</h3><p>意识到哪些内容还无法独立解释。</p></div>
    <div><small>后续指导</small><h3>修正与整合理解</h3><p>借助讲解重新组织知识关系。</p></div>
  </div>
  <div class="fluency-studies generative-studies" aria-label="理论依据">
    <article>
      <h3>生成学习</h3>
      <p>主动解释有助于深化知识理解。</p>
      ${refLink('Chi et al., 1994','10.1207/s15516709cog1803_3')}
    </article>
    <article>
      <h3>生产性失败</h3>
      <p>先行探索可能为后续指导创造有利条件，收益取决于任务与后续整合。</p>
      ${refLink('Kapur, 2008','10.1080/07370000802212669')}，${refLink('2015','10.1080/23735082.2015.1002195')}
    </article>
  </div>
  <div class="takeaway fluency-implication">独立尝试可能促进<span>主动知识建构</span>，并为<span>元认知判断提供新的线索。</span></div>
  `+sourceLine('本实验借鉴了先探索、后指导的学习安排。');
if(n===offloadingSlide)content=lectureHead('认知卸载 · Cognitive Offloading','AI 替我们思考，意味着什么？','认知卸载是指借助外部工具减轻思考负担。它的作用取决于工具替我们完成了哪些任务。')+`
  <div class="offloading-paths">
    <article>
      <small>辅助性卸载</small>
      <h3>释放认知资源</h3>
      <p>AI 承担检索、整理与重复性计算。<br>学习者可以把注意力放在更复杂的问题上。</p>
    </article>
    <article>
      <small>替代关键认知加工</small>
      <h3>减少主动建构机会</h3>
      <p>AI 承担关键推理、解释与结论检验。<br>学习者可能更难独立解释推理过程。</p>
    </article>
  </div>
  <div class="takeaway fluency-implication"><span>把哪些思考交给 AI，会影响我们自己练习了什么。</span></div>
  `+sourceLine(`${refLink('Risko &amp; Gilbert, 2016','10.1016/j.tics.2016.07.002')}。本研究借此理解学习者与 AI 之间的认知任务分配。`);
if(n===11)content=lectureHead('理论整合 · 三条线索','从学习体验，走向学习判断。')+`<div class="theory-map"><article><span>体验的来源</span><h3>加工流畅性</h3><p>解释是否易懂，可能影响主观理解感。</p></article><article><span>判断的准确性</span><h3>元认知监控</h3><p>比较表现预测与独立应用的实际成绩。</p></article><article><span>加工的过程</span><h3>生成学习</h3><p>先行尝试可能暴露知识缺口，改变后续学习。</p></article></div><div class="takeaway">我们检验<span>AI 介入时机与即时结果的差异。</span></div><p class="boundary">心理机制是理论解释；学习顺序出现差异，还需要更多证据说明差异如何形成。</p><details class="supplement"><summary>补充视角 · 解释深度错觉与认知卸载</summary><div><p><strong>解释深度错觉</strong>，尝试展开解释时，才发现自己对机制的理解不完整。${refLink('Rozenblit & Keil, 2002','10.1207/S15516709COG2605_1')}</p><p><strong>认知卸载</strong>，借助工具减轻内部加工负担，作用取决于哪些认知工作由工具承担。${refLink('Risko & Gilbert, 2016','10.1016/j.tics.2016.07.002')}</p></div></details>`;
if(n===12)content=lectureHead('衔接研究设计','把理论，变成可以回答的问题。')+`<div class="research-rows"><article><strong>问卷</strong><div><h3>日常学习体验如何关联？</h3><p>加工流畅性、主观理解感与自主检验行为。</p></div><span>考察关联</span></article><article><strong>实验</strong><div><h3>AI 介入时机，是否影响判断与表现？</h3><p>比较两种顺序下的理解感、元认知校准与即时知识应用。</p></div><span>比较条件</span></article><article><strong>访谈</strong><div><h3>学习者依据什么，觉得自己会了？</h3><p>理解判断的线索，以及独立尝试与 AI 讲解带来的体验。</p></div><span>理解经验</span></article></div><div class="takeaway">共同指向<span>我们如何知道，自己真正掌握了多少。</span></div><details class="supplement"><summary>查看文献出处</summary><div id="reference-list"><p class="reference-item">Bjork, R. A., Dunlosky, J., &amp; Kornell, N. (2013). Self-regulated learning: Beliefs, techniques, and illusions. Annual Review of Psychology, 64, 417–444. https://doi.org/10.1146/annurev-psych-113011-143823</p><p class="reference-item">Carpenter, S. K., Wilford, M. M., Kornell, N., &amp; Mullaney, K. M. (2013). Appearances can be deceiving: Instructor fluency increases perceptions of learning without increasing actual learning. Psychonomic Bulletin &amp; Review, 20(6), 1350–1356. https://doi.org/10.3758/s13423-013-0442-z</p><p class="reference-item">Chi, M. T. H., de Leeuw, N., Chiu, M.-H., &amp; LaVancher, C. (1994). Eliciting self-explanations improves understanding. Cognitive Science, 18(3), 439–477. https://doi.org/10.1207/s15516709cog1803_3</p><p class="reference-item">Dunlosky, J., &amp; Rawson, K. A. (2012). Overconfidence produces underachievement: Inaccurate self evaluations undermine students’ learning and retention. Learning and Instruction, 22(4), 271–280. https://doi.org/10.1016/j.learninstruc.2011.08.003</p><p class="reference-item">Fan, Y., Tang, L., Le, H., Shen, K., Tan, S., Zhao, Y., Shen, Y., Li, X., &amp; Gašević, D. (2025). Beware of metacognitive laziness: Effects of generative artificial intelligence on learning motivation, processes, and performance. British Journal of Educational Technology, 56(2), 489–530. https://doi.org/10.1111/bjet.13544</p><p class="reference-item">Kapur, M. (2008). Productive failure. Cognition and Instruction, 26(3), 379–424. https://doi.org/10.1080/07370000802212669</p><p class="reference-item">Kapur, M. (2015). Learning from productive failure. Learning: Research and Practice, 1(1), 51–65. https://doi.org/10.1080/23735082.2015.1002195</p><p class="reference-item">Kestin, G., Miller, K., Klales, A., Milbourne, T., &amp; Ponti, G. (2025). AI tutoring outperforms in-class active learning: An RCT introducing a novel research-based design in an authentic educational setting. Scientific Reports, 15, Article 17458. https://doi.org/10.1038/s41598-025-97652-6</p><p class="reference-item">Koriat, A. (1997). Monitoring one’s own knowledge during study: A cue-utilization approach to judgments of learning. Journal of Experimental Psychology: General, 126(4), 349–370. https://doi.org/10.1037/0096-3445.126.4.349</p><p class="reference-item">Rhodes, M. G., &amp; Castel, A. D. (2008). Memory predictions are influenced by perceptual information: Evidence for metacognitive illusions. Journal of Experimental Psychology: General, 137(4), 615–625. https://doi.org/10.1037/a0013684</p><p class="reference-item">Risko, E. F., &amp; Gilbert, S. J. (2016). Cognitive offloading. Trends in Cognitive Sciences, 20(9), 676–688. https://doi.org/10.1016/j.tics.2016.07.002</p><p class="reference-item">Rozenblit, L., &amp; Keil, F. (2002). The misunderstood limits of folk science: An illusion of explanatory depth. Cognitive Science, 26(5), 521–562. https://doi.org/10.1207/S15516709COG2605_1</p><p class="reference-item">Soderstrom, N. C., &amp; Bjork, R. A. (2015). Learning versus performance: An integrative review. Perspectives on Psychological Science, 10(2), 176–199. https://doi.org/10.1177/1745691615569000</p></div></details>`;
return `<section class="lecture-slide${n===8||n===monitoringOverviewSlide||n===offloadingSlide||n===10?' fluency-slide':''}">${content}${lectureNav(n)}</section>`;
}
