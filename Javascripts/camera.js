// camera.js - Hoàn thiện
const WIDTH = 1176, HEIGHT = 1470, HALF = HEIGHT / 2;

const elements = {
  video: document.getElementById('liveVideo'),
  canvas: document.getElementById('finalCanvas'),
  ctx: document.getElementById('finalCanvas').getContext('2d'),
  takePhotoBtn: document.getElementById('takePhoto'),
  countdownEl: document.querySelector('.countdown-timer')
};

let photoStage = 0; 

const setupCamera = () => {
  // Độ phân giải 720p để đảm bảo mượt mà trên mọi thiết bị
  navigator.mediaDevices.getUserMedia({ 
    video: { width: 1280, height: 720, facingMode: 'user' }, 
    audio: false 
  })
    .then(stream => { 
      elements.video.srcObject = stream;
      elements.video.onloadedmetadata = () => {
        elements.video.play();
        elements.video.style.display = 'block';
        moveVideoToHalf(0);
        elements.takePhotoBtn.disabled = false;
      };
    })
    .catch(err => alert('Ngọc ơi, nhớ cho phép trình duyệt truy cập Camera nha!'));
};

const moveVideoToHalf = i => {
  elements.video.style.top = i === 0 ? '0' : '50%';
};

const startCountdown = callback => {
  let count = 3;
  elements.countdownEl.textContent = count;
  elements.countdownEl.style.display = 'flex';
  const intervalId = setInterval(() => {
    count--;
    if (count > 0) elements.countdownEl.textContent = count;
    else {
      clearInterval(intervalId);
      elements.countdownEl.style.display = 'none';
      callback();
    }
  }, 1000);
};

const capturePhoto = () => {
  const { video, ctx } = elements;
  const yOffset = photoStage === 0 ? 0 : HALF;
  const vW = video.videoWidth, vH = video.videoHeight;
  const targetAspect = WIDTH / HALF, vAspect = vW / vH;
  let sx, sy, sw, sh;

  if (vAspect > targetAspect) { 
    sh = vH; sw = vH * targetAspect; sx = (vW - sw) / 2; sy = 0; 
  } else { 
    sw = vW; sh = vW / targetAspect; sx = 0; sy = (vH - sh) / 2; 
  }

  ctx.save();
  ctx.translate(WIDTH, 0);
  ctx.scale(-1, 1); // Lật gương để chụp ảnh tự nhiên
  ctx.drawImage(video, sx, sy, sw, sh, 0, yOffset, WIDTH, HALF);
  ctx.restore();

  photoStage++;
  if (photoStage === 1) { 
    moveVideoToHalf(1); 
    elements.takePhotoBtn.disabled = false; 
  } else if (photoStage === 2) {
    finalizePhotoStrip();
  }
};

const finalizePhotoStrip = () => {
  const { video, ctx, canvas } = elements;
  video.style.display = 'none';
  const frame = new Image();
  frame.onload = () => {
    ctx.drawImage(frame, 0, 0, WIDTH, HEIGHT);
    localStorage.setItem('photoStrip', canvas.toDataURL('image/png'));
    setTimeout(() => window.location.href = 'final.html', 100);
  };
  frame.src = 'Assets/fish-photobooth/camerapage/frame.png'; // Lưu ý viết hoa chữ Assets
};

const initPhotoBooth = () => { 
  setupCamera(); 
  elements.takePhotoBtn.addEventListener('click', () => {
    if (photoStage >= 2) return;
    elements.takePhotoBtn.disabled = true;
    startCountdown(capturePhoto);
  });
};

initPhotoBooth();
