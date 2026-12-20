// Product navigation. Preferences are opt-in, local and contain only preset IDs.
const PREFERENCE_KEY='response-autonomy-preferences-v1';
function readPreferences(){
 try{
  const choice=JSON.parse(localStorage.getItem(PREFERENCE_KEY)||'{}');
  return {
   mode: Number.isInteger(choice.mode)&&careModes[choice.mode]?choice.mode:0,
   lesson: COMMUNICATION_LESSONS.some(c=>c.id===choice.lesson)?choice.lesson:'',
   quiet: choice.quiet===true
  };
 }catch{return {mode:0,lesson:'',quiet:false}}
}
function mountPreferences(){
 const pref=readPreferences();
 const options=(rows,value)=>rows.map(([id,title])=>`<option value="${safe(id)}" ${id===value?'selected':''}>${safe(title)}</option>`).join('');
 root.insertAdjacentHTML('afterbegin',`<section class="panel"><h2>按我的节奏</h2>
  <label for="focusTopic">首页练习（有草稿时优先续练）</label>
  <select id="focusTopic">${options([['','每天两题 · 跟随今日主题'],...COMMUNICATION_LESSONS.map(c=>[c.id,c.title])],pref.lesson)}</select>
  <label for="supportStyle">说心里话时，先用哪种回应？</label>
  <select id="supportStyle">${options(careModes.map(([label],i)=>[i,label]),pref.mode)}</select>
  <label><input type="checkbox" id="quietHome" ${pref.quiet?'checked':''}> 首页隐藏待观察提示</label>
  <p class="small muted">只在本浏览器记住这些选项，共用设备可见。每次向 AI 发送仍需单独同意。</p>
  <div class="actions"><button class="secondary" id="rememberStyle">记住偏好</button><button class="ghost" id="forgetStyle">恢复默认</button></div>
  <p id="styleStatus" role="status"></p></section>`);
 function update(reset){
  const el=id=>document.getElementById(id);
  try{
   if(reset){
    localStorage.removeItem(PREFERENCE_KEY);
    el('focusTopic').value='';el('supportStyle').value='0';el('quietHome').checked=false;
   }else{
    const value={lesson:el('focusTopic').value,mode:Number(el('supportStyle').value),quiet:el('quietHome').checked};
    localStorage.setItem(PREFERENCE_KEY,JSON.stringify(value));
   }
   el('styleStatus').textContent=reset?'已恢复默认。':'已在本机记住。';
  }catch{el('styleStatus').textContent='浏览器存储不可用，偏好修改失败。'}
 }
 document.getElementById('rememberStyle').onclick=()=>update(false);
 document.getElementById('forgetStyle').onclick=()=>update(true);
}

function closeTools(){
 document.getElementById('toolList').hidden=true;
 document.getElementById('toolsToggle').setAttribute('aria-expanded','false');
}
function bindTools(){
 const toggle=document.getElementById('toolsToggle'),menu=document.getElementById('toolList');
 toggle.onclick=()=>{
  if(!menu.hidden)return closeTools();
  menu.hidden=false;
  toggle.setAttribute('aria-expanded','true');
  toggle.scrollIntoView({block:'start'});
  document.getElementById('dueCount').textContent=String(dueList().length);
 };
 menu.addEventListener('keydown',event=>{
  if(event.key==='Escape'){closeTools();toggle.focus()}
 });
 document.getElementById('paceHome').onclick=()=>openPaceGuide('observe');
 document.getElementById('daily').onclick=()=>start('daily');
 document.getElementById('random').onclick=()=>start('mixed');
 menu.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  closeTools();
  if(button.dataset.launch)careGo(button.dataset.launch);
  else if(button.hasAttribute('data-nav'))window.scrollTo(0,0);
 });
}

const situationLessons={
 'DL-01':'privacy','DL-02':'focus','DL-03':'privacy','DL-04':'brief','DL-05':'observe',
 'DL-06':'listen','DL-07':'repair','DL-08':'silence','DL-09':'risk','DL-10':'choice',
 video:'observe',book:'listen',vague:'clarify',rumour:'privacy',privacy:'privacy',work:'brief'
};
// Only general, low-stakes suggestions cross from a lesson to a new plan.
const practiceSteps={
 observe:['一条普通消息还没收到回复','先看有没有实际期限，把原因留作未知。'],
 listen:['同事在聊最近的一件小事','回应一个细节，再看对方是否想接着聊。'],
 appreciate:['同事帮我解决了一个小问题','说出一件具体的帮助和它的作用。'],
 privacy:['闲聊中被问到私事','说清愿意分享的范围，必要的工作信息另行确认。'],
 coordinate:['两人需要同时使用一个地方','先问对方的需要，再协商顺序。'],
 repair:['日常沟通中有个小误会','核实一件事，说明一项调整。'],
 brief:['一次常规进度更新','说清已确认的重点、未知项和下一步。'],
 silence:['一次熟悉的闲聊出现停顿','确认还有没有问题要回应，没有就自然结束。'],
 agency:['手头任务临时增加','说明余力，协商优先级。'],
 focus:['收到一条工作反馈','确认有没有需要核对和补正的具体事实。'],
 choice:['熟人请我临时帮忙','先看已有承诺，再说清可以帮到哪一步。'],
 review:['普通交流结束后又想起细节','只检查一次是否有新事实或待办。'],
 support:['希望同事帮忙看一份普通材料','说清帮忙范围，给对方拒绝的空间。'],
 environment:['日常协作方式让我感到不便','提出一个具体的调整，看看是否可行。'],
 clarify:['同事对安排提出疑问','问清影响下一步的条件，再说明一个依据。'],
 delivery:['同事想提前接收报告，还有数据待核','先交可用部分，标出待核项，约好谁在何时更新。'],
 risk:['收到一项需要确认权限的日常请托','先确认授权范围，只做权限内的准备。']
};
function openRelatedLesson(id){
 const lesson=COMMUNICATION_LESSONS.find(c=>c.id===id);
 if(!lesson)return;
 communicationLesson=id;
 communicationSave();
 setPage('communication');
 document.getElementById('communicationLesson')?.scrollIntoView({block:'center'});
}
function planFromLesson(id,statusId,prediction=''){
 const [context,action]=practiceSteps[id];
 openRealPractice(context,statusId,action,prediction);
}
function pendingPlans(){
 return data.coach.experiments.filter(x=>x.status==='planned').reverse();
}

function homeRow(theme,title,summary,attrs,icon){
 return `<button class="path-row ${theme}" ${attrs}>
  <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg>
  <span><strong>${safe(title)}</strong><small>${safe(summary)}</small></span>
 </button>`;
}
function renderHomeSpotlight(){
 const box=document.getElementById('homeSpotlight');
 if(page!=='home'||storageFault){box.hidden=true;return}
 const drafts=homeContinuations();
 const preferred=drafts.find(draft=>draft.kind===lastPracticePage)||drafts[0];
 const remaining=drafts.filter(draft=>draft!==preferred);
 const pref=readPreferences(),pending=!pref.quiet&&pendingPlans().length>0;
 const lesson=COMMUNICATION_LESSONS.find(c=>c.id===pref.lesson);
 const principle=dailyPrinciple();
 const done=quickState&&quickState.step===quickState.ids.length&&principleForRound(quickState)?.id===principle.id;
 const title=preferred?'继续上次练习':lesson?'练一句回应':done?'回看今天两题':'先练两题';
 const hint=preferred?preferred.stage:lesson?.title||principle.title;
 const practice=homeRow('path-practice',title,hint,'id="homePrimary"','M5 17a8 8 0 0 1-2-5C3 7 7 4 12 4s9 3 9 8-4 8-9 8c-1 0-3-.2-4-1L3 21zM8 10h8M8 14h5');
 box.hidden=false;
 box.innerHTML=`<h2 id="homeNextTitle" tabindex="-1">${preferred?safe(preferred.title):'今天，你需要什么？'}</h2>
  ${homeRow('path-rest','先歇一会儿','想静一静，或找个人陪','data-care="rest"','M4 18C0 7 10 5 21 3c-2 7 1 18-15 16M3 22c1-5 7-10 12-13')}
  ${preferred?.kind==='card'?'<div id="practiceResume">'+practice+'</div>':practice}
  ${homeRow('path-history',pending?'记一次尝试':'回看一次尝试',pending?'有计划可以补记，有机会再说':'看看哪些做法在生活里有用','id="homeGrowth"','M5 4h13a1 1 0 0 1 1 1v15H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1zM4 17h15M8 4v13M11 9h5M11 12h3')}
  ${remaining.length?`<details><summary>其他未完成练习（${remaining.length}）</summary><div class="home-drafts">${remaining.map((draft,index)=>`<div ${draft.kind==='card'?'id="practiceResume"':''}><button class="ghost" data-home-resume="${index}">${safe(draft.title)} · ${safe(draft.stage)}</button></div>`).join('')}</div></details>`:''}`;
 document.getElementById('homePrimary').onclick=()=>{
  if(preferred)return preferred.run();
  if(lesson)return openRelatedLesson(lesson.id);
  setPage('quick');
  if(page==='quick'&&!done)quickStart(principle.pair);
 };
 document.getElementById('homeGrowth').onclick=()=>{setPage('growth');window.scrollTo(0,0)};
 box.querySelectorAll('[data-home-resume]').forEach(button=>{
  button.onclick=()=>remaining[Number(button.dataset.homeResume)].run();
 });
}

function renderHome(){
 renderHomeSpotlight();
 root.innerHTML=renderDailyPrinciple({actions:false});
 bindDailyPrinciple();
}
function nextPractice(observed){
 const items=[
  ['enough','brief','这次你觉得信息还没说够。下一次可以先准备一句进度和一个更新时间。'],
  ['chose','choice','这次你想再练练怎样做选择。可以先看承诺和余力，再决定答应多少。'],
  ['space','review','这次你提到很难留白。可以练一次怎样确认有无待办。'],
  ['noticed','observe','想更早察觉自己想追加解释的时刻，可以先分清事实和猜测。']
 ];
 const suggestion=items.find(([key])=>observed.checks[key]===false);
 if(suggestion)return suggestion.slice(1);
 if(observed.evidence==='supported')return ['repair','你记下了支持原先担心的事实。可以看看具体影响，选择是否需要补救。'];
 if(observed.evidence==='not-observed')return ['agency','这一次，你没有观察到所担心的后果。愿意的话，再试一次说清自己的选择。'];
 return ['observe','这次的信息还不够。可以让结果先留白，有新事实时再看。'];
}
function growthRecap(){
 const history=data.coach.experiments.filter(x=>x.status==='observed')
  .sort((a,b)=>Date.parse(b.observedAt)-Date.parse(a.observedAt));
 if(!history.length)return '<p>还没有记下真实尝试。有合适的机会，再回来写一句就好。</p>';
 const latest=history[0], [topic,reason]=nextPractice(latest);
 const label=COMMUNICATION_LESSONS.find(c=>c.id===topic).title;
 return `<h3>${safe(latest.observedDate)} · 最近一次</h3>
  <p>我打算试试　${safe(latest.action)}</p>
  <div class="growth-fact"><b>实际发生</b><p>${safe(latest.actual)}</p></div>
  ${latest.learning?`<p>留给下次　${safe(latest.learning)}</p>`:''}
  <p>${safe(reason)}</p>
  <button class="secondary" data-next-lesson="${topic}">${safe(label)}</button>`;
}
function renderGrowth(){
 const pending=pendingPlans();
 root.innerHTML=`<section class="panel"><h2>我的成长</h2>
  ${pending.length?`<p>选择一次尝试，写一句实际发生的事就够了。</p>${pending.map(observationForm).join('')}`:''}
  ${growthRecap()}
  <div class="actions"><button id="growthDone" class="primary">今天就到这里</button>
   <button id="growthNew" class="ghost">新建真实计划</button>
   <button id="growthStats" class="ghost">全部复盘统计</button>
   <button class="ghost" data-care="journal">生活观察 · 仅本机</button></div>
   <p role="status" id="growthStatus"></p></section>`;
 bindObservations();
 document.getElementById('growthDone').onclick=finishPractice;
 document.getElementById('growthNew').onclick=()=>openRealPractice('','growthStatus');
 document.getElementById('growthStats').onclick=()=>setPage('stats');
}
document.addEventListener('click',event=>{
 const link=event.target.closest('[data-next-lesson]');
 if(link)openRelatedLesson(link.dataset.nextLesson);
});
