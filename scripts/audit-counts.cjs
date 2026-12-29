const c=require('./load-engine.cjs')(),Q=c.BankQuality,rows={},all=new Set();
for(const [exam,p] of Object.entries(c.PROFILES))for(const stage of ['prelims','mains'])for(let n=1;n<=Q.paperCount;n++){
 const built=Q.build(p[stage],{mode:'full',stage,seed:c.hash(['BankLab-v3',exam,stage,n].join('|')),paperNo:n,seen:new Set(),difficulty:'Mixed'});
 for(const q of built.items){const row=rows[q.section]||(rows[q.section]={prelims:0,mains:0,unique:new Set()});row[stage]++;const k=Q.key(q);row.unique.add(k);all.add(k);}
}
const perSection=Object.entries(rows).map(([section,v])=>({section,prelims:v.prelims,mains:v.mains,placements:v.prelims+v.mains,uniqueWithinSection:v.unique.size,repeatedWithinSection:v.prelims+v.mains-v.unique.size}));
const placements=perSection.reduce((sum,x)=>sum+x.placements,0);
console.log(JSON.stringify({referencePapers:12*Q.paperCount,placements,uniqueOverall:all.size,repeatPlacementsOverall:placements-all.size,perSection,freshAwarenessSupplement:Object.values(c.FreshContent.bank).reduce((n,items)=>n+items.length,0),freshEnglishSupplement:Object.values(c.FreshContent.english).reduce((n,items)=>n+items.length,0)},null,2));
