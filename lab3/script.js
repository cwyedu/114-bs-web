const gridEl = document.getElementById('grid');
const newBtn = document.getElementById('new');
const scoreEl = document.getElementById('score');
let grid = [];
let score = 0;

function makeEmpty(){ return Array.from({length:4},()=>Array(4).fill(0)); }
function addRandom(g){ const empties=[]; for(let r=0;r<4;r++) for(let c=0;c<4;c++) if(g[r][c]===0) empties.push([r,c]); if(!empties.length) return false; const [r,c]=empties[Math.floor(Math.random()*empties.length)]; g[r][c] = Math.random()<0.9?2:4; return true }
function clone(g){ return g.map(row=>row.slice()) }
function render(){ gridEl.innerHTML=''; for(let r=0;r<4;r++) for(let c=0;c<4;c++){ const v=grid[r][c]; const cell=document.createElement('div'); cell.className='cell'; cell.textContent = v?v:''; gridEl.appendChild(cell); } scoreEl.textContent = score }

function slideAndMerge(row){ const arr=row.filter(x=>x); let changed=false; for(let i=0;i<arr.length-1;i++){ if(arr[i]===arr[i+1]){ arr[i]*=2; score+=arr[i]; arr.splice(i+1,1); changed=true } }
  while(arr.length<4) arr.push(0); return arr }

function moveLeft(g){ let moved=false; for(let r=0;r<4;r++){ const before = g[r].join(','); const newRow = slideAndMerge(g[r]); g[r]=newRow; if(before !== g[r].join(',')) moved=true } return moved }
function rotate90(g){ const ng=makeEmpty(); for(let r=0;r<4;r++) for(let c=0;c<4;c++) ng[c][3-r]=g[r][c]; return ng }
function move(dir){ // 0:left 1:up 2:right 3:down
  let moved=false; let g=grid;
  if(dir===0){ moved = moveLeft(g) }
  else if(dir===2){ g = rotate90(rotate90(g)); moved = moveLeft(g); g = rotate90(rotate90(g)); grid=g }
  else if(dir===1){ g = rotate90(g); moved = moveLeft(g); g = rotate90(rotate90(rotate90(g))); grid=g }
  else if(dir===3){ g = rotate90(rotate90(rotate90(g))); moved = moveLeft(g); g = rotate90(g); grid=g }
  if(moved){ addRandom(grid); render(); if(!hasMoves()) setTimeout(()=>alert('遊戲結束，分數：'+score),60) }
}

function hasMoves(){ for(let r=0;r<4;r++) for(let c=0;c<4;c++){ if(grid[r][c]===0) return true; if(c<3 && grid[r][c]===grid[r][c+1]) return true; if(r<3 && grid[r][c]===grid[r+1][c]) return true } return false }

function reset(){ grid = makeEmpty(); score=0; addRandom(grid); addRandom(grid); render() }

window.addEventListener('keydown',(e)=>{
  if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){
    e.preventDefault(); if(e.key==='ArrowLeft') move(0); if(e.key==='ArrowUp') move(1); if(e.key==='ArrowRight') move(2); if(e.key==='ArrowDown') move(3);
  }
});
newBtn.addEventListener('click',reset);
reset();
