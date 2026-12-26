// Synthetic regression tests for passport registration address parsing.
// No real passport data or personal identifiers are stored in this suite.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const start = source.indexOf('function parseCandidates(');
const end = source.indexOf('\nfunction parseEgrnCandidates', start);
assert.ok(start >= 0 && end > start, 'parseCandidates function must exist');

const parseCandidates = new Function(
  'formRoot', 'CSS', 'linesOf', 'cleanOcrText', 'tidyPerson',
  'labelledValue', 'detectRegistrationPage',
  source.slice(start, end) + '; return parseCandidates;'
)(
  { querySelector: () => ({}) },
  { escape: value => value },
  value => String(value || '').replace(/\r/g, '').split('\n').map(line => line.trim()).filter(Boolean),
  value => String(value || '').replace(/\u00a0/g, ' ').trim(),
  value => String(value || '').replace(/[0-9|<>\\[\\]{}]/g, ' ').replace(/[^А-ЯЁа-яё -]/g, ' ').replace(/\\s+/g, ' ').trim().toLocaleUpperCase('ru-RU'),
  () => '',
  () => false
);

const cases = [
  {
    name: 'classic handwritten stamp with address in one line',
    text: [
      'МЕСТО ЖИТЕЛЬСТВА',
      'ЗАРЕГИСТРИРОВАН 15.05.2001',
      'ОРЕНБУРГСКАЯ ОБЛ. Г. ОРЕНБУРГ УЛ. ТРЕБЕНСКАЯ Д. 4А'
    ].join('\n'),
    includes: ['ТРЕБЕНСКАЯ', '4А']
  },
  {
    name: 'multiple events: old registration, deregistration, new registration',
    text: [
      'ЗАРЕГИСТРИРОВАН 07.06.2007',
      'ОРЕНБУРГСКАЯ ОБЛ. ДОМБАРОВСКИЙ Р-Н ПОС. КАРАГАНДА УЛ. МЕТАЛЛУРГОВ Д. 9 КВ. 2',
      'СНЯТ С РЕГИСТРАЦИОННОГО УЧЕТА 21.07.2022',
      'ЗАРЕГИСТРИРОВАН 21.07.2022',
      'ОРЕНБУРГСКАЯ ОБЛ. ДОМБАРОВСКИЙ Р-Н ПОС. ДОМБАРОВСКИЙ УЛ. ЛЕНИНА',
      'Д. 13'
    ].join('\n'),
    includes: ['ДОМБАРОВСКИЙ', 'УЛ. ЛЕНИНА', '13'],
    excludes: ['КАРАГАНДА', 'МЕТАЛЛУРГОВ']
  },
  {
    name: 'regional address with lettered house and apartment',
    text: [
      'ЗАРЕГИСТРИРОВАН 18.01.1995',
      'КРАСНОЯРСКИЙ КРАЙ ГОР. КРАСНОЯРСК УЛ. БЫКОВСКОГО Д. 13А КВ. 36'
    ].join('\n'),
    includes: ['БЫКОВСКОГО', '13А', '36']
  },
  {
    name: 'Moscow address with street type after street name',
    text: [
      'ЗАРЕГИСТРИРОВАН 18.04.2014',
      'Г. МОСКВА ЧАПАЕВСКИЙ ПЕР. Д. 3 КВ. 84'
    ].join('\n'),
    includes: ['МОСКВА', 'ЧАПАЕВСКИЙ ПЕР.', '3', '84']
  },
  {
    name: 'deregistration without a later registration must not return the old address',
    text: [
      'ЗАРЕГИСТРИРОВАН 06.05.2024',
      'ОРЕНБУРГСКАЯ ОБЛ. ОРЕНБУРГСКИЙ Р-Н С. ЮЖНЫЙ УРАЛ УЛ. БАЙОВА Д. 3А',
      'СНЯТ С РЕГИСТРАЦИОННОГО УЧЕТА 06.05.2024'
    ].join('\n'),
    expectEmpty: true
  }
];

for (const testCase of cases) {
  const found = parseCandidates(testCase.text, 'seller').find(item => item.key === 'seller_reg_address');
  if (testCase.expectEmpty) {
    assert.equal(found, undefined, testCase.name);
    continue;
  }
  assert.ok(found, testCase.name + ': registration address should be found');
  for (const fragment of testCase.includes || []) {
    assert.ok(found.value.includes(fragment), testCase.name + ': missing ' + fragment + ' in ' + found.value);
  }
  for (const fragment of testCase.excludes || []) {
    assert.ok(!found.value.includes(fragment), testCase.name + ': unexpected ' + fragment + ' in ' + found.value);
  }
}


const fioText = [
  'КУЗЬМЕНКО (',
  'Фамилия',
  'ЯКОВ',
  'Имя',
  'ВЛАДИМИРОВИЧ',
  'Отчество',
  'МУЖ.',
  '18.01.1995'
].join('\\n');
const fio = parseCandidates(fioText, 'seller');
assert.equal(fio.find(item => item.key === 'seller_name')?.value, 'КУЗЬМЕНКО ЯКОВ ВЛАДИМИРОВИЧ',
  'passport values printed before captions must be assembled in correct order');
assert.equal(fio.find(item => item.key === 'seller_dob')?.value, '18.01.1995',
  'date of birth should be extracted from the lower passport block');

const badFio = parseCandidates('РОССИЯ\\nВЛАДИМИРОВИЧ\\nВЛАДИМИРОВИЧ', 'seller');
assert.equal(badFio.find(item => item.key === 'seller_name'), undefined,
  'country/header words and duplicate patronymics must not be accepted as FIO');

const stampText = [
  'МЕСТО ЖИТЕЛЬСТВА',
  'ЗАРЕГИСТРИРОВАН',
  '18 Января 1995г.',
  'КРАСНОЯРСКИЙ КРАЙ',
  'ГОР. КРАСНОЯРСК',
  'УЛ. БЫКОВСКОГО',
  '13 А Корп: - Кв: 36'
].join('\\n');
const stamp = parseCandidates(stampText, 'seller').find(item => item.key === 'seller_reg_address');
assert.ok(stamp, 'multi-line OCR registration stamp should produce an address');
for (const part of ['КРАСНОЯРСКИЙ КРАЙ', 'УЛ. БЫКОВСКОГО', '13 А', '36']) {
  assert.ok(stamp.value.includes(part), 'registration address missing ' + part + ': ' + stamp.value);
}

console.log('Passport registration parser: ' + (cases.length + 3) + ' regression cases passed.');
