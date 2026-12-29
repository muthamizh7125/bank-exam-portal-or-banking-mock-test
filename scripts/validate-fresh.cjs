const assert=require('node:assert/strict'),load=require('./load-engine.cjs'),c=load(),Q=c.BankQuality;
let ledger=new Set(),checked=0;
const exercise=(sections,options)=>{
 const before=new Set(ledger),built=Q.buildFresh(sections,{...options,seen:ledger,paperNo:options.paperNo||1});
 assert.equal(ledger.size,before.size,'Original ledger must remain unchanged until persisted');
 const keys=built.items.map(Q.key);assert(keys.every(k=>!before.has(k)),'Repeat from previous session');
 assert.equal(new Set(keys).size,keys.length);assert.equal(built.ledger.size,before.size+keys.length);
 assert(built.items.every(Q.valid));ledger=built.ledger;checked+=keys.length;return built;
};
const profile=c.PROFILES["sbi-clerk"],sec=profile.prelims.find(s=>s.id==='reasoning');
exercise([{...sec,count:20,marks:20}],{mode:'topic',stage:'prelims',topic:'Linear Seating Arrangements',difficulty:'Moderate',seed:42});
for(let i=1;i<=2;i++){
 let b=exercise(profile.prelims,{mode:'full',stage:'prelims',seed:c.hash('test-fresh-prelims'),difficulty:'Mixed',paperNo:1});
 assert.equal(b.items.length,100);
}
for(let i=1;i<=2;i++){
 let b=exercise(c.PROFILES['ibps-clerk'].mains,{mode:'full',stage:'mains',seed:c.hash('test-fresh-mains-'+i),difficulty:'Mixed',paperNo:i});assert.equal(b.items.length,155);
}
let additional=0;
for(let [section,bank] of Object.entries({awareness:c.FreshContent.bank,english:c.FreshContent.english}))for(let [topic,items] of Object.entries(bank)){
 const aw={id:section,name:section,count:40,marks:40};
 const stems=new Set();
 for(let i=0;i<items.length;i++){
  let q=c.FreshContent.generate(aw,topic,'Moderate',i*2);assert(Q.valid(q));assert(!stems.has(Q.key(q)));stems.add(Q.key(q));additional++;
 }
}
// Exhaustion must not silently recycle an item or mutate a caller's ledger.
let tiny={...sec,count:20,marks:20},saturated=new Set();
for(let i=0;i<1000;i++){const q=Q.logic(tiny,'Logical Reasoning','Hard',i);if(Q.valid(q))saturated.add(Q.key(q));}
const before=saturated.size;assert.throws(()=>Q.buildFresh([tiny],{mode:'topic',stage:'mains',topic:'Logical Reasoning',difficulty:'Hard',seed:9,paperNo:1,seen:saturated}),/unseen validated questions/);assert.equal(saturated.size,before);
console.log('Fresh-session tests passed: '+checked+' non-repeating cross-mode placements and '+additional+' extra conceptual English/awareness items; exhausted topic fails closed without duplicate filler.');
