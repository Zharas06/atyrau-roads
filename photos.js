// Вкладка «Фото»: галерея фотографий улиц, просмотр на весь экран,
// переход к участку на карте и полоса фото в карточке выбранного участка.
// Подключается одинаково в index.html и mobile.html.
(async function(){
  let G=[];
  try{ G=await (await fetch('photos.json')).json(); }catch(e){ return; }
  const all=G.flatMap(g=>g.photos.map(p=>({p,g})));
  const big=p=>'photos/'+p, small=p=>'photos/'+p.replace('.jpg','_s.jpg');

  const css=document.createElement('style');
  css.textContent=`
  .ph-tabs{position:fixed;z-index:1200;display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(18,24,35,.94);border:1px solid #263042;
    box-shadow:0 10px 28px rgba(0,0,0,.4);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
  .ph-tabs button{all:unset;cursor:pointer;padding:9px 16px;border-radius:10px;font:700 14px "Montserrat",system-ui,sans-serif;color:#8D99AE}
  .ph-tabs button.on{background:#EEF1F6;color:#0B0F14}
  .ph-tabs button:focus-visible{outline:2px solid #FFB000}
  .ph-page{position:fixed;inset:0;z-index:1150;background:#0B0F14;color:#EEF1F6;overflow-y:auto;font-family:"IBM Plex Sans",system-ui,sans-serif;
    padding:84px max(16px,env(safe-area-inset-right,0px)) calc(32px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));box-sizing:border-box}
  .ph-wrap{max-width:1180px;margin:0 auto;display:grid;gap:28px}
  .ph-head h2{margin:0;font:800 26px/1.15 "Montserrat",system-ui,sans-serif}
  .ph-head p{margin:6px 0 0;color:#8D99AE;font-size:14px}
  .ph-group{display:grid;gap:12px}
  .ph-gh{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
  .ph-num{font:800 15px/1 "Montserrat",system-ui,sans-serif;color:#0B0F14;border-radius:8px;padding:8px 10px}
  .ph-num.none{background:#263042;color:#8D99AE}
  .ph-gt{font:700 17px/1.25 "Montserrat",system-ui,sans-serif}
  .ph-gs{color:#8D99AE;font-size:13px}
  .ph-go{all:unset;cursor:pointer;margin-left:auto;font:700 13px "Montserrat",system-ui,sans-serif;padding:8px 12px;border-radius:10px;border:1px solid #263042;background:#1A2230}
  .ph-go:hover{border-color:#3A4760}
  .ph-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
  .ph-grid button{all:unset;cursor:zoom-in;border-radius:12px;overflow:hidden;aspect-ratio:16/9;background:#1A2230;max-width:100%}
  .ph-grid img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .25s}
  .ph-grid button:hover img{transform:scale(1.04)}
  .ph-grid button:focus-visible{outline:3px solid #FFB000}
  .ph-box{position:fixed;inset:0;z-index:1300;background:#05070A;display:flex;flex-direction:column;touch-action:pan-y}
  .ph-bar{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px;color:#EEF1F6;font-family:"Montserrat",system-ui,sans-serif}
  .ph-bar b{font-weight:700;font-size:15px;flex:1;min-width:0}
  .ph-bar span{color:#8D99AE;font:600 13px "Montserrat",system-ui,sans-serif}
  .ph-x,.ph-nav{all:unset;cursor:pointer;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:rgba(26,34,48,.9);color:#EEF1F6;font:700 22px/1 system-ui}
  .ph-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative}
  .ph-stage img{max-width:100%;max-height:100%;object-fit:contain;user-select:none;-webkit-user-drag:none}
  .ph-nav{position:absolute;top:50%;transform:translateY(-50%)}
  .ph-prev{left:12px}.ph-next{right:12px}
  .ph-foot{padding:10px 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;justify-content:center}
  .ph-strip{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .ph-strip::-webkit-scrollbar{display:none}
  .ph-strip button{all:unset;cursor:zoom-in;flex:none;width:104px;aspect-ratio:16/9;border-radius:8px;overflow:hidden;background:#1A2230}
  .ph-strip img{width:100%;height:100%;object-fit:cover;display:block}
  .ph-cl{font:600 11px "Montserrat",system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#8D99AE}
  @media (max-width:820px){ .ph-page{padding-top:calc(76px + env(safe-area-inset-top,0px))} .ph-head h2{font-size:21px}
    .ph-grid{grid-template-columns:repeat(2,1fr);gap:8px} .ph-gt{font-size:15px} .ph-nav{display:none} .ph-strip button{width:92px} }
  `;
  document.head.appendChild(css);

  /* ---------- tabs ---------- */
  const mobile=/mobile\.html/.test(location.pathname);
  const tabs=document.createElement('div'); tabs.className='ph-tabs'; tabs.setAttribute('role','tablist');
  tabs.innerHTML='<button type="button" role="tab" data-t="map" class="on">Карта</button><button type="button" role="tab" data-t="ph">Фото · '+all.length+'</button>';
  const place=()=>{ if(mobile||innerWidth<=820){ tabs.style.cssText='top:calc(env(safe-area-inset-top,0px) + 10px);left:50%;transform:translateX(-50%)'; }
    else { tabs.style.cssText='top:16px;right:16px'; } };
  place(); addEventListener('resize',place);
  document.body.appendChild(tabs);
  const page=document.createElement('div'); page.className='ph-page'; page.hidden=true; document.body.appendChild(page);
  // the map card sits under the tabs on phones: push it down while the tabs are there
  const card=document.getElementById('card');
  if(card && (mobile||innerWidth<=820)) card.style.marginTop='52px';

  function show(t){ tabs.querySelectorAll('button').forEach(b=>{const on=b.dataset.t===t; b.classList.toggle('on',on); b.setAttribute('aria-selected',on);});
    page.hidden=t!=='ph'; if(t==='ph') page.scrollTop=0; }
  tabs.addEventListener('click',e=>{const b=e.target.closest('button'); if(b) show(b.dataset.t);});

  /* ---------- gallery page ---------- */
  const color=n=>{ try{ return (window.__roadColor&&window.__roadColor(n))||null; }catch(e){ return null; } };
  page.innerHTML=`<div class="ph-wrap"><div class="ph-head"><h2>Фото улиц</h2>
    <p>${all.length} фото по ${G.length} местам. Нажмите на фото, чтобы открыть его крупно.</p></div>
    ${G.map((g,gi)=>`<section class="ph-group"><div class="ph-gh">
      <span class="ph-num ${g.n?'':'none'}" data-n="${g.n||''}">${g.n?'№'+g.n:'—'}</span>
      <div><div class="ph-gt">${g.title}</div><div class="ph-gs">${g.photos.length} фото${g.n?'':' · не входит в 20 участков'}</div></div>
      ${g.n?`<button class="ph-go" type="button" data-n="${g.n}">Показать на карте</button>`:''}</div>
      <div class="ph-grid">${g.photos.map(p=>`<button type="button" data-p="${p}" aria-label="Открыть фото: ${g.title}"><img src="${small(p)}" alt="${g.title}" loading="lazy"></button>`).join('')}</div>
    </section>`).join('')}</div>`;
  page.querySelectorAll('.ph-go').forEach(b=>b.onclick=()=>{ show('map'); location.hash='#r-'+b.dataset.n; });
  page.querySelectorAll('.ph-grid button').forEach(b=>b.onclick=()=>open(b.dataset.p));
  fetch('roads.geojson').then(r=>r.json()).then(d=>{ const c={}; d.features.forEach(f=>c[f.properties.n]=f.properties.color);
    page.querySelectorAll('.ph-num[data-n]').forEach(el=>{ const n=+el.dataset.n; if(c[n]) el.style.background=c[n]; }); window.__phColors=c; }).catch(()=>{});

  /* ---------- full-screen viewer ---------- */
  let box=null, idx=0, list=all;
  function open(p, within){
    list=within||all; idx=Math.max(0,list.findIndex(x=>x.p===p));
    if(!box){ box=document.createElement('div'); box.className='ph-box'; box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true');
      box.innerHTML=`<div class="ph-bar"><b></b><span></span><button class="ph-x" type="button" aria-label="Закрыть">×</button></div>
        <div class="ph-stage"><img alt=""><button class="ph-nav ph-prev" type="button" aria-label="Предыдущее фото">‹</button><button class="ph-nav ph-next" type="button" aria-label="Следующее фото">›</button></div>
        <div class="ph-foot"><button class="ph-go" type="button">Показать на карте</button></div>`;
      document.body.appendChild(box);
      box.querySelector('.ph-x').onclick=close; box.querySelector('.ph-prev').onclick=()=>step(-1); box.querySelector('.ph-next').onclick=()=>step(1);
      box.querySelector('.ph-stage').addEventListener('click',e=>{ if(e.target.classList.contains('ph-stage')) close(); });
      let x0=null; box.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;},{passive:true});
      box.addEventListener('touchend',e=>{ if(x0===null) return; const dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>50) step(dx<0?1:-1); x0=null; });
      addEventListener('keydown',e=>{ if(!box||box.hidden) return; if(e.key==='Escape') close(); if(e.key==='ArrowRight') step(1); if(e.key==='ArrowLeft') step(-1); },true);
    }
    box.hidden=false; render();
  }
  function render(){ const {p,g}=list[idx];
    box.querySelector('img').src=big(p); box.querySelector('img').alt=g.title;
    box.querySelector('.ph-bar b').textContent=(g.n?'№'+g.n+' · ':'')+g.title;
    box.querySelector('.ph-bar span').textContent=(idx+1)+' / '+list.length;
    const go=box.querySelector('.ph-foot .ph-go'); go.hidden=!g.n; go.onclick=()=>{ close(); show('map'); location.hash='#r-'+g.n; };
    const nx=list[(idx+1)%list.length]; if(nx){ const i=new Image(); i.src=big(nx.p); } }
  function step(d){ idx=(idx+d+list.length)%list.length; render(); }
  function close(){ if(box) box.hidden=true; }

  /* ---------- photo strip inside the map card of one selected section ---------- */
  if(card){
    const addStrip=()=>{ if(card.querySelector('.ph-strip')) return;
      const m=/^#r-(\d+)$/.exec(location.hash); if(!m) return; const n=+m[1];
      const ps=all.filter(x=>x.g.n===n); if(!ps.length) return;
      const wrap=document.createElement('div'); wrap.style.cssText='display:grid;gap:6px';
      wrap.innerHTML='<div class="ph-cl">Фото участка · '+ps.length+'</div><div class="ph-strip">'+ps.map(x=>`<button type="button" data-p="${x.p}" aria-label="Открыть фото"><img src="${small(x.p)}" alt="" loading="lazy"></button>`).join('')+'</div>';
      wrap.querySelectorAll('button').forEach(b=>b.onclick=()=>open(b.dataset.p, ps));
      card.appendChild(wrap); };
    new MutationObserver(()=>addStrip()).observe(card,{childList:true});
    addEventListener('hashchange',()=>setTimeout(addStrip,0));
    addStrip();
  }
})();
