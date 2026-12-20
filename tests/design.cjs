// These contracts catch structural regressions. Reader comprehension requires people.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const definitions=['care-library','lesson-notes','teaching','primer','tutor'].map(file=>fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8')).join('\n');
const {CARE_LIBRARY,CARE_SOURCES,LESSON_NOTES,TEACHING,foundations,studyRoutes,deeperReading,choiceOrder,questionStarters}=vm.runInNewContext(definitions+'\n;({CARE_LIBRARY,CARE_SOURCES,LESSON_NOTES,TEACHING,foundations,studyRoutes,deeperReading,choiceOrder,questionStarters})');
function validateRow(row){
 assert.equal(row.length,8);
 for(const text of row)assert.equal(typeof text==='string'&&text.trim().length>=6,true,String(text));
 const [question,goal,story,caseText,preferred,alternate,why,change]=row;
 assert.match(question,/？$/);
 assert.ok(story.length>=30&&why.length>=15&&change.length>=12,question);
 assert.notEqual(story,caseText);
 assert.notEqual(preferred,alternate);
 for(const choice of [preferred,alternate])assert.doesNotMatch(choice,/一定|永远|绝对|必须|^我?不?赞同$/);
}
assert.equal(CARE_LIBRARY.length,12);
assert.equal(TEACHING.length,120);
const keys=new Set();
CARE_LIBRARY.forEach((c,i)=>{
 assert.ok(c.sources.length&&c.sources.every(id=>CARE_SOURCES[id]));
 assert.equal(c.lessons.length,10);
 assert.ok(deeperReading[i].length>40);
 c.lessons.forEach((lesson,j)=>{
  keys.add(i+'-'+j);
  assert.ok(lesson.every(Boolean)&&lesson.length===3);
  assert.ok(LESSON_NOTES[i][j].length===2&&LESSON_NOTES[i][j].every(Boolean));
  validateRow(TEACHING[10*i+j]);
 });
});
for(const k of [0,1,2,3,6,7])assert.equal(new Set(TEACHING.map(r=>r[k])).size,120,'repeated field '+k);
const firstCount=TEACHING.filter((r,i)=>choiceOrder(i)[0]===4).length;
assert.ok(firstCount>=45&&firstCount<=75,'answer positions '+firstCount);
assert.ok(studyRoutes.length>=7&&foundations.length>=7);
for(const [title,ids] of studyRoutes)assert.ok(ids.length>=3&&ids.every(id=>keys.has(id))&&new Set(ids).size===ids.length,title);
assert.equal(new Set(questionStarters.map(r=>r[1])).size,9);
for(const [k,v] of [[2,''],[4,TEACHING[0][5]],[5,'她一定是对的，我赞同']]){
 const row=[...TEACHING[0]];row[k]=v;assert.throws(()=>validateRow(row));
}
console.log('Design contracts passed. 120 lessons, 7 routes, 9 question starters. First position:',firstCount);
