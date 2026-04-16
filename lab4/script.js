const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start');
const W = canvas.width, H = canvas.height;
let upA=false, downA=false, upB=false, downB=false;
let paddleA = {x:20,y:H/2-40,w:12,h:80}, paddleB={x:W-32,y:H/2-40,w:12,h:80};
let ball = {x:W/2,y:H/2,r:8,vx:4,vy:3};
let raf=null; let running=false;

function reset(){ paddleA.y=H/2-40; paddleB.y=H/2-40; ball.x=W/2; ball.y=H/2; ball.vx=4*(Math.random()<0.5?1:-1); ball.vy=3*(Math.random()<0.5?1:-1); }
function draw(){ ctx.clearRect(0,0,W,H); ctx.fillStyle='#111'; // center line
  ctx.fillStyle='#dfe7ff'; ctx.fillRect(W/2-1,0,2,H);
  // paddles
  ctx.fillStyle='#3344ff'; ctx.fillRect(paddleA.x,paddleA.y,paddleA.w,paddleA.h);
  ctx.fillStyle='#ff7a7a'; ctx.fillRect(paddleB.x,paddleB.y,paddleB.w,paddleB.h);
  // ball
  ctx.beginPath(); ctx.fillStyle='#222'; ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2); ctx.fill();
}
function step(){ // update paddles
  if(upA) paddleA.y -=6; if(downA) paddleA.y +=6; if(upB) paddleB.y -=6; if(downB) paddleB.y +=6;
  paddleA.y = Math.max(0, Math.min(H-paddleA.h, paddleA.y)); paddleB.y = Math.max(0, Math.min(H-paddleB.h, paddleB.y));
  // ball
  ball.x += ball.vx; ball.y += ball.vy;
  if(ball.y - ball.r < 0 || ball.y + ball.r > H) ball.vy *= -1;
  // paddle collisions
  if(ball.x - ball.r < paddleA.x + paddleA.w && ball.y > paddleA.y && ball.y < paddleA.y + paddleA.h){ ball.vx = Math.abs(ball.vx); ball.vx *= 1.03 }
  if(ball.x + ball.r > paddleB.x && ball.y > paddleB.y && ball.y < paddleB.y + paddleB.h){ ball.vx = -Math.abs(ball.vx); ball.vx *= 1.03 }
  // score out of bounds
  if(ball.x < -20 || ball.x > W+20){ reset(); }
}
function loop(){ step(); draw(); raf = requestAnimationFrame(loop); }

window.addEventListener('keydown',(e)=>{
  if(e.key==='w') upA=true; if(e.key==='s') downA=true; if(e.key==='ArrowUp') upB=true; if(e.key==='ArrowDown') downB=true;
});
window.addEventListener('keyup',(e)=>{
  if(e.key==='w') upA=false; if(e.key==='s') downA=false; if(e.key==='ArrowUp') upB=false; if(e.key==='ArrowDown') downB=false;
});
startBtn.addEventListener('click',()=>{ if(running){ cancelAnimationFrame(raf); running=false; startBtn.textContent='開始／重新開始'; reset(); draw(); } else { running=true; startBtn.textContent='停止'; reset(); loop(); } });
// initial draw
reset(); draw();
