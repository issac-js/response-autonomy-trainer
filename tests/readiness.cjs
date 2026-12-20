// Isolated local regression tests. Never contacts production or invokes a model.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),outDir=process.env.RAT_RESULTS_DIR||'/tmp/rat-readiness';
const result={engine:process.env.RAT_BROWSER||'chromium',tests:[],errors:[],externalRequests:[],limitations:['Device emulation, not a physical iPhone. Cloud and model responses are isolated fixtures.']};
const allowed=new Set(['index.html','sw.js','manifest.webmanifest','vendor/workbuddy-cloud-sdk.js','assets/icon-180.png','assets/icon-512.png']);
async function openTool(p,selector){
 await p.click('#toolsToggle');
 await p.click('#toolList '+selector);
}
async function main(){
 fs.mkdirSync(outDir,{recursive:true});
 let navigationStatus=200;
 const server=http.createServer((req,res)=>{const name=new URL(req.url,'http://local').pathname.slice(1)||'index.html';if(!allowed.has(name)){res.writeHead(404);res.end();return}if(name==='index.html'&&navigationStatus!==200){res.writeHead(navigationStatus,{'cache-control':'no-store'});res.end('fixture status '+navigationStatus);return}const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png'};res.writeHead(200,{'content-type':types[path.extname(name)],'cache-control':'no-store'});res.end(fs.readFileSync(path.join(root,name)))});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/`;
 async function stopServer(){
  if(!server.listening)return;
  server.closeAllConnections?.();
  await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
 }
 let b;
 try{
 b=await pw[result.engine].launch({headless:true});
 async function fresh(options={}){const c=await b.newContext({...pw.devices['iPhone 13'],serviceWorkers:'block',...options});await c.route('**/*',route=>{if(route.request().url().startsWith(base))return route.continue();result.externalRequests.push(route.request().url());return route.abort()});const p=await c.newPage();p.on('pageerror',e=>result.errors.push(e.message));p.on('dialog',d=>d.accept());await p.goto(base);return {c,p}}
 async function test(name,fn){await fn();result.tests.push(name);console.log('PASS '+name)}
 async function beginCommunication(p){if(await p.locator('#communicationStart').isVisible())await p.click('#communicationStart')}
 async function toRate(p,ids=['RA-001']){await p.evaluate(ids=>start('single',ids),ids);await p.fill('#reply','合成原话：我先核对事实');await p.click('#commitSingle');await p.click('[data-choice=skip]')}
 async function mockedSync(p){await p.evaluate(()=>{cloudSession={user:{id:'fixture-user'}};cloudEnsureSession=async()=>cloudSession;cloudMeta={base:0,baseHash:'',owner:'',enabled:false,auto:false};cloudMetaWrite=()=>{};cloudClient={};})}
 await test('reading depth keeps answers, teaches before asking, and presets require fresh consent',async()=>{
  const {c,p}=await fresh({viewport:{width:320,height:568},colorScheme:'dark'});
  await openTool(p,'[data-launch=library]');await p.click('[data-care=intro]');
  assert.match(await p.innerText('body'),/心跳/);
  await p.click('[data-care=lesson-0-0]');
  assert.match(await p.innerText('#careTitle'),/再改改/);
  await p.click('[data-jump=lessonEnd]');assert.equal(await p.innerText('#quizReply'),'');
  await p.click('[data-jump=lessonPractice]');await p.tap('[data-judge=false]');
  assert.match(await p.innerText('#quizReply'),/扣款/);
  await p.click('#quizReply button');assert.equal(await p.innerText('#quizReply'),'');
  await p.click('summary:has-text("用自己的话练一遍")');await p.fill('#lessonOwn','合成内容');
  for(const depth of ['brief','deep','standard']){
   await p.click('[data-depth='+depth+']');
   assert.ok(await p.isVisible('.marks [data-mark=again]'));
   assert.equal(await p.inputValue('#lessonOwn'),'合成内容');
   for(const mode of ['brief','deep','standard'])assert.equal(await p.isVisible('[data-explanation='+mode+']'),mode===depth||(mode==='standard'&&depth==='deep'));
  }
  await p.click('[data-jump=lessonAsk]');
  for(let k=0;k<9;k++){
   await p.fill('#tutorText','我的问题');await p.check('#lessonAsk .authorize input');
   await p.selectOption('select.starter',String(k));
   assert.match(await p.inputValue('#tutorText'),/^我的问题\n.+/);
   assert.ok(await p.isDisabled('#lessonAsk .ask-send'));
   assert.ok(await p.isEnabled('#lessonAsk .authorize input'));
   assert.doesNotMatch(await p.textContent('#lessonAsk .payload div'),/合成内容/);
  }
  await p.click('[data-care=library]');
  await p.click('#shelfBrowse summary:has-text("见到领导")');
  await p.click('#shelfBrowse [data-care=lesson-8-0]');await p.click('button:has-text("沿“见到领导")');
  assert.ok(await p.isVisible('[data-lesson=lesson-3-3]'));
  await c.close();
 });
 await test('classroom teaches all 120 concepts before practice, with offline judgment, rationale and editable feedback',async()=>{
  const {c,p}=await fresh({viewport:{width:320,height:568},colorScheme:'dark'});
  await c.setOffline(true);
  const totals=await p.evaluate(()=>{
   const questions=new Set(),examples=new Set();
   let replies=0;
   careGo('library');
   for(let i=0;i<12;i++)for(let j=0;j<10;j++){
    renderCare('lesson-'+i+'-'+j);
    const [why,example]=LESSON_NOTES[i][j];
    const [headline,goal,story,question,preferred,other,reason,change]=TEACHING[i*10+j],answer=true;
    const get=s=>root.querySelector(s),lesson=get('.reader');
    if(!lesson||![goal,story,question,preferred,other,...(i+j?[why,example]:["内感受","委屈"])].every(part=>lesson.innerText.includes(part))||!(get('.worked').compareDocumentPosition(get('.lesson-quiz'))&Node.DOCUMENT_POSITION_FOLLOWING))throw Error('Missing teaching '+i+' '+j);
    questions.add(question);examples.add(example);
    for(const value of [!answer,answer,'skip']){
     get('[data-judge="'+value+'"]').click();
     const result=get('#quizReply').textContent;
     if(!result.includes(reason)||!result.includes(change)||!result.includes(preferred)||(value===answer)!==result.includes('抓住'))throw Error('No explanation '+i+' '+j);
    }
    for(const button of root.querySelectorAll('[data-reflect]')){
     const id=button.dataset.reflect,input=document.getElementById(id),feedback=get('#result-'+id);
     input.value='合成练习内容 <img onerror=x>';button.click();
     if(!feedback.textContent.includes('合成练习内容')||feedback.querySelector('img'))throw Error('Response '+id);
     input.dispatchEvent(new Event('input',{bubbles:true}));
     if(feedback.textContent)throw Error('Stale reply '+id);
     replies++;
    }
   }
   return [questions.size,examples.size,replies,localStorage.getItem(BOOK_KEY),JSON.stringify([sessionStorage,localStorage]).includes('合成练习内容')];
  });
  assert.deepEqual(totals,[120,120,130,null,false]);
  await c.close();
 });
 await test('classroom short message distinguishes private feelings from an unconfirmed handoff and supports review without grading',async()=>{
  const {c,p}=await fresh({viewport:{width:320,height:568}});
  await openTool(p,'[data-launch=library]');await p.fill('#careSearch','读心式推断');
  await p.click('#careResults [data-care=lesson-8-1]');
  assert.match(await p.innerText('.worked'),/三点/);
  await p.click('[data-jump=lessonPractice]');
  await p.click('[data-reflect=careFirst]');assert.match(await p.innerText('#result-careFirst'),/写一句/);
  await p.fill('#careFirst','就事论事');await p.tap('[data-reflect=careFirst]');
  assert.match(await p.innerText('#result-careFirst'),/失落/);
  await p.click('#changeCase > summary');await p.fill('#careSecond','就事论事');await p.tap('[data-reflect=careSecond]');
  assert.match(await p.innerText('#result-careSecond'),/两轮原话一样/);
  assert.match(await p.innerText('#result-careSecond'),/请确认今天/);
  await p.fill('#careSecond','请确认可以接收吗');await p.click('[data-reflect=careSecond]');
  assert.doesNotMatch(await p.innerText('#result-careSecond'),/尚未看出|两轮原话一样/);
  await p.click('[data-mark=again]');await p.reload();await openTool(p,'[data-launch=library]');
  await p.click('.reader-progress > .care-links button');assert.equal(await p.inputValue('#careFirst'),'');
  await p.click('[data-mark=clear]');await p.click('[data-care=library]');
  assert.match(await p.innerText('.reader-progress'),/自评已理解 1/);
  await p.click('.reader-progress summary');await p.click('#eraseMarks');
  assert.deepEqual(await p.evaluate('[localStorage.getItem(BOOK_KEY),localStorage.getItem(STORE)]'),[null,null]);
  await c.close();
 });
 await test('classroom tutor explicitly sends only the preview, supports follow-ups and protects unrelated text',async()=>{
  const {c,p}=await fresh();
  await p.evaluate(()=>{
   careGo('lesson-8-1');window.calls=[];
   loadCloudSdk=async()=>({llm:{models:{list:async()=>[{id:'fixture'}]},chat:{completions:{create:async function*(req){
    calls.push(req.messages[1].content);yield {choices:[{delta:{content:'示范回应 '+calls.length}}]};
   }}}}});
  });
  await p.fill('#careFirst','这是不发送的本机练习');
  await p.click('[data-jump=lessonAsk]');await p.fill('#tutorText','请举例');
  const send='#lessonAsk .ask-send',agree='#lessonAsk .authorize input';
  assert.ok(await p.isDisabled(send));await p.check(agree);await p.fill('#tutorText','家庭场景呢');
  assert.ok(await p.isDisabled(send));await p.check(agree);
  const preview=await p.textContent('#lessonAsk .payload div');
  await p.tap(send);await p.waitForFunction('calls.length===1');
  assert.equal(await p.evaluate('calls[0]'),preview);assert.doesNotMatch(preview,/不发送/);
  assert.match(await p.innerText('#lessonAsk .turns'),/示范回应 1/);assert.ok(await p.isDisabled(send));
  await p.fill('#tutorText','再短一点');await p.check(agree);await p.click(send);
  assert.match(await p.evaluate('calls[1]'),/家庭场景呢/);
  await p.fill('#tutorText','单独问题');await p.uncheck('#lessonAsk .context-choice input');
  await p.check(agree);await p.click(send);assert.doesNotMatch(await p.evaluate('calls[2]'),/示范回应/);
  await p.click('#lessonAsk .ask-clear');assert.equal(await p.innerText('#lessonAsk .turns'),'');
  await p.click('[data-comment=careFirst]');const area='#result-careFirst ';
  await p.check(area+'.authorize input');await p.fill('#careFirst','改过的合成原话');assert.equal(await p.locator(area+'.ask-send').count(),0);
  await p.click('[data-comment=careFirst]');await p.check(area+'.authorize input');await p.click(area+'.ask-send');
  assert.match(await p.evaluate('calls[3]'),/改过的合成原话/);assert.doesNotMatch(await p.evaluate('calls[3]'),/单独问题/);
  assert.match(await p.innerText(area+'.turns'),/示范回应 4/);
  await p.click('[data-care=chapter-8]');
  assert.doesNotMatch(await p.evaluate('JSON.stringify([sessionStorage,localStorage])'),/改过的合成原话|单独问题|家庭场景/);
  await c.close();
 });
 await test('classroom safety, network errors and stale model messages never render an unsafe or invented answer',async()=>{
  const {c,p}=await fresh();
  await p.evaluate(()=>{
   careGo('lesson-3-0');window.sent=0;
   loadCloudSdk=async()=>({llm:{models:{list:async()=>[{id:'fixture'}]}}});
   collect=async()=>{sent++;if(!window.output)throw Error();return output};
  });
  await p.click('[data-jump=lessonAsk]');
  for(const text of ['想轻生','我要停药','我突发严重胸痛']){
   await p.fill('#tutorText',text);assert.ok(await p.isDisabled('.authorize input'));
   assert.ok(await p.isVisible('.ask-status [data-care]'));
  }
  assert.equal(await p.evaluate('sent'),0);
  for(const out of ['','<img src=x onerror=alert(1)>','你一定患有抑郁症']){
   await p.evaluate(v=>window.output=v,out);await p.fill('#tutorText','如何和人打招呼？');
   await p.check('.authorize input');await p.click('.ask-send');
   assert.equal(await p.locator('.turns .worked,.tutor img').count(),0);
   assert.ok(await p.isDisabled('.ask-send'));assert.match(await p.innerText('.ask-status'),/不会自动重发|医生/);
  }
  await p.evaluate(()=>loadCloudSdk=()=>new Promise(r=>window.resume=()=>r({llm:{models:{list:async()=>[{id:'fixture'}]}}})));
  await p.check('.authorize input');await p.click('.ask-send');await p.click('[data-care=chapter-3]');
  await p.evaluate(()=>window.resume());assert.equal(await p.evaluate('sent'),3);
  await c.close();
 });
 await test('classroom covers both boundary roles, kind words, a finite review and numbered card search',async()=>{
  const {c,p}=await fresh();
  for(const [route,field,id] of [['boundary','careAsk','careAsk'],['boundary','careLimit','careLimit'],['kind','kindLine','kindLine'],['review','review3','review']]){
   await p.evaluate(r=>careGo(r),route);
   if(field==='careLimit')await p.click('summary:has-text("换到接请求")');
   await p.fill('#'+field,'合成一句');await p.click('[data-reflect="'+id+'"]');
   assert.match(await p.innerText('#result-'+id),/合成一句/);
  }
  await openTool(p,'[data-nav=bank]');await p.fill('#search','ra-001');
  assert.equal(await p.locator('#bankrows [data-start]').count(),1);
  await p.fill('#search','ZZunknown');assert.match(await p.innerText('#bankrows'),/没找到/);
  await c.close();
 });
 await test('classroom account switch blocks manual overwrite from a different owner',async()=>{
  const {c,p}=await fresh();await mockedSync(p);
  const r=await p.evaluate(async()=>{
   cloudMeta.owner='unrelated';let sent=0;cloudPull=async()=>{sent++;return null};
   const status=await cloudPush(true);
   const prior=cloudFlash;await cloudPullNow();return [status.status,sent,prior,cloudFlash];
  });
  assert.deepEqual(r.slice(0,2),['conflict',0]);assert.match(r[2],/阻止上传/);assert.match(r[3],/阻止覆盖/);
  await c.close();
 });

 await test('growth maps conditions to editable plans and one-field observations without counting unknowns',async()=>{
  const {c,p}=await fresh();
  assert.equal(await p.locator('#homeSpotlight .path-row:visible').count(),3);
  assert.equal(await p.locator('#toolList').isVisible(),false);
  await openTool(p,'[data-nav=communication]');
  await p.selectOption('#communicationLesson','delivery');
  await beginCommunication(p);
  for(const text of ['合成交接一','合成交接二']){
   await p.fill('#communicationOwn',text);await p.click('#communicationCommit');
  }
  await p.click('.turn-review > summary');
  await p.selectOption('.turn-review select','1');
  assert.equal(await p.inputValue('.turn-review textarea'),'合成交接二');
  await p.fill('.turn-review textarea','改写用于点评');await p.click('.turn-review > button');
  assert.match(await p.innerText('.turn-review .payload div'),/改写用于点评/);
  assert.doesNotMatch(await p.innerText('.turn-review .payload div'),/合成交接一|合成交接二/);
  assert.equal(await p.evaluate('communicationProgress.delivery.answers[1]'),'合成交接二');
  await p.click('#communicationTransfer');
  assert.match(await p.inputValue('#realContext'),/同事想提前/);
  assert.match(await p.inputValue('#realAction'),/待核项/);
  assert.equal(await p.evaluate('data.coach.experiments.length'),0);
  await p.fill('#realAction','合成动作');await p.click('#realPlan');
  await p.reload();assert.match(await p.innerText('#homeGrowth'),/记一次尝试/);
  assert.doesNotMatch(await p.innerText('body'),/合成动作/);
  await p.click('#homeGrowth');await p.click('.coach-pending > summary');
  assert.equal(await p.locator('#root textarea:visible').count(),1);
  await p.fill('[id^=actual-]','合成观察 <img src=x>');await p.click('[data-observe]');
  assert.equal(await p.locator('#root img').count(),0);
  assert.match(await p.innerText('.growth-fact'),/合成观察/);
  assert.equal(await p.evaluate('data.coach.experiments.length'),1);
  assert.equal(await p.evaluate('coachMetrics().enough.total'),0);
  await p.click('[data-next-lesson=observe]');assert.equal(await p.inputValue('#communicationLesson'),'observe');
  await c.close();
 });
 await test('growth maps dialogue to the intended course and simulation to a real plan',async()=>{
  const {c,p}=await fresh();
  await p.evaluate(()=>{communicationLesson='appreciate';startDialogue('DL-01')});
  for(let i=0;i<3;i++){
   await p.fill('#dialogueOwn','合成原话');await p.click('#commitReply');
   await p.click('[data-dialogue-choice="0"]');await p.click('#dialogueNext');
  }
  assert.equal(await p.locator('.turn-review option').count(),3);
  await p.click('#dialogueVariant');assert.equal(await p.inputValue('#communicationLesson'),'privacy');
  await openTool(p,'[data-nav=coach]');await p.selectOption('#coachScenario','work');
  await p.fill('#coachPrediction','可能忘记重点');await p.click('#coachStart');
  for(let i=0;i<3;i++){
   await p.fill('#coachOwn','练习里的私密描述');await p.click('#coachCommit');await p.click('[data-coach-action=fact]');
  }
  assert.equal(await p.locator('.turn-review option').count(),3);
  await p.click('#coachFinish');await p.click('#lastPlan');
  assert.equal(await p.inputValue('#realPrediction'),'可能忘记重点');
  assert.match(await p.inputValue('#realAction'),/下一步/);
  assert.doesNotMatch(await p.inputValue('#realContext'),/私密描述/);
  await p.click('#realPlan');await p.reload();await p.click('#homeGrowth');
  await p.click('.coach-pending > summary');await p.fill('[id^=actual-]','忘了说更新时间');
  await p.click('.observation-options summary');await p.selectOption('[id$="-enough"]','no');
  await p.click('[data-observe]');await p.click('[data-next-lesson=brief]');
  assert.equal(await p.inputValue('#communicationLesson'),'brief');
  await c.close();
 });
 await test('growth local choices survive reload and all learning paths have a destination',async()=>{
  const {c,p}=await fresh();
  const previous=await p.evaluate(()=>{save({sync:false});return cloudSnapshot()});
  await openTool(p,'[data-nav=settings]');
  await p.selectOption('#focusTopic','delivery');await p.selectOption('#supportStyle','7');
  await p.check('#quietHome');await p.click('#rememberStyle');await p.reload();
  await p.click('#homePrimary');assert.equal(await p.inputValue('#communicationLesson'),'delivery');
  await openTool(p,'[data-launch=talk]');assert.equal(await p.inputValue('#careMode'),'7');assert.ok(await p.isDisabled('#careSend'));
  assert.equal(await p.evaluate('cloudSnapshot()'),previous);
  assert.ok(await p.evaluate(()=>{
   const valid=id=>COMMUNICATION_LESSONS.some(c=>c.id===id)&&!!practiceSteps[id];
   return chapterCases.length===CARE_LIBRARY.length&&chapterCases.every((c,i)=>c.length===3&&careStudy('chapter',i,NaN).includes(safe(c[0])))&&
    SCENARIOS.every(s=>valid(situationLessons[s.id]))&&Object.keys(PRACTICES).every(id=>valid(situationLessons[id]))&&
    CARE_LIBRARY.every((chapter,i)=>chapter.lessons.every((_,j)=>{
     const id=i===8?careWork[j][3]:careApplications[i][j];
     return valid(id)||Object.hasOwn(careActivityNames,id);
    }));
  }));
  await openTool(p,'[data-nav=settings]');await p.click('#forgetStyle');assert.equal(await p.evaluate('localStorage.getItem(PREFERENCE_KEY)'),null);
  await openTool(p,'[data-nav=bank]');assert.equal(await p.locator('[data-start]').count(),8);
  await p.click('#bankrows .secondary');assert.equal(await p.locator('[data-start]').count(),16);
  await c.close();
 });
 await test('mobile recall uses compact shell and a visible primary action',async()=>{const {c,p}=await fresh();await openTool(p,'#daily');assert.equal(await p.locator('.hero').isVisible(),false);const rect=await p.locator('#commitSingle').boundingBox();assert.ok(rect.y+rect.height<=p.viewportSize().height);assert.equal(await p.locator('[data-choice]').count(),0);await c.close()});
 await test('typing keeps the commit directly after the answer and above optional voice controls',async()=>{
  const {c,p}=await fresh({viewport:{width:402,height:874}});
  await openTool(p,'#daily');await p.fill('#reply','I will confirm the facts.');
  const layout=await p.evaluate(()=>{
   const rect=id=>document.getElementById(id).getBoundingClientRect();
   return {gap:rect('commitSingle').top-rect('reply').bottom,below:rect('voice-slot').top>=rect('commitSingle').bottom};
  });
  assert.ok(layout.gap>=0&&layout.gap<=32);assert.equal(layout.below,true);
  await p.tap('#commitSingle');assert.equal(await p.evaluate('phase'),'pick');
  await p.tap('[data-choice=skip]');await p.tap('[data-rate=good]');assert.equal(await p.evaluate('data.history.length'),1);
  await c.close();
 });
 await test('grading stays visible in a 2x2 grid and reserves content space',async()=>{const {c,p}=await fresh();await toRate(p);assert.equal(await p.locator('.optional-review').getAttribute('open'),null);const metrics=await p.evaluate(()=>{const bar=document.querySelector('.grade-actions');return {position:getComputedStyle(bar).position,top:bar.getBoundingClientRect().top,bottom:bar.getBoundingClientRect().bottom,clearance:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--action-clearance')),height:bar.getBoundingClientRect().height}});assert.equal(metrics.position,'fixed');assert.ok(metrics.bottom<=844&&metrics.top>0);assert.ok(metrics.clearance>metrics.height);await p.screenshot({path:path.join(outDir,'iphone-feedback.png'),fullPage:false});await c.close()});
 await test('keyboard layout yields to text input and first save tap completes once',async()=>{const {c,p}=await fresh();await toRate(p);await p.locator('.optional-review > summary').click();await p.fill('#reflection','合成复盘');assert.equal(await p.evaluate("document.body.classList.contains('keyboard-open')"),true);assert.equal(await p.locator('.grade-actions').evaluate(e=>getComputedStyle(e).position),'static');await p.click('[data-rate=good]');assert.equal(await p.evaluate('data.history.length'),1);await c.close()});
 await test('320px, landscape and enlarged text keep controls inside viewport',async()=>{const {c,p}=await fresh();for(const size of [{width:320,height:568},{width:844,height:390},{width:430,height:932}]){await p.setViewportSize(size);await toRate(p);await p.addStyleTag({content:'body{font-size:20px}button{font-size:20px}'});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.ok(await p.locator('[data-rate=easy]').isVisible())}await c.close()});
 await test('tab resume restores phase, answer, queue and reflection without recording a review',async()=>{const {c,p}=await fresh();await toRate(p,['RA-001','RA-002']);await p.locator('.optional-review > summary').click();await p.fill('#reflection','恢复这段复盘');await p.reload();await p.click('#practiceResume button');assert.equal(await p.evaluate('phase'),'rate');assert.equal(await p.evaluate('session[0]'),'RA-002');assert.equal(await p.evaluate('textDraft'),'合成原话：我先核对事实');assert.equal(await p.inputValue('#reflection'),'恢复这段复盘');assert.equal(await p.evaluate('data.history.length'),0);await c.close()});
 await test('persistent draft retention is opt-in, expires and can be cleared',async()=>{const {c,p}=await fresh();await openTool(p,'[data-nav=settings]');await p.check('#keepPractice');await toRate(p);await p.evaluate(()=>{practiceRemember();sessionStorage.clear()});await p.reload();await p.click('#practiceResume button');assert.equal(await p.evaluate('phase'),'rate');await p.click('#practiceBack');await openTool(p,'[data-nav=settings]');await p.uncheck('#keepPractice');assert.equal(await p.evaluate('localStorage.getItem(PRACTICE_KEY)'),null);await p.evaluate(()=>{const s=JSON.parse(sessionStorage.getItem(PRACTICE_KEY));s.at=Date.now()-8*86400000;sessionStorage.setItem(PRACTICE_KEY,JSON.stringify(s))});assert.equal(await p.evaluate('practiceRead()'),null);await c.close()});
 await test('first generated challenge has all four options and preserves the complete question',async()=>{const {c,p}=await fresh();await p.evaluate(async()=>{aiGenerateCase=async()=>({...CARDS[0],id:'RA-901',group:'随机挑战',generated:true});await startChallenge('hard')});await p.fill('#reply','合成挑战回答');await p.click('#commitSingle');assert.equal(await p.locator('[data-choice="0"],[data-choice="1"],[data-choice="2"],[data-choice="3"]').count(),4);await p.click('[data-choice=skip]');await p.click('[data-rate=good]');assert.equal(await p.evaluate('generatedFor(data.history[0]).question'),await p.evaluate('CARDS[0].question'));assert.equal(await p.evaluate('Object.hasOwn(data.history[0],\"generatedCard\")'),false);assert.equal(await p.evaluate('Object.keys(data.cards).length'),0);assert.equal(await p.evaluate('startedToday()'),0);await c.close()});
 await test('generated ids do not reuse saved ids after a reload',async()=>{const {c,p}=await fresh();const ids=await p.evaluate(async()=>{const card={...CARDS[0],mechanism:'authority'};loadCloudSdk=async()=>({llm:{models:{list:async()=>[{id:'test'}]}}});collectWithFallback=async()=>({text:JSON.stringify(card)});const a=await aiGenerateCase('高难');data.cards[a.id]={};genLast=0;genSeq=0;const z=await aiGenerateCase('高难');return [a.id,z.id]});assert.notEqual(ids[0],ids[1]);await c.close()});
 await test('late AI feedback cannot render on another card',async()=>{const {c,p}=await fresh();await toRate(p,['RA-001','RA-002']);await p.evaluate(()=>{aiAnalyze=()=>new Promise(resolve=>window.finishAI=resolve)});await p.locator('.optional-review > summary').click();await p.click('#aiAnalyze');await p.click('[data-rate=good]');await p.fill('#reply','第二题原话');await p.click('#commitSingle');await p.click('[data-choice=skip]');await p.evaluate(()=>window.finishAI({fact:'上一题结果',boundary:'边界',length:'长度',rewrite:'示范'}));await p.waitForFunction('aiBusy===false');assert.equal(await p.textContent('#aiOut'),'');await c.close()});
 await test('late case generation does not pull the user away from settings',async()=>{const {c,p}=await fresh();await p.evaluate(()=>{aiGenerateCase=()=>new Promise(resolve=>window.finishCase=resolve);window.caseTask=startChallenge('hard');setPage('settings')});await p.evaluate(async()=>{window.finishCase({...CARDS[0],id:'RA-901',generated:true});await window.caseTask});assert.equal(await p.evaluate('page'),'settings');await c.close()});
 await test('equal revisions with different payloads produce a conflict',async()=>{const {c,p}=await fresh();await mockedSync(p);await p.evaluate(async()=>{data.writes={local:'本机'};save();cloudPull=async()=>({revision:data.revision,payload:{...data,writes:{remote:'云端'}},updated_at:'2026-11-08T00:00:00Z'});await cloudSync(true)});assert.match(await p.evaluate('cloudFlash'),/内容不同/);assert.equal(await p.evaluate('data.writes.local'),'本机');assert.equal(await p.evaluate('cloudMeta.baseHash'),'');await c.close()});
 await test('identical payloads establish a content baseline',async()=>{const {c,p}=await fresh();await mockedSync(p);await p.evaluate(async()=>{save();cloudPull=async()=>({revision:data.revision,payload:JSON.parse(JSON.stringify(data))});await cloudSync(true)});assert.match(await p.evaluate('cloudFlash'),/内容一致/);assert.equal((await p.evaluate('cloudMeta.baseHash')).length,64);await c.close()});
 await test('upload uses both cloud timestamp and counter as concurrency guards',async()=>{const {c,p}=await fresh();await mockedSync(p);const v=await p.evaluate(async()=>{save();const remote={revision:data.revision,payload:JSON.parse(JSON.stringify(data)),updated_at:'2026-11-08T00:00:00Z'};await cloudBase(remote.payload,'fixture-user');data.writes={local:'新记录'};save();const guards=[];cloudClient={database:{from:()=>({update:row=>{window.uploaded=row;const q={eq:(key,value)=>{guards.push([key,value]);return q},select:async()=>({data:[{revision:row.revision}]})};return q}})}};await cloudPush(false,remote);return {guards,revision:data.revision,uploaded:window.uploaded.revision,hash:cloudMeta.baseHash}});assert.deepEqual(v.guards.map(x=>x[0]),['revision','updated_at']);assert.equal(v.revision,v.uploaded);assert.equal(v.hash.length,64);await c.close()});
 await test('edits during upload survive a delayed server acknowledgement',async()=>{const {c,p}=await fresh();await mockedSync(p);const v=await p.evaluate(async()=>{save();const remote={revision:data.revision,payload:JSON.parse(JSON.stringify(data)),updated_at:'2026-11-08T00:00:00Z'};await cloudBase(remote.payload,'fixture-user');data.writes={local:'上传版本'};save();cloudClient={database:{from:()=>({update:()=>{const q={eq:()=>q,select:async()=>{data.writes={local:'上传期间的新改动'};save();return {data:[{}]}}};return q}})}};await cloudPush(false,remote);return {value:data.writes.local,persisted:JSON.parse(localStorage.getItem(STORE)).writes.local}});assert.equal(v.value,'上传期间的新改动');assert.equal(v.persisted,v.value);await c.close()});
 await test('background sync defers adopting remote data during active recall',async()=>{const {c,p}=await fresh();await mockedSync(p);await p.evaluate(async()=>{save();await cloudBase(data,'fixture-user');const remote={revision:data.revision+1,payload:{...data,revision:data.revision+1,writes:{cloud:'云端新内容'}}};cloudPull=async()=>remote;start('single',['RA-001']);await cloudSync(false)});assert.equal(await p.locator('#reply').count(),1);assert.match(await p.evaluate('cloudFlash'),/保留当前练习/);await c.close()});
 await test('switching accounts never automatically uploads the previous account snapshot',async()=>{const {c,p}=await fresh();await mockedSync(p);await p.evaluate(async()=>{cloudMeta.owner='other-user';cloudPull=async()=>{throw Error('must not pull')};await cloudSync(true)});assert.match(await p.evaluate('cloudFlash'),/内容不同/);await c.close()});
 await test('expired input controls do not reactivate keyboard layout',async()=>{const {c,p}=await fresh();await openTool(p,'[data-nav=settings]');await p.check('#timer');assert.equal(await p.evaluate("document.body.classList.contains('keyboard-open')"),false);await c.close()});
 await test('all communication lessons require independent recall and a changed-condition reply without learning writes',async()=>{const {c,p}=await fresh();const before=await p.evaluate('localStorage.getItem(STORE)');for(const id of await p.evaluate('COMMUNICATION_LESSONS.map(x=>x.id)')){await p.evaluate(id=>{communicationLesson=id;setPage('communication')},id);assert.equal(await p.locator('.quote-reply').count(),0);assert.equal(await p.locator('#communicationCommit').isDisabled(),true);await beginCommunication(p);await p.fill('#communicationOwn','第一轮：我先听清需要');await p.click('#communicationCommit');assert.equal(await p.locator('#communicationVariant').count(),1);assert.equal(await p.inputValue('#communicationOwn'),'');await beginCommunication(p);await p.fill('#communicationOwn','第二轮：条件变化，调整顺序');await p.click('#communicationCommit');assert.equal(await p.locator('#communicationTransfer').count(),1);await p.click('#communicationAgain');assert.equal(await p.inputValue('#communicationOwn'),'');assert.equal(await p.locator('#communicationVariant').count(),1)}assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close()});
 await test('communication session resumes and user text stays escaped',async()=>{const {c,p}=await fresh();await openTool(p,'[data-nav=communication]');await p.selectOption('#communicationLesson','coordinate');await beginCommunication(p);await p.fill('#communicationOwn','<img src=x onerror=window.injected=1>');await p.click('#communicationCommit');await p.reload();await openTool(p,'[data-nav=communication]');assert.equal(await p.locator('#communicationVariant').count(),1);assert.equal(await p.locator('.quote-reply').textContent(),'<img src=x onerror=window.injected=1>');assert.equal(await p.locator('#root img').count(),0);assert.equal(await p.evaluate('window.injected'),undefined);await p.selectOption('#communicationLesson','observe');await p.reload();await openTool(p,'[data-nav=communication]');assert.equal(await p.inputValue('#communicationLesson'),'observe');await c.close()});
 await test('real-plan handoff preserves an existing private draft and requires explicit saving',async()=>{const {c,p}=await fresh();await p.evaluate(()=>{coachPane='real';setPage('coach')});await p.fill('#realContext','已有真实情境草稿');await openTool(p,'[data-nav=communication]');for(let i=0;i<2;i++){await beginCommunication(p);await p.fill('#communicationOwn','合成独立回应');await p.click('#communicationCommit')}await p.click('#communicationTransfer');assert.equal(await p.inputValue('#realContext'),'已有真实情境草稿');assert.equal(await p.evaluate('data.coach.experiments.length'),0);if(!await p.isVisible('#realPrediction'))await p.click('.plan-options summary');await p.fill('#realPrediction','我的具体预测');await p.fill('#realAction','只试一次先复述');await p.click('#realPlan');assert.equal(await p.evaluate('data.coach.experiments[0].context'),'已有真实情境草稿');await c.close()});
 await test('clearing temporary drafts also clears communication progress',async()=>{const {c,p}=await fresh();await openTool(p,'[data-nav=communication]');await beginCommunication(p);await p.fill('#communicationOwn','清除这段未提交原话');await p.click('#practiceBack');await p.locator('#unsavedNotice summary').click();await p.click('#unsavedClear');assert.equal(await p.evaluate('sessionStorage.getItem(COMMUNICATION_KEY)'),null);await p.reload();await openTool(p,'[data-nav=communication]');assert.equal(await p.inputValue('#communicationOwn'),'');await c.close()});
 await test('communication lessons fit narrow and landscape screens with enlarged text',async()=>{const {c,p}=await fresh();await openTool(p,'[data-nav=communication]');await p.selectOption('#communicationLesson','coordinate');await p.addStyleTag({content:'body{font-size:20px}button{font-size:20px}'});for(const size of [{width:320,height:568},{width:390,height:844},{width:844,height:390}]){await p.setViewportSize(size);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await beginCommunication(p);await p.fill('#communicationOwn','合成判断');await p.click('#communicationCommit');if(await p.locator('#communicationTransfer').count())await p.click('#communicationAgain');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.ok(await p.locator('#communicationCommit').isVisible())}await p.screenshot({path:path.join(outDir,'communication-landscape.png')});await c.close()});
 await test('communication handoff never replaces an unfinished coach simulation',async()=>{const {c,p}=await fresh();await p.evaluate(()=>{setPage('coach');coachBegin('book','合成预测',null)});const id=await p.evaluate('data.coach.draft.id');await p.click('#practiceBack');await openTool(p,'[data-nav=communication]');for(let i=0;i<2;i++){await beginCommunication(p);await p.fill('#communicationOwn','合成原话');await p.click('#communicationCommit')}await p.click('#communicationTransfer');assert.equal(await p.evaluate('data.coach.draft.id'),id);assert.equal(await p.evaluate('page'),'communication');assert.match(await p.textContent('#communicationStatus'),/已有未完成模拟/);await c.close()});
 await test('unmatched dialogue preserves wording and never marks a reference route as a match',async()=>{const {c,p}=await fresh();await p.evaluate(()=>startDialogue('DL-05'));await p.fill('#dialogueOwn','哦');await p.click('#commitReply');await p.click('#dialogueUnmatched');await p.reload();await p.evaluate(()=>startDialogue('DL-05'));await p.click('[data-dialogue-choice="1"]');assert.equal(await p.locator('#realMatch').isDisabled(),true);assert.match(await p.locator('#root').innerText(),/未评价你的原话/);await p.evaluate(()=>nextDialogue(true));assert.equal(await p.evaluate('dialogueState.steps[0].match'),false);assert.equal(await p.evaluate('dialogueState.steps[0].own'),'哦');assert.equal(await p.evaluate('data.dialogueHistory.length'),0);await c.close()});
 await test('mismatched dialogue can return to independent response without recording an attempt',async()=>{const {c,p}=await fresh();await p.evaluate(()=>startDialogue('DL-05'));await p.fill('#dialogueOwn','你说话怪怪的');await p.click('#commitReply');await p.click('[data-dialogue-choice="1"]');await p.click('#dialogueRevise');assert.equal(await p.inputValue('#dialogueOwn'),'你说话怪怪的');assert.equal(await p.locator('[data-dialogue-choice]').count(),0);await p.fill('#dialogueOwn','我们先说具体哪件事');await p.click('#commitReply');assert.equal(await p.evaluate('dialogueState.steps.length'),0);assert.equal(await p.evaluate('data.dialogueHistory.length'),0);await c.close()});
 await test('discomfort descriptions keep numeric storage and an optional unanswered state',async()=>{const {c,p}=await fresh();await p.evaluate(()=>{coachPane='real';setPage('coach')});assert.equal(await p.inputValue('#realBefore'),'');const labels=await p.locator('#realBefore option').allTextContents();assert.equal(labels.length,12);assert.ok(labels.slice(1).every(label=>label.includes(' · ')));assert.match(labels[1],/很平静/);assert.match(labels[11],/最强不适/);await p.click('.plan-options summary');await p.selectOption('#realBefore','5');assert.equal(await p.evaluate("coachScore('realBefore')"),5);await p.selectOption('#realBefore','');assert.equal(await p.evaluate("coachScore('realBefore')"),null);await c.close()});
 await test('preparation is opt-in and cached challenges make zero generation calls',async()=>{const {c,p}=await fresh();await p.evaluate(()=>{window.prepares=0;window.generates=0;aiGenerateBatch=async(level,count)=>{window.prepares++;return Array.from({length:count},(_,i)=>({...CARDS[0],id:'RA-'+(900+i),generated:true,level}))};aiGenerateCase=async()=>{window.generates++;throw Error('unexpected model call')};setPage('bank')});assert.equal(await p.evaluate('window.prepares'),0);await p.selectOption('#prepareLevel','高难');await p.click('#prepareCases');await p.waitForFunction('preparationBusy===false');assert.equal(await p.evaluate('window.prepares'),1);assert.equal(await p.evaluate('preparedRead().length'),3);await p.click('[data-challenge=hard]');assert.equal(await p.locator('#reply').count(),1);assert.equal(await p.evaluate('window.generates'),0);assert.equal(await p.evaluate('preparedRead().length'),2);assert.equal(await p.evaluate('data.history.length'),0);await c.close()});
 await test('batch generation validates every item and caches model discovery across requests',async()=>{const {c,p}=await fresh();const result=await p.evaluate(async()=>{let lists=0,requests=0;loadCloudSdk=async()=>({llm:{models:{list:async()=>{lists++;return [{id:'fixture-model'}]}}}});collectWithFallback=async()=>{requests++;return {text:JSON.stringify({cases:Array.from({length:3},(_,i)=>({...CARDS[53],question:'合成问题第'+i+'条'}))})}};const cards=await aiGenerateBatch('高难',3);genLast=0;collectWithFallback=async()=>{requests++;return {text:JSON.stringify(CARDS[53])}};await aiGenerateCase('高难');return {lists,requests,ids:cards.map(c=>c.id)}});assert.equal(result.lists,1);assert.equal(result.requests,2);assert.equal(new Set(result.ids).size,3);await c.close()});
 await test('invalid prepared batches never enter the queue',async()=>{const {c,p}=await fresh();await p.evaluate(()=>{putPrepared({...CARDS[0],id:'RA-900',generated:true,level:'高难'});loadCloudSdk=async()=>({llm:{models:{list:async()=>[{id:'fixture'}]}}});collectWithFallback=async()=>({text:JSON.stringify({cases:[CARDS[53],{bad:true},CARDS[53]]})})});await assert.rejects(()=>p.evaluate(()=>aiGenerateBatch('高难',3)));assert.equal(await p.evaluate('preparedRead().length'),1);assert.equal(await p.evaluate('generationInFlight'),false);await c.close()});
 await test('completed dialogue guides consolidation without turning script scores into mastery',async()=>{const {c,p}=await fresh();await p.evaluate(()=>{unsavedSet({g:'coachReal',o:'',n:'',f:'realContext'},'已有现实计划草稿');startDialogue('DL-05')});for(let i=0;i<3;i++){await p.fill('#dialogueOwn','先问具体是哪件事');await p.click('#commitReply');await p.click('[data-dialogue-choice="1"]');await p.click('#dialogueNext')}assert.equal(await p.evaluate('data.dialogueHistory.length'),1);const summary=p.getByText('查看脚本选择与自评记录（不代表现实能力）',{exact:true});assert.equal(await summary.locator('..').getAttribute('open'),null);assert.match(await p.locator('#root').innerText(),/理解 → 说出 → 变式 → 实践/);assert.equal(await p.locator('#dialogueVariant').count(),1);await p.click('#dialogueTransfer');assert.equal(await p.inputValue('#realContext'),'已有现实计划草稿');assert.equal(await p.evaluate('data.coach.experiments.length'),0);assert.equal(await p.evaluate('data.dialogueHistory.length'),1);await c.close()});
 await test('all communication variants reveal causal guides after recall and preserve original wording',async()=>{
  const {c,p}=await fresh(),before=await p.evaluate('localStorage.getItem(STORE)');
  const lessons=await p.evaluate('COMMUNICATION_LESSONS.map(x=>({id:x.id,variants:x.variants.map(v=>v[0])}))');
  for(const lesson of lessons)for(const variant of lesson.variants){
   await p.evaluate(id=>{communicationProgress={};communicationLesson=id;setPage('communication')},lesson.id);
   assert.equal(await p.locator('#communicationGuide').count(),0);
   await beginCommunication(p);await p.fill('#communicationOwn','先核对事实，我原先的判断');await p.click('#communicationCommit');
   assert.equal(await p.locator('#communicationGuide').count(),0);await p.selectOption('#communicationVariant',variant);
   await beginCommunication(p);await p.fill('#communicationOwn','条件变化后，我调整了一个动作');await p.click('#communicationCommit');
   const guide=p.locator('#communicationGuide');assert.equal(await guide.getAttribute('open'),null);
   await guide.locator('summary').click();assert.equal(await guide.locator('h3').count(),6);
   const condition=await p.evaluate(({id,variant})=>COMMUNICATION_LESSONS.find(x=>x.id===id).variants.find(v=>v[0]===variant)[1],{id:lesson.id,variant});
   assert.ok((await guide.textContent()).includes(condition));
   await p.setViewportSize({width:320,height:568});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.equal(await p.evaluate(id=>communicationProgress[id].answers[0],lesson.id),'先核对事实，我原先的判断');
   await p.click('#communicationAgain');assert.equal(await p.locator('#communicationGuide').count(),0);
   assert.equal(await p.evaluate(id=>communicationProgress[id].answers[0],lesson.id),'先核对事实，我原先的判断');
  }
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 // Real vendored SDK with synthetic credentials and routed responses only.
 // HTTPS fixture exercises production startup without contacting a live service.
 async function authPage({expired=false,meta={},token}={}){
  const {c,p}=await fresh(),calls=[];
  await p.route('https://rat-session.test/**',route=>{
   const name=new URL(route.request().url()).pathname.slice(1)||'index.html';
   if(!allowed.has(name))return route.fulfill({status:404,body:''});
   return route.fulfill({contentType:name.endsWith('.html')?'text/html':'application/javascript',body:fs.readFileSync(path.join(root,name))});
  });
  await p.route('https://response-autonomy-trainer.app.workbuddy.host/**',async route=>{
   const pathname=new URL(route.request().url()).pathname;calls.push(pathname);
   if(pathname.endsWith('/v1/token')&&token)return token(route);
   if(pathname.endsWith('/v1/user/signout'))return route.fulfill({json:{}});
   throw Error('Unexpected fixture API: '+pathname);
  });
  await p.goto('https://rat-session.test/index.html');
  await p.evaluate(({expired,meta})=>{
   localStorage.setItem('workbuddy-cloud.session.'+CLOUD_CFG.publishableKey,JSON.stringify({accessToken:'fixture-access',refreshToken:'fixture-refresh',expiresAt:Date.now()+(expired?-1000:3600000),user:{id:'fixture-user'}}));
   localStorage.setItem(CLOUD_META_KEY,JSON.stringify({enabled:true,auto:false,...meta}));
  },{expired,meta});
  await p.reload();return {c,p,calls};
 }
 await test('HTTPS startup restores SDK persistence across reload with automatic sync disabled',async()=>{
  const {c,p,calls}=await authPage();await p.waitForFunction("cloudAuthState==='signed-in'");
  await openTool(p,'[data-nav=settings]');await p.waitForFunction('!cloudRestorePending');
  assert.equal(await p.locator('#cloudSignOut').count(),1);assert.equal(await p.locator('#cloudEmail').count(),0);
  assert.equal(calls.length,0);const before=await p.evaluate('localStorage.getItem(STORE)');
  await p.reload();await p.waitForFunction("cloudAuthState==='signed-in'");
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);assert.equal(calls.length,0);await c.close();
 });
 await test('remembering a session is independent of enabling synchronization',async()=>{
  const {c,p,calls}=await authPage({meta:{enabled:false,remember:true,auto:true}});
  await p.waitForFunction("cloudAuthState==='signed-in'");assert.equal(await p.evaluate('cloudMeta.enabled'),false);
  assert.equal(calls.length,0);await c.close();
 });
 await test('expired access token refreshes through the real SDK without another OTP',async()=>{
  const {c,p,calls}=await authPage({expired:true,token:route=>route.fulfill({json:{access_token:'fixture-new-access',refresh_token:'fixture-new-refresh',expires_in:3600,sub:'fixture-user'}})});
  await p.waitForFunction("cloudAuthState==='signed-in'");assert.equal(calls.length,1);assert.match(calls[0],/\/v1\/token$/);
  await p.reload();await p.waitForFunction("cloudAuthState==='signed-in'");assert.equal(calls.length,1);await c.close();
 });
 await test('temporary refresh failure preserves credentials and one retry bypasses SDK cooldown',async()=>{
  let attempts=0;
  const {c,p,calls}=await authPage({expired:true,token:route=>++attempts===1?route.fulfill({status:503,json:{message:'fixture temporarily unavailable'}}):route.fulfill({json:{access_token:'fixture-new-access',refresh_token:'fixture-new-refresh',expires_in:3600,sub:'fixture-user'}})});
  await p.waitForFunction("cloudAuthState==='paused'&&!cloudRestorePending");
  assert.equal(await p.evaluate("!!localStorage.getItem('workbuddy-cloud.session.'+CLOUD_CFG.publishableKey)"),true);
  const before=await p.evaluate('localStorage.getItem(STORE)');
  // Install the panel without entering settings, whose normal recovery is also tested.
  await p.evaluate(()=>{document.getElementById('root').innerHTML='<div id="cloudPanel"></div>';renderCloudPanel();window.syncCalls=0;cloudSync=async()=>{window.syncCalls++}});
  assert.equal(await p.locator('#cloudEmail').count(),0);await p.click('#cloudRestoreLogin');
  await p.waitForFunction("cloudAuthState==='signed-in'&&!cloudRestorePending");
  assert.equal(attempts,2);assert.equal(calls.length,2);assert.equal(await p.evaluate('window.syncCalls'),1);
  assert.equal(await p.evaluate('cloudMeta.auto'),false);assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('rejected refresh credentials offer OTP instead of claiming a recoverable session',async()=>{
  const {c,p}=await authPage({expired:true,token:route=>route.fulfill({status:401,json:{error:'invalid_grant',error_description:'fixture credentials revoked'}})});
  await p.waitForFunction("cloudAuthState==='signed-out'&&!cloudRestorePending");
  await openTool(p,'[data-nav=settings]');assert.equal(await p.locator('#cloudEmail').count(),1);
  assert.equal(await p.evaluate('cloudMeta.remember'),false);
  assert.equal(await p.evaluate("localStorage.getItem('workbuddy-cloud.session.'+CLOUD_CFG.publishableKey)"),null);await c.close();
 });
 await test('coming online retries a paused refresh and applies the existing automatic sync preference',async()=>{
  let attempts=0;
  const {c,p}=await authPage({expired:true,meta:{auto:true},token:route=>++attempts===1?route.fulfill({status:503,json:{message:'fixture temporarily unavailable'}}):route.fulfill({json:{access_token:'fixture-new-access',refresh_token:'fixture-new-refresh',expires_in:3600,sub:'fixture-user'}})});
  await p.waitForFunction("cloudAuthState==='paused'&&!cloudRestorePending");
  await p.evaluate(()=>{window.syncCalls=0;cloudSync=async()=>{window.syncCalls++};window.dispatchEvent(new Event('online'))});
  await p.waitForFunction("cloudAuthState==='signed-in'&&!cloudRestorePending");
  assert.equal(attempts,2);assert.equal(await p.evaluate('window.syncCalls'),1);await c.close();
 });
 await test('foreground and online recovery share one refresh and never alter local records',async()=>{
  let release;const gated=new Promise(r=>release=r);
  const {c,p,calls}=await authPage({expired:true,token:async route=>{await gated;return route.fulfill({json:{access_token:'fixture-new-access',refresh_token:'fixture-new-refresh',expires_in:3600,sub:'fixture-user'}})}});
  await p.waitForFunction('!!cloudSessionPending');const before=await p.evaluate('localStorage.getItem(STORE)');
  await p.evaluate(()=>{window.dispatchEvent(new Event('online'));document.dispatchEvent(new Event('visibilitychange'));restoreCloudSession(false)});
  release();await p.waitForFunction("cloudAuthState==='signed-in'&&!cloudRestorePending");
  assert.equal(calls.length,1);assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('explicit signout is retained on reopen and cannot be undone by an in-flight refresh',async()=>{
  let release;const gated=new Promise(r=>release=r);
  const {c,p}=await authPage({expired:true,token:async route=>{await gated;return route.fulfill({json:{access_token:'fixture-new-access',refresh_token:'fixture-new-refresh',expires_in:3600,sub:'fixture-user'}})}});
  await p.waitForFunction('!!cloudSessionPending');const before=await p.evaluate('localStorage.getItem(STORE)');
  await p.evaluate(()=>cloudSignOut());release();await p.waitForFunction('!cloudRestorePending');
  assert.equal(await p.evaluate('cloudSession'),null);assert.equal(await p.evaluate('cloudMeta.remember'),false);
  await p.reload();await openTool(p,'[data-nav=settings]');assert.equal(await p.locator('#cloudEmail').count(),1);
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('quick practice is available from home and keeps answers hidden until one explicit submission',async()=>{
  const {c,p}=await fresh();const before=await p.evaluate('localStorage.getItem(STORE)');await openTool(p,'[data-nav=quick]');
  await p.click('#quickStart');assert.equal(await p.locator('#quickFeedback').count(),0);assert.equal(await p.locator('#quickSubmit').isDisabled(),true);
  const kinds=await p.evaluate('quickState.ids.map(id=>quickQuestion(id).kind)');for(const kind of ['single','multi','boolean'])assert.equal(kinds.filter(k=>k===kind).length,2);
  const n=await p.evaluate('quickQuestion(quickState.ids[0]).correct[0]');await p.click(`[data-quick-choice="${n}"]`);await p.click('#quickSubmit');
  await p.evaluate(()=>quickSubmit());assert.equal(await p.evaluate('quickState.answers.length'),1);assert.equal(await p.locator('#quickFeedback').count(),1);
  assert.equal(await p.locator('#quickFeedback ol li').count(),3);await p.evaluate(()=>{quickNext();quickNext()});assert.equal(await p.evaluate('quickState.step'),1);
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('all quick questions give answers and explanations without scheduling a review',async()=>{
  const {c,p}=await fresh(),before=await p.evaluate('localStorage.getItem(STORE)');await openTool(p,'[data-nav=quick]');
  const ids=await p.evaluate('QUICK_BANK.map(q=>q.id)');for(const id of ids){
   await p.evaluate(id=>quickStart([id]),id);const picks=await p.evaluate(id=>quickQuestion(id).correct,id);
   for(const n of picks)await p.click(`[data-quick-choice="${n}"]`);await p.click('#quickSubmit');
   assert.equal(await p.locator('#quickFeedback').count(),1);assert.equal(await p.locator('.quick-choice:not(:disabled)').count(),0);
   await p.click('#quickNext');assert.match(await p.locator('#root').textContent(),/1\/1 题与参考答案一致/);
  }
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);assert.equal(await p.evaluate('data.history.length'),0);await c.close();
 });
 await test('partial and extra multi-choice answers fail and wrong-question retry starts a distinct round',async()=>{
  const {c,p}=await fresh();await openTool(p,'[data-nav=quick]');await p.evaluate(()=>quickStart(['Q11']));
  await p.click('[data-quick-choice="0"]');await p.click('#quickSubmit');await p.click('#quickNext');assert.match(await p.locator('#root').textContent(),/0\/1 题与参考答案一致/);
  await p.click('#quickRetry');assert.equal(await p.evaluate('quickState.answers.length'),0);for(const n of [0,1,2,3])await p.click(`[data-quick-choice="${n}"]`);
  await p.click('#quickSubmit');await p.click('#quickNext');assert.match(await p.locator('#root').textContent(),/0\/1 题与参考答案一致/);
  await p.click('#quickRetry');for(const n of [0,1,3])await p.click(`[data-quick-choice="${n}"]`);await p.click('#quickSubmit');await p.click('#quickNext');assert.match(await p.locator('#root').textContent(),/1\/1 题与参考答案一致/);await c.close();
 });
 await test('quick selections and locked first answers survive reload, with single-choice replacement and keyboard submission',async()=>{
  const {c,p}=await fresh();await openTool(p,'[data-nav=quick]');await p.evaluate(()=>quickStart(['Q01','Q03']));
  await p.click('[data-quick-choice="0"]');await p.click('[data-quick-choice="1"]');assert.deepEqual(await p.evaluate('quickState.selected'),[1]);
  const id=await p.evaluate('quickState.ids[0]');await p.reload();await openTool(p,'[data-nav=quick]');await p.click('#quickResume');assert.equal(await p.evaluate('quickState.ids[0]'),id);assert.deepEqual(await p.evaluate('quickState.selected'),[1]);
  await p.locator('#quickSubmit').focus();await p.locator('#quickSubmit').press('Enter');await p.reload();await openTool(p,'[data-nav=quick]');await p.click('#quickResume');
  assert.equal(await p.locator('#quickFeedback').count(),1);assert.equal(await p.evaluate('quickState.answers.length'),1);assert.equal(await p.locator('.quick-choice:not(:disabled)').count(),0);
  await p.click('#quickClearRound');assert.equal(await p.evaluate('sessionStorage.getItem(QUICK_KEY)'),null);assert.equal(await p.locator('#quickStart').count(),1);await c.close();
 });
 await test('quick topic filters and reading links preserve the independent-response exercise',async()=>{
  const {c,p}=await fresh();await openTool(p,'[data-nav=quick]');await p.selectOption('#quickTopic','privacy');await p.selectOption('#quickKind','boolean');await p.click('#quickStart');
  assert.equal(await p.evaluate("quickState.ids.every(id=>quickQuestion(id).topic==='privacy'&&quickQuestion(id).kind==='boolean')"),true);const pick=await p.evaluate('quickQuestion(quickState.ids[0]).correct[0]');await p.click(`[data-quick-choice="${pick}"]`);await p.click('#quickSubmit');
  await p.click('#quickLearn');assert.equal(await p.inputValue('#communicationLesson'),'privacy');assert.equal(await p.locator('#communicationGuide').count(),0);
  await openTool(p,'[data-nav=quick]');await p.click('#quickResume');assert.equal(await p.locator('#quickFeedback').count(),1);await c.close();
 });
 await test('plain-language highlights remain selective, escaped and readable on small and dark screens',async()=>{
  const {c,p}=await fresh();await p.evaluate(()=>{communicationLesson='observe';communicationProgress.observe={stage:2,answers:['自己的第一句','自己的第二句'],variant:'urgent'};setPage('communication')});
  await p.locator('#communicationGuide summary').click();assert.ok(await p.locator('#communicationGuide p strong').count());assert.ok((await p.locator('#communicationGuide p').allTextContents()).some(t=>t.includes('截止')));
  await p.evaluate(()=>{COMMUNICATION_GUIDES.observe.memory='**<img src=x onerror=window.bad=true>**';renderCommunication()});assert.equal(await p.locator('#root img').count(),0);assert.equal(await p.evaluate('window.bad'),undefined);
  await p.emulateMedia({colorScheme:'dark'});await p.screenshot({path:path.join(outDir,'plain-guide-dark.png'),fullPage:true});
  await p.evaluate(()=>{setPage('quick');quickStart(['Q02'])});await p.click('[data-quick-choice="0"]');await p.click('#quickSubmit');
  for(const size of [{width:320,height:568},{width:844,height:390}]){
   await p.setViewportSize(size);await p.addStyleTag({content:'body,button{font-size:20px}'});
   if(size.width===320){
    const offend = await p.evaluate(() => {
     const vw = innerWidth, out = [];
     document.querySelectorAll('#root *').forEach(el => {
      const b = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (b.width > 0 && b.right > vw + 0.5) out.push({
       tag: el.tagName.toLowerCase(), cls: String(el.className || '').slice(0, 24),
       w: Math.round(b.width), right: Math.round(b.right),
       ws: cs.whiteSpace, mw: cs.minWidth, fx: cs.flex, ov: cs.overflowX,
       txt: (el.textContent || '').trim().slice(0, 30)
      });
     });
     return { vw, sw: document.documentElement.scrollWidth, out: out.slice(0, 8) };
    });
    console.log('WEBKIT_OVERFLOW ' + JSON.stringify(offend));
   }
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.ok(await p.locator('#quickNext').isVisible());
  }
  await p.screenshot({path:path.join(outDir,'quick-landscape-dark.png'),fullPage:false});await c.close();
 });
 await test('all principle reminders link to exercises while preserving existing independent wording',async()=>{
  const {c,p}=await fresh(),before=await p.evaluate('localStorage.getItem(STORE)');await openTool(p,'[data-nav=communication]');
  await beginCommunication(p);await p.fill('#communicationOwn','这句原话要保留');await p.click('#practiceBack');await p.locator('#communicationPrinciples summary').click();assert.equal(await p.locator('[data-principle]').count(),6);
  for(const topic of ['brief','silence','agency','coordinate','focus','choice']){
   await p.click(`[data-principle="${topic}"]`);assert.equal(await p.inputValue('#communicationLesson'),topic);assert.equal(await p.locator('#communicationGuide').count(),0);
   await p.locator('#communicationPrinciples summary').click();
  }
  await p.selectOption('#communicationLesson','observe');assert.equal(await p.inputValue('#communicationOwn'),'这句原话要保留');
  await p.reload();await openTool(p,'[data-nav=communication]');assert.equal(await p.inputValue('#communicationOwn'),'这句原话要保留');
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('new principle themes offer all three quick kinds and retain first-choice history only in tab storage',async()=>{
  const {c,p}=await fresh(),before=await p.evaluate('localStorage.getItem(STORE)');await openTool(p,'[data-nav=quick]');
  for(const topic of ['brief','silence','agency','focus','choice']){
   await p.selectOption('#quickTopic',topic);await p.click('#quickStart');
   assert.equal(await p.evaluate('quickState.ids.length'),6);assert.deepEqual((await p.evaluate('quickState.ids.map(id=>quickQuestion(id).kind)')).sort(),['boolean','boolean','multi','multi','single','single']);
   for(let i=0;i<6;i++){
    assert.equal(await p.locator('#quickFeedback').count(),0);const picks=await p.evaluate('quickQuestion(quickState.ids[quickState.step]).correct');
    for(const n of picks)await p.click(`[data-quick-choice="${n}"]`);await p.click('#quickSubmit');assert.equal(await p.evaluate('quickState.answers.length'),i+1);
    await p.click('#quickNext');
   }
   assert.match(await p.locator('#root').textContent(),/6\/6 题与参考答案一致/);await p.click('#quickClearRound');
  }
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);assert.equal(await p.evaluate('data.history.length'),0);await c.close();
 });
 await test('paired criticism variants distinguish verified omissions from repeated labels without grading the original reply',async()=>{
  const {c,p}=await fresh(),before=await p.evaluate('localStorage.getItem(STORE)');await openTool(p,'[data-nav=communication]');await p.selectOption('#communicationLesson','focus');
  await beginCommunication(p);await p.fill('#communicationOwn','我先核对事实，不凭一句评价下结论');await p.click('#communicationCommit');
  await p.selectOption('#communicationVariant','omission');await beginCommunication(p);await p.fill('#communicationOwn','核实漏了一页，先补上再确认');await p.click('#communicationCommit');
  await p.locator('#communicationGuide summary').click();assert.match(await p.locator('#communicationGuide').textContent(),/先补齐并确认效果/);
  await p.click('#communicationAgain');assert.equal(await p.inputValue('#communicationVariant'),'label');assert.equal(await p.locator('#communicationGuide').count(),0);
  await beginCommunication(p);await p.fill('#communicationOwn','交接已完成，没有新问题就结束重复评价');await p.click('#communicationCommit');await p.locator('#communicationGuide summary').click();
  assert.match(await p.locator('#communicationGuide').textContent(),/结束重复评价/);assert.equal(await p.evaluate('communicationProgress.focus.answers[0]'),'我先核对事实，不凭一句评价下结论');
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);assert.equal(await p.evaluate('data.history.length'),0);await c.close();
 });
 async function aiFeedbackFixture(p,patch={}){
  await p.evaluate(patch=>{window.feedbackFixture={strength:{quote:'我先核对事实',reason:'没有把猜测直接当结论。'},improvement:{quote:'',reason:'原话未说明核对后的安排。',next:'需要时补充下一步。'},rewrite:'我先核对事实，有结果后再说明。',memory:'遇到含糊说法，先核对事实。',...patch};renderAiResult(normalizeAiFeedback(window.feedbackFixture,textDraft))},patch);
 }
 await test('AI feedback labels evidence, one improvement, example and memory without recording reviews',async()=>{
  const {c,p}=await fresh();await toRate(p);await p.locator('.optional-review summary').first().click();
  await aiFeedbackFixture(p);assert.equal(await p.locator('#aiOut .ai-block').count(),4);assert.match(await p.locator('#aiOut .strength').textContent(),/我先核对事实/);assert.match(await p.locator('#aiOut .improvement').textContent(),/下次只改一步/);
  assert.equal(await p.evaluate('data.history.length'),0);assert.equal(await p.evaluate('localStorage.getItem(STORE)'),null);await c.close();
 });
 await test('AI memory appends only on request, keeps existing reflection, deduplicates, and saves via existing field',async()=>{
  const {c,p}=await fresh();await toRate(p);await p.locator('.optional-review summary').first().click();await p.fill('#reflection','我原先写好的复盘');await aiFeedbackFixture(p);
  assert.equal(await p.inputValue('#reflection'),'我原先写好的复盘');await p.click('#aiRemember');const note=await p.inputValue('#reflection');assert.ok(note.startsWith('我原先写好的复盘'));assert.ok(note.includes('AI提醒'));assert.equal(await p.evaluate('data.history.length'),0);
  await p.click('#aiRemember');assert.equal(await p.inputValue('#reflection'),note);await p.click('[data-rate=hard]');assert.equal(await p.evaluate('data.history.length'),1);assert.equal(await p.evaluate('data.history[0].reflection'),note);assert.equal(await p.evaluate('data.history[0].answer'),'合成原话：我先核对事实');assert.equal(await p.evaluate("Object.hasOwn(data.history[0],'aiFeedback')"),false);await p.evaluate(()=>start('single',['RA-001']));assert.equal(await p.locator('#previousReflection').count(),0);await p.fill('#reply','下一次独立回应');await p.click('#commitSingle');assert.equal(await p.locator('#previousReflection').count(),0);await p.click('[data-choice=skip]');assert.equal(await p.locator('#previousReflection').getAttribute('open'),null);assert.equal(await p.locator('#previousReflection p').textContent(),note);await c.close();
 });
 await test('AI recall hides references, preserves the first answer and never upgrades a grade',async()=>{
  const {c,p}=await fresh();await toRate(p);const original=await p.evaluate('textDraft');await p.locator('.optional-review summary').first().click();await aiFeedbackFixture(p);await p.locator('#cardExample summary').click();
  await p.locator('#aiRecall summary').click();await p.waitForFunction('document.getElementById("aiReference").hidden');assert.equal(await p.locator('#cardExample').getAttribute('open'),null);await p.fill('#aiRecallOwn','我用自己的话再试一句');assert.equal(await p.evaluate('textDraft'),original);assert.equal(await p.evaluate('data.history.length'),0);
  await p.click('#aiRecallBack');assert.equal(await p.locator('#aiReference').isVisible(),true);assert.equal(await p.inputValue('#aiRecallOwn'),'我用自己的话再试一句');await c.close();
 });
 await test('AI evidence mismatch, no-fault feedback and markup stay explicit without fabricating validation',async()=>{
  const {c,p}=await fresh();await toRate(p);await p.locator('.optional-review summary').first().click();await aiFeedbackFixture(p,{strength:{quote:'不存在的原话<img src=x onerror=window.bad=1>',reason:'需要核对'},improvement:null,memory:'**<script>window.bad=1</script>**'});
  assert.match(await p.locator('#aiOut .strength').textContent(),/未在提交的原话中找到/);assert.match(await p.locator('#aiOut .improvement').textContent(),/未指出明确不足/);assert.equal(await p.locator('#aiOut img,#aiOut script').count(),0);assert.equal(await p.evaluate('window.bad'),undefined);
  await p.fill('#reflection','字'.repeat(990));await p.click('#aiRemember');assert.equal((await p.inputValue('#reflection')).length,990);assert.match(await p.textContent('#aiMemoryStatus'),/原内容已保留/);await c.close();
 });
 await test('AI analysis prompt and parser use synthetic responses without a real model request',async()=>{
  const {c,p}=await fresh();const result=await p.evaluate(async()=>{loadCloudSdk=async()=>({llm:{models:{list:async()=>[{id:'fixture'}]}}});collectWithFallback=async(c,m,messages)=>{window.feedbackPrompt=messages[0].content;return {text:JSON.stringify({strength:null,improvement:null,rewrite:'保持按情境回应。',memory:'先看事实，再选动作。'}),model:'fixture'}};return aiAnalyze(CARDS[0],'合成回答')});assert.equal(result.feedbackVersion,2);assert.equal(result.improvement,null);assert.match(await p.evaluate('window.feedbackPrompt'),/不能确认真实停顿/);await c.close();
 });
 await test('new AI feedback fits small screens and a keyboard-open manual grade still saves once',async()=>{
  const {c,p}=await fresh();await toRate(p);await p.locator('.optional-review summary').first().click();await aiFeedbackFixture(p,{rewrite:'longword'.repeat(35),memory:'记住这一点：先核对事实。'});await p.emulateMedia({colorScheme:'dark'});await p.addStyleTag({content:'body,button{font-size:20px}'});
  for(const size of [{width:320,height:568},{width:844,height:390},{width:390,height:844}]){await p.setViewportSize(size);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
  await p.locator('#aiRecall summary').click();await p.fill('#aiRecallOwn','我自己的巩固表达');await p.click('[data-rate=hard]');assert.equal(await p.evaluate('data.history.length'),1);assert.equal(await p.evaluate('data.history[0].fsrsLog.rating'),2);assert.equal(await p.evaluate('data.history[0].answer'),'合成原话：我先核对事实');await c.close();
 });
 await test('rotation persists across reopen, avoids recent rounds, and can reset without learning writes',async()=>{
  const {c,p}=await fresh();await openTool(p,'[data-nav=quick]');await p.click('#quickStart');const first=await p.evaluate('quickState.ids.slice()');
  for(let i=0;i<6;i++){const choices=await p.evaluate('quickQuestion(quickState.ids[quickState.step]).correct');for(const n of choices)await p.click(`[data-quick-choice="${n}"]`);await p.click('#quickSubmit');await p.click('#quickNext')}
  assert.equal(await p.evaluate('Object.keys(quickSeenRead()).length'),6);await p.reload();await openTool(p,'[data-nav=quick]');await p.locator('details').filter({has:p.locator('#quickStart')}).locator('summary').click();await p.click('#quickStart');
  assert.ok((await p.evaluate('quickState.ids')).every(id=>!first.includes(id)));await p.click('#quickResetSeen');assert.equal(await p.evaluate('Object.keys(quickSeenRead()).length'),0);assert.equal(await p.evaluate('localStorage.getItem(STORE)'),null);await c.close();
 });
 await test('title footer and runtime version agree and update checking preserves local records',async()=>{
  const {c,p}=await fresh();assert.ok((await p.title()).includes(await p.evaluate('APP_VERSION')));assert.ok((await p.locator('.foot').textContent()).includes(await p.evaluate('APP_VERSION')));
  await openTool(p,'[data-nav=settings]');assert.match(await p.locator('#runtimeVersion').textContent(),/3\.0\.0/);const before=await p.evaluate('localStorage.getItem(STORE)');await p.click('#checkAppUpdate');await p.waitForFunction('!document.getElementById("checkAppUpdate").disabled');assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('quick landing and summary keep navigation while explicit practice can pause and resume',async()=>{
  const {c,p}=await fresh();await openTool(p,'[data-nav=quick]');
  assert.ok(await p.locator('.nav').isVisible());assert.ok(await p.locator('.hero').isVisible());assert.equal(await p.locator('#practiceBar').isVisible(),false);
  await p.evaluate(()=>quickStart(['Q01']));assert.equal(await p.locator('.nav').isVisible(),false);assert.ok(await p.locator('#practiceBack').isVisible());
  await p.click('[data-quick-choice="1"]');await p.click('#practiceBack');assert.equal(await p.evaluate('page'),'quick');assert.ok(await p.locator('.nav').isVisible());
  assert.equal(await p.locator('.mobile-actions').count(),0);await p.click('#quickResume');assert.deepEqual(await p.evaluate('quickState.selected'),[1]);
  await p.click('#quickSubmit');await p.click('#quickNext');assert.ok(await p.locator('.nav').isVisible());assert.equal(await p.locator('#practiceBar').isVisible(),false);
  assert.equal(await p.locator('.mobile-actions').count(),0);await c.close();
 });
 await test('communication reading and completed feedback retain navigation and paused text resumes explicitly',async()=>{
  const {c,p}=await fresh();await openTool(p,'[data-nav=communication]');
  assert.ok(await p.locator('.nav').isVisible());assert.equal(await p.locator('#communicationOwn').isVisible(),false);assert.equal(await p.locator('#communicationCommit').isVisible(),false);
  assert.equal(await p.locator('.mobile-actions').count(),0);await p.click('#communicationStart');assert.equal(await p.locator('.nav').isVisible(),false);
  await p.fill('#communicationOwn','只确认职责内的部分');await p.click('#practiceBack');assert.equal(await p.evaluate('page'),'communication');assert.ok(await p.locator('.nav').isVisible());
  await openTool(p,'[data-nav=settings]');await openTool(p,'[data-nav=communication]');await p.click('#communicationStart');assert.equal(await p.inputValue('#communicationOwn'),'只确认职责内的部分');
  await p.click('#communicationCommit');await p.click('#practiceBack');await p.reload();await openTool(p,'[data-nav=communication]');assert.ok(await p.locator('.nav').isVisible());
  await p.click('#communicationStart');await p.fill('#communicationOwn','条件改变后重新确认安排');await p.click('#communicationCommit');assert.ok(await p.locator('.nav').isVisible());
  assert.equal(await p.locator('.mobile-actions').count(),0);await p.click('#communicationAgain');assert.equal(await p.locator('.nav').isVisible(),false);
  await p.click('#practiceBack');
  for(const viewport of [{width:320,height:568},{width:844,height:390}]){await p.setViewportSize(viewport);await p.addStyleTag({content:'body,button{font-size:20px}'});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.ok(await p.locator('.nav').isVisible())}
  await p.screenshot({path:path.join(outDir,'navigation-reading-landscape.png')});await c.close();
 });
 await test('daily reminder is optional, escaped and opens the existing independent lesson without learning writes',async()=>{
  const {c,p}=await fresh(),before=await p.evaluate('localStorage.getItem(STORE)');
  assert.equal(await p.locator('#dailyPrinciple').count(),1);assert.equal(await p.locator('#dailyPrinciple details').getAttribute('open'),null);assert.ok(await p.locator('.nav').isVisible());
  await p.locator('#dailyPrinciple summary').click();assert.match(await p.locator('#dailyPrinciple').innerText(),/适用时/);assert.match(await p.locator('#dailyPrinciple').innerText(),/换个条件/);
  const topic=await p.evaluate('dailyPrinciple().topic');await openTool(p,'[data-nav=communication]');await p.locator('#dailyPrinciple [data-principle-lesson]').click();assert.equal(await p.inputValue('#communicationLesson'),topic);assert.ok(await p.locator('.nav').isVisible());assert.equal(await p.locator('#communicationOwn').isVisible(),false);
  await p.evaluate(()=>{dailyPrinciple().memory='<img src=x onerror=window.bad=true>';renderCommunication()});assert.equal(await p.locator('#dailyPrinciple img').count(),0);assert.equal(await p.evaluate('window.bad'),undefined);
  for(const size of [{width:320,height:568},{width:844,height:390}]){await p.setViewportSize(size);await p.addStyleTag({content:'body,button{font-size:20px}'});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('all nine principle pairs reuse two known questions and reveal comparison only after both submissions',async()=>{
  const {c,p}=await fresh(),before=await p.evaluate('localStorage.getItem(STORE)');const ids=await p.evaluate('PRACTICE_PRINCIPLES.map(p=>p.id)');
  for(const id of ids){await p.evaluate(id=>{dailyPrinciple=()=>PRACTICE_PRINCIPLES.find(p=>p.id===id);communicationClear();setPage('home')},id);await p.click('#homePrimary');
   assert.equal(await p.evaluate('quickState.ids.length'),2);assert.equal(await p.locator('.nav').isVisible(),false);assert.equal(await p.locator('#principleComparison').count(),0);
   for(let i=0;i<2;i++){const picks=await p.evaluate('quickQuestion(quickState.ids[quickState.step]).correct');for(const n of picks)await p.click(`[data-quick-choice="${n}"]`);await p.click('#quickSubmit');assert.equal(await p.locator('#principleComparison').count(),0);await p.click('#quickNext')}
   assert.ok(await p.locator('.nav').isVisible());assert.ok(await p.locator('#principleComparison').isVisible());assert.match(await p.locator('.quick-panel .learning-keynote').innerText(),/下次可以试一步/);
   await p.locator('#principleComparison [data-principle-lesson]').click();assert.ok(await p.locator('.nav').isVisible());await p.click('#communicationStart');assert.ok(await p.locator('#communicationOwn').isVisible());await p.fill('#communicationOwn','我按事实与职责选择一个动作');await p.click('#practiceBack');
  }
  assert.equal(await p.evaluate('data.history.length'),0);assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await p.screenshot({path:path.join(outDir,'daily-principle-reading.png'),fullPage:false});await c.close();
 });
 await test('daily pair entry never replaces unfinished choices or changes course drafts',async()=>{
  const {c,p}=await fresh();await p.evaluate(()=>{communicationLesson='choice';communicationProgress.choice={stage:1,answers:['原有第一轮','原有第二轮草稿'],variant:'promise'};setPage('quick');quickStart(['Q11','Q12'])});
  await p.click('[data-quick-choice="0"]');const state=await p.evaluate('JSON.stringify(quickState)'),draft=await p.evaluate('JSON.stringify(communicationProgress)');await p.click('#practiceBack');await p.click('[data-nav=home]');
  assert.match(await p.locator('#homePrimary strong').textContent(),/继续上次练习/);await p.click('#homePrimary');assert.equal(await p.evaluate('JSON.stringify(quickState)'),state);assert.ok(await p.locator('#quickPrompt').isVisible());
  assert.deepEqual(await p.evaluate('quickState.selected'),[0]);assert.equal(await p.evaluate('JSON.stringify(communicationProgress)'),draft);await c.close();
 });
 await test('upgrade keeps an old course draft and 66-question round while exposing new optional lessons',async()=>{
  const {c,p}=await fresh();await p.evaluate(()=>{sessionStorage.setItem(COMMUNICATION_KEY,JSON.stringify({selected:'observe',observe:{stage:1,answers:['旧版原话','旧版第二轮草稿'],variant:'urgent'}}));sessionStorage.setItem(QUICK_KEY,JSON.stringify({version:1,topic:'all',kind:'all',ids:['Q01','Q66'],step:0,selected:[1],answers:[]}));});
  await p.reload();const before=await p.evaluate('localStorage.getItem(STORE)');await openTool(p,'[data-nav=communication]');assert.equal(await p.inputValue('#communicationLesson'),'observe');await p.click('#communicationStart');assert.equal(await p.inputValue('#communicationOwn'),'旧版第二轮草稿');assert.equal(await p.evaluate('communicationProgress.observe.answers[0]'),'旧版原话');
  await p.click('#practiceBack');await openTool(p,'[data-nav=quick]');await p.click('#quickResume');assert.deepEqual(await p.evaluate('quickState.ids'),['Q01','Q66']);assert.deepEqual(await p.evaluate('quickState.selected'),[1]);await p.click('#practiceBack');await p.click('#quickClearRound');
  for(const topic of ['review','support','environment']){await p.selectOption('#quickTopic',topic);await p.click('#quickStart');assert.equal(await p.evaluate('quickState.ids.length'),6);assert.deepEqual((await p.evaluate('quickState.ids.map(id=>quickQuestion(id).kind)')).sort(),['boolean','boolean','multi','multi','single','single']);await p.click('#practiceBack');await p.click('#quickClearRound')}
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('pace guide is optional, readable, escaped and introduces no timing or scoring fields',async()=>{
  const {c,p}=await fresh(),before=await p.evaluate('localStorage.getItem(STORE)');await p.click('#toolsToggle');await p.click('#paceHome');
  assert.equal(await p.evaluate('page'),'communication');assert.equal(await p.locator('#paceGuide').getAttribute('open'),'');assert.ok(await p.locator('.nav').isVisible());assert.equal(await p.locator('#communicationOwn').isVisible(),false);
  assert.equal(await p.locator('#paceGuide input, #paceGuide textarea, #paceGuide select').count(),0);assert.match(await p.locator('#paceGuide').innerText(),/没有固定停顿时长/);assert.match(await p.locator('#paceGuide').innerText(),/不等做完四步/);
  for(const viewport of [{width:320,height:568},{width:844,height:390}]){await p.setViewportSize(viewport);await p.addStyleTag({content:'body,button{font-size:20px}'});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
  await p.screenshot({path:path.join(outDir,'pace-guide-landscape.png')});await p.evaluate(()=>{PACE_GUIDES[0].memory='<img src=x onerror=window.bad=true>';renderCommunication()});assert.equal(await p.locator('#paceGuide img').count(),0);assert.equal(await p.evaluate('window.bad'),undefined);assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('all three pace pairs submit before comparison and resume at the original course',async()=>{
  const {c,p}=await fresh(),before=await p.evaluate('localStorage.getItem(STORE)');
  for(const topic of ['observe','agency','review']){await p.evaluate(topic=>openPaceGuide(topic),topic);await p.locator('#paceGuide [data-principle-pair]').click();assert.equal(await p.evaluate('quickState.ids.length'),2);assert.equal(await p.locator('#principleComparison').count(),0);
   for(let i=0;i<2;i++){const picks=await p.evaluate('quickQuestion(quickState.ids[quickState.step]).correct');for(const n of picks)await p.click(`[data-quick-choice="${n}"]`);await p.click('#quickSubmit');assert.equal(await p.locator('#principleComparison').count(),0);await p.click('#quickNext')}
   assert.ok(await p.locator('#principleComparison').isVisible());assert.ok(await p.locator('.nav').isVisible());await p.locator('#principleComparison [data-principle-lesson]').click();assert.equal(await p.inputValue('#communicationLesson'),topic);await p.click('#communicationStart');await p.fill('#communicationOwn','我先说明已知期限和当前安排');await p.click('#communicationCommit');await p.fill('#communicationOwn','有新事实时调整必要行动');await p.click('#communicationCommit');assert.ok(await p.locator('.nav').isVisible());
  }
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);assert.equal(await p.evaluate('data.history.length'),0);await c.close();
 });
 await test('pace entry protects unfinished old questions and related course drafts',async()=>{
  const {c,p}=await fresh();await p.evaluate(()=>{communicationProgress.observe={stage:1,answers:['旧原话','旧第二轮草稿'],variant:'urgent'};communicationSave();setPage('quick');quickStart(['Q01','Q66'])});await p.click('[data-quick-choice="1"]');
  const state=await p.evaluate('JSON.stringify(quickState)'),draft=await p.evaluate('JSON.stringify(communicationProgress.observe)');await p.click('#practiceBack');await p.click('[data-nav=home]');await p.click('#toolsToggle');await p.click('#paceHome');assert.equal(await p.evaluate('JSON.stringify(communicationProgress.observe)'),draft);
  assert.match(await p.locator('#paceGuide [data-principle-pair]').textContent(),/先继续/);await p.locator('#paceGuide [data-principle-pair]').click();assert.equal(await p.evaluate('JSON.stringify(quickState)'),state);await p.click('#quickResume');assert.deepEqual(await p.evaluate('quickState.selected'),[1]);await p.reload();await openTool(p,'[data-nav=quick]');await p.click('#quickResume');assert.equal(await p.evaluate('JSON.stringify(quickState)'),state);await c.close();
 });
 await test('collaboration case compares authority conditions then preserves the first reply while changing the rule',async()=>{
  const {c,p}=await fresh(),before=await p.evaluate('localStorage.getItem(STORE)');await openTool(p,'[data-nav=communication]');await p.selectOption('#communicationLesson','clarify');assert.ok(await p.locator('.nav').isVisible());await p.locator('#lessonPair summary').click();await p.locator('#lessonPair [data-principle-pair]').click();
  assert.deepEqual((await p.evaluate('quickState.ids')).sort(),['Q92','Q94']);for(let i=0;i<2;i++){const picks=await p.evaluate('quickQuestion(quickState.ids[quickState.step]).correct');for(const n of picks)await p.click(`[data-quick-choice="${n}"]`);await p.click('#quickSubmit');assert.equal(await p.locator('#principleComparison').count(),0);await p.click('#quickNext')}
  assert.match(await p.locator('#principleComparison').textContent(),/书面授权/);await p.locator('#principleComparison [data-principle-lesson]').click();assert.equal(await p.inputValue('#communicationLesson'),'clarify');await p.click('#communicationStart');await p.fill('#communicationOwn','我拿不准授权范围，先对一下依据，再商量谁跟进');await p.click('#communicationCommit');
  for(const variant of ['approval','delegated']){await p.selectOption('#communicationVariant',variant);await p.fill('#communicationOwn',variant==='approval'?'按这条规则需要先确认，我们商量谁联系':'授权已经覆盖，可以据此处理并讲清分工');await p.click('#communicationCommit');await p.locator('#communicationGuide summary').click();assert.equal(await p.locator('#communicationGuide h3').count(),6);assert.equal(await p.evaluate('communicationProgress.clarify.answers[0]'),'我拿不准授权范围，先对一下依据，再商量谁跟进');assert.ok(await p.locator('.nav').isVisible());await p.click('#communicationAgain')}
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);assert.equal(await p.evaluate('data.history.length'),0);await c.close();
 });
 await test('collaboration entry protects pending choices and fits narrow enlarged and landscape reading',async()=>{
  const {c,p}=await fresh();await p.evaluate(()=>{setPage('quick');quickStart(['Q01','Q66'])});await p.click('[data-quick-choice="1"]');const state=await p.evaluate('JSON.stringify(quickState)');await p.click('#practiceBack');await openTool(p,'[data-nav=communication]');await p.selectOption('#communicationLesson','clarify');await p.locator('#lessonPair summary').click();
  for(const viewport of [{width:320,height:568},{width:844,height:390}]){await p.setViewportSize(viewport);await p.addStyleTag({content:'body,button{font-size:20px}'});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
  await p.screenshot({path:path.join(outDir,'collaboration-landscape.png')});assert.match(await p.locator('#lessonPair [data-principle-pair]').textContent(),/先继续/);await p.locator('#lessonPair [data-principle-pair]').click();assert.equal(await p.evaluate('JSON.stringify(quickState)'),state);await p.click('#quickResume');assert.deepEqual(await p.evaluate('quickState.selected'),[1]);
  await p.reload();await openTool(p,'[data-nav=quick]');await p.click('#quickResume');assert.equal(await p.evaluate('JSON.stringify(quickState)'),state);await c.close();
 });
 await test('coordination handoff pair leads to independent replies and shows when to reopen a completed handoff',async()=>{
  const {c,p}=await fresh({viewport:{width:320,height:568}});
  const before=await p.evaluate('localStorage.getItem(STORE)');
  await p.addStyleTag({content:'body,button{font-size:20px}'});
  await openTool(p,'[data-nav=communication]');await p.selectOption('#communicationLesson','coordinate');
  await p.locator('#lessonPair summary').click();await p.locator('#lessonPair [data-principle-pair]').click();
  assert.deepEqual((await p.evaluate('quickState.ids')).sort(),['Q97','Q98']);
  for(let i=0;i<2;i++){
   assert.equal(await p.locator('#quickFeedback').count(),0);
   const picks=await p.evaluate('quickQuestion(quickState.ids[quickState.step]).correct');
   for(const n of picks)await p.click(`[data-quick-choice="${n}"]`);
   await p.click('#quickSubmit');assert.equal(await p.locator('#principleComparison').count(),0);await p.click('#quickNext');
  }
  const comparison=p.locator('#principleComparison');
  assert.match(await comparison.textContent(),/约定更新时间/);
  assert.equal(await comparison.locator('details p').isVisible(),false);
  await comparison.locator('details summary').click();
  assert.match(await comparison.locator('details p').innerText(),/核对、更正并通知受影响的人/);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await comparison.locator('[data-principle-lesson]').click();
  assert.equal(await p.inputValue('#communicationLesson'),'delivery');
  await p.click('#communicationStart');
  assert.equal(await p.getByText('回看第一轮原话与一种示范',{exact:true}).count(),0);
  const first='核心数据已经核对，我先发可用部分，排版稿四点前补发。';
  await p.fill('#communicationOwn',first);await p.click('#communicationCommit');
  const second='两项数据待核，我先发已核对部分，三点前更新核对进度。';
  await p.fill('#communicationOwn',second);await p.reload();await p.click('#homePrimary');
  assert.equal(await p.inputValue('#communicationVariant'),'unverified');
  assert.equal(await p.inputValue('#communicationOwn'),second);
  await p.click('#communicationCommit');await p.locator('#communicationGuide summary').click();
  assert.match(await p.locator('#communicationGuide').innerText(),/核验状态讲清了吗/);
  await p.click('#communicationAgain');
  assert.equal(await p.inputValue('#communicationVariant'),'correction');
  await p.fill('#communicationOwn','普通评价可以不继续解释。具体差异先核对，确认后发更正版。');
  await p.click('#communicationCommit');await p.locator('#communicationGuide summary').click();
  assert.match(await p.locator('#communicationGuide').innerText(),/具体差异会影响汇总/);
  assert.equal(await p.evaluate('communicationProgress.delivery.answers[0]'),first);
  await p.click('#communicationDone');assert.equal(await p.evaluate('page'),'home');
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('coordination handoff entry preserves unfinished choices and the source lesson draft',async()=>{
  const {c,p}=await fresh();
  await openTool(p,'[data-nav=communication]');await p.selectOption('#communicationLesson','coordinate');
  await p.click('#communicationStart');await p.fill('#communicationOwn','已有的协调课草稿');await p.click('#practiceBack');
  await openTool(p,'[data-nav=quick]');await p.evaluate(()=>quickStart(['Q01','Q66']));
  await p.click('[data-quick-choice="1"]');const pending=await p.evaluate('JSON.stringify(quickState)');await p.click('#practiceBack');
  await openTool(p,'[data-nav=communication]');await p.locator('#lessonPair summary').click();
  await p.locator('#lessonPair [data-principle-lesson]').click();assert.equal(await p.inputValue('#communicationLesson'),'delivery');
  await p.locator('#lessonPair summary').click();await p.locator('#lessonPair').getByRole('button',{name:'先继续上次刷题',exact:true}).click();
  await p.click('#quickResume');assert.equal(await p.evaluate('JSON.stringify(quickState)'),pending);await p.click('#practiceBack');
  await p.reload();await openTool(p,'[data-nav=communication]');await p.selectOption('#communicationLesson','coordinate');
  await p.click('#communicationStart');assert.equal(await p.inputValue('#communicationOwn'),'已有的协调课草稿');await c.close();
 });
 await test('handoff links to risk isolation, preserves an unfinished round, and supports both changed conditions',async()=>{
  const {c,p}=await fresh({viewport:{width:320,height:568}});
  const before=await p.evaluate('localStorage.getItem(STORE)');
  await p.addStyleTag({content:'body,button{font-size:20px}'});
  await openTool(p,'[data-nav=quick]');await p.evaluate(()=>quickStart(['Q97']));
  await p.click('[data-quick-choice="1"]');await p.click('#practiceBack');
  await openTool(p,'[data-nav=communication]');await p.selectOption('#communicationLesson','delivery');
  const entry=p.locator('#relatedLessonPair');
  await entry.locator('summary').click();
  assert.ok(await p.locator('#lessonPair summary').isVisible());
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await entry.locator('[data-principle-pair]').click();await p.click('#quickResume');
  assert.deepEqual(await p.evaluate('quickState.ids'),['Q97']);
  assert.deepEqual(await p.evaluate('quickState.selected'),[1]);
  await p.click('#quickSubmit');await p.click('#quickNext');
  await openTool(p,'[data-nav=communication]');await entry.locator('summary').click();
  await entry.locator('[data-principle-pair]').click();
  assert.deepEqual((await p.evaluate('quickState.ids')).sort(),['Q103','Q104']);
  for(let i=0;i<2;i++){
   assert.equal(await p.locator('#quickFeedback').count(),0);
   const picks=await p.evaluate('quickQuestion(quickState.ids[quickState.step]).correct');
   for(const n of picks)await p.click(`[data-quick-choice="${n}"]`);
   await p.click('#quickSubmit');assert.equal(await p.locator('#principleComparison').count(),0);await p.click('#quickNext');
  }
  const comparison=p.locator('#principleComparison');
  assert.match(await comparison.innerText(),/原审批渠道核验/);
  await comparison.locator('[data-principle-lesson]').click();
  assert.equal(await p.inputValue('#communicationLesson'),'risk');
  await p.click('#communicationStart');
  assert.equal(await p.getByText('回看第一轮原话与一种示范',{exact:true}).count(),0);
  const first='授权覆盖本次交接，我会按流程代签。';
  await p.fill('#communicationOwn',first);await p.click('#communicationCommit');
  const second='我先核齐附件，通过审批系统确认签署权限。';
  await p.fill('#communicationOwn',second);await p.reload();await p.click('#homePrimary');
  assert.equal(await p.inputValue('#communicationVariant'),'unverified');
  assert.equal(await p.inputValue('#communicationOwn'),second);
  await p.click('#communicationCommit');await p.locator('#communicationGuide summary').click();
  assert.match(await p.locator('#communicationGuide').innerText(),/核验渠道是否独立可靠/);
  await p.click('#communicationAgain');assert.equal(await p.inputValue('#communicationVariant'),'disclosure');
  await p.fill('#communicationOwn','我先关闭链接、保留记录并通过正式渠道报告。');
  await p.click('#communicationCommit');await p.locator('#communicationGuide summary').click();
  assert.match(await p.locator('#communicationGuide').innerText(),/限制进一步访问/);
  assert.equal(await p.evaluate('communicationProgress.risk.answers[0]'),first);
  await p.click('#communicationDone');assert.equal(await p.evaluate('page'),'home');
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);await c.close();
 });
 await test('care library, paired workplace exercises and boundaries preserve training bytes',async()=>{
  const {c,p}=await fresh({viewport:{width:320,height:568},colorScheme:'dark'});
  const before=await p.evaluate('localStorage.getItem(STORE)');
  await openTool(p,'[data-launch=library]');await p.fill('#careSearch','被领导临时叫去');
  await p.click('#careResults [data-care=lesson-8-0]');
  await p.fill('#careFirst','合成第一轮');await p.click('summary:has-text("换个条件")');
  await p.fill('#careSecond','合成第二轮');await p.click('summary:has-text("对照两种做法")');
  assert.ok(await p.getByText(/只带排班信息/).isVisible());
  assert.equal(await p.evaluate(()=>{
   if(CARE_LIBRARY.length!==12||careWork.length!==10)return false;
   return CARE_LIBRARY.every((chapter,i)=>chapter.lessons.length===10&&chapter.lessons.every(([title,idea,action],j)=>{
    renderCare('lesson-'+i+'-'+j);
    return !!(idea&&action&&document.querySelector('#careTitle').textContent===TEACHING[i*10+j][0]&&document.querySelector('.reader .care-kicker').textContent.includes(title)&&document.documentElement.scrollWidth<=innerWidth);
   }));
  }),true);
  await p.evaluate(()=>careGo('boundary'));await p.fill('#careAsk','合成请求');
  await p.click('summary:has-text("换到接请求")');await p.fill('#careLimit','合成拒绝');
  await p.click('summary:has-text("看看两边")');assert.ok(await p.getByText(/如果对方拒绝了/).isVisible());
  await p.click('[data-care=train-risk]');assert.equal(await p.inputValue('#communicationLesson'),'risk');
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);
  assert.doesNotMatch(await p.evaluate('JSON.stringify([sessionStorage,localStorage])'),/合成请求|合成第一轮|合成拒绝/);
  await c.close();
 });
 await test('care journal is optional, local only, editable and safe for stale or damaged storage',async()=>{
  const {c,p}=await fresh();const before=await p.evaluate('localStorage.getItem(STORE)');
  await openTool(p,'[data-launch=journal]');await p.selectOption('#careDim2','4');await p.click('#careSave');
  assert.equal(await p.locator('meter').getAttribute('value'),'4');
  assert.equal(await p.evaluate('localStorage.getItem(STORE)'),before);
  await p.reload();await openTool(p,'[data-launch=journal]');assert.equal(await p.inputValue('#careDim2'),'4');
  await p.selectOption('#careDim2','3');await p.click('#careSave');assert.equal(await p.locator('meter').count(),1);
  await p.click('#careHistory summary');await p.click('[data-erase]');assert.equal(await p.evaluate('localStorage.getItem(CARE_KEY)'),null);
  await p.selectOption('#careDim2','2');await p.evaluate(()=>localStorage.setItem(CARE_KEY,'bad'));await p.click('#careSave');
  assert.match(await p.innerText('#careNotice'),/另一页/);
  await p.evaluate(()=>careGo('journal'));assert.ok(await p.isDisabled('#careSave'));
  await p.click('#careErase');assert.equal(await p.evaluate('localStorage.getItem(CARE_KEY)'),null);
  await c.close();
 });
 await test('care per-message consent, private text isolation, crisis bypass and constrained model',async()=>{
  const {c,p}=await fresh();
  await p.evaluate(()=>{
   window.calls=[];localStorage.setItem(CARE_KEY,JSON.stringify({[TODAY()]:[1,2,3,4,5,0,0,0]}));
   loadCloudSdk=async()=>({llm:{models:{list:async()=>[{id:'fixture'}]}}});
   collect=async(c,m,messages)=>{window.calls.push(messages);return window.output};
   window.output='tired';
  });
  await openTool(p,'[data-launch=talk]');await p.fill('#careText','合成文字 <img onerror=bad()>');
  await p.click('#careLocal');assert.equal(await p.evaluate('calls.length'),0);
  await p.click('#careAI summary');assert.ok(await p.isDisabled('#careSend'));
  await p.check('#careConsent');await p.selectOption('#careMode','1');assert.ok(await p.isDisabled('#careSend'));
  await p.check('#careConsent');await p.click('#careSend');
  await p.waitForFunction('document.querySelector("#careReply").innerText.includes("AI 选卡")');
  assert.ok(await p.isDisabled('#careSend'));
  assert.deepEqual(await p.evaluate('JSON.parse(calls[0][1].content)'),{mode:'给我安慰',text:'合成文字 <img onerror=bad()>'});
  await p.evaluate(()=>window.output='<img onerror=bad()>');await p.check('#careConsent');await p.click('#careSend');
  await p.waitForFunction('document.querySelector("#careReply").innerText.includes("不会自动重发")');
  assert.equal(await p.locator('#careReply img').count(),0);
  await p.fill('#careText','我不想活了');assert.ok(await p.isDisabled('#careConsent'));assert.ok(await p.isDisabled('#careSend'));
  await p.click('#careLocal');
  assert.match(await p.innerText('#root'),/当地急救/);assert.equal(await p.evaluate('calls.length'),2);
  await p.evaluate(()=>careGo('talk'));assert.equal(await p.inputValue('#careText'),'');
  await p.fill('#careText','可以停药吗');await p.click('#careLocal');assert.match(await p.innerText('#root'),/不要自行调药/);
  assert.doesNotMatch(await p.evaluate('JSON.stringify([sessionStorage,localStorage])'),/合成文字|不想活|停药/);
  await c.close();
 });
 await test('care delayed model cannot send after leaving while waiting for the SDK, help remains available offline',async()=>{
  const {c,p}=await fresh();await openTool(p,'[data-launch=talk]');
  await p.evaluate(()=>{window.sent=false;loadCloudSdk=()=>new Promise(resolve=>window.resumeSDK=()=>resolve({llm:{models:{list:async()=>[{id:'fixture'}]}}}));collect=async()=>{window.sent=true;return 'neutral'}});
  await p.fill('#careText','想安静一会儿');await p.click('#careAI summary');await p.check('#careConsent');await p.click('#careSend');
  await p.click('.hero [data-care=rest]');await p.evaluate(()=>window.resumeSDK());assert.equal(await p.evaluate('window.sent'),false);
  await c.setOffline(true);await p.evaluate(()=>{storageFault='损坏';setPage('home')});await p.click('.hero [data-care=urgent]');
  assert.match(await p.innerText('#root'),/急诊/);await c.close();
 });
 await test('care gives each need an exit and guides one finite review without keeping a private draft',async()=>{
  const {c,p}=await fresh();await openTool(p,'[data-nav=care]');
  assert.equal(await p.locator('.care-welcome > .care-links button').count(),7);
  await p.click('[data-care=low]');await p.click('[data-care=low-act]');await p.click('[data-care=energy]');
  await p.click('[data-care=energy-0]');await p.click('[data-care=done]');await p.click('#root [data-care=start]');
  await p.click('[data-care=loop]');await p.click('[data-care=loop-act]');await p.click('[data-care=review]');
  await p.fill('#review3','合成责任范围');await p.click('[data-care=handoff]');
  assert.match(await p.innerText('#root'),/接手人/);
  await p.click('[data-care=train-delivery]');assert.equal(await p.inputValue('#communicationLesson'),'delivery');
  assert.doesNotMatch(await p.evaluate('JSON.stringify([sessionStorage,localStorage])'),/合成责任范围/);
  await c.close();
 });
 await test('a persisted first-step answer resumes with a usable confirmation button',async()=>{
  const {c,p}=await fresh();await openTool(p,'#daily');await p.fill('#reply','这段原话可以继续使用');await p.reload();
  await p.click('#practiceResume button');assert.equal(await p.inputValue('#reply'),'这段原话可以继续使用');
  assert.ok(await p.locator('#commitSingle').isEnabled());await p.click('#commitSingle');assert.ok(await p.locator('[data-choice=skip]').isVisible());await c.close();
 });
 await test('another tab saving blocks stale automatic and manual uploads, preserving the newer bytes',async()=>{
  const {c,p}=await fresh();await mockedSync(p);const other=await c.newPage();await other.goto(base);
  await other.evaluate(()=>{data.writes={current:'另一页的新记录'};save()});
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem(STORE)||'{}').writes?.current==='另一页的新记录');
  await p.evaluate(async()=>{window.pulls=0;window.uploads=0;cloudPull=async()=>{window.pulls++;return null};cloudClient={database:{from:()=>({insert:async()=>{window.uploads++;return {}}})}};await cloudSync(true);await cloudPushNow()});
  assert.equal(await p.evaluate('window.pulls+window.uploads'),0);assert.match(await p.evaluate('cloudFlash'),/另一个页面/);
  assert.equal(await p.evaluate('JSON.parse(localStorage.getItem(STORE)).writes.current'),'另一页的新记录');await c.close();
 });
 await test('a cloud upload waits for the coach draft to be explicitly saved',async()=>{
  const {c,p}=await fresh();await mockedSync(p);await p.evaluate(()=>{setPage('coach');coachBegin('book','合成预测',null);window.uploads=0;cloudPull=async()=>null;cloudClient={database:{from:()=>({insert:async({payload})=>{window.uploads++;window.sentDraft=payload.coach.draft.own;return {}}})}}});
  await p.fill('#coachOwn','尚未保存的原话');await p.evaluate(()=>cloudSync(true));assert.equal(await p.evaluate('window.uploads'),0);assert.match(await p.evaluate('cloudFlash'),/未保存/);
  await p.click('#coachSaveDraft');await p.evaluate(()=>cloudSync(true));assert.equal(await p.evaluate('window.uploads'),1);assert.equal(await p.evaluate('window.sentDraft'),'尚未保存的原话');await c.close();
 });
 await test('a late microphone permission rejection leaves the current recording intact',async()=>{
  const {c,p}=await fresh();await p.evaluate(()=>{
   let requests=0;const track={stop:()=>window.trackStops++};window.trackStops=0;
   Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:()=>++requests===1?new Promise((_,reject)=>{window.rejectOld=reject}):Promise.resolve({getTracks:()=>[track]})}});
   window.MediaRecorder=class{constructor(){this.state='inactive'} start(){this.state='recording'} stop(){this.state='inactive';setTimeout(()=>this.onstop?.(),0)}};
   start('single',['RA-001']);
  });await p.locator('#voice-slot summary').click();await p.click('#recordVoice');await p.waitForFunction('!!window.rejectOld');
  await p.evaluate(()=>start('single',['RA-002']));await p.locator('#voice-slot summary').click();await p.click('#recordVoice');await p.waitForFunction("voiceRecorder?.state==='recording'");
  await p.evaluate(async()=>{window.rejectOld(new DOMException('denied','NotAllowedError'));await Promise.resolve()});assert.equal(await p.evaluate('window.trackStops'),0);assert.equal(await p.evaluate('voiceRecorder.state'),'recording');
  await p.click('#practiceBack');assert.equal(await p.evaluate('window.trackStops'),1);await c.close();
 });
 await test('upgrading compares legacy cloud baselines in both directions without accepting actual conflicts',async()=>{
  const {c,p}=await fresh();await mockedSync(p);
  const outcomes=await p.evaluate(async()=>{
   const version='0.19.0';save();const old={...data,appVersion:version};
   cloudMeta.owner='fixture-user';cloudMeta.baseHash=await cloudHash(old,version);
   data.writes={local:'升级后的本机改动'};save();
   const remote={payload:old,revision:old.revision,updated_at:'2026-11-08T00:00:00Z'};
   cloudPull=async()=>remote;let uploaded;
   cloudClient={database:{from:()=>({update:row=>{uploaded=row.payload;const query={eq:()=>query,select:async()=>({data:[{revision:row.revision}]})};return query}})}};
   await cloudSync();const upload=uploaded?.writes.local;
   const baselined={...uploaded,appVersion:version};const raw=JSON.stringify(baselined);localStorage.setItem(STORE,raw);persistedRaw=raw;data=validateData(baselined);
   cloudMeta.baseHash=await cloudHash(baselined,version);
   const payload={...data,revision:data.revision+1,writes:{remote:'云端更新'}};
   cloudPull=async()=>({payload,revision:payload.revision});await cloudSync();
   const adopted=data.writes.remote;const backup=JSON.parse(localStorage.getItem(STORE+'-before-remote')).writes.local;
   data.writes={local:'未同步的本机更新'};save();const different={...data,writes:{remote:'不同的云端更新'}};
   cloudPull=async()=>({payload:different,revision:different.revision});await cloudSync();
   return {upload,adopted,backup,conflict:cloudFlash,kept:data.writes.local};
  });
  assert.equal(outcomes.upload,'升级后的本机改动');assert.equal(outcomes.adopted,'云端更新');assert.equal(outcomes.backup,outcomes.upload);
  assert.match(outcomes.conflict,/内容不同/);assert.equal(outcomes.kept,'未同步的本机更新');await c.close();
 });
 await test('local reset cancels automatic uploads and keeps the cloud snapshot available for explicit recovery',async()=>{
  const {c,p}=await fresh();await openTool(p,'[data-nav=settings]');await mockedSync(p);
  await p.evaluate(async()=>{data.writes={keep:'云端应保留'};save();window.remoteFixture=JSON.parse(JSON.stringify(data));await cloudBase(window.remoteFixture,'fixture-user');cloudMeta.auto=true;window.uploads=0;cloudClient={};cloudPull=async()=>({payload:window.remoteFixture,revision:window.remoteFixture.revision});cloudPush=async()=>{window.uploads++;return {status:'uploaded'}};cloudScheduleSync();renderCloudPanel()});
  await p.click('#reset');assert.equal(await p.evaluate('cloudMeta.enabled'),false);assert.equal(await p.locator('#cloudAuto').isChecked(),false);
  await p.evaluate(async()=>{await restoreCloudSession();await cloudSync(true)});
  assert.equal(await p.evaluate('window.uploads'),0);assert.match(await p.evaluate('cloudFlash'),/内容不同/);assert.equal(await p.evaluate('window.remoteFixture.writes.keep'),'云端应保留');
  await p.click('#cloudPullNow');await p.waitForFunction("data.writes.keep==='云端应保留'");assert.ok(await p.locator('#exportRemoteSnapshot').isVisible());await c.close();
 });
 await test('primary practice action ignores right clicks and still handles a normal activation',async()=>{
  const {c,p}=await fresh({isMobile:false,hasTouch:false,viewport:{width:950,height:850}});await openTool(p,'#daily');await p.fill('#reply','先核对事实');
  await p.click('#commitSingle',{button:'right'});assert.equal(await p.evaluate('phase'),'own');await p.click('#commitSingle');assert.equal(await p.evaluate('phase'),'pick');await c.close();
 });
 await test('home starts a two-question session and the compact feedback leads to one action and a clear finish',async()=>{
  const {c,p}=await fresh({viewport:{width:320,height:568}});await p.addStyleTag({content:'body,button{font-size:20px}'});
  const home=p.locator('#homePrimary');assert.equal(await home.locator('strong').textContent(),'先练两题');
  const bounds=await home.boundingBox();assert.ok(bounds.y+bounds.height<=568);assert.equal(await p.locator('#mainNavigation [data-nav=bank]').isVisible(),false);await p.click('#toolsToggle');assert.ok(await p.locator('[data-nav=bank]').isVisible());await p.click('#toolsToggle');
  await p.screenshot({path:path.join(outDir,'home-first-use-320.png')});
  const expected=await p.evaluate('dailyPrinciple().pair.slice().sort()');await home.click();assert.deepEqual((await p.evaluate('quickState.ids')).sort(),expected);
  assert.equal(await p.locator('#homeSpotlight').isVisible(),false);assert.equal(await p.locator('#quickFeedback').count(),0);
  for(let i=0;i<2;i++){
   const picks=await p.evaluate('quickQuestion(quickState.ids[quickState.step]).correct');
   for(const n of picks)await p.click(`[data-quick-choice="${n}"]`);await p.click('#quickSubmit');
   assert.ok(await p.locator('#quickFeedback .learning-keynote').isVisible());assert.equal(await p.locator('#quickFeedback details').getAttribute('open'),null);
   assert.equal(await p.locator('[data-quick-choice]').first().isVisible(),false);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(i===0)await p.screenshot({path:path.join(outDir,'quick-focused-feedback-320.png')});
   await p.click('#quickNext');
  }
  assert.ok(await p.locator('#quickFinish').isVisible());assert.match(await p.locator('.quick-panel .learning-keynote').innerText(),/下次可以试一步/);assert.ok(await p.locator('#principleComparison').isVisible());
  await p.click('#quickFinish');assert.equal(await p.evaluate('page'),'home');assert.equal(await home.locator('strong').textContent(),'回看今天两题');await home.click();assert.ok(await p.locator('#quickOutcome').isVisible());assert.equal(await p.evaluate('quickState.answers.length'),2);assert.equal(await p.evaluate('data.history.length'),0);await c.close();
 });
 await test('home lists coexisting drafts and resumes the selected course at its saved stage',async()=>{
  const {c,p}=await fresh();await p.evaluate(()=>{start('single',['RA-001']);textDraft='卡片草稿';practiceRemember();startDialogue('DL-01');dialogueState.draft='多轮草稿';dialogueSave();setPage('coach');coachBegin('book','独立练习草稿',null);communicationProgress.clarify={stage:1,answers:['已保留的第一句','第二轮原话'],variant:'delegated'};communicationLesson='clarify';communicationSave();setPage('quick');quickStart(['Q01','Q66']);setPage('home')});
  assert.match(await p.locator('#homeNextTitle').innerText(),/快速刷题/);await p.locator('#homeSpotlight details summary').click();
  assert.equal(await p.locator('[data-home-resume]').count(),4);await p.locator('[data-home-resume]').filter({hasText:'协作反问'}).click();
  assert.equal(await p.inputValue('#communicationOwn'),'第二轮原话');assert.equal(await p.inputValue('#communicationVariant'),'delegated');
  await p.click('#communicationCommit');assert.ok(await p.locator('#communicationDone').isVisible());assert.ok(await p.locator('.nav').isVisible());
  await p.click('#communicationDone');assert.equal(await p.evaluate('communicationProgress.clarify.answers[0]'),'已保留的第一句');assert.equal(await p.evaluate('quickState.ids.length'),2);assert.ok(await p.locator('#homePrimary').isVisible());await c.close();
 });
 await test('installed shell handles gateway outage while preserving access-denied responses',async()=>{
  const {c,p}=await fresh({serviceWorkers:'allow'});
  try{
   await p.evaluate(async()=>{await navigator.serviceWorker.ready});await p.reload();await p.waitForFunction('!!navigator.serviceWorker.controller');
   navigationStatus=503;await p.reload();await p.click('#toolsToggle');assert.ok(await p.locator('#daily').isVisible());assert.equal(await p.evaluate('APP_VERSION'),'3.0.0');
   navigationStatus=403;const response=await p.reload();assert.equal(response.status(),403);assert.equal(await p.locator('#daily').count(),0);
  }finally{navigationStatus=200;await c.close()}
 });
 await test('installed shell opens offline and keeps unrelated caches',async()=>{
  const {c,p}=await fresh({serviceWorkers:'allow'});
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;await caches.open('unrelated-fixture-cache')});
  await p.reload();await p.waitForFunction('!!navigator.serviceWorker.controller');
  await p.evaluate(()=>{window.beforeOfflineReload=true});
  // This is the final test: remove the actual HTTP listener and keep-alive
  // connections instead of WebKit's failing context.setOffline simulation.
  await stopServer();
  assert.equal(server.listening,false);
  await p.reload({waitUntil:'commit'});
  await p.waitForFunction(()=>typeof APP_VERSION!=='undefined'&&!!document.querySelector('#daily')&&window.beforeOfflineReload===undefined);
  assert.equal(await p.evaluate('APP_VERSION'),'3.0.0');
  assert.equal(await p.locator('#daily').count(),1);
  assert.ok(await p.evaluate("caches.has('unrelated-fixture-cache')"));
  await c.close();
 });
 assert.deepEqual(result.errors,[]);assert.deepEqual(result.externalRequests,[]);
 console.log(JSON.stringify({passed:result.tests.length,engine:result.engine}));
 }finally{if(b)await b.close();await stopServer();fs.writeFileSync(path.join(outDir,`readiness-${result.engine}.json`),JSON.stringify(result,null,2))}
}
main().catch(e=>{console.error(e);process.exitCode=1});
