const txt = document.getElementById('items');
const btn = document.getElementById('draw');
const shuffleBtn = document.getElementById('shuffle');
const result = document.getElementById('result');

function pickRandom(arr){ if(!arr.length) return null; return arr[Math.floor(Math.random()*arr.length)]; }

btn.addEventListener('click',()=>{
  const items = txt.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(items.length===0){ result.textContent='請先輸入項目'; return; }
  // quick animation
  let ticks=20; const iv=setInterval(()=>{
    result.textContent = items[Math.floor(Math.random()*items.length)];
    ticks--; if(ticks<=0){ clearInterval(iv); result.classList.add('pulse'); setTimeout(()=>result.classList.remove('pulse'),800) }
  },60);
});

shuffleBtn.addEventListener('click',()=>{
  const items = txt.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(items.length===0){ result.textContent='請先輸入項目'; return; }
  // show shuffled preview
  const shuffled = items.slice().sort(()=>Math.random()-0.5);
  result.textContent = shuffled.slice(0,5).join('  •  ');
});

// simple CSS pulse class fallback if user wants to add
