/* Runs before the first paint. Keep it small: it blocks rendering. */
(function(){
  var d=document.documentElement,has=Object.prototype.hasOwnProperty;
  d.classList.add('js');

  /* Links from the single-page version (/#identity, /#faq …) go to the page that holds them now. */
  if(d.getAttribute('data-r')==='home'&&location.hash.length>1){
    var to={services:['services'],identity:['identity'],booklets:['booklets'],reels:['reels'],editing:['editing'],photo:['photo'],digital:['digital'],
      studio:['studio'],products:['products'],contact:['contact'],process:['services','process'],faq:['contact','faq'],brief:['contact','brief'],
      motion:['reels','motion'],work:['reels','work'],sites:['digital','sites']},h='';
    try{h=decodeURIComponent(location.hash.slice(1));}catch(e){}
    if(has.call(to,h)){location.replace(to[h][0]+'/'+(d.getAttribute('data-ix')||'')+(to[h][1]?'#'+to[h][1]:''));return;}
  }

  /* Arriving through the blink: the page starts with the eye closed. */
  try{
    var t=+sessionStorage.getItem('se-blink');sessionStorage.removeItem('se-blink');
    if(t&&Date.now()-t<9000&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('arrive');
  }catch(e){}

  /* Real refraction in backdrop-filter works in Chromium only. */
  try{var b=(navigator.userAgentData&&navigator.userAgentData.brands)||[];for(var i=0;i<b.length;i++)if(b[i].brand==='Chromium'){d.classList.add('lens-ok');break;}}catch(e){}

  /* Someone moving by keyboard does not wait for the opening. */
  addEventListener('keydown',function k(e){if(e.key==='Tab'){d.classList.add('kbd');removeEventListener('keydown',k);}});

  /* If the main script never arrives, show everything anyway. */
  setTimeout(function(){d.classList.add('ready');d.classList.remove('arrive');var v=document.querySelector('.view');if(v)v.classList.add('in');},3200);
  setTimeout(function(){if(!d.hasAttribute('data-intro'))d.classList.add('awake','drawn');},5200);

  /* One script lost on a weak connection stops every motion on the page. Load the page once more, by itself, and only once. */
  addEventListener('error',function(e){
    var s=e.target;if(!s||s.tagName!=='SCRIPT'||d.hasAttribute('data-ix')||navigator.onLine===false)return;
    try{
      var k='se-again',n=+sessionStorage.getItem(k)||0;if(Date.now()-n<60000)return;
      sessionStorage.setItem(k,String(Date.now()));if(+sessionStorage.getItem(k))setTimeout(function(){location.reload();},700);
    }catch(x){}
  },true);
})();
