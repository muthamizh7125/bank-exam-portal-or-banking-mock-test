const fs=require('fs');
const bank=JSON.parse(fs.readFileSync('bank-exam-portal/questions_bank.json','utf8'));
const questions=Object.values(bank).flatMap(p=>p.questions);
fs.writeFileSync('bank-exam-portal/bank-data.js','// Generated from questions_bank.json by scripts/build-bank.cjs.\nvar BANK_CURATED = '+JSON.stringify(questions)+';\n');
