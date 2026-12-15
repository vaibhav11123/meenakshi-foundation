(function(){
  var html=document.documentElement, st={g:function(k){try{return localStorage.getItem(k)}catch(e){return null}},s:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||st.g('motion')==='off';
  if(reduced) html.classList.add('reduced');
  var t=document.querySelector('.toggle');
  if(t){var sync=function(){var off=html.classList.contains('reduced');t.textContent=off?'Motion off':'Pause motion';t.setAttribute('aria-pressed',off?'true':'false')};sync();
    t.addEventListener('click',function(){var off=!html.classList.contains('reduced');html.classList.toggle('reduced',off);st.s('motion',off?'off':'on');sync();apply()});}

  /* clock */
  var clocks=document.querySelectorAll('[data-clock]');
  var fmt=function(){return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date())};
  var tick=function(){
    var s=fmt();
    clocks.forEach(function(n){n.textContent=s});
    var p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
    var hh=0,mm=0;p.forEach(function(x){if(x.type==='hour')hh=+x.value;if(x.type==='minute')mm=+x.value});
    var m=hh*60+mm, open=(m>=660&&m<780);
    document.querySelectorAll('[data-state]').forEach(function(n){
      n.textContent=open?'Open now':(m<660?'Opens at eleven':'Closed for today');
    });
  };
  tick(); setInterval(tick,20000);

  /* word reveals */
  document.querySelectorAll('[data-split]').forEach(function(el){
    el.innerHTML=el.innerHTML.split(/(\s+)/).map(function(p){return /^\s+$/.test(p)?p:'<span class="w">'+p+'</span>'}).join('');
  });
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
      e.target.classList.add('in');e.target.querySelectorAll('.w').forEach(function(w,i){w.style.transitionDelay=(i*55)+'ms'});io.unobserve(e.target)}})},{threshold:.2});
    document.querySelectorAll('[data-split]').forEach(function(n){io.observe(n)});
    setTimeout(function(){document.querySelectorAll('[data-split]').forEach(function(n){n.classList.add('in')})},3500);
  } else document.querySelectorAll('[data-split]').forEach(function(n){n.classList.add('in')});

  /* disc cursor */
  var d=document.querySelector('.disc');
  if(d&&matchMedia('(hover:hover)').matches){
    var cx=innerWidth/2,cy=innerHeight/2,tx=cx,ty=cy;
    addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY});
    (function loop(){cx+=(tx-cx)*.14;cy+=(ty-cy)*.14;d.style.transform='translate('+cx+'px,'+cy+'px) translate(-50%,-50%)';requestAnimationFrame(loop)})();
    document.querySelectorAll('[data-cursor],a').forEach(function(el){
      var lab=el.getAttribute('data-cursor')||'';
      el.addEventListener('pointerenter',function(){d.classList.add('on');d.querySelector('span').textContent=lab});
      el.addEventListener('pointerleave',function(){d.classList.remove('on')});
    });
  }

  /* scroll engine: clock scale, plates slide+rotate, day offset scrub, numbers */
  var clock=document.querySelector('.clock'), plates=[].slice.call(document.querySelectorAll('.plate'));
  var day=document.querySelector('.day__track'), dayWrap=document.querySelector('.day');
  var nums=[].slice.call(document.querySelectorAll('[data-num]')), bg=document.querySelector('.hero__bg img');
  function apply(){
    var vh=innerHeight, y=scrollY, off=html.classList.contains('reduced')?0:1;
    if(clock){
      var p=Math.min(1,y/vh);
      clock.style.transform='scale('+(1-p*0.12*off)+') translateY('+(-p*60*off)+'px)';
      clock.style.opacity=html.classList.contains('reduced')?1:(1-p*0.55);
    }
    if(bg) bg.style.transform='scale('+(1.08+y*0.0004*off)+')';
    plates.forEach(function(pl){
      var r=pl.getBoundingClientRect(), fig=pl.querySelector('figure');
      var pr=Math.min(1,Math.max(0,1-(r.top+r.height*0.5-vh*0.15)/vh));
      var shift=(1-pr)*42*off, rot=(1-pr)*38*off;
      pl.style.transform='translateX('+(pl.dataset.dir==='r'?-shift:shift)+'px)';
      fig.style.transform='rotate('+rot+'deg) scale('+(0.86+pr*0.14*off)+')';
    });
    if(day&&dayWrap){
      var r2=dayWrap.getBoundingClientRect();
      var pr2=Math.min(1,Math.max(0,(vh-r2.top)/(vh+r2.height)));
      var max=Math.max(0,day.scrollWidth-innerWidth);
      day.style.transform='translateX('+(-pr2*max*off)+'px)';
    }
    nums.forEach(function(n){
      var r3=n.getBoundingClientRect(), pr3=Math.min(1,Math.max(0,(vh-r3.top)/(vh*0.8)));
      n.style.transform='translateY('+((1-pr3)*30*off)+'px)';
      n.style.opacity=html.classList.contains('reduced')?1:(0.3+pr3*0.7);
    });
  }
  var raf=false;
  addEventListener('scroll',function(){if(!raf){raf=true;requestAnimationFrame(function(){apply();raf=false})}},{passive:true});
  addEventListener('resize',apply);
  apply();
  document.querySelectorAll('[data-year]').forEach(function(n){n.textContent=new Date().getFullYear()});
})();
