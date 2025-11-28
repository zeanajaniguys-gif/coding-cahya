/* script.js — TITAN MODE Woodland
   - leaf particle (woodland falling leaves) instead of bullet rain
   - mini radar simulation
   - tactical cursor
   - reveal on scroll
   - drill timer, leaderboard saved to localStorage
   - explosion visual (screen shake + flash)
   - respects prefers-reduced-motion
*/

const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- helper selectors ---------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

document.addEventListener('DOMContentLoaded', () => {
  if(!prefersReduced){
    startLeafCanvas('#leafCanvas');
    startLeafCanvas('#leafCanvas2'); // second canvas for latihan page if present
    initMiniRadar();
  }
  initCursor();
  initReveal();
  loadStats();
  wireUI();
  renderLeader();
});

/* ---------- tactical cursor ---------- */
function initCursor(){
  const cursor = $('#cursor');
  if(!cursor || prefersReduced) return;
  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    cursor.style.transform = 'translate(-50%,-50%) scale(1.15)';
    clearTimeout(cursor._t);
    cursor._t = setTimeout(()=> cursor.style.transform = 'translate(-50%,-50%) scale(1)', 90);
  });
}

/* ---------- leaf particle canvas ---------- */
function startLeafCanvas(sel){
  const canvas = document.querySelector(sel);
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  function resize(){ canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize(); window.addEventListener('resize', resize);

  const leaves = [];
  const leafImg = new Image();
  leafImg.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><path fill="%232b6b2f" d="M4 2c10 2 8 12 0 18 6-7 10-18-4-18z"/></svg>';

  for(let i=0;i<80;i++) leaves.push(makeLeaf());

  function makeLeaf(){
    return {
      x: Math.random()*canvas.width,
      y: Math.random()*canvas.height - canvas.height,
      r: Math.random()*0.6 + 0.4,
      vx: (Math.random()-0.5)*0.6,
      vy: 0.6 + Math.random()*1.6,
      rot: Math.random()*Math.PI*2,
      drot: (Math.random()-0.5)*0.05,
      img: leafImg
    };
  }

  function step(){
    ctx.clearRect(0,0,canvas.width, canvas.height);
    leaves.forEach(l => {
      l.x += l.vx;
      l.y += l.vy;
      l.rot += l.drot;
      if(l.y > canvas.height + 20){ Object.assign(l, makeLeaf()); l.y = -30; }
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.globalAlpha = 0.9 * l.r;
      ctx.drawImage(l.img, -12 * l.r, -12 * l.r, 24*l.r, 24*l.r);
      ctx.restore();
    });
    if(!prefersReduced) requestAnimationFrame(step);
  }
  step();
}

/* ---------- mini radar (canvas) ---------- */
function initMiniRadar(){
  const canvas = $('#miniRadar');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height, cx = w/2, cy = h/2, R = Math.min(w,h)/2 - 6;
  const blips = Array.from({length:6}, ()=>({a:Math.random()*Math.PI*2, r: Math.random()*R*0.85}));
  let angle = 0;
  function draw(){
    ctx.clearRect(0,0,w,h);
    // background circle
    ctx.fillStyle = 'rgba(3,20,6,0.55)';
    ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fill();
    // rings
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    for(let i=1;i<=3;i++){ ctx.beginPath(); ctx.arc(cx,cy,(R/3)*i,0,Math.PI*2); ctx.stroke(); }
    // sweep
    const grad = ctx.createRadialGradient(cx,cy,0,cx,cy,R);
    grad.addColorStop(0,'rgba(18,255,112,0.18)');
    grad.addColorStop(1,'rgba(18,255,112,0.02)');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,R, angle - 0.4, angle); ctx.closePath(); ctx.fill();
    // blips
    blips.forEach(b=>{
      b.a += 0.002 * (0.8 + Math.random()*0.8);
      const x = cx + Math.cos(b.a) * b.r;
      const y = cy + Math.sin(b.a) * b.r;
      ctx.beginPath(); ctx.fillStyle = 'rgba(255,220,100,0.95)'; ctx.arc(x,y,4,0,Math.PI*2); ctx.fill();
    });
    angle += 0.02;
    if(!prefersReduced) requestAnimationFrame(draw);
  }
  draw();
}

/* ---------- reveal on scroll ---------- */
function initReveal(){
  const els = $$('.reveal');
  if(prefersReduced){ els.forEach(e=>e.classList.add('show')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if(en.isIntersecting) en.target.classList.add('show'); });
  }, {threshold:0.12});
  els.forEach(el => io.observe(el));
}
    


/* ---------- small utilities ---------- */
function logDrill(msg){
  const el = $('#drillLog'); if(!el) return;
  const node = document.createElement('div'); node.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`; el.prepend(node);
}
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* ---------- init page-specific renderers ---------- */
function loadStatsFromStorage(){
  loadStats(); renderLeader(); renderSessions();
}
loadStatsFromStorage();

