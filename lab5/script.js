const video = document.querySelector('.player');
const canvas = document.querySelector('.photo-canvas');
const ctx = canvas.getContext('2d');
const strip = document.querySelector('.strip');
const captureBtn = document.querySelector('.capture-btn');
const camBtn = document.querySelector('.cam-btn');
const downloadBtn = document.querySelector('.download-btn');
const cameraSelect = document.getElementById('camera-select');
const statusText = document.getElementById('status-text');
const countdownEl = document.getElementById('countdown');
const flashEl = document.getElementById('flash');
const filterInputs = document.querySelectorAll('input[name="filter"]');

let currentFilter = 'none';
let currentStream = null;
let isTakingBurst = false;
let lastBurstImages = []; // 儲存最近一次連拍的 3 張圖

// Change video filter preview
filterInputs.forEach(input => {
    input.addEventListener('change', (e) => {
        currentFilter = e.target.value;
        video.style.filter = currentFilter;
    });
});

async function getDevices() {
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        
        cameraSelect.innerHTML = '';
        if (videoDevices.length === 0) {
            const option = document.createElement('option');
            option.value = "";
            option.text = "找不到相機";
            cameraSelect.appendChild(option);
            return;
        }

        videoDevices.forEach((device, index) => {
            const option = document.createElement('option');
            option.value = device.deviceId;
            option.text = device.label || `相機 ${index + 1}`;
            cameraSelect.appendChild(option);
        });
        
        cameraSelect.style.display = 'inline-block';
    } catch (err) {
        console.error("無法列出設備: ", err);
    }
}

async function startVideo() {
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
    }

    const deviceId = cameraSelect.value;
    const constraints = {
        video: deviceId ? { deviceId: { exact: deviceId } } : true,
        audio: false
    };

    try {
        statusText.innerText = "正在啟動相機...";
        statusText.style.color = "#3b82f6";

        if (window.location.protocol === 'file:' && !navigator.mediaDevices) {
            throw new Error("本機檔案 (file://) 無法使用相機。請用 Live Server 開啟。");
        }

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        currentStream = stream;
        video.srcObject = stream;
        
        await video.play();
        
        statusText.innerText = "✅ 相機啟動成功！";
        statusText.style.color = "#16a34a";

        await getDevices();
        if (deviceId) cameraSelect.value = deviceId;

    } catch (err) {
        console.error("相機存取失敗：", err);
        statusText.innerText = "❌ 錯誤：" + (err.message || err.name);
        statusText.style.color = "red";
    }
}

function flashEffect() {
    flashEl.style.opacity = '1';
    setTimeout(() => {
        flashEl.style.transition = 'opacity 0.2s';
        flashEl.style.opacity = '0';
    }, 50);
    setTimeout(() => {
        flashEl.style.transition = 'none';
    },300);
}

function savePhoto() {
    const width = video.videoWidth;
    const height = video.videoHeight;
    
    if (width === 0 || height === 0) return;
    
    canvas.width = width;
    canvas.height = height;
    ctx.filter = currentFilter;
    
    ctx.save();
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, width, height);
    ctx.restore();

    const data = canvas.toDataURL('image/jpeg');
    
    // 存入陣列供後續合成
    const imgObj = new Image();
    imgObj.src = data;
    lastBurstImages.push(imgObj);

    const link = document.createElement('a');
    link.href = data;
    link.setAttribute('download', `snapshot-${Date.now()}.jpeg`);
    
    const img = document.createElement('img');
    img.src = data;
    img.alt = 'Snapshot';
    
    link.appendChild(img);
    strip.insertBefore(link, strip.firstChild);
    
    flashEffect();
}

async function startBurst() {
    if (isTakingBurst) return;
    isTakingBurst = true;
    captureBtn.disabled = true;
    downloadBtn.style.display = 'none';
    lastBurstImages = []; // 清空上次紀錄

    for (let i = 1; i <= 3; i++) {
        for (let j = 3; j > 0; j--) {
            countdownEl.innerText = j;
            countdownEl.style.display = 'block';
            statusText.innerText = `準備拍第 ${i} 張... 倒數 ${j}`;
            await new Promise(r => setTimeout(r, 1000));
        }
        countdownEl.style.display = 'none';
        savePhoto();
        statusText.innerText = `第 ${i} 張拍好囉！`;
        await new Promise(r => setTimeout(r, 500));
    }

    statusText.innerText = "✅ 三連拍完成！";
    isTakingBurst = false;
    captureBtn.disabled = false;
    downloadBtn.style.display = 'inline-block'; // 拍完顯示組合下載按鈕
}

function combineAndDownload() {
    if (lastBurstImages.length < 3) return;

    const padding = 40;
    const imgWidth = lastBurstImages[0].width;
    const imgHeight = lastBurstImages[0].height;
    
    // 建立一個垂直排列的畫布
    const combinedCanvas = document.createElement('canvas');
    combinedCanvas.width = imgWidth + padding * 2;
    combinedCanvas.height = (imgHeight * 3) + (padding * 4) + 60; // 多留一點位置寫字
    
    const cctx = combinedCanvas.getContext('2d');
    
    // 畫背景（像相片紙的白色）
    cctx.fillStyle = 'white';
    cctx.fillRect(0, 0, combinedCanvas.width, combinedCanvas.height);
    
    // 逐張畫上去
    lastBurstImages.forEach((img, index) => {
        const x = padding;
        const y = padding + (index * (imgHeight + padding));
        cctx.drawImage(img, x, y, imgWidth, imgHeight);
    });
    
    // 加上說明文字與日期
    const now = new Date();
    const dateStr = `${now.getFullYear()}/${now.getMonth()+1}/${now.getDate()} ${now.getHours()}:${now.getMinutes()}`;
    const descText = "114 卡通實驗室 - 照相亭回憶";
    
    cctx.fillStyle = "#666";
    cctx.font = "bold 24px 'Baloo 2', sans-serif";
    cctx.textAlign = "right";
    cctx.fillText(descText, combinedCanvas.width - padding, combinedCanvas.height - 60);
    cctx.font = "20px 'Baloo 2', sans-serif";
    cctx.fillText(dateStr, combinedCanvas.width - padding, combinedCanvas.height - 30);
    
    // 下載
    const data = combinedCanvas.toDataURL('image/jpeg', 0.9);
    const link = document.createElement('a');
    link.href = data;
    link.setAttribute('download', `photobooth-strip-${Date.now()}.jpg`);
    link.click();
}

camBtn.addEventListener('click', startVideo);
cameraSelect.addEventListener('change', startVideo);
captureBtn.addEventListener('click', startBurst);
downloadBtn.addEventListener('click', combineAndDownload);

startVideo();
