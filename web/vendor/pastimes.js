// Two local, session-only activities. Pause the rally whenever the panel is hidden.
let activityState = {};
let detachActivities = () => {};
function unmountPastimes(keep) {
  detachActivities();
  detachActivities=()=>{};
  if(!keep) activityState={};
}
function mountPastimes(root,tr) {
  const cleanups=[];
  detachActivities=()=>cleanups.forEach(dispose=>dispose());
  function init(kind,scene) {
    const area=root.querySelector('[data-w="'+kind+'"]'),card=area.closest('section');
    card.classList.add('play-card');
    area.innerHTML=`<div class="pastime" tabindex="-1" role="group">
      <div class="mini-board ${kind}">${scene}</div>
      <div class="game-row"><output aria-live="polite"></output><div class="game-actions"><button type="button" data-action></button></div></div>
    </div>`;
    const game=area.firstElementChild,board=game.firstElementChild,button=game.querySelector('[data-action]');
    game.setAttribute('aria-label',card.querySelector('h4').textContent);
    const status=game.querySelector('output');
    function enter() {
      card.classList.add('playing');
      game.focus({preventScroll:true});
      const rect=game.getBoundingClientRect(),pane=root.getBoundingClientRect();
      if(rect.bottom>pane.bottom-8||rect.top<pane.top)game.scrollIntoView({block:'center',behavior:'instant'});
    }
    return {game,board,button,status,card,enter};
  }

  // Badminton: the arc is a two-leg flight. Only the approach can be returned.
  {
    const {game,board,button,status,card,enter}=init('rally',`
      <svg viewBox="0 0 370 196" aria-hidden="true">
        <defs>
          <pattern id="court-net" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5V0H5" stroke="#fff6d6" stroke-width=".9" fill="none"/></pattern>
          <g id="mini-racket"><path d="M0 15V45" stroke="#293f39" stroke-width="6" stroke-linecap="round"/><ellipse rx="13" ry="19" fill="url(#court-net)" stroke="#233f39" stroke-width="4"/></g>
        </defs>
        <rect width="370" height="196" fill="#f7c071"/>
        <circle cx="68" cy="56" r="32" fill="#fff0af"/>
        <path d="M0 100Q67 50 134 92Q238 34 370 92V124H0" fill="#cb7844"/>
        <path d="M0 102Q78 81 145 108T370 85V166H0" fill="#6a8b68"/>
        <path d="M0 126H370V196H0" fill="#356e5c"/>
        <path d="M0 140H370M0 183H370M185 141V182M55 140L31 183M315 140L339 183" stroke="#d4e4bd" stroke-width="1.5" fill="none"/>
        <ellipse cx="46" cy="159" rx="25" ry="4" fill="#214a40"/>
        <ellipse cx="324" cy="159" rx="25" ry="4" fill="#214a40"/>
        <rect x="174" y="76" width="22" height="68" rx="2" fill="url(#court-net)" stroke="#fff8eb" stroke-width="2"/>
        <path d="M185 77V160" stroke="#32453a" stroke-width="4"/><path d="M179 76H191" stroke="#fff6da" stroke-width="5"/>
        <rect class="good-zone" x="254" y="44" width="68" height="87" fill="#aadb74" fill-opacity=".84" stroke="#22694f" stroke-width="2" stroke-dasharray="5 3" rx="17"/>
        <path d="M49 109 Q185 -54 321 109" fill="none" stroke="#fff6d6" stroke-width="2" stroke-dasharray="3 5"/>
        <use href="#mini-racket" transform="translate(48 109) rotate(26)"/>
        <g class="paddle"><use href="#mini-racket" transform="translate(322 109) rotate(-26)"/></g>
        <g class="shuttle" transform="translate(139 37) rotate(-28)">
          <path d="M-4 -5L-18 -10L-18 10L-4 5Z" fill="#fffff0" stroke="#6e4828" stroke-width="1.2"/>
          <path d="M-6 0H-17M-6 2L-17 6M-6 -2L-17 -6" fill="none" stroke="#b2a187"/>
          <circle class="ring" r="5.5" fill="#d34725" stroke="#fff4de" stroke-width="2"/>
        </g>
      </svg>`);
    const state=activityState.rally ||= {stage:'start',hits:0,pos:0,back:false};
    const shuttle=board.querySelector('.shuttle'),paddle=board.querySelector('.paddle');
    const pause=document.createElement('button');
    pause.type='button';pause.dataset.pause='';pause.textContent=tr('暂停','Pause');
    button.before(pause);
    let frame=0,last=0;
    function paint() {
      const v=state.pos;
      const x=49+272*v,y=109-326*v*(1-v),angle=Math.atan((652*v-326)/272)*180/Math.PI;
      shuttle.setAttribute('transform','translate('+x+' '+y+') rotate('+(angle+(state.back?180:0))+')');
      board.classList.toggle('ready',state.stage==='play'&&!state.back&&x>=254);
    }
    function display() {
      const count=state.hits+' / 8';
      const states={
        start:[tr('连击挑战','Rally challenge'),tr('开始接球','Play')],
        play:[tr('连续回球 ','Returns ')+count,tr('回球','Hit')],
        pause:[tr('已暂停 ','Paused ')+count,tr('继续','Resume')],
        missed:[tr('球落地了 ','Missed ')+count,tr('再来一局','Retry')],
        early:[tr('出手早了 ','Too early ')+count,tr('再来一局','Retry')],
        win:[tr('8 次连击，挑战成功！','8 returns! You win!'),tr('再来一局','Replay')]
      };
      [status.textContent,button.textContent]=states[state.stage];
      pause.hidden=state.stage!=='play';
      if(state.stage!=='start')paint();
    }
    function halt(stage) {
      cancelAnimationFrame(frame);state.stage=stage;display();
    }
    function tick(now) {
      if(state.stage!=='play')return;
      const elapsed=Math.min(65,Math.max(0,now-last));last=now;
      state.pos+=elapsed*(state.back?-1/680:1/(1510-65*state.hits));
      if(state.pos<0){state.pos=0;state.back=false}
      if(state.pos>=1){state.pos=1;halt('missed');return}
      paint();frame=requestAnimationFrame(tick);
    }
    function act() {
      if(state.stage!=='play'){
        if(state.stage!=='pause'){state.hits=0;state.pos=0;state.back=false}
        enter();state.stage='play';last=performance.now();display();
        frame=requestAnimationFrame(tick);return;
      }
      if(state.back)return;
      if(state.pos<205/272){halt('early');return}
      state.hits++;state.back=true;
      paddle.classList.remove('hit');void paddle.getBoundingClientRect();paddle.classList.add('hit');
      if(state.hits===8)halt('win');else display();
    }
    function hold(){if(state.stage==='play')halt('pause')}
    pause.onclick=()=>{hold();button.focus({preventScroll:true})};
    card.onclick=e=>{if(!pause.contains(e.target))act()};
    game.onkeydown=e=>{
      if(e.target.tagName==='BUTTON')return;
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)act()}
    };
    document.addEventListener('visibilitychange',hold);
    const observer=new IntersectionObserver(rows=>{if(rows[0].intersectionRatio<.4)hold()},{root,threshold:.4});
    observer.observe(board);
    cleanups.push(()=>{hold();observer.disconnect();document.removeEventListener('visibilitychange',hold)});
    display();
  }

  // Hiking: only connected points are walkable, including the two short loops.
  {
    const routes=[[21,14,7,8,9,16,17,18,25,26,19,12,5,6],[21,22,23,16],[9,2,3,4,5],[4,11,12],[18,19],[26,27,20,13,6]];
    const marks=[8,25,12],goal=6;
    const nodes=[...new Set(routes.flat())],links=new Map(nodes.map(n=>[n,new Set()]));
    const X=i=>29+52*(i%7),Y=i=>33+45*Math.floor(i/7);
    for(const route of routes) route.slice(1).forEach((n,i)=>{
      links.get(n).add(route[i]);links.get(route[i]).add(n);
    });
    const trails=routes.map(r=>'M'+r.map(n=>X(n)+' '+Y(n)).join('L')).join(' ');
    const {game,board,button,status,card,enter}=init('trail',`
      <svg viewBox="0 0 370 196" aria-hidden="true">
        <defs>
          <g id="fir"><rect x="-2" y="-4" width="4" height="13" fill="#845433"/><path d="M0 -30L-9 -11H-5L-12 1H12L5 -11H9Z" fill="#35705b"/><path d="M0 -30V1H12L5 -11H9Z" fill="#265746"/></g>
        </defs>
        <rect width="370" height="196" fill="#d5e7d6"/>
        <circle cx="84" cy="29" r="18" fill="#ffeaaa"/>
        <path d="M-6 68L39 10L78 62L110 26L156 86H0Z" fill="#6c968c"/>
        <path d="M39 10L20 35L36 29L45 36L47 29L59 37Z" fill="#fff8e7"/>
        <path d="M0 59Q69 44 116 60Q235 85 370 19V196H0" fill="#8ab587"/>
        <path d="M0 140Q115 89 249 109Q321 119 370 54V196H0Z" fill="#b4cf8a"/>
        <path d="M117 196C139 151 247 178 235 120S148 98 150 67" fill="none" stroke="#d8ecdc" stroke-width="16"/>
        <path d="M117 196C139 151 247 178 235 120S148 98 150 67" fill="none" stroke="#76b6b0" stroke-width="11"/>
        ${[[54,151],[77,133],[156,99],[162,54],[189,94],[158,182],[305,115],[343,80],[292,143],[102,46],[216,76]].map(([x,y],i)=>`<use href="#fir" transform="translate(${x} ${y}) scale(${.53+(i%3)*.17})"/>`).join('')}
        <path d="${trails}" stroke="#788556" stroke-width="14" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="${trails}" stroke="#fae4b0" stroke-width="10" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M341 33V4" stroke="#31473a" stroke-width="3"/><path d="M340 4L315 9L340 17Z" fill="#d94720"/>
      </svg>`);
    const state=activityState.trail ||= {started:false,at:21,bag:[],steps:0,won:false};
    const spots=new Map();
    for (const n of nodes) {
      const b=document.createElement('button');b.type='button';b.className='way';
      b.style.left=(100*X(n)/370)+'%';b.style.top=(100*Y(n)/196)+'%';
      b.dataset.point=n;
      b.classList.toggle('stop',marks.includes(n));
      b.onclick=()=>move(n);
      board.append(b);spots.set(n,b);
    }
    const walker=document.createElement('div');walker.className='walker';
    walker.innerHTML=`<svg viewBox="0 0 40 48" aria-hidden="true">
      <ellipse cx="20" cy="42" rx="14" ry="4" fill="#39614266"/>
      <path d="M16 32L12 41M23 33L28 40" stroke="#293b38" stroke-width="6" stroke-linecap="round"/>
      <rect x="6" y="19" width="24" height="16" rx="6" fill="#953c27"/>
      <rect x="12" y="18" rx="6" width="18" height="18" fill="#e45728"/>
      <path d="M26 24L33 27M34 21L31 42" fill="none" stroke="#5e4129" stroke-width="3" stroke-linecap="round"/>
      <circle cx="20" cy="14" r="10" fill="#543a28"/><ellipse cx="24" cy="15" rx="8" ry="7" fill="#ffd6a2"/>
      <circle cx="28" cy="14" r="1.4" fill="#252e25"/>
      <path d="M9 11Q11 0 21 1Q30 1 32 11" fill="#f8b234"/><rect x="6" y="9" rx="2" width="30" height="4" fill="#ffce55"/>
    </svg>`;
    board.append(walker);
    function update(){
      walker.style.left=(100*X(state.at)/370)+'%';walker.style.top=(100*Y(state.at)/196)+'%';
      const complete=state.bag.length===3;
      for(const [n,b] of spots){
        const next=state.started&&!state.won&&links.get(state.at).has(n);
        b.disabled=!next;
        b.classList.toggle('next',next);b.classList.toggle('collected',state.bag.includes(n));
        const dir=({'1':tr('向右','Right'),'-1':tr('向左','Left'),'7':tr('向下','Down'),'-7':tr('向上','Up')})[n-state.at];
        b.setAttribute('aria-label',(dir||tr('小径','Trail'))+(n===goal?tr(' · 山顶',' · Summit'):marks.includes(n)?tr(' · 路标',' · Marker'):''));
      }
      button.textContent=!state.started?tr('开始徒步','Hike'):state.won?tr('再走一次','Replay'):tr('重新出发','Restart');
      status.textContent=!state.started?tr('点虚线圈或按方向键','Tap circles or use arrow keys'):
        state.won?tr('成功登顶！','Summit! ')+state.steps+tr(' 步',' steps'):
        complete?tr('路标集齐，前往红旗！','All markers! Head to the flag.'):
        tr('路标 ','Markers ')+state.bag.length+' / 3　'+state.steps+tr(' 步',' steps');
    }
    function move(n){
      if(!state.started||state.won||!links.get(state.at).has(n))return;
      if(n===goal && state.bag.length<3){status.textContent=tr('还差 ','Find ')+(3-state.bag.length)+tr(' 枚路标',' more to finish');return}
      state.at=n;state.steps++;
      if(marks.includes(n)&&!state.bag.includes(n))state.bag.push(n);
      state.won=n===goal;update();
      game.focus({preventScroll:true});
    }
    function begin(){
      enter();Object.assign(state,{started:true,at:21,steps:0,bag:[],won:false});update();
    }
    button.onclick=begin;
    card.onclick=e=>{if(!state.started&&!button.contains(e.target))begin()};
    game.onkeydown=e=>{
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
      if(delta&&state.started){e.preventDefault();move(state.at+delta)}
    };
    update();
  }
}
