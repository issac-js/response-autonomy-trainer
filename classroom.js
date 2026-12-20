// Optional reading marks are kept apart from answers, training data and cloud sync.
const BOOK_KEY='response-autonomy-reading-v2';
const bookLabels={read:'已读',again:'想复习',clear:'已理解'};
const chapterIntro=[
 '从身体、注意和记忆出发，理解同一件事为什么在不同日子里会有不同感受。',
 '辨认自己的需要、习惯和已有的能力，给一次失误划定范围。',
 '练习把事实、推断和责任分开，给自己多一种解释和选择。',
 '看懂担忧和回避怎样相互影响，了解什么时候值得找专业支持。',
 '从兴趣、体力和日常功能理解低落。可以只读一段，不给恢复设期限。',
 '辨认感受，学习在情绪还在时照顾自己和处理眼前的事。',
 '从个人印象走向群体规则，看看环境怎样影响判断。',
 '从一句问候到表达分歧，学习有来有往，也尊重彼此的空间。',
 '从突然被叫去谈话到下班后的疲惫，分清心理压力、真实职责和组织问题。',
 '把人情和权限分开，学会核验、拒绝、求助和止损。',
 '探索什么能带来一点安稳、兴趣和连接。每件事都可以按自己的余力来。',
 '了解专业评估和治疗怎样进行，准备一次求助或复诊。这里不提供诊断。'
];
function readBook(){
 try{
  const raw=JSON.parse(localStorage.getItem(BOOK_KEY)||'{}');
  return Object.fromEntries(Object.entries(raw).filter(([key,v])=>/^lesson-([0-9]|1[01])-[0-9]$/.test(key)&&typeof v==='string'&&Object.hasOwn(bookLabels,v)));
 }catch{return {}}
}
function readingOverview(){
 const marks=readBook(),keys=Object.keys(marks);
 if(!keys.length)return '';
 const revisit=keys.filter(k=>marks[k]==='again'),resume=keys.at(-1);
 const link=k=>{const [,i,j]=k.split('-');return [k,TEACHING[10*i+Number(j)][0]]};
 const [key,title]=link(revisit[0]||resume);
 return `<div class="reader-progress"><b>本机已标记 ${keys.length} / 120</b> · 想复习 ${revisit.length} 节 · 自评已理解 ${keys.filter(k=>marks[k]==='clear').length} 节
  ${careLinks([[key,(revisit.length?'先复习 · ':'回到上次 · ')+title]])}
  <details><summary>管理阅读标记</summary>${careLinks([...revisit,...keys.filter(k=>!revisit.includes(k))].map(k=>[k,bookLabels[marks[k]]+' · '+link(k)[1]]))}
  <button class="ghost" id="eraseMarks">清空本机阅读标记</button><p role="status" id="eraseInfo"></p></details></div>`;
}
function lessonMarks(key){
 return `<div class="marks" data-reading="${key}"><b>留给下次的标记（可选）</b>
 <div class="actions">${Object.entries(bookLabels).map(([value,label])=>`<button class="ghost" data-mark="${value}" aria-pressed="${readBook()[key]===value}">${label}</button>`).join('')}</div>
 <small>只在本浏览器记住课号和标记，同一浏览器的其他人可见。再点一次取消。未作答也可以标记已读。</small><div role="status"></div></div>`;
}
function bindMarks(){
 const box=root.querySelector('.marks[data-reading]');
 if(!box)return;
 const key=box.dataset.reading;
 box.onclick=e=>{
  const value=e.target.closest('[data-mark]')?.dataset.mark;
  if(!value)return;
  const status=box.querySelector('[role=status]');
  try{
   const marks=readBook(),remove=marks[key]===value;
   delete marks[key];
   if(!remove)marks[key]=value;
   if(Object.keys(marks).length)localStorage.setItem(BOOK_KEY,JSON.stringify(marks));
   else localStorage.removeItem(BOOK_KEY);
   box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(marks[key]===b.dataset.mark)));
   status.textContent=remove?'已取消。':'已标记为“'+bookLabels[value]+'”。';
  }catch{status.textContent='本机存储不可用，标记未保存。仍可以继续阅读。'}
 };
}
function renderShelf(){
 return carePanel('心理学书架',`<div class="worked"><h3>从零开始学心理学</h3><p>领导发来“下午聊聊”，为什么心里就慌了？用这条消息学会区分事实、身体反应、想法、情绪和行动。</p>${careLinks([['intro','读入门故事']])}</div>
 <p>12 章 · 120 节。讲解和练习都能离线用，可以只读。</p>
 ${readingOverview()}
 <label class="care-field">搜一件困扰你的事<input type="search" id="careSearch" autocomplete="off" spellcheck="false" placeholder="试试 交接、失眠、拒绝"></label>
 <div id="careResults" aria-live="polite"></div>
 <details><summary>不知道从哪开始？问问 AI</summary>${tutorPanel()}</details>
 <div id="shelfBrowse"><h3>按困扰选一条学习路线</h3>${routeLinks()}
 <h3>从头学起</h3><div class="care-shelf">${careLinks(CARE_LIBRARY.map((c,k)=>['chapter-'+k,String(k+1).padStart(2,'0')+'　'+c.title]))}</div></div>
`);
}
function renderReading(i,j,refs){
 const chapter=CARE_LIBRARY[i];
 if(!chapter)return renderShelf();
 if(!chapter.lessons[j]){
  const marks=readBook();
  return carePanel(chapter.title,`<p>${chapterIntro[i]}</p><div class="care-shelf">${careLinks(chapter.lessons.map(([title],k)=>{
   const key='lesson-'+i+'-'+k;
   return [key,(k+1)+'　'+TEACHING[i*10+k][0]+(marks[key]?' · '+bookLabels[marks[key]]:'')];
  }))}</div>${i===9?careLinks([['boundary','双向边界 · 换位练习']]):''}${renderChapterCase(i)}${refs}${careLinks([['library','全部领域']])}`);
 }
 const key='lesson-'+i+'-'+j;
 const [title,idea,tryIt]=chapter.lessons[j], [why,example]=LESSON_NOTES[i][j];
 const work=i===8?careWork[j]:null,id=work?work[3]:careApplications[i][j];
 const lesson=COMMUNICATION_LESSONS.find(x=>x.id===id);
 const go=n=>'lesson-'+Math.floor(n/10)+'-'+n%10,idx=i*10+j;
 const nav=[...(idx?[[go(idx-1),'上一节']]:[]),...(idx<119?[[go(idx+1),j===9?'进入下一章':'下一节']]:[]),['chapter-'+i,'返回本章'],['library','回到书架']];
 const row=TEACHING[idx], [headline,goal,story,scene]=row;
 const more=studyRoutes.flatMap(([label,ids])=>{
  const step=ids.indexOf(i+'-'+j);
  return step>=0&&step<ids.length-1?[[ids[step+1],label]]:[];
 });
 const follow=more.map(([route,label])=>`<button class="secondary" data-care="lesson-${route}">沿“${safe(label)}”继续</button>`).join('');
 const prompts=work?
  `${careField(work[0],'careFirst')}${reflectionButton('careFirst')}
  <details id="changeCase"><summary>换个条件再试一次</summary>${careField(work[1],'careSecond')}${reflectionButton('careSecond')}
  <details><summary>对照两种做法</summary><p>原情境 · ${safe(tryIt)}</p><p>条件变化后 · ${safe(work[2])}</p></details></details>`:
  `<details><summary>用自己的话练一遍</summary>${careField('回到上面这道题，你会先做什么？哪条信息让你这样选？','lessonOwn')}${reflectionButton('lessonOwn')}</details>`;
 return carePanel(headline,`<article class="reader" data-lesson="${key}">
 <div class="care-kicker">${safe(chapter.title)} · ${j+1} / 10　${safe(title)}</div>
 <p class="lesson-goal"><strong>这节课学会</strong>　${safe(goal)}</p>
 <div class="depths" role="group" aria-label="讲解深度">${[['brief','简明'],['standard','标准'],['deep','深入']].map(([v,label])=>`<button class="ghost" data-depth="${v}" aria-pressed="${v==='standard'}">${label}</button>`).join('')}</div>
 <div data-explanation="brief" hidden><p>${safe(idea)}</p></div>
 <div data-explanation="standard">
 <h3>${idx===0?'同一句话，两个工作日':'从一件小事说起'}</h3><p class="lead">${safe(story)}</p>
 ${idx===0?firstLesson():`<h3>这里发生了什么？</h3><p>${safe(idea)}</p><p>${safe(why)}</p>
 <section class="worked"><h3>放到生活里看</h3><p>${safe(example)}</p></section>`}
 </div>
 <div data-explanation="deep" hidden><h3>再想深一层</h3><p>${safe(deeperReading[i])}</p>
 <h3>如果朋友也有这个疑问</h3><p>“${safe(headline)}”</p><p>试着不用术语讲一遍。先说你注意到的现象，再说你怎么理解，最后给朋友一个能选择的做法。</p>
 <details><summary>看看这次做法的适用条件</summary><p>${safe(scene)}</p><p>可以先试试　${safe(row[4])}</p><p>${safe(row[6])}</p><p>${safe(row[7])}</p></details>${refs}</div>
 <h3>下次可以试试</h3><p>${safe(tryIt)}</p>
 ${i===8&&j===1?'<blockquote>我可以在意那句话，先不猜动机。交接有没有落实，要看对方确认了什么。</blockquote>':''}
 <div class="actions reader-nav"><button class="secondary" data-jump="lessonAsk">问这一课</button><button class="ghost" data-jump="lessonPractice">去练习</button><button class="ghost" data-jump="lessonEnd">跳过练习</button></div>
 <details id="lessonAsk"><summary>有疑问？问这一课 · AI 答疑</summary>${tutorPanel(false,true)}</details>
 <section id="lessonPractice" tabindex="-1"><h3>换个情境，你会先怎么做？</h3>
 <div class="lesson-quiz"><p>${safe(scene)}</p>
 <div class="choices">${choiceOrder(idx).map(k=>`<button class="secondary" data-judge="${k===4}">${safe(row[k])}</button>`).join('')}</div>
 <button class="ghost" data-judge="skip">直接看解析</button>
 <div role="status" id="quizReply"></div></div>
 <p class="muted small">${careQuiet} 提交本机反馈不会联网。AI 点评另行确认。</p>${prompts}</section>
 <section id="lessonEnd" tabindex="-1">${lessonMarks(key)}${follow}${careLinks(nav)}
 ${lesson?`<details><summary>相关沟通练习 · ${safe(lesson.title)}</summary><p>进入训练区会清空这里的输入。训练区有自己的草稿和保存规则，请用虚构内容练习。</p>${careLinks([['train-'+id,'练一句回应']])}</details>`:careLinks([[id==='help'?'support':id,careActivityNames[id]]])}
 </section></article>`);
}
function bindReading(i,j){
 bindMarks();
 const reader=root.querySelector('.reader');
 const [,,,,good,,reason,change]=TEACHING[i*10+j];
 reader.querySelectorAll('[data-depth]').forEach(button=>button.onclick=()=>{
  const depth=button.dataset.depth;
  for(const b of reader.querySelectorAll('[data-depth]'))b.setAttribute('aria-pressed',String(b===button));
  for(const block of reader.querySelectorAll('[data-explanation]')){
   block.hidden=block.dataset.explanation==='standard'?depth==='brief':block.dataset.explanation!==depth;
  }
 });
 const choices=reader.querySelectorAll('[data-judge]');
 choices.forEach(b=>b.onclick=()=>{
  const label=b.dataset.judge==='skip'?'可以先这样做':b.dataset.judge==='true'?'你抓住了关键条件':'看看哪一步更贴合眼前的需要';
  for(const option of choices)option.setAttribute('aria-pressed',String(b===option));
  const box=document.getElementById('quizReply');
  box.innerHTML=`<blockquote><b>${label}</b><p>${safe(good)}</p><p>${safe(reason)}</p><b>条件变了呢？</b><p>${safe(change)}</p><button class="ghost" data-jump="lessonPractice">再想一次</button></blockquote>`;
  box.scrollIntoView({block:'nearest'});
 });
 root.querySelector('.reader').onclick=e=>{
  const id=e.target.closest('[data-jump]')?.dataset.jump;
  if(!id)return;
  const box=document.getElementById(id);
  if(id==='lessonAsk')box.open=true;
  if(id==='lessonPractice'&&e.target.closest('#quizReply')){document.getElementById('quizReply').textContent='';choices.forEach(o=>o.removeAttribute('aria-pressed'))}
  (box.querySelector('summary')&&id==='lessonAsk'?box.querySelector('summary'):box).focus({preventScroll:true});
  box.scrollIntoView({block:'start'});
 };
}
function bindCareSearch(){
 const box=document.getElementById('careSearch'),results=document.getElementById('careResults');
 box.oninput=()=>{
  const query=box.value.trim().toLowerCase(),matches=[];
  if(query)CARE_LIBRARY.forEach((c,i)=>c.lessons.forEach((item,j)=>{
   const full=[c.title,...item,...LESSON_NOTES[i][j],...TEACHING[i*10+j],...(i===8?careWork[j]:[])].join(' ').toLowerCase();
   if(full.includes(query))matches.push([`lesson-${i}-${j}`,TEACHING[i*10+j][0],item[0].includes(query)?0:1]);
  }));
  matches.sort((a,b)=>a[2]-b[2]);
  results.innerHTML=query?(matches.length?careLinks(matches):'<p>没找到，可以换个词，或从下面的章节选一课。</p>'):'';
  document.getElementById('shelfBrowse').hidden=!!matches.length;
 };
 const erase=document.getElementById('eraseMarks');
 if(erase)erase.onclick=()=>{
  if(!confirm('清空本机全部阅读标记？不会影响训练或生活观察。'))return;
  try{localStorage.removeItem(BOOK_KEY);careGo('library')}catch{document.getElementById('eraseInfo').textContent='清空失败，请检查浏览器存储权限。'}
 };
}
