/* Contact: a project brief or a quick question. Either way it writes the letter, and nothing leaves the page until the visitor sends it. */
import {D,R,$,$$,RM,mqFine,t,EN,store,toast,copyText,seen} from './core.js';
import {eye} from './eye.js';
import {drawPatch} from './patch.js';

const PHONE='9647705343096',KEY='se-brief';
const form=$('#brief'),fName=$('#f-name'),fField=$('#f-field'),fDesc=$('#f-desc'),fBud=$('#f-budget'),fQ=$('#f-q'),boxes=$$('input[name=svc]'),modes=$$('input[name=mode]'),wa=$('#wa'),cp=$('#cp'),hint=$('#hint'),body=$('#lt-body'),sub=$('#lt-sub'),letter=$('.letter'),fields=[fName,fField,fDesc,fBud,fQ];
const modeOf=()=>(modes.find(m=>m.checked)||{value:'project'}).value;
const tidy=s=>s.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,' ').trim();

function compose(){
  const m=modeOf(),name=tidy(fName.value);
  if(m==='question'){
    const q=tidy(fQ.value),lines=t(['هلا SPACE EYE،','عندي سؤال:','',q||'…'],['Hello SPACE EYE,','I have a question:','',q||'…']);
    if(name)lines.push('',t('الاسم: ','Name: ')+name);
    return{m,text:lines.join('\n'),name,q};
  }
  const field=tidy(fField.value),svc=boxes.filter(b=>b.checked),desc=tidy(fDesc.value),bud=tidy(fBud.value);
  const lines=[t('هلا SPACE EYE،','Hello SPACE EYE,'),t('أريد أبدأ مشروع ويّاكم.','I would like to start a project with you.'),'',t('اسم المشروع: ','Project name: ')+(name||'…'),t('مجال العمل: ','Field of work: ')+(field||'…'),t('أحتاج: ','I need: ')+(svc.length?svc.map(b=>b.value).join(t('، ',', ')):'…')];
  if(desc)lines.push('',t('التفاصيل: ','Details: ')+desc);
  if(bud)lines.push(t('الميزانية التقريبية: ','Approximate budget: ')+bud);
  return{m,text:lines.join('\n'),name,svc,desc};
}
/* the draft lives in this tab only, and goes when the tab is closed */
const save=()=>store.set(KEY,JSON.stringify({m:modeOf(),v:fields.map(f=>f.value),s:boxes.filter(b=>b.checked).map(b=>b.dataset.k)}));
function render(){
  const c=compose();
  body.textContent=c.text;
  wa.href='https://wa.me/'+PHONE+'?text='+encodeURIComponent(c.text);
  form.classList.toggle('has',fields.some(f=>f.value)||boxes.some(b=>b.checked));
  paint();
  return c;
}
function setMode(v){
  modes.forEach(m=>{m.checked=m.value===v;});
  form.dataset.mode=v;
  sub.textContent=t('الموضوع: ','Subject: ')+(v==='question'?t('سؤال سريع','Quick question'):t('طلب مشروع جديد','New project request'));
  hint.textContent='';render();
}

/* ---------- the patch ---------- */
const cv=$('#mp-c'),dl=$('#mp-dl'),sh=$('#mp-sh');
const today=()=>{try{return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Baghdad',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date()).replace(/\//g,'.');}catch(e){return'';}};
const spec=()=>({name:tidy(fName.value).slice(0,60),keys:boxes.filter(b=>b.checked).map(b=>b.dataset.k),date:today()});
let pend=0;
function paint(){if(!cv||pend)return;pend=requestAnimationFrame(()=>{pend=0;drawPatch(cv,spec());});}
if(cv&&D.fonts)Promise.all([D.fonts.load('800 80px Kufam','مشروع'),D.fonts.load('700 80px "Space Grotesk"','A'),D.fonts.load('500 37px "Space Grotesk"','A')]).then(paint,paint);
const picture=()=>new Promise((ok,no)=>{const big=D.createElement('canvas');big.width=big.height=1080;drawPatch(big,spec());big.toBlob(b=>b?ok(new File([b],'space-eye-patch.png',{type:'image/png'})):no(),'image/png');});
if(cv){
  if(R.hasAttribute('data-ix'))$('.mp-a').hidden=true;       /* a sandboxed copy cannot download or share */
  dl.addEventListener('click',async()=>{
    try{const f=await picture(),u=URL.createObjectURL(f),a=D.createElement('a');a.href=u;a.download=f.name;D.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast(t('نزلت الشارة عندك','Patch saved to your device'));}
    catch(e){toast(t('ما قدرنا نسوّي الصورة بهذا المتصفح.','This browser could not make the picture.'));}
  });
  try{if(navigator.canShare&&navigator.canShare({files:[new File([new Uint8Array(1)],'a.png',{type:'image/png'})]}))sh.hidden=false;}catch(e){}
  sh.addEventListener('click',async()=>{try{await navigator.share({files:[await picture()]});}catch(e){if(e&&e.name!=='AbortError')toast(t('ما قدرنا نفتح المشاركة. نزّلها وأرسلها.','Sharing did not open. Save it and send it.'));}});
}

/* ---------- the form ---------- */
{
  let s=null;try{s=JSON.parse(store.get(KEY)||'null');}catch(e){}
  if(s&&Array.isArray(s.v)){fields.forEach((f,i)=>{f.value=String(s.v[i]||'').slice(0,f.maxLength>0?f.maxLength:600);});boxes.forEach(b=>{b.checked=(s.s||[]).includes(b.dataset.k);});if(s.m==='question')modes.forEach(m=>{m.checked=m.value==='question';});}
  modes.forEach(m=>m.addEventListener('change',()=>{if(m.checked){setMode(m.value);save();}}));
  form.addEventListener('input',e=>{if(e.target.name==='mode')return;render();save();hint.textContent='';left(e.target);if(eye)eye.push();});
  form.addEventListener('submit',e=>e.preventDefault());
  /* a quiet count, only when the room is running out */
  const left=f=>{const n=f.maxLength>0?f.maxLength-f.value.length:99;if(n<=20)hint.textContent=n>0?t('باقي '+n+' حرف','Characters left: '+n):t('وصلت لآخر الحد المسموح.','You have reached the limit.');};
  const need=c=>{
    const ask=(msg,el)=>{hint.textContent=msg;el.setAttribute('aria-invalid','true');el.addEventListener('input',()=>el.removeAttribute('aria-invalid'),{once:true});el.focus();return true;};
    if(c.m==='question')return c.q?false:ask(t('اكتب سؤالك أولاً، حتى نعرف شلون نساعدك.','Write your question first, so we know how to help.'),fQ);
    if(!c.name)return ask(t('اكتب اسم المشروع أو العلامة، حتى نعرف منو إنت.','Write the project or brand name, so we know who you are.'),fName);
    if(!c.svc.length&&!c.desc)return ask(t('اختار شنو تحتاج، أو اكتب وصف قصير.','Choose what you need, or write a short description.'),boxes[0]);
    return false;
  };
  const launch=()=>{if(RM)return;letter.classList.remove('sent');void letter.offsetWidth;letter.classList.add('sent');};
  letter.addEventListener('animationend',e=>{if(e.animationName==='launch')letter.classList.remove('sent');});
  wa.addEventListener('click',e=>{const c=render();if(need(c)){e.preventDefault();return;}launch();hint.textContent=t('انفتح واتساب برسالتك. إذا ما انفتح، انسخ الرسالة وأرسلها على الرقم.','WhatsApp opened with your message. If it did not open, copy the message and send it to the number.');});
  cp.addEventListener('click',async()=>{const c=render();if(need(c))return;if(await copyText(c.text,t('انسخت الرسالة','Message copied'))){launch();hint.textContent=t('انسخت. افتح @space.e.g بإنستغرام والصقها بالرسائل.','Copied. Open @space.e.g on Instagram and paste it into a message.');}});
  $('#wipe').addEventListener('click',()=>{fields.forEach(f=>{f.value='';f.removeAttribute('aria-invalid');});boxes.forEach(b=>{b.checked=false;});store.del(KEY);render();hint.textContent=t('انمسحت الكتابة.','Everything you wrote is cleared.');fName.focus({preventScroll:true});});

  /* what brought the visitor here: a service, a product, or the idea typed in the footer */
  const come=()=>{
    const h=location.hash,m=/^#need-([a-z]+)$/.exec(h);let to=null;
    if(m&&boxes.some(b=>b.dataset.k===m[1])){setMode('project');boxes.forEach(b=>{if(b.dataset.k===m[1])b.checked=true;});to=fName;}
    else if(h==='#ask-app'){setMode('question');if(!fQ.value.trim())fQ.value=t('أريد أعرف تفاصيل اشتراك تطبيق متابعة الطلاب.','I would like to know the subscription details for the student tracking app.');to=fQ;}
    const idea=store.get('se-idea');if(idea){store.del('se-idea');setMode('project');fDesc.value=idea.slice(0,fDesc.maxLength);to=fName;}
    render();save();
    if(to){form.scrollIntoView({block:'start',behavior:'auto'});if(mqFine.matches)setTimeout(()=>to.focus({preventScroll:true}),700);}
  };
  setMode(modeOf());come();addEventListener('hashchange',come);
}
try{$('#lt-date').textContent=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Baghdad',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).replace(/-/g,' / ');}catch(e){}
/* the eye reads along with whoever is writing */
if(eye&&!RM){
  form.addEventListener('focusin',e=>{const b=e.target.getBoundingClientRect();eye.look(b.left+b.width/2,b.top+b.height/2);});
  form.addEventListener('focusout',()=>eye.rest());
}
