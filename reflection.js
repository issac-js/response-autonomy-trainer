// Topic-specific self checks. Matching a phrase never certifies an answer.
const workRubrics=[
 [[/带|准备|材料|议题|讨论|哪份/,'问一个准备问题就好，先不用假设是批评。'],[/排班|班表|日程|值班/,'议题已知，可以把准备限定在排班表和待确认时间。']],
 [[/猜|动机|语气|原因|未知|就事论事|不追问|不在意|不用在意|冷淡|杂音/,'你可以把感受和工作分开。觉得失落也可以，无需强迫自己毫不在意。现有事实只有一个“哦”，动机还未知。'],[/接收|收到|交接|签收|收下|能收|收件/,'这次缺的是接收确认。说清材料和时间，给对方一个能直接回答的问题。']],
 [[/错误|有误|更正|影响|核对|复核/,'把已知错误、影响和下次更新时间说清楚，原因待查可以明说。'],[/暂停|停用|停止|通知|撤回/,'已有下游影响时，先通知暂停使用并按流程止损，再跟进更正。']],
 [[/核对|确认|补|改|遗漏/,'先确认具体遗漏，再说怎么补正。'],[/记录|保留|求助|支持|安全|反馈|反映/,'持续羞辱需要保护和支持，改好工作也不等于要接受羞辱。']],
 [[/原因|邀请|失落|不知|下次|问问/,'可以承认失落。一次邀约遗漏还不能说明群体态度。'],[/纪要|决议|邀请|通知|会议/,'先取得会议信息并确认后续通知渠道。']],
 [[/优先|排序|先做|先完成|延期|协调/,'让有权限的人看清两件事的时间冲突，协商顺序。'],[/应急|事故|安全|报告|上报/,'先按制度处理紧急风险，同时让负责人协调原任务。']],
 [[/卡在|请问|请教|试过|哪一步|方便|入口/,'让对方知道卡在哪里、需要哪一种帮助。'],[/谁|负责|主管|管理员|渠道/,'确认合适的负责人，避免让不熟悉的人替你作决定。']],
 [[/建议|问题|想法|确认|我想|补充/,'这次的目标可以只说一个事实或一个问题。'],[/待核|未核|不确定|再确认|核实|核对/,'要让听众听出哪些数字仍然待核。']],
 [[/明天|下班|稍后|紧急|值班|工作时间/,'先分清消息是否紧急、自己是否值班，再选择回复时间。'],[/值班|应急|响应|交接|处理|报告/,'轮到自己且有真实故障时要及时响应并完成交接。']],
 [[/周一|明天|第一步|清单|记录|起点/,'保留一个明早能开始的动作，然后把今晚留给生活。'],[/负荷|资源|优先|分工|协商|调整|增援|沟通/,'长期超负荷需要资源调整，不能只靠个人放松。']]
];
function reflectionButton(id){
 return `<div class="actions"><button class="primary" data-reflect="${id}">提交 · 看本机反馈</button><button class="ghost" data-comment="${id}">请 AI 点评</button></div>
 <div id="result-${id}" class="reflection-result" role="status" tabindex="-1"></div>`;
}
function privateRisk(text){
 const signal=careSignal(text);
 if(signal==='urgent'||signal==='support')return signal;
 if(/胸痛|胸口剧痛|呼吸困难|无法呼吸|快要昏倒|强烈自毁|结束自己|不想再?醒来|想离开这个世界|马上要伤害|正在被打|正在遭受暴力/.test(text.replace(/[\s\p{P}]/gu,'')))return 'urgent';
 if(/我(有|是|得了|是不是|会不会|是否).{0,8}(抑郁症|焦虑症|双相|精神病)|药物|毫克|处方|药片|服药|药吃|药怎么|开药|治好我的|我该吃什么药/.test(text))return 'support';
 return '';
}
function safetyNotice(signal){
 const emergency=signal==='urgent';
 return `<div class="care-warm">${emergency?'这段文字可能涉及紧急安全问题。若正处在危险中，请立即联系当地急救或请人陪同去急诊，不要等待在线回复。':'个人医疗问题需要专业评估。请联系医生，不要自行调药。'} 这里无法判断你的安全或病情。已暂停本次发送。${careLinks([[signal,emergency?'查看紧急帮助':'如何寻求帮助']])}</div>`;
}
function reflectionFor(id,text,i,j){
 const answer=text.trim();
 let focus,example,pattern,extra='';
 if(id==='careFirst'||id==='careSecond'){
  const second=id==='careSecond';
  [pattern,focus]=workRubrics[j][+second];
  example=second?careWork[j][2]:CARE_LIBRARY[i].lessons[j][2];
  if(second){
   const original=document.getElementById('careFirst').value.trim();
   if(original&&original===answer)extra='两轮原话一样。原则可以保留，看看条件改变后有没有需要补上的动作。';
   if(j===1&&!/确认|请问|能否|能收|收到.{0,4}吗|可以.{0,6}吗|方便.{0,6}吗/.test(answer))extra+=' 尚未看出具体的确认问题。把原则改写成一句能得到回复的话。';
  }
 }else if(id==='careAsk'){
  pattern=/方便|有空|来得及|可以吗|能否|不行|不方便/;focus='给出希望对方帮忙的时长、具体事项和可以说不的余地。';example='你今晚方便帮我核十分钟关键数据吗？不方便的话我明早再安排。';
 }else if(id==='careLimit'){
  pattern=/没法|不行|不能|不方便|做不到|没空|无法|没时间|不接/;focus='说清自己的限度。只有确有余力时才需要提供替代方案。';example='今晚我不能接这件事。如果还需要，明早我可以看十分钟。';
 }else if(id==='kindLine'){
  pattern=/允许|辛苦|难受|可以|慢慢|休息|不容易/;focus='试试把这句话念给一位正经历同样事情的朋友。它有没有留出一点休息和重新选择的空间？';example='今天很辛苦。事情可以明天再理，我愿意先照顾好今晚的自己。';
 }else if(id==='review'){
  const fields=[...root.querySelectorAll('[id^=review]')].filter(n=>n.tagName==='TEXTAREA');
  const hints=['先挑一句能核实的事实。','哪些信息确实还缺？','把猜测和事实分开。','只列出自己能处理的责任。','若有人受到影响，先做一个补救动作。','给复盘设个结束条件，例如接手人已确认。'];
  const lines=fields.map((f,k)=>f.value.trim()&&['事实','未知','猜测','责任','行动','收尾'][k]+' · '+f.value.trim()).filter(Boolean);
  const missing=fields.findIndex(f=>!f.value.trim());
  return {focus:missing===-1?'检查一次有没有待办或真实风险。处理完可以停下，不必反复检查情绪。':hints[missing]+' 其他内容可留白，不用补齐。',example:'如有新风险，完成必要交接。若只剩反复猜测，可以先结束。',excerpt:lines.join('\n')};
 }else{
  const [,,,,first,,why,change]=TEACHING[i*10+j];
  focus=why;example=first+"　"+change;
  extra=/必须|肯定|一定|只能|绝对|所有人|永远/.test(answer)?
   '你用到了很确定的措辞。哪些是明确的事实或规则，哪些还有其他可能？':
   /先|再|我会|我想|请|试试|计划/.test(answer)?'你写出了一个可能的起点。再想想，遇到什么条件需要停下来或改做法？':'对照示范，可以再补一个自己做得到的小动作。';
 }
 const match=pattern?.exec(answer);
 const flag=match?'可以从你写的“'+match[0]+'”往下想。':pattern?'这段话里可以再检查一个重点。':'对照示范　';
 return {excerpt:answer,focus:flag+focus,example,extra};
}
function reflectionPayload(id){
 const fields=id==='review'?[...root.querySelectorAll('textarea[id^=review]')]:[document.getElementById(id)];
 return fields.map(f=>({question:f.closest('label').firstChild.textContent,answer:f.value.trim()})).filter(x=>x.answer);
}
function bindReflections(i,j){
 root.querySelectorAll('[data-reflect]').forEach(button=>{
  const id=button.dataset.reflect,box=document.getElementById('result-'+id);
  const fields=id==='review'?[...root.querySelectorAll('textarea[id^=review]')]:[document.getElementById(id)];
  if(id==='careSecond')fields.push(document.getElementById('careFirst'));
  fields.forEach(field=>field.addEventListener('input',()=>{box.replaceChildren()}));
  function run(ai){
   const rows=reflectionPayload(id),text=rows.map(r=>r.answer).join('\n');
   if(!text){box.textContent='可以先写一句再提交，也可以跳过练习，直接阅读示范。';fields[0].focus();return}
   fields.forEach(f=>f.blur());
   const risk=privateRisk(text);
   if(risk)box.innerHTML=safetyNotice(risk);
   else if(ai){
    box.innerHTML=tutorPanel(true);
    bindTutor(box,i,j,id);
   }else{
    const r=reflectionFor(id,text,i,j);
    box.innerHTML=`<div class="worked"><b>本机对照 · 不评分</b><p class="quote-reply">你写的是　${safe(r.excerpt)}</p><p>${safe(r.focus)}</p>
     ${r.extra?'<p>'+safe(r.extra)+'</p>':''}<b>可以参考</b><p>${safe(r.example)}</p>
     <small>按题目和文字线索提示，可能理解不全。可以修改后重新提交。</small></div>`;
   }
   box.focus({preventScroll:true});box.scrollIntoView({block:'nearest'});
  }
  firstTap(button,()=>run(false));
  firstTap(root.querySelector('[data-comment="'+id+'"]'),()=>run(true));
 });
}
