(function(){
"use strict";
function q(s,r){return (r||document).querySelector(s)}
function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function n(v){var x=parseFloat(v);return isFinite(x)?x:NaN}
function fmt(x){return Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g,",")}
var ACT={"1.2":"little or no exercise","1.375":"light exercise 1-3 days a week","1.55":"moderate exercise 3-5 days a week","1.725":"hard exercise 6-7 days a week","1.9":"very hard exercise or a physical job"};

function body(f){
  var metric=f.elements.units.value==="metric";
  var sex=f.elements.sex.value;
  var age=n(f.elements.age.value);
  var wt=n(f.elements.weight.value);
  var kg=metric?wt:wt*0.45359237;
  var cm;
  if(metric){cm=n(f.elements.cm.value)}else{cm=(n(f.elements.ft.value)*12+(n(f.elements.inch.value)||0))*2.54}
  if(!(age>=15&&age<=100)||!(kg>=30&&kg<=350)||!(cm>=120&&cm<=250)){return null}
  var bmr=10*kg+6.25*cm-5*age+(sex==="m"?5:-161);
  var mult=n(f.elements.activity.value);
  return {bmr:bmr,tdee:bmr*mult,kg:kg,lb:kg/0.45359237,sex:sex,metric:metric,cm:cm};
}
function unitsToggle(f){
  var u=f.elements.units;
  function apply(){
    var m=u.value==="metric";
    qa(".imp",f).forEach(function(e){e.hidden=m});
    qa(".met",f).forEach(function(e){e.hidden=!m});
    qa(".wlabel",f).forEach(function(e){e.textContent=m?"kg":"lb"});
  }
  u.addEventListener("change",apply);apply();
}
function err(out,msg){out.innerHTML='<p class="err">'+msg+'</p>'}
var BADINPUT="Please enter your age (15-100), height and weight to get an estimate.";
function floorNote(sex,cal){
  var fl=sex==="m"?1500:1200;
  return cal<fl?'<p class="warn">That target is below '+fmt(fl)+' calories a day, a level generally used only with medical supervision. Pick a slower rate or talk to a healthcare professional.</p>':'';
}
function cta(){return '<p class="calc-cta">Want to log what you eat? <a href="https://apps.apple.com/us/app/grobe-ai-calorie-counter/id6759366519" rel="noopener">Snap your meals with Grobe</a>.</p>'}

var calcs={
tdee:function(f,out){
  var b=body(f);if(!b){return err(out,BADINPUT)}
  var t=b.tdee;
  out.innerHTML='<div class="res"><div><b>'+fmt(b.bmr)+'</b><span>BMR (calories at rest)</span></div><div><b>'+fmt(t)+'</b><span>TDEE (maintain weight)</span></div></div>'+
  '<table class="t"><thead><tr><th>Goal</th><th>Calories a day</th></tr></thead><tbody>'+
  '<tr><td>Maintain weight</td><td>'+fmt(t)+'</td></tr>'+
  '<tr><td>Lose about 0.5 lb (0.25 kg) a week</td><td>'+fmt(t-250)+'</td></tr>'+
  '<tr><td>Lose about 1 lb (0.5 kg) a week</td><td>'+fmt(t-500)+'</td></tr>'+
  '<tr><td>Gain slowly (about +250)</td><td>'+fmt(t+250)+'</td></tr></tbody></table>'+
  floorNote(b.sex,t-500)+
  '<p class="note">Estimate only (Mifflin-St Jeor equation x activity level: '+ACT[f.elements.activity.value]+'). Real needs vary by person.</p>'+cta();
},
deficit:function(f,out){
  var b=body(f);if(!b){return err(out,BADINPUT)}
  var rate=n(f.elements.rate.value);
  var def=rate*3500/7;
  var target=b.tdee-def;
  var h='<div class="res"><div><b>'+fmt(b.tdee)+'</b><span>maintenance (TDEE)</span></div><div><b>'+fmt(target)+'</b><span>daily target</span></div><div><b>'+fmt(def)+'</b><span>daily deficit</span></div></div>';
  var gw=n(f.elements.goal.value);
  if(gw>0){
    var glb=f.elements.units.value==="metric"?gw/0.45359237:gw;
    var diff=b.lb-glb;
    if(diff>0){var wk=diff/rate;h+='<p>Losing '+(Math.round(diff*10)/10)+' lb at '+rate+' lb a week would take roughly <b>'+Math.ceil(wk)+' weeks</b> if nothing else changed. In real life progress slows over time, so treat this as a rough guide.</p>'}
    else{h+='<p>Your goal weight is not below your current weight, so no weight-loss timeline is shown.</p>'}
  }
  h+=floorNote(b.sex,target)+'<p class="note">Uses the common rule of thumb of about 3,500 calories per pound. It is a rough approximation: the body adapts as weight drops, so real loss is usually slower than the math suggests.</p>'+cta();
  out.innerHTML=h;
},
macro:function(f,out){
  var own=n(f.elements.calories.value);var cal,sex=f.elements.sex.value;
  if(own>=800&&own<=8000){cal=own}
  else{var b=body(f);if(!b){return err(out,"Enter your own daily calories above, or fill in age, height and weight.")}
    var g=f.elements.goal.value;cal=b.tdee+(g==="lose"?-500:g==="gain"?250:0);sex=b.sex}
  var p=f.elements.preset.value.split("-").map(Number);
  var pg=cal*p[0]/100/4,cg=cal*p[1]/100/4,fg=cal*p[2]/100/9;
  out.innerHTML='<div class="res"><div><b>'+fmt(cal)+'</b><span>calories a day</span></div></div>'+
  '<table class="t"><thead><tr><th>Macro</th><th>Grams a day</th><th>Calories</th></tr></thead><tbody>'+
  '<tr><td>Protein ('+p[0]+'%)</td><td>'+fmt(pg)+' g</td><td>'+fmt(cal*p[0]/100)+'</td></tr>'+
  '<tr><td>Carbs ('+p[1]+'%)</td><td>'+fmt(cg)+' g</td><td>'+fmt(cal*p[1]/100)+'</td></tr>'+
  '<tr><td>Fat ('+p[2]+'%)</td><td>'+fmt(fg)+' g</td><td>'+fmt(cal*p[2]/100)+'</td></tr></tbody></table>'+
  floorNote(sex,cal)+'<p class="note">Protein and carbs are 4 calories per gram, fat is 9. Starting estimates only; adjust based on how you feel and how your weight trends over a few weeks.</p>'+cta();
},
protein:function(f,out){
  var w=n(f.elements.weight.value);if(!(w>=20&&w<=400)){return err(out,"Please enter your weight.")}
  var kg=f.elements.units.value==="metric"?w:w*0.45359237;
  var r=f.elements.level.value.split("-").map(Number);
  var lo=kg*r[0],hi=kg*r[1];
  var txt=lo===hi?'<b>'+fmt(lo)+' g</b>':'<b>'+fmt(lo)+' to '+fmt(hi)+' g</b>';
  out.innerHTML='<div class="res"><div>'+txt+'<span>protein a day</span></div></div>'+
  '<p>That is about '+fmt(lo/3)+(lo===hi?'':' to '+fmt(hi/3))+' g per meal if you eat three meals.</p>'+
  '<p class="note">Based on '+r[0]+(lo===hi?'':' to '+r[1])+' g per kg of body weight. People with kidney disease or other medical conditions should ask their doctor before changing protein intake.</p>'+cta();
},
chipotle:function(f,out){
  var c=0,p=0,items=[];
  qa("input[type=checkbox]:checked",f).forEach(function(e){c+=+e.dataset.cal;p+=+e.dataset.p;items.push(e.dataset.name)});
  if(!items.length){return err(out,"Tick at least one ingredient.")}
  out.innerHTML='<div class="res"><div><b>'+fmt(c)+'</b><span>calories</span></div><div><b>'+fmt(p)+' g</b><span>protein</span></div></div><p class="note">Sum of Chipotle\'s published values for one standard serving of each ingredient. Doubling a scoop or a generous hand adds more.</p>'+cta();
}
};

qa("form[data-calc]").forEach(function(f){
  var kind=f.getAttribute("data-calc");var out=q(".out",f);
  if(f.elements.units){unitsToggle(f)}
  f.addEventListener("submit",function(e){e.preventDefault();calcs[kind](f,out)});
  f.addEventListener("reset",function(){setTimeout(function(){out.innerHTML="";if(f.elements.units){unitsToggle(f)}},0)});
});
})();
