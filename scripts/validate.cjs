const assert=require('node:assert/strict'),fs=require('node:fs'),load=require('./load-engine.cjs'),c=load(),Q=c.BankQuality;
let total=0,arrangements=0,groups=0,structural=0,duplicates=0,uniqueAll=new Set(),counts={};
const bank=JSON.parse(fs.readFileSync('bank-exam-portal/questions_bank.json'));
const bankQuestions=Object.values(bank).flatMap(p=>p.questions);
assert.equal(bankQuestions.length,300);for(const q of bankQuestions)assert(Q.valid(q),q.id+' has invalid options or unfinished explanation');
assert.equal(new Set(bankQuestions.map(q=>q.id)).size,300);
assert.equal(c.BANK_CURATED.length,300);
for(let i=0;i<bankQuestions.length;i++)assert.equal(JSON.stringify(bankQuestions[i]),JSON.stringify(c.BANK_CURATED[i]),'Bank data needs rebuilding');
for(const [exam,prof] of Object.entries(c.PROFILES))for(const stage of ['prelims','mains'])for(let n=1;n<=Q.paperCount;n++){
 const opts={mode:'full',stage,seed:c.hash(['BankLab-v3',exam,stage,n].join('|')),paperNo:n,seen:new Set(),difficulty:'Mixed'};
 const built=Q.build(prof[stage],opts), expected=prof[stage].reduce((s,x)=>s+x.count,0),marks=prof[stage].reduce((s,x)=>s+x.marks,0);
 assert.equal(built.items.length,expected,exam+stage+n);assert(Math.abs(built.items.reduce((s,q)=>s+q.marks,0)-marks)<1e-6);
 assert.equal(new Set(built.items.map(Q.key)).size,expected,'Repeated question stem');assert.equal(new Set(built.items.map(q=>q.id)).size,expected,'Repeated ID');
 for(const q of built.items){assert(Q.valid(q),q.id);if(q.validation){assert.equal(q.validation.solutions,1);arrangements++;}assert(Math.abs(q.negative_mark-.25*q.marks)<1e-10);if(uniqueAll.has(Q.key(q)))duplicates++;uniqueAll.add(Q.key(q));}
 for(const [id,section] of built.sections.entries())assert.equal(built.items.filter(x=>x.section===section.id).length,section.count);
 total+=expected;counts[exam+':'+stage]=(counts[exam+':'+stage]||0)+expected;
 if(n===1){let other=Q.build(prof[stage],{...opts,seen:new Set()});assert.equal(JSON.stringify(built),JSON.stringify(other),'Fixed mock not reproducible');}
 if(n===1)console.log('Verified profile:',exam,stage,expected,'items');
}
const sec={id:'reasoning',name:'Reasoning',count:35,marks:35};
for(const topic of ['Linear Seating Arrangements','Circular Seating Arrangements','Floor Puzzle','Box Puzzle','Scheduling Puzzle','Multi-variable Floor Puzzle'])for(const difficulty of ['Moderate','Hard'])for(let i=1;i<=50;i++){
 const qs=Q.puzzle(sec,topic,difficulty,Math.imul(i,2654435761)>>>0);assert.equal(qs.length,5);assert.equal(new Set(qs.map(Q.key)).size,5);qs.forEach(q=>{assert(Q.valid(q));assert.equal(q.validation.solutions,1);});groups++;
}
// Reproduce the original failure seeds and audit structural quality across every topic.
for(const [section,topics] of Object.entries(c.TOPICS))for(const topic of topics)for(const difficulty of ['Moderate','Hard'])for(let i=1;i<=40;i++){
 const q=Q.one({id:section,name:section,count:30,marks:30},topic,difficulty,Math.imul(i,2654435761)>>>0);
 if(q){assert(Q.valid(q),section+' '+topic+' '+difficulty+' '+i);structural++;}
}
assert.equal(Q.optionKey('30:70'),Q.optionKey('3:7'));
const stale=Q.build([sec],{mode:'topic',stage:'mains',seed:42,paperNo:1,seen:new Set(),topic:'Logical Reasoning',difficulty:'Hard'});
assert(stale.items.length<35&&stale.items.length>=10);assert.equal(new Set(stale.items.map(Q.key)).size,stale.items.length);
assert.equal(bankQuestions.find(q=>q.id==='QA_P2_58').options[bankQuestions.find(q=>q.id==='QA_P2_58').correct_index],'12 days');
assert.equal(bankQuestions.find(q=>q.id==='QA_P2_59').options[bankQuestions.find(q=>q.id==='QA_P2_59').correct_index],'8.57 hours');
console.log(JSON.stringify({papers:12*Q.paperCount,questionPlacements:total,distinctRenderedStems:uniqueAll.size,repeatedAcrossDifferentPapers:duplicates,arrangementItemsInPapers:arrangements,additionalPuzzleSets:groups,additionalValidSampledQuestions:structural,storedBankQuestions:bankQuestions.length,counts},null,2));
