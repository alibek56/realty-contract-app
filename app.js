'use strict';
const FIELDSETS={
 cash:[
  ['Место составления договора (например: г. Оренбург)','contract_city','Общие сведения'],['Дата договора','contract_date'],
  ['ФИО продавца','seller_name','Продавец'],['Дата рождения продавца','seller_dob'],['Серия паспорта продавца','seller_passport_series'],['Номер паспорта продавца','seller_passport_number'],['Дата выдачи паспорта продавца','seller_passport_date'],['Кем выдан паспорт продавца','seller_passport_issuer'],['Код подразделения продавца','seller_passport_code'],['Адрес регистрации продавца','seller_reg_address'],
  ['ФИО покупателя','buyer_name','Покупатель'],['Дата рождения покупателя','buyer_dob'],['Серия паспорта покупателя','buyer_passport_series'],['Номер паспорта покупателя','buyer_passport_number'],['Дата выдачи паспорта покупателя','buyer_passport_date'],['Кем выдан паспорт покупателя','buyer_passport_issuer'],['Код подразделения покупателя','buyer_passport_code'],['Адрес регистрации покупателя','buyer_reg_address'],
  ['Адрес объекта недвижимости','property_address','Объект недвижимости'],['Площадь, кв. м','property_area'],['Этаж','property_floor'],['Основание права собственности','ownership_basis','Право собственности'],['Дата регистрации права','ownership_reg_date'],['Номер записи регистрации','ownership_reg_number'],['Кадастровый номер','cadastral_number'],['Ограничения / обременения по ЕГРН','encumbrances'],['Статус регистрации жильцов (введите фразу целиком)','registered_persons'],
  ['Цена цифрами (как в шаблоне)','price_digits','Расчёт'],['Цена прописью','price_words']
 ],
 domclick:[
  ['Место составления договора (строка целиком)','contract_city_line','Общие сведения'],['Дата договора прописью','contract_date_words'],
  ['ФИО представителя продавца','representative_name','Представитель продавца'],['ФИО представителя в родительном падеже','representative_name_genitive'],['Дата рождения представителя','representative_dob'],['Серия паспорта представителя','representative_passport_series'],['Номер паспорта представителя','representative_passport_number'],['Дата выдачи паспорта представителя','representative_passport_date'],['Кем выдан паспорт представителя','representative_passport_issuer'],['Код подразделения представителя','representative_passport_code'],['Адрес регистрации представителя','representative_reg_address'],
  ['ФИО продавца в родительном падеже','seller_name_genitive','Продавец (доверитель)'],['Дата рождения продавца','seller_dob'],['Серия паспорта продавца','seller_passport_series'],['Номер паспорта продавца','seller_passport_number'],['Дата выдачи паспорта продавца','seller_passport_date'],['Кем выдан паспорт продавца','seller_passport_issuer'],['Код подразделения продавца','seller_passport_code'],['Адрес регистрации продавца','seller_reg_address'],
  ['ФИО покупателя','buyer_name','Покупатель'],['ФИО покупателя в дательном падеже','buyer_name_dative'],['Дата рождения покупателя','buyer_dob'],['Серия паспорта покупателя','buyer_passport_series'],['Номер паспорта покупателя','buyer_passport_number'],['Дата выдачи паспорта покупателя','buyer_passport_date'],['Кем выдан паспорт покупателя','buyer_passport_issuer'],['Код подразделения покупателя','buyer_passport_code'],['Адрес регистрации покупателя','buyer_reg_address'],
  ['Адрес квартиры','property_address','Объект недвижимости'],['Площадь, кв. м','property_area'],['Этаж прописью (например, втором)','property_floor_word'],['Кадастровый номер','cadastral_number'],['Площадь прописью','property_area_words'],['Статус регистрации жильцов (введите фразу целиком)','registered_persons'],
  ['Полное основание права собственности (как в выписке)','ownership_basis','Право собственности'],['Дата регистрации права','ownership_reg_date'],['Номер записи регистрации','ownership_reg_number'],['Ограничения / обременения по ЕГРН','encumbrances'],
  ['Цена цифрами','price_digits','Расчёт через Домклик'],['Цена прописью','price_words'],['Первоначальный взнос цифрами','down_payment_digits'],['Первоначальный взнос прописью','down_payment_words'],['Сумма кредита цифрами','loan_digits'],['Сумма кредита прописью','loan_words'],['Номер кредитного договора','loan_contract_number'],['Дата кредитного договора','loan_contract_date'],
  ['Дата доверенности','power_date','Доверенность'],['Серия доверенности','power_series'],['Номер доверенности','power_number'],['Реестровый номер доверенности','power_registry_number'],['ФИО нотариуса','notary_name'],['Семейное положение продавца на момент приобретения','seller_marital_status'],
  ['Счёт заёмщика в ПАО Сбербанк','borrower_bank_account','Банковские реквизиты'],['Лицевой счёт продавца','seller_bank_account'],
 ]
};
const $=s=>document.querySelector(s); const formRoot=$('#formFields'); let activeTemplate='cash';
function currentContractDate(){
 const now=new Date();
 const parts=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit',year:'numeric'}).formatToParts(now);
 const get=t=>parts.find(p=>p.type===t)?.value||'';
 return {numeric:get('day')+'.'+get('month')+'.'+get('year'),day:Number(get('day')),month:Number(get('month')),year:Number(get('year'))};
}
function contractDateWords(date){
 const ones=['','первое','второе','третье','четвёртое','пятое','шестое','седьмое','восьмое','девятое','десятое','одиннадцатое','двенадцатое','тринадцатое','четырнадцатое','пятнадцатое','шестнадцатое','семнадцатое','восемнадцатое','девятнадцатое'];
 const months=['','января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
 const units=['','одна','две','три','четыре','пять','шесть','семь','восемь','девять'];
 const teens=['десять','одиннадцать','двенадцать','тринадцать','четырнадцать','пятнадцать','шестнадцать','семнадцать','восемнадцать','девятнадцать'];
 const decades=['','','двадцать','тридцать','сорок','пятьдесят','шестьдесят','семьдесят','восемьдесят','девяносто'];
 const hundreds=['','сто','двести','триста','четыреста','пятьсот','шестьсот','семьсот','восемьсот','девятьсот'];
 const underThousand=x=>{let s=hundreds[Math.floor(x/100)],r=x%100;if(r>=10&&r<20)s+=(s?' ':'')+teens[r-10];else{s+=(s?' ':'')+(decades[Math.floor(r/10)]||'');s+=(r%10?' '+units[r%10]:'')}return s.trim()};
 const day=date.day<20?ones[date.day]:date.day===20?'двадцатое':date.day===30?'тридцатое':date.day<30?'двадцать '+ones[date.day-20]:'тридцать первое';
 const ordinal=['','первого','второго','третьего','четвёртого','пятого','шестого','седьмого','восьмого','девятого','десятого','одиннадцатого','двенадцатого','тринадцатого','четырнадцатого','пятнадцатого','шестнадцатого','семнадцатого','восемнадцатого','девятнадцатого'];
 const yearTail=n=>n<20?ordinal[n]:n===20?'двадцатого':n===30?'тридцатого':n<30?'двадцать '+ordinal[n-20]:n<40?'тридцать '+ordinal[n-30]:underThousand(n);
 const year=date.year>2000&&date.year<2100?'две тысячи '+yearTail(date.year-2000):underThousand(date.year);
 return '«'+day+'» '+months[date.month]+' '+year+' года';
}
function renderFields(){activeTemplate=document.querySelector('input[name="template"]:checked').value;formRoot.replaceChildren();let group=null,grid=null;
 for(const row of FIELDSETS[activeTemplate]){const [label,key,heading]=row;if(heading){group=document.createElement('section');group.className='group';const h=document.createElement('h3');h.textContent=heading;grid=document.createElement('div');grid.className='fields';group.append(h,grid);formRoot.append(group)}
  const wrap=document.createElement('label');wrap.className='field';const title=document.createElement('span');title.textContent=label;const input=document.createElement('input');input.type='text';input.autocomplete='off';input.dataset.key=key;input.placeholder='Введите значение';if(key==='contract_city'||key==='contract_city_line')input.value='г. Оренбург';if(key==='contract_date')input.value=currentContractDate().numeric;if(key==='contract_date_words')input.value=contractDateWords(currentContractDate());wrap.append(title,input);grid.append(wrap);
 }
}
document.querySelectorAll('input[name="template"]').forEach(x=>x.addEventListener('change',renderFields));renderFields();
function getFields(){const out={};formRoot.querySelectorAll('[data-key]').forEach(x=>out[x.dataset.key]=x.value.trim());return out}
function setField(key,value){const input=formRoot.querySelector(`[data-key="${CSS.escape(key)}"]`);if(input)input.value=value}
formRoot.addEventListener('input',event=>{if(event.target&&event.target.matches('[data-key]'))delete event.target.dataset.ocrFilled;});
function setStatus(id,msg,kind=''){const el=$(id);el.textContent=msg;el.className='status '+kind}
const xmlEscape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;').replace(/\r?\n/g,' ');
async function createDoc(){if(!$('#reviewConfirm').checked){setStatus('#docStatus','Сначала отметьте подтверждение проверки данных.');return}if(!window.JSZip){setStatus('#docStatus','Не загрузилась библиотека создания DOCX.');return}
 const fields=getFields();const path=activeTemplate==='cash'?'./cash_template.docx':'./domclick_template.docx';
 try{const response=await fetch(path);if(!response.ok)throw new Error('Не удалось открыть локальный шаблон');const zip=await JSZip.loadAsync(await response.arrayBuffer());const file=zip.file('word/document.xml');if(!file)throw new Error('В шаблоне не найден основной текст Word');let xml=await file.async('string');let missing=[];xml=xml.replace(/\{\{([a-z0-9_]+)\}\}/g,(_,key)=>{const v=(fields[key]||'').trim();if(!v)missing.push(key);return xmlEscape(v||'________________')});zip.file('word/document.xml',xml);const blob=await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=activeTemplate==='cash'?'Договор_купли-продажи_наличный.docx':'Договор_купли-продажи_Домклик.docx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);setStatus('#docStatus',`Файл Word подготовлен. ${missing.length?`Пустых полей оставлено подчёркиваниями: ${missing.length}. Проверьте документ целиком.`:'Все поля шаблона заполнены.'}`,'ok')}
 catch(e){setStatus('#docStatus','Ошибка создания DOCX: '+e.message,'error')}
}
$('#makeDoc').addEventListener('click',createDoc);
// Локальное извлечение паспортных/объектных полей. Не пытаемся угадывать нечитаемые значения.
function cleanOcrText(value){return String(value||'').replace(/[|¦]/g,'I').replace(/[“”„]/g,'"').replace(/[’‘]/g,"'").replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').replace(/\r/g,'\n').replace(/\n{2,}/g,'\n').trim()}
function tidyPerson(value){return String(value||'').replace(/[0-9|<>\[\]{}]/g,' ').replace(/[^А-ЯЁа-яё -]/g,' ').replace(/\s+/g,' ').trim().toLocaleUpperCase('ru-RU')}
function linesOf(text){return cleanOcrText(text).split('\n').map(x=>x.trim()).filter(Boolean)}
function labelledValue(lines, labelRe, stopRe){
 for(let i=0;i<lines.length;i++){
  const line=lines[i]; const m=line.match(labelRe);
  if(!m) continue;
  let value=line.slice(m[0].length).replace(/^\s*[:№-]?\s*/, '').trim();
  if(!value && lines[i+1]) value=lines[i+1];
  if(stopRe) value=value.split(stopRe)[0];
  value=value.replace(/^[\s:№-]+|[\s;,.]+$/g,'').trim();
  if(value && value.length>1) return value;
 }
 return '';
}
function parseCandidates(text,role,options={}){
 const lines=linesOf(text), all=lines.join('\n'), found=[];
 const hasField=key=>!!formRoot.querySelector('[data-key="'+CSS.escape(key)+'"]');
 const add=(label,key,value,confidence='high')=>{
  value=String(value||'').replace(/\s+/g,' ').trim();
  if(key.endsWith('_passport_issuer')){
   const marker=/(?:УМВД|ГУ\s*МВД|МВД\s+РОССИИ|УФМС|ОТДЕЛОМ\s+УФМС|ОТДЕЛЕНИЕМ\s+УФМС)/i;
   const match=value.match(marker);
   value=match?value.slice(match.index).trim():'';
  }
  if(value && hasField(key) && !found.some(x=>x.key===key)){
   found.push({label,key,value,confidence});
  }
 };
 const prefix=role==='property'?'':role+'_';

 if(['seller','buyer','representative'].includes(role)){
  // Устойчивое извлечение ФИО: OCR может вернуть паспортные подписи
  // и значения как отдельными строками, так и одной склеенной строкой.
  const flatPersonText = lines.join(' ').replace(/\s+/g, ' ');
  const isNameLabel = value => /^(?:фамилия|имя|отчество)$/i.test(String(value||'').trim().replace(/[:№-]+$/,''));
  const cleanNameToken = value => {
    const token = tidyPerson(String(value||'').replace(/[:№-]/g,' ')).split(' ').filter(Boolean);
    if(token.length!==1 || isNameLabel(token[0]) || !/^[А-ЯЁ][А-ЯЁ-]{1,}$/i.test(token[0])) return '';
    return token[0].toUpperCase();
  };
  // In Russian passport OCR, the value is often read immediately BEFORE its
  // caption: "ТАТАРНИКОВА / Фамилия / ЕЛЕНА / Имя / ВИКТОРОВНА / Отчество".
  // Pair adjacent value+caption first; do not treat the next caption as a value.
  const valueBeforeLabel = label => {
    for(let i=1;i<lines.length;i++){
      if(new RegExp('^\\s*'+label+'\\s*[:№-]?\\s*$','i').test(lines[i])){
        const value=cleanNameToken(lines[i-1]);
        if(value) return value;
      }
    }
    return '';
  };
  const valueAfterLabel = label => {
    for(let i=0;i<lines.length;i++){
      const m=lines[i].match(new RegExp('^\\s*'+label+'\\s*[:№-]?\\s*(.*)$','i'));
      if(!m) continue;
      const inline=cleanNameToken(m[1]);
      if(inline) return inline;
      const next=cleanNameToken(lines[i+1]);
      if(next && !isNameLabel(next)) return next;
    }
    return '';
  };
  let surname = valueAfterLabel('фамилия') || valueBeforeLabel('фамилия');
  let name = valueAfterLabel('имя') || valueBeforeLabel('имя');
  let patronymic = valueAfterLabel('отчество') || valueBeforeLabel('отчество');

  // OCR sometimes drops the caption «Имя», while retaining the three values
  // in passport order: «Фамилия / САВЕЛЬЕВ / ВАЛЕНТИН / Отчество / ВЛАДИМИРОВИЧ».
  // If surname and patronymic are anchored by their captions, safely take the
  // single uppercase token between them as the given name.
  if(!name && surname && patronymic){
    let surnameValueIndex=-1, patronymicLabelIndex=-1;
    for(let i=0;i<lines.length;i++){
      if(surnameValueIndex<0 && cleanNameToken(lines[i])===surname) surnameValueIndex=i;
      if(surnameValueIndex>=0 && i>surnameValueIndex &&
         /^\\s*отчество\\s*[:№-]?\\s*$/i.test(lines[i])) {patronymicLabelIndex=i;break;}
    }
    if(surnameValueIndex>=0 && patronymicLabelIndex>surnameValueIndex){
      for(let i=surnameValueIndex+1;i<patronymicLabelIndex;i++){
        const candidate=cleanNameToken(lines[i]);
        if(candidate && candidate!==surname && candidate!==patronymic){
          name=candidate;break;
        }
      }
    }
  }

  // Fallback for OCR that returns all three labels and values on one line.
  if(!surname || !name || !patronymic){
    const inline = flatPersonText.match(/([А-ЯЁ-]{2,})\\s+фамилия\\s+([А-ЯЁ-]{2,})\\s+имя\\s+([А-ЯЁ-]{2,})\\s+отчество/i);
    if(inline){
      surname=surname||cleanNameToken(inline[1]);
      name=name||cleanNameToken(inline[2]);
      patronymic=patronymic||cleanNameToken(inline[3]);
    }
  }
  // Prefer the machine-readable passport zone for surname and given name.
  // OCR often shifts the captions «Имя» / «Отчество» on photographed passports.
  const mrzLine=lines.find(x=>/P[N<]?RUS[A-Z<]{8,}/i.test(x));
  const mrzMatch=mrzLine&&mrzLine.match(/P[N<]?RUS([A-Z<]{8,})/i);
  if(mrzMatch){
    const nameParts=mrzMatch[1].split('<<');
    const mrzSurname=(nameParts[0]||'').replace(/</g,'').trim();
    const given=(nameParts[1]||'').split('<').filter(Boolean);
    const transliterate=value=>{
      const map={A:'А',B:'Б',C:'К',D:'Д',E:'Е',F:'Ф',G:'Г',H:'Х',I:'И',J:'Ж',K:'К',L:'Л',M:'М',N:'Н',O:'О',P:'П',Q:'К',R:'Р',S:'С',T:'Т',U:'У',V:'В',W:'В',X:'КС',Y:'Ы',Z:'З'};
      return value.split('').map(ch=>map[ch]||'').join('');
    };
    if(/^[A-Z]{3,}$/i.test(mrzSurname))surname=transliterate(mrzSurname);
    if(given[0]&&/^[A-Z]{3,}$/i.test(given[0]))name=transliterate(given[0]);
    // Keep patronymic from the Cyrillic «Отчество» label; never use a clipped MRZ tail.
  }

  const personField=hasField(prefix+'name')
    ? prefix+'name'
    : (role==='seller' && hasField('seller_name_genitive') ? 'seller_name_genitive' : '');
  const personConfidence=personField==='seller_name_genitive'?'medium':'high';
  const parts=[surname,name,patronymic].map(tidyPerson);
  if(personField && parts.every(x=>x.length>1)) {
    // Never guess FIO order from an unstructured OCR line: some passport scans
    // are returned as "имя отчество фамилия". Only labelled surname/name/patronymic
    // values are safe to assemble into the contract field.
    add('Фамилия, имя, отчество',personField,parts.join(' '),personConfidence);
  }

// Дата рождения: сначала проверяем машиносчитываемую строку паспорта.
  let dob='';
  let mrz=all.match(/RUS(\d{6})[0-9][MF<]/i);
  if(mrz){
   const d=mrz[1], yy=Number(d.slice(0,2));
   const year=yy>26?1900+yy:2000+yy;
   dob=d.slice(4,6)+'.'+d.slice(2,4)+'.'+year;
  }

  // Если MRZ не распозналась, ищем дату после пола или подписи о рождении.
  if(!dob){
   let m=all.match(/(?:дата\s+рождения|родил(?:ся|ась))\s*[:№-]?\s*(\d{2}[.\-/]\d{2}[.\-/]\d{4})/i);
   if(m)dob=m[1].replace(/[\-/]/g,'.');
  }
  if(!dob){
   const genderIndex=lines.findIndex(x=>/^(?:муж\.?|жен\.?)$/i.test(x));
   if(genderIndex>=0){
    for(let i=genderIndex+1;i<Math.min(lines.length,genderIndex+7);i++){
     const m=lines[i].match(/(\d{2}[.\-/]\d{2}[.\-/]\d{4})/);
     if(m){dob=m[1].replace(/[\-/]/g,'.');break}
    }
   }
  }
  if(dob)add('Дата рождения',prefix+'dob',dob);

  // Prefer the passport MRZ: ten digits encode series + document number.
  let mrzDocument=all.match(/(?:^|[^0-9])(\d{10})\s*RUS\s*\d{6}/im);
  let m=null;
  if(mrzDocument){const digits=mrzDocument[1];m=[digits,digits.slice(0,4),digits.slice(4)];}
  if(!m)m=all.match(/(?:серия\s*(?:и\s*)?номер\s+паспорта|паспорт|серия)\s*[:№-]?\s*(\d{2}\s?\d{2})\s*(?:(?:номер|№)\s*)?(\d{6})/i);
  if(!m)m=all.match(/серия\s*(\d{2}\s?\d{2})\s*(?:номер|№)\s*(\d{6})/i);
  if(!m)m=all.match(/(?:^|\n)\s*(\d{2})\s?(\d{2})\s+(\d{6})(?:\s|$)/);

  if(m){
   const series=m.length===4?m[1]+' '+m[2]:m[1];
   const number=m.length===4?m[3]:m[2];
   add('Серия паспорта',prefix+'passport_series',series);
   add('Номер паспорта',prefix+'passport_number',number);
  }

  m=all.match(/(?:дата\s+выдачи)\s*[:№-]?\s*(\d{2}[.\-/]\d{2}[.\-/]\d{4})/i);
  if(!m){
   const i=lines.findIndex(x=>/(?:паспорт\s+)?выдан|кем\s+выдан/i.test(x));
   if(i>=0){
    for(let j=i;j<Math.min(lines.length,i+6);j++){
     const dm=lines[j].match(/(\d{2}[.\-/]\d{2}[.\-/]\d{4})/);
     if(dm){m=dm;break}
    }
   }
  }
  if(m)add('Дата выдачи паспорта',prefix+'passport_date',m[1].replace(/[\-/]/g,'.'));

  // OCR may place the code before its caption: take the first code after issue date.
  let codeMatch=all.match(/\d{2}[.\-/]\d{2}[.\-/]\d{4}[\s\S]{0,100}?(\d{3}\s*[-–—]\s*\d{3})/i);
  if(!codeMatch)codeMatch=all.match(/код\s+подразделения\s*[:№-]?\s*(\d{3}\s*[-–—]\s*\d{3})/i);
  if(codeMatch)add('Код подразделения',prefix+'passport_code',codeMatch[1].replace(/[–—]/g,'-').replace(/\s/g,''));

  // Орган выдачи: начинаем строго с названия ведомства, отсекая мусор OCR перед ним.
   const issuerMarker = /(?:УМВД|ГУ\s*МВД|МВД\s+РОССИИ|УФМС|ОТДЕЛОМ\s+УФМС|ОТДЕЛЕНИЕМ\s+УФМС)/i;
   let issuer = '';
   const issuerStartLine = lines.findIndex(x => issuerMarker.test(x));
   if (issuerStartLine >= 0) {
     const issuerParts=[];
     for(let j=issuerStartLine;j<Math.min(lines.length,issuerStartLine+8);j++){
       const part=lines[j].trim();
       if(j>issuerStartLine && /^(?:\d{1,2}[.\-/]\d{2}[.\-/]\d{4}|\d{3}\s*[-–—]\s*\d{3}|фамилия|личный\s+код)/i.test(part))break;
       if(/^паспорт\s+выдан$/i.test(part) || /^\d{1,2}$/.test(part))continue;
       issuerParts.push(part);
     }
     const issuerText=issuerParts.join(' ').replace(/\s+/g,' ').trim();
     const markerMatch=issuerText.match(issuerMarker);
     issuer=markerMatch?issuerText.slice(markerMatch.index).trim():'';
   }
   if (!issuer) {
     const labelled = labelledValue(lines,/^(?:(?:паспорт\s+)?кем\s+выдан|(?:паспорт\s+)?выдан(?:о)?|орган,\s*выдавший\s+документ)\s*[:№-]?\s*/i,/(?:\s+код\s+подразделения|\s+\d{2}\.\d{2}\.\d{4})/i);
     if (labelled) {
       const match = labelled.match(issuerMarker);
       if (match) issuer = labelled.slice(match.index).trim();
     }
   }
   if (issuer && issuer.length > 8) add('Кем выдан паспорт',prefix+'passport_issuer',issuer);

  // Адрес регистрации: распознаём адрес по подписи и по стандартному штампу.
  let address='', addressConfidence='medium';
  const cleanAddress = value => String(value||'')
   .replace(/^\s*(?:по\s+адресу|адрес(?:\s+места)?\s+регистрации|место\s+жительства)\s*[:№-]?\s*/i,'')
   .replace(/^\s*зарегистрирован(?:а|о)?\b\s*/i,'')
   .replace(/^\s*(?:от\s+)?\d{1,2}[.\-/]\d{1,2}[.\-/]\d{4}(?:\s*г\.?)?\s*/i,'')
   .replace(/\b\d{1,2}:\d{2}\b.*$/,'')
   .replace(/\s+/g,' ').replace(/^[,;: -]+|[,; ]+$/g,'').trim();
  const looksLikeAddress = value =>
   /(?:обл\.?|область|край|республик|город|гор\.?|г\.|ул\.?|улица|проспект|пер\.?|переулок|шоссе|д\.?|дом|кв\.?|село|деревн|пос[её]лок|(?:^|[\s,])с\.?)/i.test(value);
  const isDateLine = x =>
   /^(?:от\s+)?\d{1,2}[.\-/]\d{1,2}[.\-/]\d{4}(?:\s*г\.?)?$/i.test(x) ||
   /^(?:от\s+)?\d{1,2}\s+[А-ЯЁа-яё]+\s+\d{4}\s*г?\.?$/i.test(x);
  const isStampNoise = x =>
   /^(?:ЗАРЕГИСТРИРОВАН(?:А|О)?|МЕСТО\s+ЖИТЕЛЬСТВА|ЗАВЕРИЛ(?:А)?|ПРОСМОТР|ПАСПОРТ(?:\s|$))/i.test(x) ||
   /^(?:ОТДЕЛОМ|ОТДЕЛЕНИЕМ|УФМС|УМВД|ГУ\s*МВД|МВД\s+РОССИИ|РОССИИ\s+ПО)/i.test(x) ||
   /^(?:код\s+подразделения|дата\s+выдачи)/i.test(x) ||
   /^\d{1,2}:\d{2}$/.test(x);
  // Сначала используем явную подпись «по адресу».
  for(let i=0;i<lines.length && !address;i++){
   const line=lines[i];
   const m=line.match(/(?:по\s+адресу|адрес(?:\s+места)?\s+регистрации|место\s+жительства)\s*[:№-]?\s*(.*)$/i);
   if(m){
    let parts=[cleanAddress(m[1])];
    if(!parts[0] && lines[i+1]) parts=[cleanAddress(lines[i+1])];
    const candidate=parts.join(' ').trim();
    if(candidate.length>=8 && looksLikeAddress(candidate)){
     address=candidate; addressConfidence='high';
    }
   }
  }
  // Затем разбираем типовой штамп: дата регистрации, регион, город, улица, дом.
  if(!address){
   for(let i=0;i<lines.length && !address;i++){
    if(!isDateLine(lines[i])) continue;
    const block=[];
    for(let j=i+1;j<Math.min(lines.length,i+10);j++){
     const x=lines[j];
     if(isDateLine(x) || isStampNoise(x)) break;
     if(/^(?:ФОТО\s+\d+|\d+\s+из\s+\d+)$/i.test(x)) break;
     block.push(x);
    }
    const parts=block
     .map(x=>cleanAddress(x))
     .filter(x=>x && !isStampNoise(x) && looksLikeAddress(x));
    const joined=parts.join(' ').replace(/\s*,\s*/g,', ').replace(/,\s*,+/g,',').trim();
    const hasRegion=/(?:обл\.?|область|край|республик|автономн)/i.test(joined);
    const hasStreet=/(?:улица|проспект|переулок|бульвар|шоссе|набережная|(?:^|[\s,])(?:ул|пр|пер)\.?(?:[\s,]|$))/i.test(joined);
    const hasCity=/(?:город|гор\.?|(?:^|[\s:,.])г\.)\s*[А-ЯЁ]/i.test(joined) ||
     /(?:село|деревн|пос[её]лок|пгт|район|р-н|(?:^|[\s:,.])с\.)/i.test(joined) ||
     /(?:^|\s)[А-ЯЁ][А-ЯЁ -]{2,}\s*,\s*(?:УЛ\.?|УЛИЦА|ПР\.?|ПЕР\.?)/i.test(joined);
    const district=block.some(x=>/^[А-ЯЁ-]{6,}(?:СКИЙ|СКОГО|СКАЯ)$/i.test(x));
    if(hasRegion && (hasCity||district) && hasStreet && joined.length>=12){
     address=joined;
     const hasHouseNumber=/(?:д\.?|дом)\s*(?:№\s*)?\d+/i.test(joined);
     const deregistered=/СНЯТ\s+С\s+РЕГИСТРАЦИОННОГО\s+УЧЕТА/i.test(all);
     addressConfidence=hasHouseNumber&&!deregistered?'high':'medium';
    }
   }
  }
  // Страница со штампом регистрации: берём только адрес.
  // Строка «ОТДЕЛОМ УФМС…» на этой странице относится к штампу регистрации,
  // а не к полю «Кем выдан паспорт». Это поле заполняется со страницы
  // паспортных данных (когда адрес регистрации не найден).
  if(address && address.length>8){
   const issuerKey=prefix+'passport_issuer';
   const issuerIndex=found.findIndex(x=>x.key===issuerKey);
   if(issuerIndex>=0)found.splice(issuerIndex,1);
   add('Адрес регистрации',prefix+'reg_address',address,addressConfidence);
  }
 }

 if(role==='property'){
  let m=all.match(/кадастров(?:ый|ого)\s+номер\s*[:№-]?\s*(\d{2}:\d{2}:\d{6,}:\d+)/i);
  if(m)add('Кадастровый номер','cadastral_number',m[1]);

  m=all.match(/(?:общая\s+)?площадь\s*[:№-]?\s*(\d{1,4}(?:[,.]\d{1,2})?)\s*(?:кв\.?\s*м|м²)?/i);
  if(m)add('Площадь объекта','property_area',m[1].replace(',','.'),'medium');

  m=all.match(/(?:этаж|расположена?\s+на\s+\d+\s+этаже)\s*[:№-]?\s*(\d{1,3})/i);
  if(m)add('Этаж','property_floor',m[1],'medium');

  const addr=labelledValue(lines,/^(?:адрес\s+объекта|адрес\s+недвижимости|адрес\s+квартиры|местоположение)\s*[:№-]?\s*/i);
  if(addr && addr.length>8)add('Адрес объекта','property_address',addr,'medium');

  const basis=labelledValue(lines,/^(?:основание\s+права|документ[- ]основание|правоустанавливающий\s+документ)\s*[:№-]?\s*/i);
  if(basis && basis.length>5)add('Основание права собственности','ownership_basis',basis,'medium');

  m=all.match(/(?:дата\s+регистрации\s+права|зарегистрировано\s*[:№-]?)\s*(\d{2}[.\-/]\d{2}[.\-/]\d{4})/i);
  if(m)add('Дата регистрации права','ownership_reg_date',m[1].replace(/[\-/]/g,'.'),'medium');

  m=all.match(/(?:номер\s+записи|номер\s+регистрации|запись\s+регистрации)\s*[:№-]?\s*(\d{5,})/i);
  if(m)add('Номер записи регистрации','ownership_reg_number',m[1],'medium');

  const enc=labelledValue(lines,/^(?:ограничения|обременения|ограничения\s+и\s+обременения)\s*[:№-]?\s*/i);
  if(enc && enc.length>2)add('Ограничения / обременения','encumbrances',enc,'medium');
 }

 // Страница регистрации никогда не должна отдавать паспортные поля.
 if(!options.includeMixedDocument && detectRegistrationPage(text,found)) return found.filter(x=>x.key.endsWith('_reg_address'));
 return found;
}
function parseEgrnCandidates(text){
 const lines=linesOf(String(text||'').replace(/\u00a0/g,' ')),found=[],flat=lines.join('\n');
 const hasField=k=>!!formRoot.querySelector('[data-key="'+CSS.escape(k)+'"]');
 const add=(label,key,value,confidence='high')=>{value=String(value||'').replace(/\s+/g,' ').trim();if(value&&hasField(key)&&!found.some(x=>x.key===key))found.push({label,key,value,confidence})};
 const clean=v=>String(v||'').replace(/^[\s:№–—-]+|[\s;]+$/g,'').replace(/\s+/g,' ').trim();
 const nextValue=(re,source=lines)=>{for(let i=0;i<source.length;i++){const m=source[i].match(re);if(!m)continue;let v=clean(m[1]||'');if(!v){for(let j=i+1;j<Math.min(source.length,i+4);j++){const n=clean(source[j]);if(!n)continue;if(/^(?:раздел\s+\d|лист\s*№?|всего листов|кадастровый номер|площадь|назначение|наименование|номер,?\s*тип этажа|вид жилого помещения|кадастровая стоимость|особые отметки|получатель выписки)/i.test(n))break;v=n;break}}return v}return ''};
 // Адрес из раздела 1 с продолжением адреса до следующего поля.
 let address='';
 for(let i=0;i<lines.length;i++){const m=lines[i].match(/^\s*адрес\s*[:№-]?\s*(.*)$/i);if(!m)continue;const p=[];if(clean(m[1]))p.push(clean(m[1]));for(let j=i+1;j<Math.min(lines.length,i+4);j++){const n=clean(lines[j]);if(!n)continue;if(/^(?:площадь|назначение|наименование|номер,?\s*тип этажа|этаж|вид жилого помещения|кадастровая стоимость|кадастровый номер|виды разрешенного использования|статус записи|особые отметки|получатель выписки)\b/i.test(n))break;p.push(n)}address=p.join(' ').replace(/\s*,\s*/g,', ').trim();break}
 if(address.length>8)add('Адрес объекта недвижимости','property_address',address);
 const cadastral=nextValue(/^\s*кадастровый\s+номер\s*[:№-]?\s*(.*)$/i);if(/^\d{2}:\d{2}:\d{6,}:\d+$/.test(cadastral))add('Кадастровый номер','cadastral_number',cadastral);
 const area=nextValue(/^\s*площадь(?:,\s*м[²2])?\s*[:№-]?\s*(.*)$/i),am=area.match(/^(\d{1,4}(?:[.,]\d{1,2})?)/);if(am)add('Площадь, кв. м','property_area',am[1].replace(',','.'));
 let floor='';for(const line of lines){let m=line.match(/^\s*этаж\s*(?:№|номер)?\s*[:№-]?\s*(\d{1,3})\b/i)||line.match(/^\s*номер\s+этажа(?:\s*\(этажей\))?\s*[:№-]?\s*(\d{1,3})\b/i);if(m){floor=m[1];break}}
 if(!floor){const m=flat.match(/номер,?\s*тип\s*этажа[\s\S]{0,100}?\bэтаж\s*№?\s*(\d{1,3})\b/i);if(m)floor=m[1]}
 if(floor&&hasField('property_floor'))add('Этаж','property_floor',floor);
 else if(floor&&hasField('property_floor_word')){const w=['','первом','втором','третьем','четвёртом','пятом','шестом','седьмом','восьмом','девятом','десятом','одиннадцатом','двенадцатом','тринадцатом','четырнадцатом','пятнадцатом','шестнадцатом','семнадцатом','восемнадцатом','девятнадцатом','двадцатом'];if(w[+floor])add('Этаж','property_floor_word',w[+floor])}
 // Регистрация: в разных выписках встречаются «Право на недвижимость действующее» и «Собственность».
 const rh=/вид,?\s*номер,?\s*дата(?:\s+и\s+время)?\s+государственной\s+регистрации\s+права\s*:?/i.exec(flat);
 let reg='';if(rh){const rest=flat.slice(rh.index+rh[0].length),stop=rest.search(/документы[-\s]*основания|сведения\s+об\s+осуществлении\s+государственной\s+регистрации/i);reg=(stop<0?rest.slice(0,500):rest.slice(0,stop)).replace(/\s+/g,' ')}
 const rn=reg.match(/\b\d{2}:\d{2}:\d+:\d+-\d+\/\d+\/\d{4}-\d+\b/)||flat.match(/\b\d{2}:\d{2}:\d+:\d+-\d+\/\d+\/\d{4}-\d+\b/),rd=reg.match(/\b\d{2}\.\d{2}\.\d{4}\b/);
 if(rd)add('Дата регистрации права','ownership_reg_date',rd[0]);if(rn)add('Номер записи регистрации','ownership_reg_number',rn[0]);
 const bm=/документы[-\s]*основания\s*:?([\s\S]{0,350})/i.exec(flat);if(bm){const basis=bm[1].split(/сведения\s+об\s+осуществлении\s+государственной\s+регистрации|ограничение\s+прав\s+и\s+обременение|заявленные\s+в\s+судебном\s+порядке/i)[0].replace(/^\s*\d+(?:\.\d+)?\s*/,'').replace(/\s+/g,' ').trim();if(basis&&!/^данные отсутствуют$/i.test(basis))add('Основание права собственности','ownership_basis',basis)}
 const enc=nextValue(/^\s*ограничение\s+прав\s+и\s+обременение\s+объекта\s+недвижимости\s*[:№-]?\s*(.*)$/i)||nextValue(/^\s*ограничения\s*\/\s*обременения(?:\s+по\s+егрн)?\s*[:№-]?\s*(.*)$/i);if(enc)add('Ограничения / обременения по ЕГРН','encumbrances',enc);
 const heading=/^(?:сведения\s+о\s+)?(?:лицах,?\s+)?(?:зарегистрированных|проживающих)\s+(?:лицах|гражданах|по\s+месту\s+жительства|в\s+жилом\s+помещении)|^зарегистрированные\s+лица\b|^лица,\s*имеющие\s+право\s+пользования\s+жилым\s+помещением/i;
 const residents=[];let inSection=false;for(const raw of lines){const line=clean(raw);if(heading.test(line)){inSection=true;continue}if(!inSection||!line)continue;if(/^(?:сведения\s+из\s+единого|сведения\s+о\s+зарегистрированных\s+правах|ограничение\s+прав|особые\s+отметки|получатель выписки|лист\s+\d+)/i.test(line)){inSection=false;continue}if(/^(?:отсутствуют|не зарегистрировано|зарегистрированные лица отсутствуют|данные отсутствуют)\.?$/i.test(line))break;if(/^[А-ЯЁ][А-ЯЁа-яё-]+\s+[А-ЯЁ][А-ЯЁа-яё-]+(?:\s+[А-ЯЁ][А-ЯЁа-яё-]+)?(?:,.*)?$/.test(line))residents.push(line)}
 add('Статус регистрации жильцов','registered_persons',residents.length?residents.join('; '):'Зарегистрированные лица отсутствуют');
 return found;
}
function detectRegistrationPage(text,candidates=[]){
 const value=String(text||'').replace(/Ё/g,'Е').toUpperCase();

 // Страница с реквизитами паспорта не должна классифицироваться как
 // страница регистрации только из-за даты, региона, города и штампа МВД.
 const passportPage=/(?:ФАМИЛИЯ|ОТЧЕСТВО|ДАТА\s+ВЫДАЧИ|КОД\s+ПОДРАЗДЕЛЕНИЯ|RUS\s*\d{6})/i.test(value);
 if(passportPage)return false;

 const explicit=/(?:ЗАРЕГИСТРИРОВАН|ПО\s+МЕСТУ\s+ЖИТЕЛЬСТВА|АДРЕС\s+(?:МЕСТА\s+)?РЕГИСТРАЦИИ|МЕСТО\s+ЖИТЕЛЬСТВА|ПО\s+АДРЕСУ|РЕГИСТРАЦИОННОГО\s+УЧЕТА)/i.test(value);
 if(explicit)return true;

 const date=/(?:\b\d{2}[.\-/]\d{2}[.\-/]\d{4}\b|\b\d{1,2}\s+[А-ЯЁ]+\s+\d{4}\s*Г?\.?)/i.test(value);
 const region=/(?:ОБЛ\.?|ОБЛАСТЬ|КРАЙ|РЕСПУБЛИК|АВТОНОМН)/i.test(value);
 const city=/(?:ГОР\.?|(?:^|[\s:,.])Г\.|ГОРОД)\s*[А-ЯЁ]/im.test(value);
 const street=/(?:УЛИЦА|ПРОСПЕКТ|ПЕРЕУЛОК|БУЛЬВАР|ШОССЕ|НАБЕРЕЖНАЯ|(?:^|\s)УЛ\.?\s*[А-ЯЁ])/im.test(value);
 const addressFound=candidates.some(x=>x.key.endsWith('_reg_address'));
 return addressFound || (date && region && city && street);
}
function setFieldIfEmpty(key,value){const input=formRoot.querySelector(`[data-key="${CSS.escape(key)}"]`);if(!input)return false;const issuerKey=key.endsWith('_passport_issuer');const marker=/(?:УМВД|ГУ\s*МВД|МВД\s+РОССИИ|УФМС|ОТДЕЛОМ\s+УФМС|ОТДЕЛЕНИЕМ\s+УФМС)/i;const old=input.value.trim();const oldMarker=issuerKey?old.match(marker):null;const hasOcrValue=input.dataset.ocrFilled==='1';const contaminatedIssuer=issuerKey&&oldMarker&&oldMarker.index>0;if(issuerKey){const match=String(value||'').match(marker);value=match?String(value).slice(match.index).trim():'';if(!value)return false}if(!old||hasOcrValue||contaminatedIssuer){input.value=value;input.dataset.ocrFilled='1';return true}return false}
 function showCandidates(text,role){
 let list=parseCandidates(text,role);
 const isRegistration=detectRegistrationPage(text,list);
 list=isRegistration
  ? list.filter(c=>c.key.endsWith('_reg_address'))
  : list.filter(c=>!c.key.endsWith('_reg_address'));
 const root=$('#candidates');root.replaceChildren();
 if(!text.trim()){root.textContent='Сначала загрузите фото или вставьте распознанный текст.';return}
 if(!list.length){root.textContent='Однозначные поля не найдены. Проверьте текст или заполните поля вручную; приложение не будет угадывать ФИО.';return}
 let inserted=0;
 list.forEach(c=>{
  const canAuto=c.confidence==='high';
  const didInsert=canAuto && setFieldIfEmpty(c.key,c.value);
  if(didInsert)inserted++;
  const label=document.createElement('label');label.className='candidate';
  const cb=document.createElement('input');cb.type='checkbox';cb.checked=!didInsert;
  const body=document.createElement('span');const b=document.createElement('b');b.textContent=c.label+(didInsert?' · внесено в поле':'');
  const small=document.createElement('small');small.textContent=c.value+(c.confidence==='medium'?' · требуется ручная проверка':'');body.append(b,small);label.append(cb,body);root.append(label);label._candidate=c;label.dataset.inserted=didInsert?'1':'0';
 });
 const btn=document.createElement('button');btn.className='secondary';btn.textContent='Подставить отмеченные значения';btn.addEventListener('click',()=>{let count=0;root.querySelectorAll('.candidate').forEach(el=>{if(el.querySelector('input').checked){if(setFieldIfEmpty(el._candidate.key,el._candidate.value))count++;}});setStatus('#ocrProgress',count?`Дополнительно внесено значений: ${count}. Проверьте все поля по оригиналу.`:'Новые значения не внесены: поля уже заполнены или ничего не выбрано.','ok')});root.append(btn);
 if(role==='seller' && !formRoot.querySelector('[data-key=\"seller_name\"]') && formRoot.querySelector('[data-key=\"seller_name_genitive\"]')){const note=document.createElement('p');note.className='status';note.textContent='В выбранном ипотечном шаблоне ФИО продавца требуется в родительном падеже. Автоматически менять падеж небезопасно — это поле нужно проверить и заполнить отдельно.';root.append(note)}
 setStatus('#ocrProgress',`Найдено значений: ${list.length}. По формату автоматически внесено: ${inserted}. Остальные ожидают подтверждения. Сверьте все значения с оригиналом.`, 'ok');
}
$('#scanText').addEventListener('click',()=>showCandidates($('#ocrText').value,$('#ocrRole').value));
let ocrWorkerPromise=null;
async function getOcrWorker(){
 if(!window.Tesseract)throw new Error('Не загрузилась библиотека OCR. Проверьте интернет и обновите страницу.');
 if(!ocrWorkerPromise){ocrWorkerPromise=window.Tesseract.createWorker('rus+eng',1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.0.0',langPath:'https://tessdata.projectnaptha.com/4.0.0',logger:m=>{if(m.status){const pct=typeof m.progress==='number'?` ${Math.round(m.progress*100)}%`:'';setStatus('#ocrProgress',`OCR: ${m.status}${pct}`)}}}).then(async worker=>{await worker.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});return worker}).catch(err=>{ocrWorkerPromise=null;throw err})}
 return ocrWorkerPromise;
}
function prepareOcrImage(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{try{const max=2600,scale=Math.min(2.2,max/Math.max(img.naturalWidth,img.naturalHeight));const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);const data=ctx.getImageData(0,0,w,h),d=data.data;for(let i=0;i<d.length;i+=4){const gray=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];const contrast=Math.max(0,Math.min(255,(gray-128)*1.35+128));d[i]=d[i+1]=d[i+2]=contrast;}ctx.putImageData(data,0,0);URL.revokeObjectURL(url);resolve(canvas)}catch(e){URL.revokeObjectURL(url);reject(e)}};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Не удалось открыть изображение. Для HEIC попробуйте сохранить фото как JPEG.'))};img.src=url})}
async function runOcr(file){
 const worker=await getOcrWorker(),canvas=await prepareOcrImage(file);
 const first=await worker.recognize(canvas);
 // Второй проход с бинаризацией полезен для бледных/шумных сканов; выбираем вариант с большей оценкой OCR.
 const binary=document.createElement('canvas');binary.width=canvas.width;binary.height=canvas.height;
 const ctx=binary.getContext('2d',{willReadFrequently:true});ctx.drawImage(canvas,0,0);
 const image=ctx.getImageData(0,0,binary.width,binary.height),d=image.data;
 for(let i=0;i<d.length;i+=4){const v=(d[i]+d[i+1]+d[i+2])/3;const px=v>168?255:0;d[i]=d[i+1]=d[i+2]=px;}
 ctx.putImageData(image,0,0);
 const second=await worker.recognize(binary);
 return Number(second.data&&second.data.confidence||0)>Number(first.data&&first.data.confidence||0)?second:first;
}
async function handleOcrFiles(files){
 const selected=files.filter(Boolean);
 if(!selected.length)return;
 const isPdfFile=f=>f.type==='application/pdf'||/\.pdf$/i.test(f.name||'');
 if(selected.some(f=>!isPdfFile(f)&&!f.type.startsWith('image/'))){setStatus('#ocrProgress','Поддерживаются фотографии и PDF-файлы.','error');return}
 if(selected.some(f=>isPdfFile(f)&&f.size>10*1024*1024)){setStatus('#ocrProgress','PDF-файл слишком большой. Максимум — 10 МБ на файл.','error');return}
 if(selected.some(f=>!isPdfFile(f)&&f.size>18*1024*1024)){setStatus('#ocrProgress','Одна из фотографий слишком большая. Максимум — 18 МБ на фото.','error');return}
 if(selected.some(isPdfFile)&&!$('#cloudConsent').checked){setStatus('#ocrProgress','Для распознавания PDF требуется разрешить отправку документа в Yandex Cloud — установите галочку согласия ниже.','error');return}
 const button=$('#scanText');button.disabled=true;$('#candidates').replaceChildren();
 const role=$('#ocrRole').value,allCandidates=[],allTexts=[];
 try{
  window.__lastOcrFiles=selected.slice();window.__lastOcrFile=selected[selected.length-1];
  for(let i=0;i<selected.length;i++){
   const file=selected[i],pdf=isPdfFile(file),kind=pdf?'PDF-файл':'фотографию';
   setStatus('#ocrProgress','Распознаём '+kind+' '+(i+1)+' из '+selected.length+'…');
   try{
    let text='';
    if(pdf)text=cleanOcrText(await recognizeEgrnPdf(file));
    else {const result=await runOcr(file);text=cleanOcrText(result.data&&result.data.text||'')}
    allTexts.push((pdf?'PDF':'ФОТО')+' '+(i+1)+': '+file.name+'\n'+text);
    if(!text)continue;
    let candidates=role==='property'?parseEgrnCandidates(text):parseCandidates(text,role,{includeMixedDocument:pdf});
    if(role!=='property'&&!pdf){
     const isRegistration=detectRegistrationPage(text,candidates);
     candidates=isRegistration?candidates.filter(c=>c.key.endsWith('_reg_address')):candidates.filter(c=>!c.key.endsWith('_reg_address'));
    }
    // A multi-page PDF can contain passport data and registration stamps together; keep both groups.
    for(const c of candidates)if(!allCandidates.some(x=>x.key===c.key))allCandidates.push(c);
   }catch(fileError){
    console.error('Ошибка распознавания '+file.name,fileError);
    allTexts.push((pdf?'PDF':'ФОТО')+' '+(i+1)+': '+file.name+'\nОшибка распознавания: '+(fileError.message||'неизвестная ошибка'));
   }
  }
  $('#ocrText').value=allTexts.join('\n\n');
  renderCandidateList(allCandidates,role,!!allTexts.join('').trim());
  setStatus('#ocrProgress','Обработано файлов: '+selected.length+'. Фотографии распознаются локально; PDF — через Yandex Cloud после согласия. Проверьте найденные значения.','ok');
 }catch(err){console.error(err);setStatus('#ocrProgress','Не удалось обработать файлы: '+(err.message||'ошибка OCR'),'error')}
 finally{button.disabled=false}
}
function renderCandidateList(list,role,hasText=true,targetSelector='#candidates'){
 const root=$(targetSelector);root.replaceChildren();
 if(!hasText){root.textContent='Текст на фотографиях не распознан. Попробуйте снять документы ровно и без бликов.';return}
 if(!list.length){root.textContent='Подходящие поля на выбранных фотографиях не найдены. Проверьте распознанный текст.';return}
 let inserted=0;
 list.forEach(c=>{
  const didInsert=c.confidence==='high'&&setFieldIfEmpty(c.key,c.value);if(didInsert)inserted++;
  const label=document.createElement('label');label.className='candidate';
  const cb=document.createElement('input');cb.type='checkbox';cb.checked=!didInsert;
  const body=document.createElement('span');const b=document.createElement('b');b.textContent=c.label+(didInsert?' · внесено в поле':'');
  const small=document.createElement('small');small.textContent=c.value+(c.confidence==='medium'?' · требуется ручная проверка':'');body.append(b,small);label.append(cb,body);root.append(label);label._candidate=c;
 });
 const btn=document.createElement('button');btn.className='secondary';btn.textContent='Подставить отмеченные значения';btn.addEventListener('click',()=>{
  let count=0;root.querySelectorAll('.candidate').forEach(el=>{if(el.querySelector('input').checked&&setFieldIfEmpty(el._candidate.key,el._candidate.value))count++});
  setStatus('#ocrProgress',count?`Дополнительно внесено значений: ${count}. Проверьте все поля по оригиналу.`:'Новые значения не внесены: поля уже заполнены или ничего не выбрано.','ok');
 });root.append(btn);
 setStatus('#ocrProgress',`Найдено значений: ${list.length}. Автоматически внесено: ${inserted}.`,'ok');
}
async function handleOcrFile(file){
 if(!file)return;
 const isPdf=file.type==='application/pdf'||/\.pdf$/i.test(file.name||'');
 if(isPdf){return handleOcrFiles([file])}
 window.__lastOcrFiles=[file];window.__lastOcrFile=file;$('#candidates').replaceChildren();
 if(!file.type.startsWith('image/')){setStatus('#ocrProgress','Поддерживаются фотографии и PDF-файлы.','error');return}
 if(file.size>18*1024*1024){setStatus('#ocrProgress','Файл слишком большой. Выберите фото до 18 МБ.','error');return}
 const button=$('#scanText');button.disabled=true;
 try{setStatus('#ocrProgress','Подготавливаем фото и загружаем русскую модель OCR…');const result=await runOcr(file);const text=cleanOcrText(result.data&&result.data.text||'');$('#ocrText').value=text;
  if(!text){setStatus('#ocrProgress','Текст не найден. Снимите документ ровно, без бликов, при хорошем освещении.','error');return}
  const conf=Number(result.data&&result.data.confidence||0);setStatus('#ocrProgress',`Распознавание завершено. Общая уверенность OCR: ${Math.round(conf)}%. Проверяем поля…`,'ok');showCandidates(text,$('#ocrRole').value);
 }catch(err){console.error(err);setStatus('#ocrProgress','Не удалось распознать фото: '+(err.message||'ошибка OCR')+'. Проверьте интернет при первой загрузке или вставьте текст через функцию «Сканировать текст» iPhone.','error')}
 finally{button.disabled=false}
}
$('#chooseCamera').addEventListener('click',()=>$('#ocrCamera').click());
$('#ocrImage').addEventListener('change',e=>{
 const files=Array.from(e.target.files||[]);
 if(files.length)handleOcrFiles(files);
 e.target.value='';
});
$('#ocrCamera').addEventListener('change',e=>{handleOcrFile(e.target.files&&e.target.files[0]);e.target.value=''});
function blobAsBase64(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]||'');reader.onerror=()=>reject(new Error('Не удалось подготовить фотографию'));reader.readAsDataURL(blob)})}
function canvasBlob(canvas,type='image/jpeg',quality=.9){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не удалось подготовить изображение для отправки')),type,quality))}
function getCloudText(data){const root=data&&data.result?data.result:data;const candidates=[root?.textAnnotation?.fullText,root?.fullText,root?.text];for(const v of candidates)if(typeof v==='string'&&v.trim())return v.trim();const lines=[];function walk(x){if(!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(walk);return}if(typeof x.text==='string'&&x.text.trim())lines.push(x.text.trim());for(const [k,v] of Object.entries(x))if(k!=='text'&&typeof v==='object')walk(v)}walk(root);return [...new Set(lines)].join('\n').trim()}
$('#cloudOcr').addEventListener('click',async()=>{
 const files=(window.__lastOcrFiles&&window.__lastOcrFiles.length)
  ?window.__lastOcrFiles
  :[window.__lastOcrFile].filter(Boolean);

 if(!files.length){
  setStatus('#ocrProgress','Сначала выберите фотографии документов.','error');
  return;
 }
 if(!$('#cloudConsent').checked){
  setStatus('#ocrProgress','Для облачного распознавания сначала поставьте галочку согласия.','error');
  return;
 }
 if(files.length>6){
  setStatus('#ocrProgress','За один раз можно отправить не более 6 фотографий.','error');
  return;
 }
 if(files.some(file=>file.size>18*1024*1024)){
  setStatus('#ocrProgress','Одна из фотографий слишком большая. Максимум — 18 МБ.','error');
  return;
 }

 const btn=$('#cloudOcr');
 btn.disabled=true;

 try{
  const role=$('#ocrRole').value;
  const allTexts=[];
  const allCandidates=[];

  for(let i=0;i<files.length;i++){
   setStatus('#ocrProgress',`Yandex Cloud: распознаём фото ${i+1} из ${files.length}…`);

   const canvas=await prepareOcrImage(files[i]);
   const blob=await canvasBlob(canvas,'image/jpeg',.88);

   if(blob.size>4*1024*1024){
    throw new Error(`Фото ${i+1} после сжатия слишком большое.`);
   }

   const imageBase64=await blobAsBase64(blob);

   const response=await fetch('/api/ocr',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({imageBase64,mimeType:'JPEG'})
   });

   const payload=await response.json().catch(()=>({}));

   if(!response.ok){
    throw new Error(payload.error||`Ошибка ${response.status} при обработке фото ${i+1}`);
   }

   const text=cleanOcrText(getCloudText(payload));

   if(!text){
    throw new Error(`Yandex Cloud не вернул текст для фото ${i+1}.`);
   }

   allTexts.push(`ФОТО ${i+1}\n${text}`);

      let candidates=parseCandidates(text,role);
   const isRegistration=detectRegistrationPage(text,candidates);
   candidates=isRegistration
    ? candidates.filter(c=>c.key.endsWith('_reg_address'))
    : candidates.filter(c=>!c.key.endsWith('_reg_address'));

   for(const c of candidates){
    if(!allCandidates.some(x=>x.key===c.key)){
     allCandidates.push(c);
    }
   }
  }

  $('#ocrText').value=allTexts.join('\n\n');

  renderCandidateList(allCandidates,role,allTexts.length>0);

  setStatus(
   '#ocrProgress',
   `Yandex Cloud обработал фотографий: ${files.length}. Данные объединены. Проверьте поля по оригиналам.`,
   'ok'
  );

 }catch(err){
  console.error(err);
  setStatus('#ocrProgress','Облачное распознавание не удалось: '+(err.message||'ошибка сервиса'),'error');
 }finally{
  btn.disabled=false;
 }
});

// Encrypted IndexedDB vault (one local encrypted record).
const DB='realty-local-vault',STORE='records';function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function reqPromise(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function derive(password,salt){const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function encryptRecord(data,password){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await derive(password,salt),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(data)));return {id:'latest',version:1,salt:b64(salt),iv:b64(iv),cipher:b64(cipher),updated:new Date().toISOString()}}
async function decryptRecord(rec,password){const key=await derive(password,unb64(rec.salt));const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(rec.iv)},key,unb64(rec.cipher));return JSON.parse(new TextDecoder().decode(plain))}
async function putRecord(rec){const db=await openDB();await reqPromise(db.transaction(STORE,'readwrite').objectStore(STORE).put(rec));db.close()}
async function getRecord(){const db=await openDB();const rec=await reqPromise(db.transaction(STORE,'readonly').objectStore(STORE).get('latest'));db.close();return rec}
function snapshot(){return {template:activeTemplate,fields:getFields(),savedAt:new Date().toISOString()}}
$('#saveData').addEventListener('click',async()=>{const pw=$('#vaultPassword').value;if(pw.length<10){setStatus('#vaultStatus','Задайте пароль длиной не менее 10 символов.');return}try{await putRecord(await encryptRecord(snapshot(),pw));setStatus('#vaultStatus','Данные зашифрованы и сохранены в этом браузере.','ok')}catch(e){setStatus('#vaultStatus','Не удалось сохранить: '+e.message,'error')}});
$('#loadData').addEventListener('click',async()=>{const pw=$('#vaultPassword').value;if(!pw){setStatus('#vaultStatus','Введите пароль хранилища.');return}try{const rec=await getRecord();if(!rec)throw new Error('Локальная запись не найдена');const data=await decryptRecord(rec,pw);document.querySelector(`input[name="template"][value="${data.template}"]`).checked=true;renderFields();Object.entries(data.fields||{}).forEach(([k,v])=>setField(k,v));setStatus('#vaultStatus','Сохранённая карточка открыта.','ok')}catch(e){setStatus('#vaultStatus','Не удалось открыть запись. Проверьте пароль или резервную копию.','error')}});
function downloadJSON(obj,name){const blob=new Blob([JSON.stringify(obj)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
$('#backupOut').addEventListener('click',async()=>{try{const rec=await getRecord();if(!rec)throw new Error('Сначала сохраните карточку');downloadJSON({format:'realty-vault-backup-v1',record:rec},'Резервная_копия_договора.json');setStatus('#vaultStatus','Экспортирована зашифрованная резервная копия.','ok')}catch(e){setStatus('#vaultStatus',e.message)}});
$('#backupIn').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const obj=JSON.parse(await file.text());if(obj.format!=='realty-vault-backup-v1'||!obj.record?.cipher)throw new Error('Файл не похож на резервную копию этого приложения');const pw=$('#vaultPassword').value;if(pw.length<10)throw new Error('Введите пароль копии (не менее 10 символов)');await decryptRecord(obj.record,pw);await putRecord(obj.record);setStatus('#vaultStatus','Копия проверена и импортирована. Нажмите «Открыть сохранённое».','ok')}catch(err){setStatus('#vaultStatus','Импорт не выполнен: '+err.message,'error')}e.target.value=''});
// EGRN documents: PDF or photo files selected from iOS/Android media library.
// File input is directly tappable over the label for native iOS Safari picker activation.
let egrnBusy=false;
async function recognizeEgrnPdf(file){
 if(file.size>10*1024*1024)throw new Error(file.name+': PDF больше 10 МБ.');
 const bytes=new Uint8Array(await file.arrayBuffer());let binary='';
 for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
 const start=await fetch('/api/egrn/start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pdfBase64:btoa(binary)})});
 const started=await start.json().catch(()=>({}));if(!start.ok||!started.operationId)throw new Error(started.error||'Не удалось запустить распознавание PDF.');
 let rawText='';
 for(let attempt=0;attempt<300;attempt++){
  setStatus('#egrnStatus',`Yandex Cloud: распознаём PDF «${file.name}»… ${attempt+1}`);
  await new Promise(resolve=>setTimeout(resolve,2000));
  const response=await fetch('/api/egrn/result?operationId='+encodeURIComponent(started.operationId),{cache:'no-store'});
  const result=await response.json().catch(()=>({}));
  const operationPending=response.status===404&&/operation data is not ready|not ready/i.test(String(result.error||''));
  if(!response.ok&&!operationPending)throw new Error(result.error||'Ошибка получения результата OCR.');
  if(operationPending)continue;
  if(result.ready){rawText=result.rawText;break}
 }
 if(!rawText)throw new Error('Yandex Cloud не завершил распознавание PDF за 10 минут.');
 const pages=rawText.replace(/\r/g,'').split('\n').filter(x=>x.trim()).map(line=>{try{return JSON.parse(line)}catch{return null}}).filter(Boolean);
 const text=pages.map(page=>getCloudText(page)).filter(Boolean).join('\n\n');
 if(!text)throw new Error('Yandex Cloud вернул страницы PDF, но текстовые блоки не найдены.');return text;
}
async function recognizeEgrnImage(file){
 const canvas=await prepareOcrImage(file),blob=await canvasBlob(canvas,'image/jpeg',.88);
 if(blob.size>4*1024*1024)throw new Error(file.name+': изображение слишком большое после сжатия.');
 const imageBase64=await blobAsBase64(blob);
 const response=await fetch('/api/ocr',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({imageBase64,mimeType:'JPEG'})});
 const payload=await response.json().catch(()=>({}));if(!response.ok)throw new Error(payload.error||'Ошибка распознавания '+file.name);
 const text=cleanOcrText(getCloudText(payload));if(!text)throw new Error('Яндекс не вернул текст для '+file.name);return text;
}
async function runEgrnRecognition(){
 if(egrnBusy)return;
 const files=Array.from($('#egrnFiles').files||[]);
 if(!files.length)return;
 if(!$('#egrnConsent').checked){setStatus('#egrnStatus','Файл выбран. Разрешите отправку в Yandex Cloud — распознавание начнётся автоматически.','error');return}
 egrnBusy=true;const btn=$('#egrnAnalyze');btn.disabled=true;$('#egrnCandidates').replaceChildren();$('#egrnText').value='';
 try{
  const all=[];
  for(let i=0;i<files.length;i++){
   const file=files[i];setStatus('#egrnStatus',`Обрабатываю файл ${i+1} из ${files.length}: ${file.name}`);
   const isPdf=file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf');
   if(isPdf)all.push('ФАЙЛ: '+file.name+'\n'+await recognizeEgrnPdf(file));
   else if(file.type.startsWith('image/')||/\\.(jpe?g|png|heic|heif|webp)$/i.test(file.name))all.push('ФОТО: '+file.name+'\\n'+await recognizeEgrnImage(file));
   else throw new Error('Неподдерживаемый тип файла: '+file.name);
  }
  const recognized=all.join('\\n\\n');$('#egrnText').value=recognized;
  const candidates=parseEgrnCandidates(recognized);renderCandidateList(candidates,'property',true,'#egrnCandidates');
  setStatus('#egrnStatus',`Готово: обработано файлов ${files.length}, найдено полей ${candidates.length}. Данные внесены в пустые поля договора. Статус права перенесён из выписки, если соответствующая фраза найдена. Проверьте значения по оригиналу.`,'ok');
 }catch(err){console.error(err);setStatus('#egrnStatus','Не удалось обработать выписку: '+(err.message||'ошибка'),'error')}
 finally{egrnBusy=false;btn.disabled=false}
}
$('#egrnFiles').addEventListener('change',()=>{
 const files=Array.from($('#egrnFiles').files||[]);
 $('#egrnFileName').textContent=files.length?files.map(f=>f.name).join(' · '):'Файлы не выбраны.';
 if(files.length)runEgrnRecognition();
});
$('#egrnConsent').addEventListener('change',()=>{if($('#egrnConsent').checked&&$('#egrnFiles').files?.length)runEgrnRecognition()});
$('#egrnAnalyze').addEventListener('click',runEgrnRecognition);
