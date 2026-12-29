"use strict";
// Original practice items. All generators are deterministic for a supplied seed.
var BankQuality=(function(){
 const paperCount=10, cache=new Map();
 const shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=ri(r,0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
 const norm=s=>String(s).replace(/<[^>]*>/g," ").replace(/&nbsp;/gi," ").replace(/\s+/g," ").trim().toLowerCase();
 function optionKey(x){let v=norm(x),m=v.match(/^(-?\d+)\s*:\s*(-?\d+)$/);if(m&&Number(m[2])!==0){let a=Number(m[1]),b=Number(m[2]),g=gcd(a,b);return "ratio:"+a/g+":"+b/g;}if(/^-?\d+(\.\d+)?$/.test(v))return "n:"+Number(v);return v;}
 function key(q){let stem=norm(q.question);return hash(stem).toString(36)+":"+hash(Array.from(stem).reverse().join("")).toString(36)+":"+stem.length;}
 function valid(q){return !!q&&typeof q.question==="string"&&!!q.question.trim()&&typeof q.explanation==="string"&&!!q.explanation.trim()&&Array.isArray(q.options)&&q.options.length>=4&&q.options.length<=5&&Number.isInteger(q.correct_index)&&q.correct_index>=0&&q.correct_index<q.options.length&&new Set(q.options.map(optionKey)).size===q.options.length&&!q.options.some(v=>/^(Alternative [A-Z]|Option [A-D])$/.test(v))&&!/Practice variant|\bwait:|let's make/i.test(q.explanation);}
 function mk(sec,topic,diff,seed,q,a,w,e,b){return sectionQuestion(sec,topic,diff,seed,q,a,w,e,b);}
 function finish(q,sec){return Object.assign({},q,{section:sec.id,section_name:sec.name,marks:sec.marks/sec.count,negative_mark:sec.marks/sec.count*.25});}
 function orders(n,circular){
  let id=n+":"+circular;if(cache.has(id))return cache.get(id);
  let result=[],go=(p,remain)=>{if(!remain.length){result.push(p);return;}for(let i=0;i<remain.length;i++)go(p.concat(remain[i]),remain.slice(0,i).concat(remain.slice(i+1)));};
  let names=Array.from({length:n},(_,i)=>i);go(circular?[0]:[],circular?names.slice(1):names);cache.set(id,result);return result;
 }
 function puzzle(sec,topic,diff,seed){
  let r=rng(seed),types=["linear","circular","floor","box","schedule","floor+department"],kind=/multi-variable|department/i.test(topic)?"floor+department":/circular/i.test(topic)?"circular":/linear/i.test(topic)?"linear":/box/i.test(topic)&&!/puzzles \(/i.test(topic)?"box":/floor/i.test(topic)&&!/puzzles \(/i.test(topic)?"floor":/scheduling|month/i.test(topic)&&!/puzzles \(/i.test(topic)?"schedule":/variable|department/i.test(topic)&&!/puzzles \(/i.test(topic)?"floor+department":/seating/i.test(topic)?pick(r,types.slice(0,2)):pick(r,types.slice(2));
  let n=diff==="Hard"?8:diff==="Moderate"?7:6,cy=kind==="circular",all=orders(n,cy),sol=pick(r,all),names="ABCDEFGH".slice(0,n).split(""),pos=Object.fromEntries(sol.map((v,i)=>[v,i])),days=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday","next Monday"],label=i=>names[i],position=i=>kind==="schedule"?days[i]:String(i+1),axis=kind==="linear"?"to the right of":cy?"clockwise from":kind==="schedule"?"after":"above",setup=kind==="linear"?n+" candidates sit in one row facing north.":cy?n+" people sit around a circular table facing the centre. Clockwise and anticlockwise are as viewed from above.":kind==="box"?n+" different boxes are stacked, position 1 at the bottom.":kind==="schedule"?n+" candidates attend interviews on different consecutive days from Monday to "+days[n-1]+".":n+" people live on different floors, floor 1 lowest and floor "+n+" highest.";
  let pool=[];
  const distance=(o,a,b)=>{let d=o.indexOf(b)-o.indexOf(a);return cy?(d+n)%n:d;};
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b){
   let d=distance(sol,a,b);
   if(d>0&&(!cy||d<=Math.floor(n/2))){
    let text=label(b)+(d===1?" is immediately ": " is "+d+" positions ")+axis+" "+label(a)+".";
    pool.push({text,test:o=>distance(o,a,b)===d});
    if(!cy&&d>1)pool.push({text:label(a)+" is "+(kind==="linear"?"somewhere to the left of":kind==="schedule"?"scheduled before":"somewhere below")+" "+label(b)+".",test:o=>distance(o,a,b)>0});
   }
   if(a<b){let separation=Math.abs(pos[a]-pos[b]);if(cy)separation=Math.min(separation,n-separation);
    let gap=separation-1;if(!cy||gap!==0)pool.push({text:"Exactly "+gap+" "+(kind==="floor"||kind==="floor+department"?"floors":kind==="box"?"boxes":kind==="schedule"?"days":"people")+" are between "+label(a)+" and "+label(b)+(cy?" along the shorter arc":"")+".",test:o=>{let v=Math.abs(o.indexOf(a)-o.indexOf(b));return (cy?Math.min(v,n-v):v)===separation;}});
   }
  }
  if(!cy)for(let a=0;a<n;a++)if(pos[a]===0||pos[a]===n-1)pool.push({text:label(a)+" occupies "+(kind==="schedule"?position(pos[a]):"position "+position(pos[a]))+".",test:o=>o[pos[a]]===a});
  let remaining=all,clues=[];
  for(let c of shuffle(pool,r)){let next=remaining.filter(c.test);if(next.length<remaining.length){clues.push(c);remaining=next;}if(remaining.length===1)break;}
  if(remaining.length!==1)throw Error("Arrangement is not uniquely solvable");
  // Remove redundant clues and recheck uniqueness.
  for(let i=clues.length-1;i>=0;i--){let trial=clues.filter((_,j)=>j!==i);if(all.filter(o=>trial.every(c=>c.test(o))).length===1)clues=trial;}
  let verified=all.filter(o=>clues.every(c=>c.test(o)));
  if(verified.length!==1||verified[0].some((v,i)=>v!==sol[i]))throw Error("Invalid arrangement");
  let context=setup+" Participants: "+names.join(", ")+".<br><br>"+clues.map(c=>"• "+c.text).join("<br>");
  let dept=null;if(kind==="floor+department"){
   let departments=["Credit","Audit","HR","IT","Treasury","Legal","Risk","Operations"].slice(0,n);dept=shuffle(departments,r);
   // Independently solve the department-to-floor mapping from cross-attribute clues.
   let dsol=dept.map(x=>departments.indexOf(x)),dpool=[];
   for(let i=0;i<n;i++){let person=sol[i],di=dsol[i];dpool.push({text:label(person)+" works in "+departments[di]+".",test:o=>o[i]===di});}
   for(let i=0;i<n-1;i++){let a=dsol[i],b=dsol[i+1];dpool.push({text:"The "+departments[b]+" employee lives immediately above the "+departments[a]+" employee.",test:o=>o.indexOf(b)===o.indexOf(a)+1});}
   let rem=orders(n,false),dc=[];for(let c of shuffle(dpool,r)){let next=rem.filter(c.test);if(next.length<rem.length){dc.push(c);rem=next;}if(rem.length===1)break;}
   if(rem.length!==1)throw Error("Department puzzle not unique");
   context+="<br>Each person works in a different department: "+departments.join(", ")+".<br>"+dc.map(c=>"• "+c.text).join("<br>");
  }
  let solution="Unique "+(cy?"clockwise order starting at A":kind==="linear"?"left-to-right order":kind==="schedule"?"schedule":"bottom-to-top order")+": "+sol.map((v,i)=>label(v)+(dept?" ("+dept[i]+")":"")).join(" → ")+". ";
  let groupId="set-"+hash(context),qs=[],add=(q,a,w,e)=>{let item=mk(sec,topic,diff,(seed+qs.length*104729)>>>0,context+"<br><br><b>"+q+"</b>",a,w,solution+e,diff==="Hard"?80:60);if(valid(item)){item.group_id=groupId;item.validation={kind:"arrangement",solutions:verified.length};qs.push(item);}};
  let p=ri(r,0,n-3),t=cy?(p+2)%n:p+2;add("Who is second "+axis+" "+label(sol[p])+"?",label(sol[t]),names.filter(x=>x!==label(sol[t])),label(sol[t])+" occupies the required position.");
  let p2=ri(r,1,n-1);add(cy?"Who is immediately anticlockwise from "+label(sol[p2])+"?":"Who is immediately "+(kind==="linear"?"to the left of":kind==="schedule"?"before":"below")+" "+label(sol[p2])+"?",label(sol[p2-1]),names.filter(x=>x!==label(sol[p2-1])),"Read the preceding position.");
  let p3=ri(r,0,n-1);if(cy){let a=(p3+Math.floor(n/2))%n; if(n%2===0)add("Who is directly opposite "+label(sol[p3])+"?",label(sol[a]),names.filter(x=>x!==label(sol[a])),"Opposite is "+n/2+" positions away.");else add("Who is third clockwise from "+label(sol[p3])+"?",label(sol[(p3+3)%n]),names.filter(x=>x!==label(sol[(p3+3)%n])),"Move three clockwise.");}else add("Who occupies "+(kind==="schedule"?position(p3):"position "+position(p3))+"?",label(sol[p3]),names.filter(x=>x!==label(sol[p3])),"Read the indicated position.");
  let p4=ri(r,0,n-3),p5=ri(r,p4+2,n-1),gap=cy?Math.min(p5-p4,n-p5+p4)-1:p5-p4-1;
  add("How many "+(kind==="box"?"boxes":kind==="schedule"?"days":kind==="floor"||kind==="floor+department"?"floors":"people")+" are between "+label(sol[p4])+" and "+label(sol[p5])+(cy?" along the shorter arc":"")+"?",gap,[0,1,2,3,4,5].filter(x=>x!==gap),"The number strictly between the positions is "+gap+".");
  if(dept){let j=ri(r,0,n-1);add("Which department does "+label(sol[j])+" work in?",dept[j],dept.filter(x=>x!==dept[j]),"Match the person and department in the solution.");}
  else if(!cy){let j=ri(r,0,n-1);add("What is "+label(sol[j])+"'s "+(kind==="schedule"?"interview day":"position")+"?",position(j),sol.map((_,i)=>position(i)).filter(x=>x!==position(j)),"The arrangement gives "+position(j)+".");}
  else {let j=ri(r,0,n-1);add("Who is immediately clockwise from "+label(sol[j])+"?",label(sol[(j+1)%n]),names.filter(x=>x!==label(sol[(j+1)%n])),"Read the next clockwise position.");}
  if(qs.length!==5)throw Error("Puzzle item validation failed");
  return qs;
 }
 function di(sec,topic,diff,seed){
  let r=rng(seed),labels=["A","B","C","D","E"],a=labels.map(()=>ri(r,12,38)*10),b=labels.map(()=>ri(r,10,32)*10),total=a.reduce((s,v)=>s+v,0),sum=x=>x.reduce((s,v)=>s+v,0),kind=/bar graph/i.test(topic)?"bar":/line graph/i.test(topic)?"line":/pie chart/i.test(topic)?"pie":/radar/i.test(topic)?"radar":/missing/i.test(topic)?"missing":/caselet/i.test(topic)?"caselet":"table",colors=["#2563eb","#f59e0b","#7c3aed","#0891b2","#64748b"];
  let ctx="Five branches A–E report loan applications in two quarters. All values are counts of applications.";
  let missingIndex=-1;let table=(rows)=>'<table><thead><tr><th>Branch</th><th>Q1</th><th>Q2</th></tr></thead><tbody>'+rows.map((l,i)=>'<tr><td>'+l+'</td><td>'+a[i]+'</td><td>'+b[i]+'</td></tr>').join("")+'</tbody></table>';
  let scale=130/400,x=i=>56+i*82, y=v=>165-v*scale;
  if(kind==="bar"||kind==="line"){
   ctx+='<svg class="di-chart" viewBox="0 0 455 210" role="img" aria-label="Quarter one and quarter two application counts">'+[0,100,200,300,400].map(t=>'<line x1="32" x2="445" y1="'+y(t)+'" y2="'+y(t)+'" stroke="#94a3b8" opacity=".4"/><text x="25" y="'+(y(t)+3)+'" text-anchor="end" font-size="10">'+t+'</text>').join("")+(kind==="line"?'<polyline points="'+a.map((v,i)=>x(i)+','+y(v)).join(" ")+'" stroke="#2563eb" fill="none" stroke-width="2"/><polyline points="'+b.map((v,i)=>x(i)+','+y(v)).join(" ")+'" stroke="#f59e0b" stroke-dasharray="5 3" fill="none" stroke-width="2"/>':'')+labels.map((l,i)=>(kind==="bar"?'<rect x="'+(x(i)-18)+'" y="'+y(a[i])+'" width="16" height="'+a[i]*scale+'" fill="#2563eb"/><rect x="'+x(i)+'" y="'+y(b[i])+'" width="16" height="'+b[i]*scale+'" fill="#f59e0b"/>':'<circle cx="'+x(i)+'" cy="'+y(a[i])+'" r="3" fill="#2563eb"/><rect x="'+(x(i)-3)+'" y="'+(y(b[i])-3)+'" width="6" height="6" fill="#f59e0b"/>')+'<text x="'+(x(i)-10)+'" y="'+(y(a[i])-5)+'" text-anchor="middle" font-size="10">'+a[i]+'</text><text x="'+(x(i)+12)+'" y="'+(y(b[i])-5)+'" text-anchor="middle" font-size="10">'+b[i]+'</text><text x="'+x(i)+'" y="183" text-anchor="middle" font-size="12">'+l+'</text>').join("")+'<text x="110" y="203" fill="#2563eb" font-size="12">Q1 ●</text><text x="245" y="203" fill="#b45309" font-size="12">Q2 ■</text></svg>';
  }else if(kind==="pie"){
   // Pie proportions generated from integer 10%/5% units so the chart is exact.
   let units=shuffle([2,3,4,5,6],r),tot=ri(r,8,20)*200;a=units.map(u=>tot*u/20);total=tot;let angle=-Math.PI/2,parts="";
   a.forEach((v,i)=>{let next=angle+2*Math.PI*v/total;let point=t=>[110+82*Math.cos(t),100+82*Math.sin(t)].join(" ");parts+='<path d="M110 100 L'+point(angle)+' A82 82 0 '+(next-angle>Math.PI?1:0)+' 1 '+point(next)+' Z" fill="'+colors[i]+'" stroke="white"/><text x="220" y="'+(30+i*30)+'" fill="'+colors[i]+'" font-size="13">'+labels[i]+': '+units[i]*5+'% (Q2 '+b[i]+')</text>';angle=next;});
   ctx="Q1 total: "+total+" applications. The pie chart shows Q1 shares; the legend gives Q2 counts.<svg class='di-chart' viewBox='0 0 455 200' role='img' aria-label='Quarter one pie chart'>"+parts+"</svg>";
  }else if(kind==="radar"){
   let point=(i,v)=>{let t=-Math.PI/2+i*2*Math.PI/5;return (205+v*scale*Math.cos(t))+","+(165+v*scale*Math.sin(t));};
   ctx+='<svg class="di-chart" viewBox="0 0 410 340" role="img" aria-label="Radar plot for the two quarters">'+[100,200,300].map(v=>'<polygon points="'+labels.map((_,i)=>point(i,v)).join(" ")+'" fill="none" stroke="#94a3b8" opacity=".6"/>').join("")+'<polygon points="'+a.map((v,i)=>point(i,v)).join(" ")+'" fill="#2563eb22" stroke="#2563eb" stroke-width="2"/><polygon points="'+b.map((v,i)=>point(i,v)).join(" ")+'" fill="#f59e0b22" stroke="#b45309" stroke-dasharray="5 3" stroke-width="2"/>'+labels.map((l,i)=>{let t=-Math.PI/2+i*2*Math.PI/5;return '<text x="'+(205+145*Math.cos(t))+'" y="'+(165+145*Math.sin(t))+'" text-anchor="middle" font-size="12">'+l+': '+a[i]+'/'+b[i]+'</text>';}).join("")+'<text x="120" y="330" font-size="12">Q1 / Q2</text></svg>';
  }else if(kind==="missing"){let missing=ri(r,0,4);missingIndex=missing;ctx+=" Q1 total = "+total+"."+table(labels).replace("<td>"+labels[missing]+"</td><td>"+a[missing]+"</td>","<td>"+labels[missing]+"</td><td>?</td>");}
  else if(kind==="caselet"){ctx+="<br>"+labels.map((l,i)=>"Branch "+l+" received "+a[i]+" applications in Q1 and "+b[i]+" in Q2.").join(" ")+"<br>";}
  else ctx+=table(labels);
  let qs=[],groupId="di-"+hash(ctx),add=(q,ans,work,delta=10)=>{let w=[ans+delta,Math.max(0,ans-delta),ans+delta*2,ans+delta*3];let item=mk(sec,topic,diff,(seed+qs.length*104729)>>>0,ctx+"<br><br><b>"+q+"</b>",ans,w,work,diff==="Hard"?70:50);if(!valid(item))throw Error("Invalid DI option set");item.group_id=groupId;qs.push(item);};
  let i=ri(r,0,4),j=(i+ri(r,1,4))%5,k=(j+1)%5;if(k===i)k=(k+1)%5;
  if(missingIndex>=0)add("What is the missing Q1 count for branch "+labels[missingIndex]+"?",a[missingIndex],"Subtract all visible Q1 counts from the Q1 total: "+total+" − "+(total-a[missingIndex])+" = "+a[missingIndex]+".",10);else add("How many applications were received by branches "+labels[i]+" and "+labels[j]+" together across both quarters?",a[i]+b[i]+a[j]+b[j],a[i]+" + "+b[i]+" + "+a[j]+" + "+b[j]+" = "+(a[i]+b[i]+a[j]+b[j])+".",20);
  add("What is the absolute difference between the total Q1 and total Q2 applications?",Math.abs(sum(a)-sum(b)),"Q1 = "+sum(a)+", Q2 = "+sum(b)+". Difference = "+Math.abs(sum(a)-sum(b))+".",10);
  let pct=Math.round((a[i]+b[i])*100/(a[j]+b[j]));add("Combined applications at branch "+labels[i]+" are approximately what percentage of those at branch "+labels[j]+" (nearest whole percent)?",pct,"("+ (a[i]+b[i])+" / "+(a[j]+b[j])+") × 100 ≈ "+pct+"%.",5);
  let average=Math.round((a[i]+a[j]+a[k]+b[i]+b[j]+b[k])/3);add("Find the average combined count per branch for "+labels[i]+", "+labels[j]+" and "+labels[k]+" (nearest whole application).",average,"Sum the two quarters for all three branches, then divide by 3 = "+average+".",15);
  let loanRate=ri(r,2,7)*10,approved=a[i]*loanRate/100;
  if(diff==="Hard"){
   let rate2=ri(r,2,7)*10,approved2=b[j]*rate2/100,combined=a[i]+b[j],rejected=combined-approved-approved2,percent=Math.round(rejected*100/combined);
   add("At branch "+labels[i]+", "+loanRate+"% of Q1 applications were approved. At branch "+labels[j]+", "+rate2+"% of Q2 applications were approved. What percentage of these two groups combined were rejected (nearest whole percent)?",percent,"Approved = "+approved+" + "+approved2+". Combined applications = "+combined+". Rejected = "+rejected+". Rejection percentage = "+rejected+"/"+combined+" × 100 ≈ "+percent+"%.",3);
  }else add("If "+loanRate+"% of Q1 applications at branch "+labels[i]+" were approved, how many were rejected?",a[i]-approved,a[i]+" × "+(100-loanRate)+"/100 = "+(a[i]-approved)+".",10);
  return qs;
 }
 function enhancedQuant(sec,topic,diff,seed){
  if(diff==="Easy")return null;let r=rng(seed),n=(a,b)=>ri(r,a,b),v=n(12,28),u=n(4,11),a,b,c,answer,q,e,w;
  if(/time & work|pipes/i.test(topic)){
   if(seed%2===0){a=n(12,24);b=n(18,36);c=n(30,60);answer=60/(60/a+60/b-60/c);q="Two inlet pipes fill a tank in "+a+" and "+b+" hours respectively. An outlet empties a full tank in "+c+" hours. All three run together from empty. Find time to fill the tank (hours, to 2 decimals).";e="Net hourly rate = 1/"+a+" + 1/"+b+" − 1/"+c+". Time is its reciprocal = "+answer.toFixed(2)+" hours.";}
   else{a=n(16,32);b=n(18,40);c=n(2,5);answer=(1-c*(1/a+1/b))*b;q="A and B can finish a job in "+a+" and "+b+" days. They work together for "+c+" days, then A leaves. How many more days does B require (2 decimals)?";e="Remaining work = 1 − "+c+"(1/"+a+" + 1/"+b+"). Multiply by "+b+" = "+answer.toFixed(2)+" days.";}
  }else if(/partnership|ages/i.test(topic)){
   if(seed%2===0){a=n(3,8);b=a+n(2,5);c=n(2,6);let unit=n(4,9),ageA=a*unit,ageB=b*unit;q="A and B's current ages are in the ratio "+a+":"+b+". After "+c+" years, the sum of their ages will be "+(ageA+ageB+2*c)+". Find B's present age.";answer=ageB;e="Current sum = "+(ageA+ageB)+". One ratio part = "+unit+". B = "+b+" × "+unit+" = "+answer+".";}
   else{a=n(3,9);b=n(4,10);c=n(3,8);let av=a*12,bv=b*(12-c),tot=(av+bv)*100;q="A invests ₹"+a*10000+" for a full year; B invests ₹"+b*10000+" after "+c+" months from the start. Profit is ₹"+tot+". Find B's share.";answer=bv*100;e="Capital × months = "+av+":"+bv+". B's share = "+bv+"/"+(av+bv)+" × "+tot+" = ₹"+answer+".";}
  }else if(/percentage|average/i.test(topic)){a=n(300,800)*10;b=pick(r,[10,12,15,20,25]);c=pick(r,[8,10,12,15]);let final=a*(100+b)*(100-c)/10000;answer=Math.round(final);q="A factory produced "+a+" units in January. Production rose by "+b+"% in February and then fell by "+c+"% in March. If 8% of March production is rejected, approximately how many saleable units remain (nearest integer)?";answer=Math.round(final*.92);e=a+" × "+(100+b)+"/100 × "+(100-c)+"/100 × 92/100 = "+(final*.92).toFixed(2)+" ≈ "+answer+".";}
  else if(/profit|discount/i.test(topic)){a=n(400,1300)*10;b=pick(r,[20,25,30,40,50]);c=pick(r,[10,12,15,20]);let sp=a*(100+b)*(100-c)/10000;answer=Math.round(sp*.95);q="A retailer buys goods for ₹"+a+", marks them "+b+"% above cost, gives "+c+"% discount and then pays 5% of the selling price as commission. Find the amount retained after commission (nearest rupee).";e="Marked price = cost × "+(100+b)+"/100. Net receipt = marked price × "+(100-c)+"/100 × 95/100 = ₹"+answer+".";}
  else if(/speed|trains|boats/i.test(topic)){a=n(12,22);b=n(2,5);c=n(9,18)*(a-b)*(a+b);let down=c/(a+b),up=c/(a-b);answer=(down+up)/60;q="A boat travels "+c+" metres downstream and then returns the same distance. Its still-water speed is "+a+" m/min and stream speed "+b+" m/min. Find the total round-trip time in hours (2 decimals).";e="Downstream "+down+" min; upstream "+up+" min. Divide total minutes by 60 = "+answer.toFixed(2)+" h.";}
  else if(/ratio & proportion|mixtures/i.test(topic)){a=n(5,12);b=n(3,9);c=n(3,7);let total=(a+b)*20,transfer=20*c; if(transfer>=b*20)return null;let left=a*20+transfer,right=b*20-transfer,g=gcd(left,right);answer=left/g+":"+right/g;q="Two accounts contain rupees in ratio "+a+":"+b+" with total ₹"+total+". After ₹"+transfer+" is moved from B to A, A additionally receives ₹"+left+" from an external account. Find the final A:B ratio.";left*=2;g=gcd(left,right);answer=left/g+":"+right/g;e="After transfer A=₹"+left/2+", B=₹"+right+". A doubles to ₹"+left+". Reduce "+left+":"+right+" by "+g+".";w=[a+":"+b,right/g+":"+left/g,(left/g+1)+":"+right/g,(left/g+2)+":"+right/g];}
  else return null;
  if(typeof answer==="number"){let rounded=Number(answer.toFixed(2));answer=rounded;let step=Math.max(.5,Math.round(Math.abs(answer)*.07*100)/100);w=[Number((answer+step).toFixed(2)),Number(Math.max(0,answer-step).toFixed(2)),Number((answer+2*step).toFixed(2)),Number((answer+3*step).toFixed(2))];}
  return mk(sec,topic,diff,seed,q,answer,w,e,diff==="Hard"?75:55);
 }
 function logic(sec,topic,diff,seed){
  let r=rng(seed),names=shuffle(["A","B","C","D","E","F","G","H"],r), [a,b,c,d,e]=names;
  if(/data sufficiency/i.test(topic)){
   let days=ri(r,3,9),total=days*ri(r,6,15),ans,stem,exp;
   let choices=["Only statement I is sufficient","Only statement II is sufficient","Either statement alone is sufficient","Both statements together are required","Even both statements together are insufficient"];
   if(seed%3===0){stem="In a row, what is "+a+"'s position from the right?<br>I. There are "+total+" people and "+a+" is "+days+"th from the left.<br>II. "+b+" is "+(days+1)+"th from the left.";ans=choices[0];exp="I gives "+(total-days+1)+" from the right. II gives no information about "+a+".";}
   else if(seed%3===1){stem="How many candidates are in a row?<br>I. "+a+" ranks "+days+"th from the left.<br>II. The same candidate ranks "+(total-days+1)+"th from the right.";ans=choices[3];exp="Both are needed: "+days+" + "+(total-days+1)+" − 1 = "+total+".";}
   else{stem="Who among "+a+", "+b+", "+c+", "+d+" is shortest? All heights are different.<br>I. "+a+" is taller than "+b+" and "+b+" is taller than "+c+".<br>II. "+d+" is taller than "+b+".";ans=choices[3];exp="I excludes "+a+" and "+b+" but not "+d+". II establishes "+d+">"+b+">"+c+". Together "+c+" is shortest.";}
   return mk(sec,topic,diff,seed,stem,ans,choices.filter(z=>z!==ans),exp,45);
  }
  // Logic of conditional rules; distinct rule applications rather than relabelled duplicate questions.
  let variants=[
   ["All applications received after the deadline are rejected. An application was accepted. What necessarily follows?","It was not received after the deadline",["It was received exactly on the deadline","It was complete in every respect","It was received before the opening date"],"Contrapositive: accepted implies not received after the deadline."],
   ["Only employees who complete training may approve refunds. Priya completed training. Which conclusion is justified?","Approval permission does not follow from training alone",["Priya definitely may approve refunds","Priya definitely cannot approve refunds","All employees have completed training"],"Training is necessary, not sufficient."],
   ["A process is approved if and only if it passes checks X and Y. It passes X but fails Y. What follows?","It is not approved",["It is approved","Approval depends on X alone","It is impossible to determine"],"Both checks are necessary."],
   ["A bank will waive a fee if a customer has a premium account or a qualifying balance. Ravi has neither. What follows under this rule?","The rule does not establish that Ravi gets a waiver",["Ravi certainly gets a waiver","Ravi has a premium account","Ravi must have a qualifying balance"],"The sufficient conditions are absent; no conclusion about other possible waiver rules."],
   ["If a document lacks a signature, an officer must return it. A document was returned. Which inference is valid?","It may have lacked a signature, but that is not certain",["It certainly lacked a signature","It certainly was unsigned and incomplete","It must have been approved"],"Affirming the consequent is invalid; there may be other reasons."],
   ["A branch claims shorter queues prove better service. Which fact most weakens the claim?","Many customers left without being served",["The branch introduced a new queue display","Staff attended training last month","The branch serves customers on weekdays"],"Shorter queues could be caused by abandonment rather than better service."],
   ["A survey of 100 digital-only customers finds that most prefer apps. What is the strongest objection to applying the result to every customer?","The sample excludes non-digital customers",["The survey has a numerical result","Some customers use smartphones","Preferences can be collected in a survey"],"The sample is not representative of all customers."],
   ["A bank reports a fall in the number of defaults while its loan portfolio shrinks sharply. What additional information best evaluates whether loan quality improved?","Default rate before and after the change",["The colour of its logo","The number of counters at head office","The bank's opening hour"],"A rate adjusts the number of defaults for portfolio size."],
   ["A proposal claims that replacing printed forms with digital forms will reduce total processing time. Which assumption is essential?","The expected digital processing saves more time than any new steps add",["All customers own the same phone","No employee has used printed forms","Printing is always free"],"The claimed reduction requires a net saving of time."],
   ["A new verification step detected more fraudulent claims, while the actual number of submitted claims remained constant. Which conclusion is safest?","Detection increased; the actual fraud incidence is not established",["The actual fraud incidence definitely increased","All claims are fraudulent","The verification step detects no fraud"],"Detected fraud and true fraud are distinct measures."],
   ["Whenever an account is flagged, a review is mandatory. Some reviewed accounts are closed. Which conclusion follows?","Every flagged account must be reviewed",["Every flagged account is closed","Every closed account was flagged","No reviewed account remains open"],"Only the implication from flagged to reviewed is given."],
   ["A report argues that a loan campaign caused an increase in applications. Applications also increased at branches without the campaign. What does this suggest?","Other factors may explain part of the increase",["The campaign is definitely ineffective","The reported increase is impossible","Every branch received the campaign"],"The comparison weakens an exclusive causal explanation."],
   ["A security policy permits an exception only with written approval. An exception was made without written approval. What follows?","The exception violates the policy",["The policy was followed","Written approval must exist","Every exception is prohibited"],"Written approval is necessary for an exception."],
   ["A company must select either vendor X or vendor Y, but not both. X was rejected. Which vendor must be selected?","Vendor Y",["Vendor X","Both vendors","Neither vendor"],"Exactly one of the two must be selected."],
   ["If a transaction is above a limit, two approvals are mandatory. A transaction has two approvals. What follows about its amount?","Its amount cannot be determined from approval count alone",["It must be above the limit","It must be below the limit","It must be exactly at the limit"],"The rule does not prohibit two approvals for lower amounts."]
  ];let z=pick(r,variants);return mk(sec,topic,diff,seed,z[0],z[1],z[2],z[3],45);
 }
 function reading(sec,diff,seed){
  let set=BANK_READING_SETS[seed%BANK_READING_SETS.length],groupId="rc-"+hash(set.title);
  return set.questions.map((z,i)=>{let q=mk(sec,"Reading Comprehension",diff,(seed+i*104729)>>>0, "<b>Read the passage:</b><br><br>"+set.passage+"<br><br><b>"+z[0]+"</b>",z[1],z[2],z[3],diff==="Hard"?55:45);q.group_id=groupId;return q;});
 }
 function fromBank(sec,topic,diff,seed){
  if(typeof BANK_CURATED==="undefined")return null;
  let words=t=>norm(t).split(/[^a-z]+/).filter(x=>x.length>3),t=words(topic),pool=BANK_CURATED.filter(q=>q.section===sec.id&&t.some(x=>words(q.topic).includes(x)));
  if(!pool.length)return null;let q=pick(rng(seed),pool),choices=shuffle(q.options,rng(seed^0x17fbc)),out=Object.assign({},q,{id:"C_"+q.id,options:choices,correct_index:choices.indexOf(q.options[q.correct_index])});
  return valid(out)?out:null;
 }
 function isPuzzle(t){return /seating|puzzles|floor|box|scheduling|month-date|variables/i.test(t);}
 function isDI(t){return /data interpretation|tabular di|bar graph|line graph|pie chart|caselet|missing di|radar di/i.test(t);}
 function one(sec,topic,diff,seed,fresh=false){
  if(fresh&&typeof FreshContent!=="undefined"&&(sec.id==="awareness"||sec.id==="english")&&seed%2===0){let item=FreshContent.generate(sec,topic,diff,seed);if(item)return item;}
  if(typeof PracticeVariants!=="undefined"&&(PracticeVariants.bySubject[sec.id==="reasonComp"?"reasoning":sec.id]||[]).includes(topic))return PracticeVariants.generate(sec,topic,diff,seed);
  if(isPuzzle(topic))return puzzle(sec,topic,diff,seed)[seed%5];
  if(isDI(topic))return di(sec,topic,diff,seed)[seed%5];
  if(/logical reasoning/i.test(topic))return logic(sec,topic,diff,seed);
  if(/data sufficiency/i.test(topic)&&/reason/i.test(sec.id)&&seed%2===0)return logic(sec,topic,diff,seed);
  if(/quant|data/.test(sec.id)&&seed%2===0){let q=enhancedQuant(sec,topic,diff,seed);if(q)return q;}
  if(sec.id==="english"&&/reading comprehension/i.test(topic)&&seed%2===0)return reading(sec,diff,seed)[seed%5];
  if(sec.id==="english"&&seed%3===0){let q=fromBank(sec,topic,diff,seed);if(q)return q;}
  return genQ(sec.id,topic,diff,seed);
 }
 function unique(sec,topic,diff,seed,used,runSet,fresh=false){
  for(let i=0;i<160;i++){let q;try{q=one(sec,topic,diff,(seed+Math.imul(i,104729))>>>0,fresh);}catch(e){continue;}if(!valid(q))continue;let f=key(q);if(!used.has(f)&&!runSet.has(f)){used.add(f);runSet.add(f);return finish(q,sec);}}
  return null;
 }
 function build(sections,options){
  let {mode,stage,seed,topic,difficulty,seen}=options,items=[],run=new Set(),chosen=sections.map(s=>({...s})),r=rng(seed);
  for(let si=0;si<chosen.length;si++){
   let sec=chosen[si],out=[],base=(seed+Math.imul(si+1,982451653))>>>0,tps=options.fresh&&typeof TopicCatalog!=="undefined"?TopicCatalog.list(sec.id):topicsFor(sec.id);
   let reasoning=/reason/i.test(sec.id),quant=/quant|data/.test(sec.id);
   let ptopics=reasoning?["Linear Seating Arrangements","Circular Seating Arrangements","Floor Puzzle","Box Puzzle","Scheduling Puzzle","Multi-variable Floor Puzzle"]:quant?["Tabular DI","Bar Graph DI","Line Graph DI","Pie Chart DI","Caselet DI","Missing DI","Radar DI"]:[];
   let readingMode=sec.id==="english"&&(mode!=="topic"||/reading comprehension/i.test(topic));
   if(readingMode){let groups=mode==="topic"?Math.floor(sec.count/5):(stage==="mains"?2:1);for(let k=0;k<groups;k++){for(let j=0;j<BANK_READING_SETS.length;j++){let group=reading(sec,stage==="mains"?"Hard":"Moderate",(base+k+j)>>>0),keys=group.map(key);if(keys.some(f=>seen.has(f)||run.has(f)))continue;group.forEach(q=>{seen.add(key(q));run.add(key(q));out.push(finish(q,sec));});break;}}}
   let setCount=mode==="topic"?(isPuzzle(topic)||isDI(topic)?Math.floor(sec.count/5):0):reasoning?Math.floor(sec.count*(stage==="mains"?.6:.50)/5):quant?Math.floor(sec.count*(sec.id==="data"?.8:stage==="mains"?.5:.28)/5):0;
   let level=(i)=>mode!=="full"&&difficulty!=="Mixed"?difficulty:stage==="mains"?(i%5===0?"Moderate":"Hard"):(i%8===0?"Easy":i%5===0?"Hard":"Moderate");
   for(let k=0;k<setCount;k++){
    let t=mode==="topic"?topic:ptopics[(k+options.paperNo+si)%ptopics.length],group;
    for(let j=0;j<100;j++){
     let sd=(base+Math.imul(k+1,13007)+Math.imul(j,104729))>>>0;
     try{group=reasoning?puzzle(sec,t,level(k),sd):di(sec,t,level(k),sd);}catch(e){continue;}
     let keys=group.map(key);if(group.every(valid)&&new Set(keys).size===keys.length&&!keys.some(f=>seen.has(f)||run.has(f))){group.forEach(q=>{let f=key(q);seen.add(f);run.add(f);out.push(finish(q,sec));});break;}
    }
   }
   let singles=mode==="topic"?[topic]:shuffle(tps.filter(t=>!isPuzzle(t)&&!isDI(t)),r);
   if(!singles.length)singles=tps;
   for(let i=out.length;i<sec.count;i++){
    let q=null;for(let k=0;k<singles.length;k++){let t=singles[(i+k)%singles.length];q=unique(sec,t,level(i),(base+Math.imul(i+1,7919)+Math.imul(k,104729))>>>0,seen,run,!!options.fresh);if(q)break;}
    if(!q)break;out.push(q);
   }
   if(!out.length||mode==="full"&&out.length!==sec.count)throw Error("Not enough unseen validated questions for "+sec.name+". "+(mode==="full"?"A full-length fresh mock cannot be created without repeating questions. Try a different subject or use topic practice.":"Try another topic or subject.")+" Revision repeats are never added automatically.");
   if(out.length<sec.count){sec.marks=sec.marks*out.length/sec.count;sec.count=out.length;}
   // Use documented section totals. Individual weight distributions are simulator approximations.
   let value=sec.marks/sec.count;out.forEach((q,i)=>{q.id=sec.id+"_"+si+"_"+i+"_"+q.id;q.marks=value;q.negative_mark=value*.25;});items.push(...out);
  }
  return {sections:chosen,items};
 }
 function buildFresh(sections,options){
  // All modes share the same exact-stem ledger. Never mutate the caller's ledger on failure.
  const previous=options.seen||new Set(),ledger=new Set(previous);
  const built=build(sections,{...options,fresh:true,seen:ledger});
  const keys=built.items.map(key);
  if(new Set(keys).size!==keys.length||keys.some(k=>previous.has(k))||built.items.some(q=>!valid(q)))throw Error("The new session did not pass question validation; no questions have been reserved.");
  return {...built,ledger};
 }
 return {paperCount,optionKey,key,valid,puzzle,di,enhancedQuant,logic,reading,one,unique,build,buildFresh};
})();
