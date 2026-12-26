// Synthetic regression tests only: no real passport identifiers are stored.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const start = source.indexOf('function parseCandidates(');
const end = source.indexOf('\nfunction parseEgrnCandidates', start);
assert.ok(start >= 0 && end > start);

const parse = new Function(
  'formRoot', 'CSS', 'linesOf', 'cleanOcrText', 'tidyPerson',
  'labelledValue', 'detectRegistrationPage',
  source.slice(start, end) + '; return parseCandidates;'
)(
  { querySelector: () => ({}) },
  { escape: x => x },
  value => String(value || '').replace(/\r/g, '').split('\n').map(x => x.trim()).filter(Boolean),
  value => String(value || '').replace(/\u00a0/g, ' ').trim(),
  value => String(value || '').replace(/[0-9|<>\[\]{}]/g, ' ').replace(/[^А-ЯЁа-яё -]/g, ' ').replace(/\s+/g, ' ').trim().toLocaleUpperCase('ru-RU'),
  () => '',
  () => false
);

const tests = [
  {name:'Trebenskaya address', text:['МЕСТО ЖИТЕЛЬСТВА','ЗАРЕГИСТРИРОВАН 15.05.2001','ОРЕНБУРГСКАЯ ОБЛ. Г. ОРЕНБУРГ УЛ. ТРЕБЕНСКАЯ Д. 4А'].join('\n'), want:['ТРЕБЕНСКАЯ','4А']},
  {name:'latest registration after same-day deregistration', text:['ЗАРЕГИСТРИРОВАН 07.06.2007','ОРЕНБУРГСКАЯ ОБЛ. ДОМБАРОВСКИЙ Р-Н ПОС. КАРАГАНДА УЛ. МЕТАЛЛУРГОВ Д. 9 КВ. 2','СНЯТ С РЕГИСТРАЦИОННОГО УЧЕТА 21.07.2022','ЗАРЕГИСТРИРОВАН 21.07.2022','ОРЕНБУРГСКАЯ ОБЛ. ДОМБАРОВСКИЙ Р-Н ПОС. ДОМБАРОВСКИЙ УЛ. ЛЕНИНА','Д. 13'].join('\n'), want:['ДОМБАРОВСКИЙ','УЛ. ЛЕНИНА','13'], avoid:['КАРАГАНДА','МЕТАЛЛУРГОВ']},
  {name:'Krasnoyarsk street and apartment', text:['ЗАРЕГИСТРИРОВАН 18.01.1995','КРАСНОЯРСКИЙ КРАЙ ГОР. КРАСНОЯРСК УЛ. БЫКОВСКОГО Д. 13А КВ. 36'].join('\n'), want:['БЫКОВСКОГО','13А','36']},
  {name:'Moscow lane', text:['ЗАРЕГИСТРИРОВАН 18.04.2014','Г. МОСКВА ЧАПАЕВСКИЙ ПЕР. Д. 3 КВ. 84'].join('\n'), want:['МОСКВА','ЧАПАЕВСКИЙ ПЕР.','3','84']},
  {name:'deregistered without new registration', text:['ЗАРЕГИСТРИРОВАН 06.05.2024','ОРЕНБУРГСКАЯ ОБЛ. ОРЕНБУРГСКИЙ Р-Н С. ЮЖНЫЙ УРАЛ УЛ. БАЙОВА Д. 3А','СНЯТ С РЕГИСТРАЦИОННОГО УЧЕТА 06.05.2024'].join('\n'), empty:true},
  {name:'multi-line Krasnoyarsk stamp', text:['МЕСТО ЖИТЕЛЬСТВА','ЗАРЕГИСТРИРОВАН','18 Января 1995г.','КРАСНОЯРСКИЙ КРАЙ','ГОР. КРАСНОЯРСК','УЛ. БЫКОВСКОГО','13 А Корп: - Кв: 36'].join('\n'), want:['КРАСНОЯРСКИЙ КРАЙ','УЛ. БЫКОВСКОГО','13 А','36']}
];
for (const test of tests) {
  const found = parse(test.text, 'seller').find(x => x.key === 'seller_reg_address');
  if (test.empty) assert.equal(found, undefined, test.name);
  else {
    assert.ok(found, test.name + ': address missing');
    for (const part of test.want) assert.ok(found.value.includes(part), test.name + ': missing ' + part + ' in ' + found.value);
    for (const part of test.avoid || []) assert.ok(!found.value.includes(part), test.name + ': stale address fragment ' + part);
  }
}

const fioText = ['КУЗЬМЕНКО','Фамилия','ЯКОВ','Имя','ВЛАДИМИРОВИЧ','Отчество','МУЖ.','18.01.1995'].join('\n');
const fio = parse(fioText, 'seller');
assert.equal(fio.find(x => x.key === 'seller_name')?.value, 'КУЗЬМЕНКО ЯКОВ ВЛАДИМИРОВИЧ');
assert.equal(fio.find(x => x.key === 'seller_dob')?.value, '18.01.1995');
const bad = parse(['РОССИЯ','ВЛАДИМИРОВИЧ','ВЛАДИМИРОВИЧ'].join('\n'), 'seller');
assert.equal(bad.find(x => x.key === 'seller_name'), undefined);

console.log('Passport parser: ' + (tests.length + 2) + ' regression checks passed.');
