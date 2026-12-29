const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
module.exports=function(){
 const ctx=vm.createContext({console,document:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},Date,Math,Set,Map});
 for(const f of ['reading-sets.js','practice-variants.js','fresh-content.js','quality.js','topic-catalog.js','bank-data.js','app.js']) {const p=path.join(__dirname,'../bank-exam-portal',f);if(fs.existsSync(p))vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:f});}
 return ctx;
};
