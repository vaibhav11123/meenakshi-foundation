(function(){
  var html=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  html.classList.add('js');
  var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  if(reduced||store.get('motion')==='off') html.classList.add('reduced');

  var t=document.querySelector('.mtoggle');
  if(t){var sync=function(){var off=html.classList.contains('reduced');t.setAttribute('aria-pressed',off?'true':'false');t.querySelector('span').textContent=off?'Motion off':'Pause motion';};sync();
    t.addEventListener('click',function(){var off=!html.classList.contains('reduced');html.classList.toggle('reduced',off);store.set('motion',off?'off':'on');sync();
      if(!off)document.querySelectorAll('.rv,.mask').forEach(function(n){n.classList.add('in')});});}

  /* Noida clock */
  var fmt=function(d){
    var p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false});
    return p.format(d);
  };
  var clocks=document.querySelectorAll('[data-clock]');
  var tick=function(){
    var now=new Date(), s=fmt(now);
    clocks.forEach(function(n){n.textContent=s});
    /* open state: kitchen 11:00-13:00 IST */
    var parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(now);
    var hh=0,mm=0;parts.forEach(function(p){if(p.type==='hour')hh=+p.value;if(p.type==='minute')mm=+p.value});
    var mins=hh*60+mm, open=(mins>=660&&mins<780);
    document.querySelectorAll('[data-open]').forEach(function(n){n.textContent=open?'Open now':'Closed now';var r=n.closest('.hours__r');if(r)r.classList.toggle('open',open);});
    document.querySelectorAll('[data-openhint]').forEach(function(n){
      if(open){n.textContent='The kitchen is open. The line is at C-154.'}
      else if(mins<660){var d=660-mins;n.textContent='The kitchen opens in '+(d>=60?Math.floor(d/60)+' h '+(d%60?d%60+' min':''):d+' min')+'.'}
      else{n.textContent='The kitchen has closed for today. It opens again at eleven.'}
    });
  };
  tick(); setInterval(tick,20000);

  /* arc of plates: parallax only */
  var arc=document.querySelector('.arc');
  if(arc&&!html.classList.contains('reduced')){
    var figs=[].slice.call(arc.querySelectorAll('figure')), raf=false;
    addEventListener('scroll',function(){
      if(raf)return; raf=true;
      requestAnimationFrame(function(){
        var y=scrollY*0.1;
        figs.forEach(function(f,i){f.style.transform='translateY('+(-y*(1+i*0.05))+'px)'});
        raf=false;
      });
    },{passive:true});
  }

  /* rings slow spin */
  var rings=document.querySelector('.rings g');
  if(rings&&!html.classList.contains('reduced')){
    var a=0;
    (function spin(){ if(html.classList.contains('reduced'))return; a=(a+0.03)%360; rings.setAttribute('transform','rotate('+a+' 400 400)'); requestAnimationFrame(spin); })();
  }

  /* reveals + counters */
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
  },{rootMargin:'0px 0px -10% 0px',threshold:.1}):null;
  document.querySelectorAll('.rv,.mask').forEach(function(n){io?io.observe(n):n.classList.add('in')});
  setTimeout(function(){document.querySelectorAll('.rv,.mask').forEach(function(n){n.classList.add('in')})},4000);

  var runCount=function(el){
    var target=parseFloat(el.dataset.count),pre=el.dataset.pre||'',suf=el.dataset.suf||'',t0=performance.now(),dur=1300;
    if(html.classList.contains('reduced')){el.textContent=pre+target.toLocaleString('en-IN')+suf;return}
    var step=function(now){var p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=pre+Math.round(target*e).toLocaleString('en-IN')+suf;if(p<1)requestAnimationFrame(step)};
    requestAnimationFrame(step);
  };
  var nums=document.querySelectorAll('[data-count]');
  if('IntersectionObserver' in window && nums.length){
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){runCount(e.target);io2.unobserve(e.target)}})},{threshold:.5});
    nums.forEach(function(n){io2.observe(n)});
    setTimeout(function(){nums.forEach(function(n){if(n.textContent==='0')runCount(n)})},4200);
  } else nums.forEach(runCount);

  /* day scrub progress + now marker */
  var track=document.querySelector('.day__track'), bar=document.querySelector('.day__bar i');
  if(track&&bar){
    var upd=function(){
      var max=track.scrollWidth-track.clientWidth;
      bar.style.setProperty('--p',(max>0?(track.scrollLeft/max)*100:100)+'%');
    };
    track.addEventListener('scroll',upd,{passive:true}); upd();
  }
  document.querySelectorAll('[data-year]').forEach(function(n){n.textContent=new Date().getFullYear()});
})();
