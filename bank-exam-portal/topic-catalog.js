"use strict";
var TopicCatalog=(function(){
 const groups={
  english:[
   ["Reading & comprehension",["Reading Comprehension","Cloze Test","Para Jumbles"]],
   ["Grammar & sentence skills",["Error Spotting / Error Detection","Sentence Correction / Improvement","Phrase Replacement","Grammar"]],
   ["Vocabulary & word skills",["Word Swap & Word Usage","Double Fillers / Fill in the Blanks","Idioms and Phrases","Vocabulary & Synonyms","Spelling"]]
  ],
  quant:[
   ["Speed mathematics",["Simplification (exact)","Approximation (rounding)","Missing Number Series","Wrong Number Series","Quadratic Equations","Quantity Comparison","Simplification & Approximation","Number Series"]],
   ["Data interpretation",["Tabular DI","Bar Graph DI","Line Graph DI","Pie Chart DI","Radar DI","Missing DI","Caselet DI","Data Interpretation"]],
   ["Percentage, ratio & commerce",["Successive Percentage Change","Weighted Average","Ratio & Proportion","Profit, Loss & Discount","Simple Interest","Compound Interest","Percentage & Average","Simple & Compound Interest"]],
   ["Work, time & motion",["Time & Work","Pipes & Cisterns","Trains","Boats & Streams","Time & Work / Pipes & Cisterns","Time, Speed & Distance / Trains / Boats"]],
   ["Advanced arithmetic",["Mixtures & Alligations","Partnership","Ages","Probability","Permutations & Combinations","Mensuration","Partnership & Ages","Probability & Permutation-Combination"]]
  ],
  reasoning:[
   ["Seating arrangements",["Linear Seating Arrangements","Circular Seating Arrangements","Seating Arrangements"]],
   ["Puzzle sets",["Floor Puzzle","Box Puzzle","Scheduling Puzzle","Multi-variable Floor Puzzle","Puzzles (Floor / Box / Scheduling / Month-Date / Variables)"]],
   ["Core reasoning",["Syllogism","Only a Few Syllogism","Inequalities","Coding-Decoding","Letter Shift Coding","Word Code Deductions","Blood Relations","Direction & Distance","Direction (final distance)","Direction (final heading)","Order & Ranking","Ranking (total persons)","Ranking (positions from ends)","Alphanumeric & Number Series","Alphabet Position"]],
   ["Advanced reasoning",["Data Sufficiency","Logical Reasoning"]]
  ],
  awareness:[["Banking & economy",["Banking & Financial Awareness","RBI & Monetary Policy","Government Schemes","Economy & Reports"]],["General knowledge",["Static GK","Current Affairs Revision (static practice)"]]],
  computer:[["Computer knowledge",["Computer Fundamentals","Operating Systems","Hardware & Software","Networking & Internet","MS Office & Shortcuts","Database Basics","Cybersecurity"]]],
  data:[["Data interpretation",["Tabular DI","Bar Graph DI","Line Graph DI","Pie Chart DI","Radar DI","Missing DI","Caselet DI"]],["Advanced analysis",["Data Sufficiency"]]]
 };
 const names={english:"English",quant:"Quantitative Aptitude",reasoning:"Reasoning",reasonComp:"Reasoning & Computer",awareness:"General Awareness",computer:"Computer Knowledge",data:"Data Interpretation"};
 const details={
  "Linear Seating Arrangements":"Single row · positions · relative clues","Circular Seating Arrangements":"Clockwise · neighbours · relative positions","Floor Puzzle":"Floor order · above/below clues","Box Puzzle":"Stacking order · gaps · positions","Scheduling Puzzle":"Consecutive interview days · order","Multi-variable Floor Puzzle":"Floor allocation plus departments","Seating Arrangements":"Mixed linear and circular sets","Puzzles (Floor / Box / Scheduling / Month-Date / Variables)":"Mixed floor, box, scheduling and multi-variable sets","Syllogism":"Statements and conclusions","Only a Few Syllogism":"Restricted set relationships","Inequalities":"Direct and chained relationships","Reading Comprehension":"Shared passages · inference · main idea","Wrong Number Series":"Find the incorrect term in a sequence","Missing Number Series":"Find the next value in a sequence","Simplification (exact)":"BODMAS · fractions · percentages · roots","Approximation (rounding)":"Estimate using convenient values","Successive Percentage Change":"Repeated increases and decreases","Weighted Average":"Compare groups with unequal weights","Simple Interest":"Principal, rate and duration","Compound Interest":"Annual compounding","Time & Work":"Individual and combined work rates","Pipes & Cisterns":"Inlet and outlet rates","Trains":"Speed, length and crossing time","Boats & Streams":"Upstream and downstream journeys","Partnership":"Capital multiplied by investment duration","Ages":"Age ratios and time shifts","Probability":"Draws without replacement","Permutations & Combinations":"Selection and arrangement counts","Current Affairs Revision (static practice)":"Static revision, not a daily news feed"
 };
 function list(id){return topicsFor(id).concat(PracticeVariants.bySubject[id==="reasonComp"?"reasoning":id]||[]);}
 function grouped(id){let src=id==="reasonComp"?groups.reasoning.concat(groups.computer):groups[id]||[],allowed=new Set(list(id)),seen=new Set();let out=src.map(([name,topics])=>[name,topics.filter(t=>allowed.has(t)&&!seen.has(t)&&(seen.add(t),true))]).filter(x=>x[1].length);let rest=[...allowed].filter(t=>!seen.has(t));if(rest.length)out.push(["Other topics",rest]);return out;}
 function history(){let out={};let histories=readStore(STORE.history,[]);if(!Array.isArray(histories))return out;histories.forEach(h=>Object.entries(h.topicStats||{}).forEach(([t,s])=>{let z=out[t]||(out[t]={total:0,correct:0,wrong:0});z.total+=Number(s.total)||0;z.correct+=Number(s.correct)||0;z.wrong+=Number(s.wrong)||0;}));return out;}
 function currentSection(){return PROFILES[$("examSelect").value][$("stageSelect").value][Number($("sectionSelect").value)||0];}
 function info(topic,stats){if(!stats||!(stats.correct+stats.wrong))return "Not practised";let attempted=stats.correct+stats.wrong;return attempted+" answered · "+Math.round(stats.correct/attempted*100)+"% accuracy";}
 function render(){
  if(!$("topicCatalog")||modeValue()!=="topic")return;
  const secs=PROFILES[$("examSelect").value][$("stageSelect").value],sel=Number($("sectionSelect").value)||0,sec=secs[sel],stats=history();
  $("subjectTabs").innerHTML=secs.map((s,i)=>'<button type="button" class="subject-tab'+(i===sel?' active':'')+'" data-subject-index="'+i+'" aria-pressed="'+(i===sel)+'"><span>'+eh(names[s.id]||s.name)+'</span><small>'+list(s.id).length+' topics</small></button>').join("");
  $("subjectTabs").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{$("sectionSelect").value=b.dataset.subjectIndex;$("topicSearch").value="";updateTopics();updatePattern();render();$("topicSearch").focus();}));
  renderTopics(stats);
 }
 function renderTopics(stats=history()){
  let sec=currentSection(),search=$("topicSearch").value.trim().toLowerCase(),filter=$("topicProgressFilter").value,topic=$("topicSelect").value,all=list(sec.id),g=grouped(sec.id),shown=0,covered=all.filter(t=>stats[t]&&stats[t].correct+stats[t].wrong>0).length;
  $("coverageSummary").textContent=covered+" of "+all.length+" topics practised";
  $("coverageFill").style.width=(covered/Math.max(1,all.length)*100)+"%";
  $("topicGroups").innerHTML=g.map(([label,topics])=>{
   let filtered=topics.filter(t=>{let st=stats[t],attempted=st?st.correct+st.wrong:0;return (!search||(t+" "+label+" "+(details[t]||"")).toLowerCase().includes(search))&&(filter==="all"||filter==="new"&&attempted===0||filter==="weak"&&attempted>0&&st.correct/attempted<.7||filter==="practised"&&attempted>0);});
   if(!filtered.length)return "";shown+=filtered.length;
   return '<section class="topic-group"><h3>'+eh(label)+' <small>'+filtered.length+'</small></h3><div class="catalog-grid">'+filtered.map(t=>'<button type="button" class="catalog-topic'+(t===topic?' selected':'')+'" data-topic-name="'+eh(t)+'" aria-pressed="'+(t===topic)+'"><span class="catalog-topic-title">'+eh(t)+'</span><span class="catalog-topic-meta">'+eh(info(t,stats[t]))+'</span><span class="catalog-arrow" aria-hidden="true">›</span></button>').join("")+'</div></section>';
  }).join("");
  $("topicEmpty").hidden=shown!==0;
  $("topicGroups").querySelectorAll(".catalog-topic").forEach(b=>b.addEventListener("click",()=>{$("topicSelect").value=b.dataset.topicName;updatePattern();syncSelection();if(window.matchMedia&&window.matchMedia("(max-width: 760px)").matches)$("practiceSettings").scrollIntoView({behavior:"smooth",block:"start"});}));
  syncSelection(stats);
 }
 function syncSelection(stats=history()){
  if(!$("topicCatalog")||modeValue()!=="topic")return;
  const t=$("topicSelect").value,s=currentSection();
  $("topicGroups").querySelectorAll(".catalog-topic").forEach(b=>{let selected=b.dataset.topicName===t;b.classList.toggle("selected",selected);b.setAttribute("aria-pressed",String(selected));});
  $("selectedTopicTitle").textContent=t||"Choose a topic";
  $("selectedTopicSubject").textContent=names[s.id]||s.name;
  $("selectedTopicDetail").textContent=details[t]||"Original practice questions with worked solutions.";
  $("selectedTopicProgress").textContent=info(t,stats[t]);
  $("sectionField").hidden=true;
 }
 function init(){
  $("topicSearch").addEventListener("input",()=>renderTopics());
  $("browseTopicsButton").addEventListener("click",()=>{$("topicCatalog").scrollIntoView({behavior:"smooth",block:"start"});$("topicSearch").focus({preventScroll:true});});
  $("topicProgressFilter").addEventListener("change",()=>renderTopics());
  $("topicClearFilter").addEventListener("click",()=>{$("topicSearch").value="";$("topicProgressFilter").value="all";renderTopics();$("topicSearch").focus();});
 }
 return {list,grouped,render,renderTopics,syncSelection,init};
})();
