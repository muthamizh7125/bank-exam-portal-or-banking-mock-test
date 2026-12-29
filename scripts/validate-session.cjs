const assert=require('node:assert/strict'),load=require('./load-engine.cjs'),c=load();
const saved=new Map(),nodes=new Map();let now=100000,tick=null;
function node(){return {hidden:false,disabled:false,textContent:'',innerHTML:'',value:'',style:{},dataset:{},classList:{toggle(){},remove(){}},focus(){},querySelectorAll(){return []}};}
c.document.getElementById=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
c.localStorage.getItem=k=>saved.get(k)||null;c.localStorage.setItem=(k,v)=>saved.set(k,v);
c.Date={now:()=>now};c.setInterval=f=>{tick=f;return 1};c.clearInterval=()=>{tick=null;};
c.renderAll=()=>{};c.renderQuestion=()=>{};c.renderPalette=()=>{};c.renderCounts=()=>{};c.updateTimer=()=>{};c.updateQTime=()=>{};c.showResults=()=>{};c.showScreen=()=>{};c.initHistory=()=>{};
const sections=[{id:'reasoning',name:'Reasoning',count:2,marks:4,minutes:1},{id:'quant',name:'Quant',count:1,marks:1,minutes:1}];
const q=(id,section,marks)=>({id,section,topic:section,section_name:section,marks,negative_mark:marks/4,correct_index:1,options:['wrong','right']});
c.activeTest={questions:[q('a','reasoning',2),q('b','reasoning',2),q('c','quant',1)],sections,profile:{name:'Fixture'},mode:'full',stage:'prelims',title:'Fixture',untimed:false,separatelyTimed:true,composite:false};
c.responses=Object.fromEntries(c.activeTest.questions.map(q=>[q.id,{selected:null,timeSpent:0,marked:false,visited:false}]));
c.enterSection(0);assert.equal(c.clockDeadline,160000);assert.equal(c.sectionRemaining,60);
now+=10000;c.gotoQ(1);assert.equal(c.responses.a.timeSpent,10);
c.responses.a.selected=1;c.responses.b.selected=0;c.responses.a.marked=true;
c.pauseToggle();assert.equal(c.paused,false,'Full mock cannot pause');
c.revealSolution();assert.equal(c.responses.b.selected,0,'Full mock cannot reveal');
c.modalConfirmHandler=()=>{throw Error('stale modal');};
now+=50000;tick();assert.equal(c.sectionIndex,1);assert.equal(c.clockDeadline,220000);assert.equal(c.modalConfirmHandler,null);assert.equal(c.responses.b.timeSpent,50);
now+=1000;c.submitNow();assert.equal(c.currentResult.score,1.5);assert.equal(c.currentResult.maxMarks,5);assert.equal(c.currentResult.correct,1);assert.equal(c.currentResult.wrong,1);assert.equal(c.currentResult.skip,1);assert.equal(c.currentResult.time,61);assert.equal(c.currentResult.accuracy,50);assert(saved.has(c.STORE.history));
for(const id of ['rrb-office','rrb-officer']){assert(!c.PROFILES[id].compositePrelims);assert.equal(c.PROFILES[id].prelims[0].minutes,25);assert.equal(c.PROFILES[id].prelims[1].minutes,20);}
console.log('Session tests passed: deadlines, auto-advance, stale modal, time attribution, review marking, negative marks and RRB timing.');
