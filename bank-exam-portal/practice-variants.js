"use strict";
// Additional individual drills. These are opt-in, so the numbered mock papers stay unchanged.
var PracticeVariants=(function(){
 const bySubject={
  quant:["Simplification (exact)","Approximation (rounding)","Missing Number Series","Wrong Number Series","Successive Percentage Change","Weighted Average","Simple Interest","Compound Interest","Time & Work","Pipes & Cisterns","Trains","Boats & Streams","Partnership","Ages","Probability","Permutations & Combinations"],
  reasoning:["Letter Shift Coding","Word Code Deductions","Direction (final distance)","Direction (final heading)","Ranking (total persons)","Ranking (positions from ends)","Alphabet Position"]
 };
 function generate(sec,topic,diff,seed){
  if((sec.id==="reasoning"||sec.id==="reasonComp")&&bySubject.reasoning.includes(topic))return reason(sec,topic,diff,seed);
  if(!bySubject.quant.includes(topic)||sec.id!=="quant")return null;
  const r=rng(seed),n=(a,b)=>ri(r,a,b),hard=diff==="Hard",pickOne=a=>pick(r,a);
  let a,b,c,d,q,ans,ex,wrong;
  if(topic==="Simplification (exact)"){let item=genQ(sec.id,"Simplification",diff,seed);return item?{...item,topic}:null;}
  if(topic==="Approximation (rounding)"){let item=genQ(sec.id,"Approximation",diff,seed);return item?{...item,topic}:null;}
  if(topic==="Missing Number Series"){let item=genQ(sec.id,"Number Series",diff,seed);return item?{...item,topic}:null;}
  if(topic==="Wrong Number Series"){
   a=n(3,30);b=n(4,13);c=n(2,hard?9:6);let seq=[a];for(let i=1;i<7;i++)seq.push(seq[i-1]+b+(i-1)*c);
   let j=n(2,4),err=n(1,c-1);let original=seq[j];seq[j]+=err;ans=seq[j];q="Identify the incorrect term in this series: "+seq.join(", ")+".";ex="The successive differences must increase by "+c+": "+b+", "+(b+c)+", "+(b+2*c)+", "+(b+3*c)+", "+(b+4*c)+", "+(b+5*c)+". The term "+ans+" should be "+original+".";wrong=seq.filter((x,i)=>i!==j).slice(0,4);
  }else if(topic==="Successive Percentage Change"){
   a=n(20,80)*100;b=pickOne([10,12,15,20,25]);c=pickOne([5,8,10,12,20]);d=hard?pickOne([5,10,15]):0;ans=Math.round(a*(1+b/100)*(1-c/100)*(1+d/100));q="A branch initially handled "+a+" applications. The count increased by "+b+"%, decreased by "+c+"%"+(d?", then increased by "+d+"%":"")+". Find the final count (nearest whole application).";ex=a+" × "+(100+b)+"/100 × "+(100-c)+"/100"+(d?" × "+(100+d)+"/100":"")+" ≈ "+ans+".";
  }else if(topic==="Weighted Average"){
   a=n(12,36)*10;b=n(15,48)*10;c=n(55,85);d=n(65,95);ans=Number(((a*c+b*d)/(a+b)).toFixed(2));q="Branch A handles "+a+" files at "+c+"% completion; branch B handles "+b+" files at "+d+"% completion. Find the combined completion percentage (2 decimal places).";ex="Weighted rate = ("+a+" × "+c+" + "+b+" × "+d+") / ("+a+" + "+b+") = "+ans+"%.";
  }else if(topic==="Simple Interest"){
   a=n(25,100)*100;b=n(5,14);c=n(2,hard?7:4);ans=a*b*c/100;q="Find simple interest on ₹"+a+" at "+b+"% per annum for "+c+" years.";ex="SI = P × R × T / 100 = "+a+" × "+b+" × "+c+" / 100 = ₹"+ans+".";
  }else if(topic==="Compound Interest"){
   a=n(30,150)*100;b=pickOne([8,10,12,15,20]);c=n(2,hard?4:3);ans=Math.round(a*((1+b/100)**c-1));q="Find compound interest (not the maturity amount) on ₹"+a+" at "+b+"% per annum, compounded annually for "+c+" years (nearest rupee).";ex="CI = P[(1 + R/100)^T − 1] = "+a+"[(1 + "+b+"/100)^"+c+" − 1] ≈ ₹"+ans+".";
  }else if(topic==="Time & Work"){
   a=n(15,32);b=n(20,45);c=n(2,hard?6:4);ans=Number(((1-c/a)*a*b/(a+b)).toFixed(2));q="A alone finishes a job in "+a+" days, B alone in "+b+" days. A works alone for "+c+" days and then B joins. How many additional days are required (2 decimals)?";ex="Remaining work = 1 − "+c+"/"+a+". Combined daily rate = 1/"+a+" + 1/"+b+". Divide remaining work by the combined rate = "+ans+" days.";
  }else if(topic==="Pipes & Cisterns"){
   a=n(12,25);b=n(16,34);c=n(30,60);ans=Number((1/(1/a+1/b-1/c)).toFixed(2));q="Two inlets fill a tank in "+a+" and "+b+" hours; an outlet empties the full tank in "+c+" hours. All three are opened simultaneously when empty. Find filling time (hours, 2 decimals).";ex="Net rate = 1/"+a+" + 1/"+b+" − 1/"+c+". Time = reciprocal = "+ans+" hours.";
  }else if(topic==="Trains"){
   a=n(8,24)*5;b=n(10,30)*10;c=n(8,24)*10;ans=Number(((b+c)/a).toFixed(2));q="A train "+b+" metres long travels at "+(a*3.6)+" km/h. How many seconds does it take to completely pass a "+c+"-metre platform (2 decimals)?";ex="Speed = "+a+" m/s. Total distance = "+b+" + "+c+" metres. Time = distance/speed = "+ans+" s.";
  }else if(topic==="Boats & Streams"){
   a=n(10,22);b=n(2,6);c=n(2,7)*(a*a-b*b);ans=Number((c/(a+b)+c/(a-b)).toFixed(2));q="A boat travels "+c+" km downstream and returns the same distance. Still-water speed is "+a+" km/h and current speed is "+b+" km/h. Find round-trip time in hours (2 decimals).";ex="Downstream speed = "+(a+b)+", upstream = "+(a-b)+". Time = "+c+"/"+(a+b)+" + "+c+"/"+(a-b)+" = "+ans+" h.";
  }else if(topic==="Partnership"){
   a=n(3,12);b=n(4,15);c=n(2,8);d=n(100,500);ans=b*(12-c)*d;let total=(a*12+b*(12-c))*d;q="A invests ₹"+a*10000+" for a year. B invests ₹"+b*10000+" after "+c+" months and stays until year-end. Total profit is ₹"+total+". What is B's share?";ex="Capital-time weights are "+(a*12)+" and "+(b*(12-c))+". Multiply B's fraction of the total by ₹"+total+" = ₹"+ans+".";
  }else if(topic==="Ages"){
   a=n(4,7);b=n(2,a-1);c=n(4,8);d=n(3,9);ans=b*c;q="The current age ratio of A and B is "+a+":"+b+". After "+d+" years, their combined ages will be "+((a+b)*c+2*d)+". Find B's current age.";ex="Present total = "+((a+b)*c)+". One ratio part = "+c+". B = "+b+" × "+c+" = "+ans+".";
  }else if(topic==="Probability"){
   a=n(4,18);b=n(5,20);ans=Number((1-b*(b-1)/((a+b)*(a+b-1))).toFixed(4));q="A bag contains "+a+" red and "+b+" blue balls. Two balls are drawn without replacement. What is the probability of at least one red ball (4 decimals)?";ex="P(at least one red) = 1 − P(both blue) = 1 − "+b+"/"+(a+b)+" × "+(b-1)+"/"+(a+b-1)+" ≈ "+ans+".";wrong=[0,1,Number((1-ans).toFixed(4)),Number((a/(a+b)).toFixed(4))];
  }else if(topic==="Permutations & Combinations"){
   a=n(8,hard?22:16);b=n(3,hard?6:4);let order=seed%2===0;ans=1;for(let i=0;i<b;i++)ans*=order?(a-i):(a-i)/(i+1);ans=Math.round(ans);q=order?"From "+a+" applicants, how many ways can "+b+" distinct posts be filled, with no person filling more than one post?":"How many committees of "+b+" people can be chosen from "+a+" candidates?";ex=(order?"Order matters: nPr":"Order does not matter: nCr")+" = "+ans+".";
  }
  if(!wrong){let step=Math.max(.01,Math.round(Math.abs(ans)*.08*100)/100);wrong=[ans+step,ans+2*step,ans+3*step,Math.max(0,ans-step)].map(x=>Number(x.toFixed(4)));}
  return sectionQuestion(sec,topic,diff,seed,q,ans,wrong,ex,hard?65:40);
 }
 function reason(sec,topic,diff,seed){
  let r=rng(seed),n=(a,b)=>ri(r,a,b),hard=diff==="Hard",q,answer,w,ex;let a,b,c,d;
  if(topic==="Letter Shift Coding"){
   const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ",words=["BRANCH","LEDGER","MARKET","DEBIT","CREDIT","SAVING","LOCKER","MONEY","BALANCE","CHEQUE","RECORD","POLICY","SECURE","REPORT","CLIENT","ASSETS","RUP EES".replace(" ","")];
   let source=pick(r,words),target=pick(r,words.filter(x=>x!==source)),shift=n(1,9),alt=hard?n(1,5):shift;
   const enc=(x,k,l)=>[...x].map((v,i)=>alphabet[(alphabet.indexOf(v)+(i%2===0?k:l)+26)%26]).join("");
   q="In a code, "+source+" is written as "+enc(source,shift,alt)+". Each letter is shifted forward in the alphabet, using the same "+(hard?"alternating pair of shifts":"fixed shift")+" (wrapping after Z). How is "+target+" written?";
   answer=enc(target,shift,alt);w=[enc(target,shift+1,alt),enc(target,shift,alt+1),enc(target,-shift,-alt),enc(target,shift+2,alt+2)];ex="The shifts are "+shift+(hard?" and "+alt+" alternately":" for every letter")+". Apply them to "+target+" to obtain "+answer+".";
  }else if(topic==="Word Code Deductions"){
   const vocab=["ledger","deposit","credit","branch","audit","loan","cash","balance","receipt","policy","account","risk"],pool=vocab.slice();let v=Array.from({length:4},()=>pool.splice(n(0,pool.length-1),1)[0]);let codes=[];while(codes.length<4){let code=""+n(10,99);if(!codes.includes(code))codes.push(code);}
   q="In a code language, each word has a distinct two-digit code, and code order need not match word order.<br>“"+v[0]+" "+v[1]+" "+v[2]+"” = “"+codes[2]+" "+codes[0]+" "+codes[1]+"”<br>“"+v[1]+" "+v[3]+"” = “"+codes[3]+" "+codes[1]+"”<br>“"+v[0]+" "+v[3]+"” = “"+codes[0]+" "+codes[3]+"”.<br>What is the code for “"+v[2]+"”?";answer=codes[2];w=codes.filter(x=>x!==answer).concat(["Cannot be determined"]);ex=v[1]+" is common to the first and second statements, so its code is "+codes[1]+". "+v[0]+" is common to first and third, so its code is "+codes[0]+". The remaining code in the first statement, "+codes[2]+", represents "+v[2]+".";
  }else if(topic==="Direction (final distance)"){
   a=n(3,12);b=n(3,12);c=n(12,28);d=n(12,28);let north=(hard?5:3)*a,east=(hard?12:4)*a,ans=(hard?13:5)*a;
   q="A person walks "+(north+c)+" m north, "+(east+d)+" m east, "+c+" m south and "+d+" m west. Find the shortest distance from the starting point.";answer=ans;w=[north+east,north,east,ans+b];ex="Net north = "+north+" m, net east = "+east+" m. Distance = √("+north+"² + "+east+"²) = "+ans+" m.";
  }else if(topic==="Direction (final heading)"){
   a=n(5,35);b=n(6,40);c=n(3,30);d=n(2,24);let north=a-c,east=b-d,dir=(north===0?"":north>0?"North":"South")+(east===0?"":east>0?"East":"West");if(!dir)return null;const options=["North","South","East","West","NorthEast","NorthWest","SouthEast","SouthWest"];q="A courier walks "+a+" m north, "+b+" m east, "+c+" m south and "+d+" m west. In which direction is the courier from the original point?";answer=dir;w=options.filter(x=>x!==answer).slice(0,4);ex="Net northward displacement = "+north+" m; net eastward displacement = "+east+" m. Therefore the position is "+dir+".";
  }else if(topic==="Ranking (total persons)"){
   a=n(7,24);b=n(6,23);c=n(2,hard?12:8);q="A is "+ordinal(a)+" from the left end of a row. B is "+ordinal(b)+" from the right end. A is to the left of B and exactly "+c+" people sit between them. How many people are in the row?";answer=a+b+c;w=[answer-1,answer+1,a+b,answer+c];ex="Count the "+a+" people through A from the left, the "+c+" between, and the "+b+" through B from the right. Total = "+answer+".";
  }else if(topic==="Ranking (positions from ends)"){
   a=n(30,70);b=n(5,22);c=n(2,7);q="There are "+a+" people in a row. A is "+ordinal(b)+" from the left. B is "+c+" places to the right of A. What is B's position from the right?";answer=a-b-c+1;w=[answer-1,answer+1,a-b+1,a-b+c+1];ex="B is "+(b+c)+" from the left. From the right = "+a+" − "+(b+c)+" + 1 = "+answer+".";
  }else{
   let alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ";a=n(5,18);b=n(1,5);c=n(1,4);let pos=a+b-c;q="In the English alphabet from A to Z, start at the "+ordinal(a)+" letter from the left, move "+b+" places right, then "+c+" places left. Which letter do you reach?";answer=alphabet[pos-1];w=[alphabet[pos],alphabet[pos-2],alphabet[pos+1],alphabet[pos-3]].filter(Boolean);ex="Final position = "+a+" + "+b+" − "+c+" = "+pos+", which is "+answer+".";
  }
  return sectionQuestion(sec,topic,diff,seed,q,answer,w,ex,hard?45:30);
 }
 return {bySubject,generate};
})();
