#!/usr/bin/env node
// Project memory contains editorial rules only. Never read runtime storage.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const repo=path.resolve(__dirname,'../../..'),ledger=path.join(__dirname,'patterns.json');
const fields=['id','area','symptom','cause','rule','accept','test'];
const rows=JSON.parse(fs.readFileSync(ledger,'utf8'));
const [mode='recall',...args]=process.argv.slice(2);
function validate(items){
 const seen=new Set();
 for(const r of items){
  for(const k of fields)assert.ok(typeof r[k]==='string'&&r[k].trim()&&r[k].length<=260,'缺少简短字段 '+k);
  assert.ok(/^[A-Za-z0-9_-]+$/.test(r.id)&&!seen.has(r.id),'重复或无效编号 '+r.id);
  seen.add(r.id);
  if(r.test==='manual')continue;
  const [file,needle]=r.test.split('#');
  assert.ok(/^tests\/[\w-]+\.cjs$/.test(file)&&needle?.trim().length>=6,'请关联 tests/*.cjs#验收片段');
  assert.ok(fs.readFileSync(path.join(repo,file),'utf8').includes(needle),'检查关联已失效 '+r.id);
 }
}
if(mode==='recall'){
 for(const r of rows.filter(r=>!args.length||args.some(a=>Object.values(r).join(' ').includes(a))))console.log(r.id,r.area,r.symptom,'→',r.rule,'·',r.accept);
}else if(mode==='record'){
 assert.equal(args.length,fields.length,'先按 SKILL.md 脱敏，再提供七个字段');
 const next=rows.concat(Object.fromEntries(fields.map((k,i)=>[k,args[i].trim()])));
 validate(next);
 const tmp=ledger+'.'+process.pid;
 fs.writeFileSync(tmp,JSON.stringify(next,null,2)+'\n',{flag:'wx'});
 fs.renameSync(tmp,ledger);
 console.log('已追加。请检查差异、回归任务和 SHA256SUMS.txt。');
}else if(mode==='check'){
 validate(rows);
 console.log('经验库检查通过',rows.length,'条，人工检查',rows.filter(r=>r.test==='manual').length,'条');
 require(path.join(repo,'tests/design.cjs'));
}else throw Error('可用操作 recall / record / check');
