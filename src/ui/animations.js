export function initEmbers() {
    const canvas = document.getElementById('embers-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h;
    const embers = [];
    function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);
    for (let i = 0; i < 38; i++) embers.push({ x: Math.random()*w, y: Math.random()*h, r: 1+Math.random()*2.2, vx:(Math.random()-.5)*.4, vy:-.25-Math.random()*.55, alpha:.2+Math.random()*.6, gold:Math.random()>.35 });
    function tick() { ctx.clearRect(0,0,w,h); embers.forEach(p => { p.x+=p.vx; p.y+=p.vy; if(p.y < -10){p.y=h+10;p.x=Math.random()*w;} if(p.x < -10)p.x=w+10; if(p.x>w+10)p.x=-10; ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=p.gold?`rgba(212,175,55,${p.alpha})`:`rgba(209,56,58,${p.alpha})`;ctx.fill(); }); requestAnimationFrame(tick); }
    tick();
}
