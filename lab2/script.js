const btn = document.getElementById('check');
const out = document.getElementById('out');
const bdate = document.getElementById('bdate');

btn.addEventListener('click',()=>{
  if(!bdate.value){ out.textContent='請選擇生日日期'; return }
  const today = new Date();
  const d = new Date(bdate.value);
  // next birthday this year or next
  let next = new Date(today.getFullYear(), d.getMonth(), d.getDate());
  if(next < new Date(today.getFullYear(), today.getMonth(), today.getDate())){
    next = new Date(today.getFullYear()+1, d.getMonth(), d.getDate());
  }
  const diff = Math.ceil((next - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / (1000*60*60*24));
  if(diff===0){ out.innerHTML = '生日快樂！ 🎂  這裡有個小驚喜：<strong>許個願吧！</strong>' }
  else{ out.textContent = `距離下一次生日還有 ${diff} 天。` }
});
