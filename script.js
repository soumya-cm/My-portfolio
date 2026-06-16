// 1. CANVAS FLOATING PARTICLE SYSTEM
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
const particleCount = 50;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

class Particle {
  constructor() {
    this.reset(true);
  }

  reset(init = false) {
    this.x = Math.random() * canvas.width;
    this.y = init ? Math.random() * canvas.height : canvas.height + 20;
    this.size = Math.random() * 2.5 + 0.5;
    this.speedY = Math.random() * 0.4 + 0.15; // Slow upward float
    this.speedX = (Math.random() - 0.5) * 0.15;
    this.alpha = 0;
    this.maxAlpha = Math.random() * 0.4 + 0.15;
    this.fadeSpeed = 0.004 + Math.random() * 0.004;
  }

  update() {
    this.y -= this.speedY;
    this.x += this.speedX;

    // Soft fade-in from bottom, fade-out near top
    if (this.y > canvas.height * 0.8) {
      if (this.alpha < this.maxAlpha) this.alpha += this.fadeSpeed;
    } else if (this.y < canvas.height * 0.2) {
      this.alpha -= this.fadeSpeed;
    } else {
      this.alpha = this.maxAlpha;
    }

    // Reset if offscreen or faded out
    if (this.y < -20 || this.x < -20 || this.x > canvas.width + 20 || this.alpha <= 0) {
      this.reset();
    }
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(124, 58, 237, ${this.alpha})`; // violet glow color
    ctx.shadowBlur = this.size * 2.5;
    ctx.shadowColor = '#7c3aed';
    ctx.fill();
  }
}

// Large slow-drifting background glowing orbs for ambient lighting
let orbs = [
  { x: 0.15, y: 0.25, size: 280, targetX: 0.2, targetY: 0.3, speed: 0.0007 },
  { x: 0.85, y: 0.75, size: 360, targetX: 0.8, targetY: 0.7, speed: 0.0005 }
];

function drawOrbs() {
  // Reset shadows for drawing orbs to keep it performant
  ctx.shadowBlur = 0;
  
  orbs.forEach(orb => {
    orb.x += (orb.targetX - orb.x) * orb.speed;
    orb.y += (orb.targetY - orb.y) * orb.speed;

    // If close to destination, set new target
    if (Math.abs(orb.x - orb.targetX) < 0.05) orb.targetX = Math.random();
    if (Math.abs(orb.y - orb.targetY) < 0.05) orb.targetY = Math.random();

    const realX = orb.x * canvas.width;
    const realY = orb.y * canvas.height;

    const gradient = ctx.createRadialGradient(realX, realY, 0, realX, realY, orb.size);
    gradient.addColorStop(0, 'rgba(124, 58, 237, 0.05)'); // Very faint electric violet glow
    gradient.addColorStop(0.5, 'rgba(59, 130, 246, 0.015)'); // Drifts into blue
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.beginPath();
    ctx.arc(realX, realY, orb.size, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
  });
}

function init() {
  resizeCanvas();
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  drawOrbs();
  
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  
  requestAnimationFrame(animate);
}

window.addEventListener('resize', resizeCanvas);
init();
animate();

// 2. MOUSE TRACKING GLOW FOR CARDS
const cards = document.querySelectorAll('.card');
cards.forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });
});
