'use strict';
const M=window.January, $=id=>document.getElementById(id);
let state,day=M.today(),active=null,editId=null,lastStory=null,storageOk=true,pendingAnimation=null,readError=false,autoDay=true,lastLocalDate=new Date().toDateString();
const palettes={
 cherry:{label:"Cherry",accent:"#851D43",bg:"#FFFBF8",ink:"#342429",soft:"#F3DCE5",fill:"#A92A58",track:"#F3DCE5",muted:"#6D555D",line:"#EBDCE1",signature:"#8D3656",photo:"cherry"},
 rose:{label:"Soft Rose",accent:"#9D2C59",bg:"#FFFCFD",ink:"#3C2933",soft:"#F7DCE9",fill:"#C03D70",track:"#F7DCE9",muted:"#725568",line:"#F0D8E4",signature:"#9B3764",photo:"rose"},
 vanilla:{label:"Vanilla",accent:"#705741",bg:"#FCFAF6",ink:"#382E24",soft:"#EAE0D2",fill:"#896A4B",track:"#EAE0D2",muted:"#675949",line:"#EBE4DA",signature:"#735942",photo:"vanilla"},
 sage:{label:"Sage",accent:"#246848",bg:"#F8F9F5",ink:"#29392E",soft:"#DDEDE0",fill:"#24704C",track:"#DDEDE0",muted:"#4E6656",line:"#DDE7DA",signature:"#36694A",photo:"sage"}
};
const check='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>';
const pencil='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l5-1L20 8l-4-4L5 15z"/></svg>';
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
// Owner-approved public Telegram URL. This is a normal navigation link only.
const TELEGRAM_URL='https://t.me/simplynastia';
$('telegram-link').href=TELEGRAM_URL;
function showToast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>$('toast').hidden=true,2400)}
try{state=M.load(localStorage)}catch(e){state=M.blank();storageOk=false;readError=true;$('storage-warning').hidden=false;$('storage-warning').textContent='Не удалось прочитать сохранённые данные. Если есть резервная копия, восстанови её в настройках.'}
function commit(next,{restore=false}={}){state=next;try{if(readError&&!restore)throw Error('Recovery required');M.save(localStorage,state);readError=false;storageOk=true;$('storage-warning').hidden=true}catch(e){storageOk=false;$('storage-warning').hidden=false;$('storage-warning').textContent=readError?'Сохранённые данные не удалось прочитать. Они не перезаписываются. Восстанови резервную копию в настройках.':'Не удалось сохранить данные. Перед закрытием сохрани резервную копию.'}render()}
function isFuture(d){return new Date(2027,0,d)>new Date()}
function render(){
 if($('backup-text').open)refreshBackup();
 $('future-note').hidden=!isFuture(day)||new Date().getFullYear()<2027;
 document.documentElement.dataset.theme=state.theme;document.querySelector('meta[name=theme-color]').content=palettes[state.theme].accent;
 const phase=M.dateStatus();$('phase').hidden=phase.startsWith('Сегодня');$('phase').textContent=phase==='До начала января'?'Настрой привычки сейчас. Отметки откроются 1 января.':phase==='Итоги января'?'Январь завершён · отметки и итоги доступны':'';
 $('empty').hidden=state.habits.length!==0;$('dashboard').hidden=state.habits.length===0;
 $('local-status').textContent=storageOk?'Данные сохраняются локально в браузере':'Сохранение недоступно — сделай копию';
 if(!state.habits.length){active=null;return}
 if(active!=='all'&&!state.habits.some(h=>h.id===active))active='all';
 const p=M.progress(state);$('overall').textContent=p.percent+'%';$('overall-sub').textContent=p.achieved+' из '+p.target+' выполнений по целям';$('date-context').textContent='Цели достигнуты: '+p.goals+' из '+p.count;$('actual-total').textContent='Всего: '+p.actual+' '+(p.actual%10===1&&p.actual%100!==11?'отметка':p.actual%10>=2&&p.actual%10<=4&&!(p.actual%100>=12&&p.actual%100<=14)?'отметки':'отметок');$('month-progress').setAttribute('aria-valuenow',String(p.percent));$('month-progress').firstElementChild.style.width=p.percent+'%';const extra=p.actual-p.achieved;$('extra-total').hidden=extra===0;$('extra-total').textContent=extra?'+'+extra+' сверх запланированных целей':'';
 $('selected-date').textContent=day+' января';$('prev-day').disabled=day===1;$('next-day').disabled=day===31;
 const daily=M.dayProgress(state,day),dayDone=daily.done,total=daily.count;$('done-goals').textContent=dayDone+'/'+total;$('ring').style.setProperty('--progress',daily.percent+'%');$('ring').setAttribute('aria-label','За выбранный день отмечено '+dayDone+' из '+total);$('day-context').textContent=new Intl.DateTimeFormat('ru-RU',{weekday:'long'}).format(new Date(2027,0,day))+' · '+dayDone+'/'+total+' отмечено';$('daily-label').textContent=', '+$('day-context').textContent;renderWeek();

 $('add-btn').disabled=state.habits.length>=M.max;$('add-btn').textContent=state.habits.length===M.max?M.max+' из '+M.max:'+ Добавить';
 const list=$('habit-list');list.replaceChildren();
 for(const h of state.habits){
  const done=h.days.includes(day),row=el('article','habit-row'+(done?' is-completed':'')),mark=el('button','mark'+(done?' completed':''));mark.type='button';mark.disabled=isFuture(day);mark.setAttribute('aria-label',(h.days.includes(day)?'Отменить':'Отметить')+' '+h.name+' '+day+' января');mark.setAttribute('aria-pressed',String(h.days.includes(day)));mark.innerHTML=done?check:'';mark.addEventListener('click',()=>toggleMark(h.id,day));
  const info=el('div','habit-info'),name=el('div','habit-name',h.name),meta=el('div','habit-meta'),pct=Math.min(100,Math.round(h.days.length*100/h.target));const bonus=Math.max(0,h.days.length-h.target);meta.append(el('span','',Math.min(h.days.length,h.target)+' / '+h.target+' дней'),el('span','',bonus?'100% · +'+bonus:pct+'%'));
  const bar=el('div','bar'),fill=el('span');const animate=pendingAnimation?.id===h.id;fill.style.width=(animate?pendingAnimation.from:pct)+'%';bar.append(fill);if(animate)requestAnimationFrame(()=>requestAnimationFrame(()=>{fill.style.width=pct+'%'}));bar.setAttribute('role','progressbar');bar.setAttribute('aria-label',h.name);bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.setAttribute('aria-valuenow',String(pct));info.append(name,meta,bar);
  const edit=el('button','edit');edit.type='button';edit.setAttribute('aria-label','Редактировать '+h.name);edit.innerHTML=pencil;edit.addEventListener('click',()=>openHabit(h.id));
  row.append(mark,info,edit);list.append(row);
 }
 pendingAnimation=null;const select=$('calendar-habit');select.replaceChildren();const all=el('option','','Все привычки');all.value='all';select.append(all);for(const h of state.habits){const op=el('option','',h.name);op.value=h.id;select.append(op)}select.value=active;renderCalendar();
}
function renderWeek(){
 const wrap=$('week');wrap.replaceChildren();
 const mondayOffset=(new Date(2027,0,day).getDay()+6)%7;
 const start=Math.max(1,Math.min(25,day-mondayOffset));
 for(let d=start;d<start+7;d++){
  const date=new Date(2027,0,d),b=el('button','week-date'+(d===day?' selected':''));
  b.type='button';b.setAttribute('aria-pressed',String(d===day));b.setAttribute('aria-label',d+' января');
  const label=new Intl.DateTimeFormat('ru-RU',{weekday:'short'}).format(date);
  b.append(el('small','',label.charAt(0).toUpperCase()+label.slice(1)),el('span','',String(d)));
  b.addEventListener('click',()=>{day=d;autoDay=false;render()});wrap.append(b);
 }
}
$('calendar-toggle').addEventListener('click',()=>{const open=$('calendar-panel').hidden;$('calendar-panel').hidden=!open;$('calendar-toggle').setAttribute('aria-expanded',String(open));});
function toggleMark(id,d){if(isFuture(d)){render();return}const h=state.habits.find(h=>h.id===id);pendingAnimation={id,from:Math.min(100,Math.round(h.days.length*100/h.target))};commit(M.toggle(state,id,d))}
function renderCalendar(){
 const all=active==='all',h=state.habits.find(h=>h.id===active);if(!all&&!h)return;const grid=$('calendar-grid');grid.replaceChildren();
 $('overview-detail').hidden=!all;$('calendar-note').textContent=all?'Каждая точка — одна привычка. Нажми на дату, чтобы посмотреть её отметки.':'Касание дня меняет отметку выбранной привычки. Будущие дни пока недоступны.';
 $('legend-marked').textContent=all?'Есть отметки':'Выполнено';$('legend-blank').textContent=all?'Без отметок':'Без отметки';
 for(const d of ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'])grid.append(el('span','weekday',d));
 const leading=(new Date(2027,0,1).getDay()+6)%7;for(let i=0;i<leading;i++)grid.append(el('span'));
 const now=new Date(), nowJan=now.getFullYear()===2027&&now.getMonth()===0,today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 if(all){const completed=state.habits.filter(h=>h.days.includes(day));$('overview-detail').textContent=day+' января: '+completed.length+' из '+state.habits.length+' отмечено'+(completed.length?' · '+completed.map(h=>h.name).join(', '):'');}
 for(let d=1;d<=31;d++){
  const future=new Date(2027,0,d)>today,common=(future?' future':'')+(nowJan&&now.getDate()===d?' is-today':'')+(day===d?' is-selected':'');
  if(all){const count=state.habits.filter(h=>h.days.includes(d)).length,total=state.habits.length;const b=el('button','day aggregate'+(count?' has-marks':'')+(count===total?' full-day':'')+common);b.type='button';b.setAttribute('aria-pressed',String(day===d));b.setAttribute('aria-label',d+' января: '+count+' из '+total+' привычек отмечено; показать этот день');const dots=el('span','dots');dots.setAttribute('aria-hidden','true');for(const habit of state.habits)dots.append(el('i',habit.days.includes(d)?'marked':''));b.append(el('span','',String(d)),dots,el('span','day-count',count?count+'/'+total:'—'));b.addEventListener('click',()=>{day=d;autoDay=false;render()});grid.append(b)}
  else{const marked=h.days.includes(d);const b=el('button','day'+(marked?' completed':'')+common,String(d));b.type='button';b.disabled=future;b.setAttribute('aria-pressed',String(marked));b.setAttribute('aria-label',d+' января, '+h.name+', '+(marked?'выполнено':'без отметки'));b.addEventListener('click',()=>{day=d;autoDay=false;toggleMark(h.id,d)});grid.append(b)}
 }
}
const library={
 'Для себя':['Время для себя','Уход за лицом','Уход за телом','Массаж лица','Ложиться спать вовремя','Утро без телефона'],
 'Движение':['Занятие спортом','Беговая дорожка','Пилатес','Утренняя зарядка','Растяжка','Прогулка на свежем воздухе','Приседания','Тренировка дома'],
 'Спокойствие':['Медитация','Благодарность в конце дня','Ведение дневника','Дыхательная практика','Вечер без телефона','Записывать хорошие моменты дня'],
 'Питание':['Пить достаточно воды','Стакан воды утром','Есть больше овощей','Готовить домашнюю еду','Есть фрукты'],
 'Развитие':['Чтение книги','Изучение английского','Обучение новому','Работа над личной целью','Время для хобби','Ведение блога'],
 'Дом':['10 минут расхламления','Убирать одну зону','Подготовить одежду на завтра','Планировать следующий день','Разбирать фотографии в телефоне'],
 'Осознанность':['День без спонтанных покупок','Записывать расходы','Откладывать деньги','Фотография дня','Проводить время с близкими','Пробовать что-то новое']
};
const normalized=name=>name.normalize('NFKC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('ru').replace(/ё/g,'е');
function duplicate(name){
 return state.habits.some(h=>h.id!==editId&&normalized(h.name)===normalized(name));
}
for(const category of Object.keys(library))$('category').append(new Option(category,category));
function listIdeas(){
 const list=$('idea-list');list.replaceChildren();
 for(const name of library[$('category').value]){
  const button=el('button','idea',name);button.type='button';
  if(duplicate(name)){button.disabled=true;button.append(el('small','','Уже есть'))}
  button.onclick=()=>{
   $('habit-name').value=name;$('habit-error').textContent='';
   showIdeas(false);$('habit-target').focus();$('habit-target').select();
  };
  list.append(button);
 }
}
function showIdeas(open){
 $('habit-form').hidden=open;$('ideas').hidden=!open;
 $('habit-dialog').setAttribute('aria-labelledby',open?'ideas-title':'habit-heading');
 if(open)listIdeas();
 $('habit-dialog').scrollTop=0;
 if($('habit-dialog').open)$(open?'category':'habit-name').focus();
}
function openHabit(id=null,ideas=false){
 editId=id;const h=state.habits.find(x=>x.id===id);
 $('habit-heading').textContent=h?'Редактировать привычку':'Новая привычка';
 $('habit-name').value=h?h.name:'';$('habit-target').value=h?h.target:12;
 $('delete-habit').hidden=!h;$('choose-idea').hidden=!!h;$('habit-error').textContent='';
 showIdeas(ideas);$('habit-dialog').showModal();$(ideas?'category':'habit-name').focus();
}
$('category').onchange=listIdeas;
$('browse-ideas').onclick=()=>openHabit(null,true);
$('choose-idea').onclick=()=>showIdeas(true);
$('back-to-form').onclick=()=>showIdeas(false);
$('habit-dialog').addEventListener('cancel',e=>{if(!$('ideas').hidden){e.preventDefault();showIdeas(false)}});
$('start-btn').onclick=$('add-btn').onclick=()=>openHabit();
$('habit-form').addEventListener('submit',e=>{e.preventDefault();try{
 const original=state.habits.find(h=>h.id===editId);
 const name=$('habit-name').value;
 if(duplicate(name)&&(!original||normalized(name)!==normalized(original.name)))throw Error('Такая привычка уже есть. Выбери другое название.');
 const id=editId||(crypto.randomUUID?crypto.randomUUID():'h-'+Date.now()+'-'+Math.random().toString(36).slice(2));commit(M.setHabit(state,id,$('habit-name').value,$('habit-target').value));active=id;render();$('habit-dialog').close();showToast('Привычка сохранена')}catch(e){$('habit-error').textContent=e.message}});
// Keep confirmation in the existing modal. WebViews can suppress native prompts.
function askInside(trigger,title,message,label,accept){
 const dialog=trigger.closest('dialog');
 if(!dialog.open||dialog.classList.contains('asking'))return;
 const previous=dialog.getAttribute('aria-labelledby');
 const panel=el('section','decision'),heading=el('h2','',title);
 heading.id='decision-title';
 const cancel=el('button','outline','Отмена'),ok=el('button','primary confirm-action',label);
 cancel.type=ok.type='button';
 const actions=el('div','decision-actions');
 actions.append(cancel,ok);
 panel.append(heading,el('p','note',message),actions);
 function reset(){
  dialog.removeEventListener('cancel',back);
  dialog.removeEventListener('close',reset);
  panel.remove();
  dialog.classList.remove('asking');
  dialog.setAttribute('aria-labelledby',previous);
 }
 function back(e){e.preventDefault();reset();trigger.focus()}
 cancel.onclick=back;
 ok.onclick=()=>{reset();trigger.focus();accept()};
 dialog.addEventListener('cancel',back);
 dialog.addEventListener('close',reset);
 dialog.append(panel);
 dialog.classList.add('asking');
 dialog.setAttribute('aria-labelledby',heading.id);
 dialog.scrollTop=0;
 cancel.focus();
}
$('delete-habit').addEventListener('click',()=>{
 const habit=state.habits.find(h=>h.id===editId);
 if(!habit)return;
 askInside($('delete-habit'),'Удалить привычку?',`«${habit.name}» и все её отметки будут удалены.`,'Удалить',()=>{
  commit(M.remove(state,habit.id));
  $('habit-dialog').close();
  showToast('Привычка удалена');
 });
});
for(const [id,n] of [['target-minus',-1],['target-plus',1]])$(id).addEventListener('click',()=>{$('habit-target').value=Math.min(31,Math.max(1,(n>0?Math.floor:Math.ceil)(Number($('habit-target').value)||1)+n))});
$('prev-day').addEventListener('click',()=>{day=Math.max(1,day-1);autoDay=false;render()});$('next-day').addEventListener('click',()=>{day=Math.min(31,day+1);autoDay=false;render()});
$('calendar-habit').addEventListener('change',e=>{active=e.target.value;renderCalendar()});
for(const b of document.querySelectorAll('.close-modal'))b.addEventListener('click',()=>b.closest('dialog').close());
function themeButtons(){const wrap=$('themes');wrap.replaceChildren();for(const [id,p] of Object.entries(palettes)){const b=el('button','theme');b.type='button';b.setAttribute('aria-pressed',String(state.theme===id));const dot=el('span','theme-dot');dot.style.setProperty('--swatch',p.accent);dot.style.setProperty('--swatch-soft',p.soft);dot.setAttribute('aria-hidden','true');b.append(dot,el('span','theme-name',p.label));b.addEventListener('click',()=>{commit({...state,theme:id});themeButtons()});wrap.append(b)}}
$('settings-btn').addEventListener('click',()=>{themeButtons();$('settings-msg').textContent='';$('settings-dialog').showModal()});
function saveBlob(blob,name){const a=el('a');const url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
$('export-btn').addEventListener('click',()=>{saveBlob(new Blob([JSON.stringify(M.validate(state),null,2)],{type:'application/json'}),'moi-yanvar-2027-backup.json');$('settings-msg').textContent='Резервная копия готова. Сохрани файл в удобном месте.'});
function refreshBackup(){
 $('copy-status').textContent='';
 $('backup-json').value=$('backup-text').open?JSON.stringify(M.validate(state),null,2):'';
}
$('backup-text').addEventListener('toggle',refreshBackup);
$('settings-dialog').addEventListener('close',()=>{$('backup-text').open=false;refreshBackup()});
$('copy-json').addEventListener('click',async()=>{
 refreshBackup();
 const field=$('backup-json');
 try{
  await navigator.clipboard.writeText(field.value);
  $('copy-status').textContent='Текст скопирован.';
 }catch{
  field.focus();field.select();field.setSelectionRange(0,field.value.length);
  $('copy-status').textContent='Выбери «Скопировать» в меню выделенного текста.';
 }
});
$('import-btn').addEventListener('click',()=>$('import-file').click());
$('import-file').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>100000)throw Error('Файл слишком большой.');const next=M.validate(JSON.parse(await f.text()));
 const names=next.habits.map(h=>normalized(h.name));
 if(new Set(names).size!==names.length)throw Error('В файле повторяются названия привычек. Переименуй повторы в копии файла и попробуй снова.');
 askInside($('import-btn'),'Восстановить данные?','Привычки, отметки и тема из файла заменят текущие данные.','Восстановить',()=>{commit(next,{restore:true});themeButtons();$('settings-msg').textContent=storageOk?'Данные восстановлены.':'Данные открыты, но сохранить их на этом устройстве не удалось.'});}catch(e){$('settings-msg').textContent='Не удалось восстановить: '+e.message}});
const storyMax=5;let storyRevision=0;
function updateStorySelection(){
 const boxes=[...$('story-selection').querySelectorAll('input[type=checkbox]')],n=boxes.filter(b=>b.checked).length;
 for(const b of boxes)b.disabled=n>=storyMax&&!b.checked;
 $('story-msg').textContent=n===storyMax?'Выбрано 5 из 5. Чтобы выбрать другую, сними одну отметку.':n?'Выбрано '+n+' из 5.':'';
}
$('story-btn').addEventListener('click',()=>{
 storyRevision++;const sel=$('story-selection');sel.replaceChildren();
 for(const h of state.habits){const label=el('label');const cb=el('input');cb.type='checkbox';cb.value=h.id;cb.addEventListener('change',()=>{storyRevision++;updateStorySelection();$('story-output').hidden=true});label.append(cb,el('span','',h.name));sel.append(label)}
 $('story-output').hidden=true;$('story-msg').textContent='';$('story-summary').checked=true;$('story-counts').checked=true;$('story-dialog').showModal()
});
for(const id of ['story-summary','story-counts'])$(id).addEventListener('change',()=>{storyRevision++;$('story-output').hidden=true;updateStorySelection()});
const ST_W=1080,ST_H=1920;
function rounded(g,x,y,w,h,r,fill){if(w<=0||h<=0)return;g.fillStyle=fill;g.beginPath();r=Math.max(0,Math.min(w/2,h/2,r));if(g.roundRect)g.roundRect(x,y,w,h,r);else{g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r)}g.closePath();g.fill()}
function storyFont(g,size,weight=400,family='Manrope'){g.font=(family==='Nastya Signature'?'italic ':'')+weight+' '+size+'px "'+family+'", '+(family==='Nastya Signature'?'Georgia, serif':'Arial, sans-serif')}
function textAt(g,message,x,y,size,color,weight=400,align='left',family='Manrope'){
 storyFont(g,size,weight,family);g.fillStyle=color;g.textAlign=align;g.textBaseline='top';g.fillText(message,x,y);g.textAlign='left';
}
function splitStoryLines(g,message,maxWidth){
 const words=message.trim().split(/\s+/u),lines=[];let line='';
 const graphemes=s=>typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('ru',{granularity:'grapheme'}).segment(s)].map(a=>a.segment):Array.from(s);
 for(const word of words){
  const joined=line?line+' '+word:word;
  if(g.measureText(joined).width<=maxWidth){line=joined;continue}
  if(line){lines.push(line);line=''}
  if(g.measureText(word).width<=maxWidth){line=word;continue}
  for(const ch of graphemes(word)){
   if(line&&g.measureText(line+ch).width>maxWidth){lines.push(line);line=''}
   line+=ch;
  }
 }
 if(line)lines.push(line);return lines;
}
function fitStoryName(g,name,maxW,maxH,initial){
 for(let font=initial;font>=14;font--){
  storyFont(g,font,700);
  const lines=splitStoryLines(g,name,maxW),lh=Math.ceil(font*1.12);
  if(lines.length*lh<=maxH&&lines.every(t=>g.measureText(t).width<=maxW))return {lines,font,lh};
 }
 const font=14,lh=16;
 storyFont(g,font,700);
 const lines=splitStoryLines(g,name,maxW).slice(0,Math.floor(maxH/lh));
 if(lines.length){
  const i=lines.length-1,chars=Array.from(lines[i]);
  while(chars.length&&g.measureText(chars.join('')+'…').width>maxW)chars.pop();
  lines[i]=chars.join('')+'…';
 }
 return {lines,font,lh};
}
function ringArc(g,cx,cy,r,progress,p,weight){
 g.strokeStyle=p.track;g.lineWidth=weight;g.lineCap='round';g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.stroke();
 if(progress>0){g.strokeStyle=p.fill;g.beginPath();g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+2*Math.PI*progress/100);g.stroke()}
}
function drawStoryPhoto(g,img,p){
 // Smaller lower-right image, unobtrusive shadows, seamless feathering.
 const layer=el('canvas');layer.width=ST_W;layer.height=ST_H;const l=layer.getContext('2d');
 const h=1160,w=h*img.naturalWidth/img.naturalHeight,x=ST_W-w+245,y=ST_H-h+75;
 l.drawImage(img,x,y,w,h);l.globalCompositeOperation='destination-in';
 let grad=l.createLinearGradient(655,0,940,0);grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(0,0,0,1)');l.fillStyle=grad;l.fillRect(0,0,ST_W,ST_H);
 grad=l.createLinearGradient(0,y,0,y+360);grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(0,0,0,1)');l.fillStyle=grad;l.fillRect(0,0,ST_W,ST_H);
 grad=l.createLinearGradient(0,ST_H-255,0,ST_H);grad.addColorStop(0,'rgba(0,0,0,1)');grad.addColorStop(1,'rgba(0,0,0,.2)');l.fillStyle=grad;l.fillRect(0,0,ST_W,ST_H);
 g.fillStyle=p.bg;g.fillRect(0,0,ST_W,ST_H);g.globalAlpha=.96;g.drawImage(layer,0,0);g.globalAlpha=1;
}
const storyPhotos=new Map();
async function storyAssets(theme){
 if(document.fonts){
  await Promise.all([document.fonts.load('400 40px "Manrope"'),document.fonts.load('700 40px "Manrope"'),document.fonts.load('italic 400 40px "Nastya Signature"')]);
  await document.fonts.ready;
 }
 if(!storyPhotos.has(theme))storyPhotos.set(theme,new Promise((resolve,reject)=>{const src=new Image();src.onload=()=>resolve(src);src.onerror=()=>{storyPhotos.delete(theme);reject(Error('Не удалось загрузить оформление. Открой приложение ещё раз.'))};src.src='./assets/'+palettes[theme].photo+'.webp'}));
 return storyPhotos.get(theme);
}
function storyCanvas(habits,theme,{showSummary=true,showCounts=true}={},img){
 if(!habits.length||habits.length>storyMax)throw Error('Выбери от одной до пяти привычек.');
 const colors=palettes[theme],c=el('canvas');c.width=ST_W;c.height=ST_H;const g=c.getContext('2d'),p=M.progress({habits});
 drawStoryPhoto(g,img,colors);
 const lastMarked=Math.max(0,...habits.flatMap(h=>h.days));const label=new Date().getFullYear()<2027?'Мои планы на январь':lastMarked<=day?'На '+day+' января':'Мои отметки';
 textAt(g,label,94,261,27,colors.accent,700);
 textAt(g,'2027',985,261,28,colors.ink,700,'right');
 g.fillStyle=colors.line;g.fillRect(94,314,891,1.5);
 textAt(g,'Мой',94,338,101,colors.ink);
 textAt(g,'январь',94,433,133,colors.accent,400,'left','Nastya Signature');
 textAt(g,'Мой трекер привычек',96,579,29,colors.muted);
 let rowTop=690;
 if(showSummary){
  ringArc(g,238,758,131,p.percent,colors,17);
  if(showCounts){textAt(g,p.percent+'%',238,705,85,colors.ink,700,'center');textAt(g,'выполнено',238,807,25,colors.muted,400,'center')}
  else{textAt(g,'Мой',238,715,44,colors.ink,700,'center');textAt(g,'прогресс',238,773,31,colors.muted,400,'center')}
  textAt(g,'Прогресс января',430,674,32,colors.ink,700);
  if(showCounts){
   textAt(g,p.achieved+' из '+p.target+' выполнений',430,730,29,colors.muted);
   textAt(g,'по целям',430,768,29,colors.muted);
   textAt(g,'Цели достигнуты: '+p.goals+' из '+p.count,430,824,27,colors.accent,700);
  }else{textAt(g,'Мои привычки',430,736,31,colors.muted)}
  g.fillStyle=colors.line;g.fillRect(94,941,891,1.5);rowTop=965;
 }
 const count=habits.length,end=1498,room=end-rowTop;
 const step=Math.min(260,Math.floor(room/count)),start=rowTop+(room-step*count)*.36;
 for(let i=0;i<count;i++){
  const h=habits[i],yy=Math.round(start+i*step),pct=Math.min(100,Math.round(h.days.length*100/h.target)),extra=Math.max(0,h.days.length-h.target);
  const radius=count<=2?39:27,cx=99+radius,cy=yy+radius+6;ringArc(g,cx,cy,radius,pct,colors,count<=2?7:5);
  if(pct===100){g.strokeStyle=colors.accent;g.lineWidth=4;g.beginPath();g.moveTo(cx-10,cy);g.lineTo(cx-2,cy+8);g.lineTo(cx+12,cy-8);g.stroke()}
  const maxW=count<=2?495:535,nameX=count<=2?202:176,nameY=yy+2,metaRoom=showCounts?32:8;
  const fitted=fitStoryName(g,h.name,maxW,step-metaRoom-12,count===1?52:count<=3?41:34);
  for(let n=0;n<fitted.lines.length;n++)textAt(g,fitted.lines[n],nameX,nameY+n*fitted.lh,fitted.font,colors.ink,700);
  if(showCounts){
   const metaY=Math.min(yy+step-34,nameY+fitted.lines.length*fitted.lh+(count<4?14:5));
   const countText=Math.min(h.days.length,h.target)+' из '+h.target+' дней'+(extra?'  ·  +'+extra:'');
   textAt(g,countText,nameX,metaY,count<4?30:24,colors.muted);
   textAt(g,pct+'%',700,metaY-1,count<4?33:28,colors.accent,700,'right');
  }
  if(i<count-1){g.fillStyle=colors.line;g.fillRect(nameX,yy+step-6,710-nameX,1)}
 }
 textAt(g,'by nastya.',95,1540,51,colors.signature,400,'left','Nastya Signature');
 textAt(g,'@simplynastia',95,1611,27,colors.accent);
 return c;
}
$('create-story').addEventListener('click',async()=>{
 const revision=++storyRevision,ids=[...$('story-selection').querySelectorAll('input:checked')].map(e=>e.value),habits=state.habits.filter(h=>ids.includes(h.id));
 if(!habits.length||habits.length>storyMax){$('story-msg').textContent='Выбери от одной до пяти привычек.';return}
 $('create-story').disabled=true;$('story-output').hidden=true;$('story-msg').textContent='Готовим карточку…';
 try{
  const theme=state.theme,opts={showSummary:$('story-summary').checked,showCounts:$('story-counts').checked},img=await storyAssets(theme);
  const c=storyCanvas(habits,theme,opts,img),blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error('Изображение не удалось создать.');if(revision!==storyRevision||!$('story-dialog').open)return;
  if(lastStory)URL.revokeObjectURL(lastStory.url);lastStory={blob,url:URL.createObjectURL(blob)};$('story-image').src=lastStory.url;$('story-output').hidden=false;$('story-msg').textContent='Карточка содержит только выбранные привычки.';
 }catch(e){$('story-msg').textContent='Не удалось создать карточку: '+e.message}finally{$('create-story').disabled=false}
});
$('save-story').addEventListener('click',()=>{if(lastStory)saveBlob(lastStory.blob,'moi-yanvar-2027-itogi.png')});
function refreshAtMidnight(){
 const now=new Date(),next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
 setTimeout(()=>{lastLocalDate=new Date().toDateString();if(autoDay)day=M.today();render();refreshAtMidnight()},next-now+100);
}
refreshAtMidnight();
// On a new day, return to today only when the viewer has not manually selected another date.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){const now=new Date().toDateString();if(now!==lastLocalDate){lastLocalDate=now;if(autoDay)day=M.today();render()}}});
window.addEventListener('storage',e=>{try{
 if(e.storageArea!==localStorage||(e.key!==null&&e.key!==M.key))return;
 state=M.load(localStorage);
 readError=false;storageOk=true;$('storage-warning').hidden=true;
 if(!state.habits.length&&$('habit-dialog').open)$('habit-dialog').close();
 render();
 }catch{
 readError=true;storageOk=false;
 $('storage-warning').textContent='Не удалось прочитать изменения. Сохрани резервную копию перед восстановлением.';
 $('storage-warning').hidden=false;
 }});
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).catch(()=>{});
render();
