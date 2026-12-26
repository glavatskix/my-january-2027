(function(root,factory){const M=factory();if(typeof module==='object'&&module.exports)module.exports=M;else root.January=M})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const themes=['cherry','rose','vanilla','sage'], key='my-january-2027:v1', max=10;
const blank=()=>({version:1,theme:'cherry',habits:[]});
function validate(x){
 if(!x||x.version!==1||!themes.includes(x.theme)||!Array.isArray(x.habits)||x.habits.length>max)throw Error('Неверный формат резервной копии.');
 const seen=new Set(), habits=x.habits.map(h=>{
  if(!h||typeof h.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(h.id)||seen.has(h.id)||typeof h.name!=='string'||!h.name.trim()||h.name.trim().length>60||!Number.isInteger(h.target)||h.target<1||h.target>31||!Array.isArray(h.days)||h.days.some(d=>!Number.isInteger(d)||d<1||d>31))throw Error('В файле есть некорректная привычка.');
  seen.add(h.id);return {id:h.id,name:h.name.trim(),target:h.target,days:[...new Set(h.days)].sort((a,b)=>a-b)};
 });return {version:1,theme:x.theme,habits};
}
function load(storage){const raw=storage.getItem(key);return raw===null?blank():validate(JSON.parse(raw));}
function save(storage,s){storage.setItem(key,JSON.stringify(validate(s)));}
function setHabit(s,id,name,target){name=String(name).trim();target=Number(target);if(!name||name.length>60||!Number.isInteger(target)||target<1||target>31)throw Error('Введи название и цель от 1 до 31.');
 const old=s.habits.find(h=>h.id===id);if(!old&&s.habits.length>=max)throw Error('Можно добавить не более десяти привычек.');
 return validate({...s,habits:old?s.habits.map(h=>h.id===id?{...h,name,target}:h):[...s.habits,{id,name,target,days:[]}]});
}
function remove(s,id){return validate({...s,habits:s.habits.filter(h=>h.id!==id)});}
function toggle(s,id,day){if(!Number.isInteger(day)||day<1||day>31||!s.habits.some(h=>h.id===id))throw Error('Нет такой даты или привычки.');return validate({...s,habits:s.habits.map(h=>h.id===id?{...h,days:h.days.includes(day)?h.days.filter(d=>d!==day):[...h.days,day]}:h)});}
function progress(s){const target=s.habits.reduce((a,h)=>a+h.target,0), actual=s.habits.reduce((a,h)=>a+h.days.length,0), achieved=s.habits.reduce((a,h)=>a+Math.min(h.target,h.days.length),0);return {target,actual,achieved,percent:target?Math.round(achieved*100/target):0,goals:s.habits.filter(h=>h.days.length>=h.target).length,count:s.habits.length};}
function today(d=new Date()){if(d.getFullYear()<2027)return 1;if(d.getFullYear()>2027||d.getMonth()>0)return 31;return d.getDate();}
function dayProgress(s,day){if(!Number.isInteger(day)||day<1||day>31)throw Error('Неверная дата.');const count=s.habits.length,done=s.habits.filter(h=>h.days.includes(day)).length;return {done,count,percent:count?Math.round(done*100/count):0};}
function dateStatus(d=new Date()){return d.getFullYear()<2027?'До начала января':d.getFullYear()>2027||d.getMonth()>0?'Итоги января':'Сегодня, '+d.getDate()+' января';}
return {themes,key,max,blank,validate,load,save,setHabit,remove,toggle,progress,dayProgress,today,dateStatus};
});
