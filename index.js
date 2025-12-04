// Centralized UI behavior for OKecBot (sidebar, canvas background, loader, chat)
(function(){
  // Live canvas background (neon particles and scanning lines)
  function startCanvas(){
    const canvas = document.getElementById('bgCanvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    const particles = [];
    const PARTICLE_COUNT = Math.max(30, Math.floor(w*h/60000));

    function rand(min,max){return Math.random()*(max-min)+min}

    function init(){
      particles.length=0;
      for(let i=0;i<PARTICLE_COUNT;i++){
        particles.push({x:rand(0,w),y:rand(0,h),vx:rand(-0.2,0.2),vy:rand(-0.1,0.1),r:rand(0.6,2.4),c:Math.random()<0.5? 'rgba(0,255,240,':'rgba(0,110,255,', a:rand(0.08,0.35)});
      }
    }

    let t=0;
    function draw(){
      ctx.clearRect(0,0,w,h);
      const g = ctx.createLinearGradient(0,0,w,h);
      g.addColorStop(0,'rgba(6,0,20,0.4)');
      g.addColorStop(1,'rgba(2,0,8,0.65)');
      ctx.fillStyle = g; ctx.fillRect(0,0,w,h);

      for(let i=0;i<3;i++){
        const y = (t*0.6 + i*200) % (h+400) - 200;
        ctx.fillStyle = i%2? 'rgba(10,20,60,0.03)':'rgba(0,255,240,0.03)';
        ctx.fillRect(0,y,w,60);
      }

      particles.forEach(p=>{
        p.x += p.vx + Math.sin((p.y+t*0.02)/80)*0.3;
        p.y += p.vy + Math.cos((p.x+t*0.02)/100)*0.2;
        if(p.x< -50) p.x = w+50;
        if(p.x> w+50) p.x = -50;
        if(p.y< -50) p.y = h+50;
        if(p.y> h+50) p.y = -50;
        ctx.beginPath();
        const grad = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*6);
        grad.addColorStop(0,p.c + (p.a*0.9)+')');
        grad.addColorStop(1,p.c + '0)');
        ctx.fillStyle = grad;
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fill();
      });

      t+=1;
      requestAnimationFrame(draw);
    }

    function onResize(){w=canvas.width=window.innerWidth;h=canvas.height=window.innerHeight;init()}
    window.addEventListener('resize', onResize);
    init(); draw();
  }

  // Loader helpers
  function showLoader(text){
    const el = document.getElementById('neonLoader');
    if(el){el.style.display='flex'; const nt = el.querySelector('.neon-text'); if(nt) nt.textContent = text||'Loading...';}
  }
  function hideLoader(){const el=document.getElementById('neonLoader'); if(el) el.style.display='none'}

  // Sidebar, chat and UI behaviors (run after DOM ready)
  function startUI(){
    // Sidebar behavior
    const sidebar = document.getElementById('sidebar');
    const toggle = document.getElementById('sidebarToggle');
    const navItems = document.querySelectorAll('.sidebar .nav-item');
    const automator = document.getElementById('automator');
    const browserAsset = document.getElementById('browserAsset');

    if(toggle && sidebar){
      toggle.addEventListener('click', ()=> sidebar.classList.toggle('expanded'));
    }

    navItems.forEach(item=>{
      const navMain = item.querySelector('.nav-main');
      if(navMain){
        navMain.addEventListener('click', (ev)=>{
          const expanded = item.classList.toggle('expanded');
          navMain.setAttribute('aria-expanded', expanded? 'true':'false');
          const submenu = item.querySelector('.submenu');
          if(submenu) submenu.setAttribute('aria-hidden', expanded? 'false':'true');
        });
        navMain.setAttribute('tabindex','0');
        navMain.addEventListener('keydown',(ke)=>{if(ke.key==='Enter' || ke.key===' '){ke.preventDefault(); navMain.click();}});
      }

      item.addEventListener('click', ()=>{
        const href = item.getAttribute('data-href');
        if(href && !item.classList.contains('has-sub')){ window.location.href = href; return; }
        navItems.forEach(n=>n.classList.remove('active'));
        item.classList.add('active');
        const key = item.getAttribute('data-key');
        if(key==='automator' && automator){automator.style.display='block'; if(browserAsset) browserAsset.style.display='none'}
        else { if(automator) automator.style.display='none'; if(browserAsset) browserAsset.style.display='block'}
      });
      item.addEventListener('keydown',(e)=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); item.click(); } });

      const subs = item.querySelectorAll('.sub-item');
      subs.forEach(s=>{
        s.setAttribute('tabindex','0');
        s.addEventListener('click', (ev)=>{
          ev.stopPropagation();
          const subHref = s.getAttribute('data-href');
          if(subHref){ window.location.href = subHref; return; }
          const subKey = s.getAttribute('data-sub');
          if(automator) automator.style.display='none'; if(browserAsset) browserAsset.style.display='block';
          const map = {profiles: 'Profiles', proxies: 'Proxies', workflows: 'Workflow'};
          const title = map[subKey] || '';
          const cards = Array.from(document.querySelectorAll('.card .card-title, .card h5'));
          const match = cards.find(c=>c.textContent.trim().toLowerCase().includes(title.toLowerCase()));
          if(match){
            const card = match.closest('.card');
            card.classList.add('animate__animated','animate__pulse');
            setTimeout(()=>card.classList.remove('animate__animated','animate__pulse'),900);
          }
          const parent = s.closest('.has-sub');
          if(parent){parent.classList.remove('expanded'); parent.querySelector('.nav-main')?.setAttribute('aria-expanded','false'); parent.querySelector('.submenu')?.setAttribute('aria-hidden','true');}
        });
        s.addEventListener('keydown',(ke)=>{ if(ke.key==='Enter' || ke.key===' '){ ke.preventDefault(); s.click(); } });
      });
    });

    document.getElementById('logoutBtn')?.addEventListener('click', ()=> window.open('https://dashboard.okecbot.com','_blank'));

    // Chat UI behaviour
    const chatArea = document.getElementById('chatArea');
    const composer = document.getElementById('composer');
    const input = document.getElementById('input');
    const clearBtn = document.getElementById('clearChat');

    function addMessage(who, text){
      if(!chatArea) return;
      const el = document.createElement('div');
      el.className = 'message ' + who;
      const meta = document.createElement('div');
      meta.className = 'msg-meta';
      meta.textContent = who === 'bot' ? 'OKecBot' : 'You';
      const body = document.createElement('div');
      body.className = 'msg-body';
      body.textContent = text;
      el.appendChild(meta);
      el.appendChild(body);
      chatArea.appendChild(el);
      chatArea.scrollTop = chatArea.scrollHeight;
    }

    composer?.addEventListener('submit', (e)=>{
      e.preventDefault();
      const text = input.value.trim();
      if(!text) return;
      addMessage('user', text);
      input.value='';
      input.style.height='auto';
      setTimeout(()=> addMessage('bot', "I'm just a bot programmed to guide you through OKECBOT: " + text), 700);
    });

    input?.addEventListener('input', ()=>{
      input.style.height='auto';
      input.style.height = (input.scrollHeight) + 'px';
    });

    clearBtn?.addEventListener('click', ()=>{ if(chatArea) chatArea.innerHTML=''; });

    // small helper: highlight active items if a `.components` list exists
    document.querySelectorAll('.components li').forEach(function(item) {
      item.addEventListener('click', function() {
        document.querySelectorAll('.components li').forEach(function(menu) { menu.classList.remove('active'); });
        item.classList.add('active');
      });
    });
  }

  // Start everything at DOM ready
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', ()=>{ startCanvas(); startUI(); });
  } else {
    startCanvas(); startUI();
  }

  // Expose loader helpers for other code
  window.okec = window.okec || {};
  window.okec.showLoader = showLoader;
  window.okec.hideLoader = hideLoader;
})();
