(() => {
  const openArea = document.getElementById('openLetter');
  const overlay = document.getElementById('letterOverlay');
  const closeButton = document.getElementById('closeLetter');
  const backdrop = document.getElementById('letterBackdrop');
  const music = document.getElementById('backgroundMusic');
  const musicNote = document.getElementById('musicNote');
  const letter = window.NEW_YEAR_LETTER;
  let opened = false;
  let noteTimer;

  // Đưa nội dung từ letter.js vào trang thư và chuẩn bị hiệu ứng chữ viết tay.
  document.getElementById('letterDate').textContent = letter.date;
  document.getElementById('letterHeading').textContent = letter.heading;
  document.getElementById('letterSignoff').textContent = letter.signoff;
  const body = document.getElementById('letterBody');
  overlay.style.setProperty('--signature-delay', `${Math.max(0, (letter.paragraphs.length - 1) * 560 + 2050)}ms`);
  letter.paragraphs.forEach((paragraph, index) => {
    const p = document.createElement('p');
    p.className = 'handwriting-paragraph';
    p.style.setProperty('--write-delay', `${Math.min(index * 560, 2240)}ms`);
    p.textContent = paragraph;
    body.appendChild(p);
  });

  function showMusicMessage(message) {
    musicNote.textContent = message;
    musicNote.classList.add('show');
    window.clearTimeout(noteTimer);
    noteTimer = window.setTimeout(() => musicNote.classList.remove('show'), 5200);
  }

  function openLetter() {
    if (opened) return;
    opened = true;
    document.body.classList.add('letter-open');
    overlay.classList.add('visible');
    overlay.setAttribute('aria-hidden', 'false');

    // Khởi động lại hoạt ảnh viết tay mỗi lần mở thư.
    body.classList.remove('write-now');
    void body.offsetWidth;
    body.classList.add('write-now');
    closeButton.focus({ preventScroll: true });

    // Gọi play ngay trong thao tác chạm/click mở thư để phù hợp chính sách autoplay.
    music.volume = 0.62;
    const playRequest = music.play();
    if (playRequest && typeof playRequest.then === 'function') {
      playRequest.then(() => {
        showMusicMessage('Nhạc đang vang lên cùng lá thư anh gửi em ♡');
      }).catch(() => {
        showMusicMessage('Chưa thấy file nhạc. Hãy thêm MP3 vào assets/nhac.mp3 rồi tải lại trang nhé.');
      });
    }
  }

  function closeLetter() {
    overlay.classList.remove('visible');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('letter-open');
    opened = false;
    openArea.focus({ preventScroll: true });
  }

  openArea.addEventListener('click', openLetter);
  openArea.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openLetter();
    }
  });
  closeButton.addEventListener('click', closeLetter);
  backdrop.addEventListener('click', closeLetter);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay.classList.contains('visible')) closeLetter();
  });

  // Tạo những cánh hoa đào bay chậm qua màn hình.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion) {
    const petalColors = ['#f49ab4', '#ffd0d8', '#f5c6a8', '#d96b91', '#ffe2cf'];
    for (let i = 0; i < 27; i++) {
      const petal = document.createElement('span');
      petal.className = 'falling-petal';
      petal.style.setProperty('--petal-left', `${Math.random() * 100}%`);
      petal.style.setProperty('--petal-size', `${7 + Math.random() * 8}px`);
      petal.style.setProperty('--petal-duration', `${12 + Math.random() * 16}s`);
      petal.style.setProperty('--petal-delay', `${-Math.random() * 25}s`);
      petal.style.setProperty('--petal-drift', `${-90 + Math.random() * 180}px`);
      petal.style.setProperty('--petal-color', petalColors[i % petalColors.length]);
      document.body.appendChild(petal);
    }
  }

  // Pháo hoa nhiều lớp màu vàng, hồng đào và đỏ son.
  const canvas = document.getElementById('fireworks');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let particles = [];
  const colors = ['#ffe6ad', '#ff8fb3', '#ffd2c5', '#e96a9a', '#fff2d2', '#cda4ff', '#f5b56d'];

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  function makeBurst(x, y) {
    const count = 48 + Math.floor(Math.random() * 30);
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.12;
      const speed = 0.65 + Math.random() * 2.25;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 48 + Math.random() * 35,
        max: 83,
        color,
        size: 1.1 + Math.random() * 2.0
      });
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    if (Math.random() < 0.032 && particles.length < 620) {
      makeBurst(width * (0.14 + Math.random() * 0.72), height * (0.10 + Math.random() * 0.38));
    }
    particles = particles.filter((p) => p.life > 0);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.012;
      p.vx *= 0.992;
      p.life--;
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 9;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    requestAnimationFrame(animate);
  }

  if (!reducedMotion) {
    animate();
  } else {
    for (let i = 0; i < 4; i++) makeBurst(width * (0.2 + i * 0.2), height * 0.25);
    particles.forEach((p) => {
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 2, 2);
    });
    ctx.globalAlpha = 1;
  }
})();
