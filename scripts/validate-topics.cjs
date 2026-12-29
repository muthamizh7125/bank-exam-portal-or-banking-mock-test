const assert=require('node:assert/strict'),load=require('./load-engine.cjs'),c=load(),Q=c.BankQuality,TC=c.TopicCatalog;
let tested=0;
for(const [id,topics] of Object.entries(c.PracticeVariants.bySubject)){
 const sec={id,name:id,count:20,marks:20};
 for(const topic of topics){
  for(const difficulty of ['Easy','Moderate','Hard']){
   const built=Q.build([sec],{mode:'topic',stage:'mains',seed:c.hash(topic+difficulty),topic,difficulty,seen:new Set(),paperNo:1});
   assert.equal(built.items.length,20,topic+" "+difficulty);
   assert.equal(new Set(built.items.map(Q.key)).size,20);
   for(const q of built.items){assert(Q.valid(q),topic);assert.equal(q.topic,topic);tested++;}
  }
 }
}
for(const id of ["english","quant","reasoning","reasonComp","awareness","computer","data"]){
 const list=TC.list(id),grouped=TC.grouped(id).flatMap(x=>x[1]);
 assert.equal(new Set(grouped).size,list.length,id);
 assert.deepEqual([...grouped].sort(),[...list].sort(),id);
}
console.log('Topic catalog validation passed: '+tested+' new individual-drill placements and complete unique topic coverage.');
