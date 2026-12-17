(function(){
  var html=document.documentElement, st={g:function(k){try{return localStorage.getItem(k)}catch(e){return null}},s:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||st.g('motion')==='off';
  if(reduced) html.classList.add('reduced');
  var t=document.querySelector('.toggle');
  if(t){var sync=function(){var off=html.classList.contains('reduced');t.textContent=off?'Motion off':'Pause motion';t.setAttribute('aria-pressed',off?'true':'false')};sync();
    t.addEventListener('click',function(){var off=!html.classList.contains('reduced');html.classList.toggle('reduced',off);st.s('motion',off?'off':'on');sync();measure();apply()});}

  /* clock + kitchen state */
  var clocks=document.querySelectorAll('[data-clock]');
  var fmt=function(){return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date())};
  var tick=function(){
    var s=fmt(); clocks.forEach(function(n){n.textContent=s});
    var parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
    var hh=0,mm=0;parts.forEach(function(x){if(x.type==='hour')hh=+x.value;if(x.type==='minute')mm=+x.value});
    var m=hh*60+mm, open=(m>=660&&m<780);
    document.querySelectorAll('[data-state]').forEach(function(n){n.textContent=open?'Open now':(m<660?'Opens at eleven':'Closed for today')});
    document.querySelectorAll('[data-open]').forEach(function(n){n.textContent=open?'Open now':'Closed'});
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

  /* disc cursor: transform only, idles when the pointer stops */
  var d=document.querySelector('.disc'), moved=false;
  if(d&&matchMedia('(hover:hover)').matches){
    var cx=innerWidth/2,cy=innerHeight/2,tx=cx,ty=cy;
    addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;moved=true},{passive:true});
    (function loop(){
      if(moved){cx+=(tx-cx)*.18;cy+=(ty-cy)*.18;d.style.transform='translate3d('+cx+'px,'+cy+'px,0) translate(-50%,-50%)';
        if(Math.abs(tx-cx)<.4&&Math.abs(ty-cy)<.4)moved=false;}
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('[data-cursor],a').forEach(function(el){
      var lab=el.getAttribute('data-cursor')||'';
      el.addEventListener('pointerenter',function(){d.classList.add('on');d.querySelector('span').textContent=lab});
      el.addEventListener('pointerleave',function(){d.classList.remove('on')});
    });
  }

  /* cached layout */
  var clock=document.querySelector('.clock'), plates=[], day=null, nums=[];
  var rules=[],drifts=[],spins=[];
  function measure(){
    plates=[].slice.call(document.querySelectorAll('.plate')).map(function(pl){
      var fig=pl.querySelector('figure');
      return {el:pl,fig:fig,top:pl.getBoundingClientRect().top+scrollY,h:pl.offsetHeight,dir:pl.dataset.dir==='r'?-1:1};
    });
    var track=document.querySelector('.day__track'), wrap=document.querySelector('.day');
    if(track&&wrap){
      var max=Math.max(0,track.scrollWidth-innerWidth);
      day={track:track,top:wrap.getBoundingClientRect().top+scrollY,h:wrap.offsetHeight,max:max};
    }
    nums=[].slice.call(document.querySelectorAll('[data-num]')).map(function(el){
      var box=el.parentElement; return {el:box,top:box.getBoundingClientRect().top+scrollY};
    });

    rules=[].slice.call(document.querySelectorAll('[data-rule]')).map(function(el){
      var r=el.getBoundingClientRect();return {el:el,top:r.top+scrollY};});
    drifts=[].slice.call(document.querySelectorAll('[data-drift]')).map(function(el){
      var r=el.getBoundingClientRect();return {el:el,top:r.top+scrollY,h:el.offsetHeight,d:parseFloat(el.getAttribute('data-drift'))||0.1};});
    spins=[].slice.call(document.querySelectorAll('[data-spin]')).map(function(el){
      var r=el.getBoundingClientRect();return {el:el,top:r.top+scrollY,h:el.offsetHeight,a:parseFloat(el.getAttribute('data-spin'))||6};});
  }
  function apply(){
    var vh=innerHeight, y=scrollY, off=html.classList.contains('reduced')?0:1;
    if(clock){var p=Math.min(1,Math.max(0,y/vh));
      clock.style.transform='scale('+(1-p*0.1*off)+') translate3d(0,'+(-p*50*off)+'px,0)';
      clock.style.opacity=html.classList.contains('reduced')?1:(1-p*0.5);}
    for(var i=0;i<plates.length;i++){var pl=plates[i], pr=Math.min(1,Math.max(0,1-(pl.top-y+pl.h*0.5-vh*0.15)/vh));
      pl.el.style.transform='translate3d('+(pl.dir*(1-pr)*42*off)+'px,0,0)';
      pl.fig.style.transform='rotate('+((1-pr)*34*off)+'deg) scale('+(0.88+pr*0.12*off)+')';}
    if(day){var pr2=Math.min(1,Math.max(0,(vh-(day.top-y))/(vh+day.h)));
      day.track.style.transform='translate3d('+(-pr2*day.max*off)+'px,0,0)';}
    for(var j=0;j<nums.length;j++){var f=nums[j], pr3=Math.min(1,Math.max(0,(vh-(f.top-y))/(vh*0.8)));
      f.el.style.transform='translate3d(0,'+((1-pr3)*28*off)+'px,0)';
      f.el.style.opacity=html.classList.contains('reduced')?1:(0.3+pr3*0.7);}

    for(var q1=0;q1<rules.length;q1++){var ru=rules[q1];
      if(html.classList.contains('reduced')){ru.el.style.transform='none';continue;}
      var pq=Math.min(1,Math.max(0,(vh-(ru.top-y))/(vh*0.55)));
      ru.el.style.transform='scaleX('+(0.06+pq*0.94).toFixed(3)+')';}
    for(var q2=0;q2<drifts.length;q2++){var dr=drifts[q2], pd=(y+vh-dr.top)/(vh+dr.h);
      dr.el.style.transform='translate3d(0,'+((0.5-pd)*dr.d*240*off).toFixed(2)+'px,0)';}
    for(var q3=0;q3<spins.length;q3++){var sp=spins[q3], ps=(y+vh-sp.top)/(vh+sp.h);
      sp.el.style.transform='rotate('+((0.5-ps)*sp.a*off).toFixed(2)+'deg)';}
  }
  var raf=false;
  addEventListener('scroll',function(){if(!raf){raf=true;requestAnimationFrame(function(){apply();raf=false})}},{passive:true});
  var rt=null;
  addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){measure();apply()},150)});
  measure(); apply();
  addEventListener('load',function(){measure();apply()});
  document.querySelectorAll('[data-year]').forEach(function(n){n.textContent=new Date().getFullYear()});
})();
