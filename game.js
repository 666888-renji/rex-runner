const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const highScoreSpan = document.getElementById('highScore');
const restartBtn = document.getElementById('restartBtn');

let highScore = parseInt(localStorage.getItem('dinoHighScore') || '0', 10);
highScoreSpan.textContent = highScore;

const GROUND_Y = 250;
const GRAVITY = 0.6;
const JUMP_FORCE = -12;

class Dino {
  constructor() {
    this.x = 60;
    this.y = GROUND_Y;
    this.width = 40;
    this.height = 44;
    this.vy = 0;
    this.grounded = true;
    this.frame = 0;
    this.frameTimer = 0;
  }
  jump() {
    if (this.grounded) {
      this.vy = JUMP_FORCE;
      this.grounded = false;
    }
  }
  update() {
    this.vy += GRAVITY;
    this.y += this.vy;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.grounded = true;
    }
    this.frameTimer++;
    if (this.frameTimer % 6 === 0) this.frame = this.frame === 0 ? 1 : 0;
  }
  draw() {
    ctx.save();
    const legOffset = this.grounded ? (this.frame === 0 ? -3 : 3) : 0;
    ctx.fillStyle = '#4a752c';
    ctx.beginPath();
    ctx.ellipse(this.x + 20, this.y - 38 + 12, 18, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b5e23';
    ctx.beginPath();
    ctx.arc(this.x + 28, this.y - 42 + 12, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x + 29, this.y - 44 + 12, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x + 27, this.y - 44 + 12, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(this.x + 30, this.y - 44 + 12, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a752c';
    ctx.fillRect(this.x + 4, this.y - 24 + 12 + legOffset, 6, 14);
    ctx.fillRect(this.x + 26, this.y - 24 + 12 - legOffset, 6, 14);
    ctx.fillStyle = '#3b5e23';
    ctx.fillRect(this.x + 6, this.y - 12 + 12 + legOffset, 4, 4);
    ctx.fillRect(this.x + 28, this.y - 12 + 12 - legOffset, 4, 4);
    ctx.fillStyle = '#4a752c';
    ctx.fillRect(this.x + 14, this.y - 34 + 12, 5, 5);
    ctx.fillRect(this.x + 20, this.y - 34 + 12, 5, 5);
    ctx.restore();
  }
  getBounds() {
    return { x: this.x + 4, y: this.y - 42 + 12, w: this.width - 8, h: this.height - 6 };
  }
}

class Cactus {
  constructor(x) {
    this.x = x;
    this.width = 14 + Math.random() * 16;
    this.height = 28 + Math.random() * 18;
    this.y = GROUND_Y - this.height + 6;
  }
  update(speed) { this.x -= speed; }
  draw() {
    ctx.fillStyle = '#2d5a1e';
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = '#3d7a2e';
    ctx.fillRect(this.x + 2, this.y + 4, this.width - 4, this.height - 6);
    ctx.fillStyle = '#2d5a1e';
    ctx.fillRect(this.x - 5, this.y + 10, 5, 10);
    ctx.fillRect(this.x + this.width, this.y + 6, 5, 10);
    ctx.fillStyle = '#3d7a2e';
    ctx.fillRect(this.x - 4, this.y + 11, 4, 8);
    ctx.fillRect(this.x + this.width + 1, this.y + 7, 4, 8);
  }
  getBounds() {
    return { x: this.x + 2, y: this.y + 2, w: this.width - 4, h: this.height - 4 };
  }
}

class Ptera {
  constructor(x) {
    this.x = x;
    this.y = GROUND_Y - 60 - Math.random() * 40;
    this.width = 30;
    this.height = 20;
    this.wingUp = false;
    this.flapTimer = 0;
  }
  update(speed) {
    this.x -= speed;
    this.flapTimer++;
    if (this.flapTimer % 8 === 0) this.wingUp = !this.wingUp;
  }
  draw() {
    ctx.fillStyle = '#5f4c3b';
    if (this.wingUp) {
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x - 15, this.y - 12);
      ctx.lineTo(this.x + 15, this.y - 12);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x - 15, this.y + 4);
      ctx.lineTo(this.x + 15, this.y + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#3d2e1f';
    ctx.beginPath();
    ctx.arc(this.x, this.y + 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.arc(this.x - 4, this.y - 6, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  getBounds() {
    return { x: this.x - 12, y: this.y - 8, w: this.width + 4, h: this.height + 4 };
  }
}

class Game {
  constructor() {
    this.reset();
    this.setupInput();
  }
  reset() {
    this.dino = new Dino();
    this.obstacles = [];
    this.clouds = [];
    this.score = 0;
    this.gameOver = false;
    this.speed = 4;
    this.spawnTimer = 0;
    this.minSpawn = 60;
    this.cloudSpawnTimer = 0;
    this.groundOffset = 0;
    for (let i = 0; i < 3; i++) {
      this.clouds.push({ x: Math.random() * 800, y: 20 + Math.random() * 50 });
    }
  }
  setupInput() {
    document.addEventListener('keydown', (e) => {
      if ((e.code === 'Space' || e.code === 'ArrowUp') && !this.gameOver) {
        e.preventDefault();
        this.dino.jump();
      }
      if (e.code === 'Space' && this.gameOver) {
        e.preventDefault();
        this.restart();
      }
    });
    canvas.addEventListener('click', () => {
      if (!this.gameOver) this.dino.jump();
      else this.restart();
    });
    restartBtn.addEventListener('click', () => this.restart());
  }
  restart() {
    this.reset();
  }
  spawnObstacle() {
    if (Math.random() < 0.7) {
      this.obstacles.push(new Cactus(820));
    } else {
      this.obstacles.push(new Ptera(820));
    }
  }
  update() {
    if (this.gameOver) return;
    this.dino.update();
    this.speed = 4 + Math.floor(this.score / 200) * 0.5;
    this.minSpawn = Math.max(40, 60 - Math.floor(this.score / 100) * 2);
    this.spawnTimer++;
    if (this.spawnTimer >= this.minSpawn + Math.random() * 40) {
      this.spawnObstacle();
      this.spawnTimer = 0;
    }
    this.cloudSpawnTimer++;
    if (this.cloudSpawnTimer > 200) {
      this.clouds.push({ x: 820, y: 20 + Math.random() * 50 });
      this.cloudSpawnTimer = 0;
    }
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      this.obstacles[i].update(this.speed);
      if (this.obstacles[i].x < -50) this.obstacles.splice(i, 1);
    }
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      this.clouds[i].x -= this.speed * 0.3;
      if (this.clouds[i].x < -100) this.clouds.splice(i, 1);
    }
    this.groundOffset = (this.groundOffset - this.speed) % 20;
    this.score++;
    const db = this.dino.getBounds();
    for (const obs of this.obstacles) {
      const ob = obs.getBounds();
      if (this.rectCollide(db, ob)) {
        this.gameOver = true;
        const finalScore = Math.floor(this.score / 10);
        if (finalScore > highScore) {
          highScore = finalScore;
          localStorage.setItem('dinoHighScore', String(highScore));
          highScoreSpan.textContent = highScore;
        }
        break;
      }
    }
  }
  rectCollide(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  draw() {
    ctx.fillStyle = '#f7f7f7';
    ctx.fillRect(0, 0, 800, 300);
    for (const c of this.clouds) {
      ctx.fillStyle = '#dfe6e9';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 25 + Math.random() * 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d63031';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('SCORE: ' + Math.floor(this.score / 10), 700, 25);
    ctx.strokeStyle = '#b2bec3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 6);
    ctx.lineTo(800, GROUND_Y + 6);
    ctx.stroke();
    for (let i = 0; i < 46; i++) {
      const gx = this.groundOffset + i * 20;
      if (gx < -20 || gx > 820) continue;
      ctx.fillStyle = '#b2bec3';
      ctx.fillRect(gx, GROUND_Y + 8, 8, 2);
    }
    for (const obs of this.obstacles) obs.draw();
    this.dino.draw();
    if (this.gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, 100, 800, 70);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', 400, 138);
      ctx.font = '16px sans-serif';
      ctx.fillText('点击或按空格重新开始', 400, 165);
      ctx.textAlign = 'left';
    }
  }
  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.loop());
  }
}

const game = new Game();
game.loop();
