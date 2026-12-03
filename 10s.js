const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const cmdDisplay = document.getElementById('command-display');

let score = 0;
let isGameOver = false;
let frameCount = 0;

const GROUND_Y = 216;
const INPUT_GRACE_FRAMES = 14;
let inputGraceTimer = 0;
let inputHistory = [];

// 気力ゲージ（スーパーコンボゲージ）設定
const MAX_GAUGE = 100;
let superGauge = 0;

// プレイヤー設定（リュウ）
const player = {
  x: 50,
  y: GROUND_Y,
  vy: 0,
  width: 48,
  height: 64,
  poseTimer: 0,
  shoryukenTimer: 0,
  isJumping: false
};

let hadoukens = [];
let enemies = [];
let particles = [];
let floatingTexts = [];

// パレット
const palette = {
  'H': '#3e2723', // 茶髪
  'R': '#e53935', // 赤（ハチマキ・グローブ・ベガ軍服）
  'S': '#ffcc80', // 肌色
  'W': '#f5f5f5', // 白道着・白目
  'B': '#212121', // 黒（帯・ブーツ・ヘルメット影）
  'U': '#1e88e5', // 青（シャドルー兵）
  'C': '#00e5ff', // 水色（バイザー）
  'P': '#9c27b0', // 紫（サイコパワー）
  'Y': '#ffd600', // 黄色（バッジ）
  'G': '#00e676', // 緑（波動拳専用シールド兵の盾・装甲）
  'O': '#ff6d00'  // オレンジ（昇龍拳専用ジェット兵）
};

// リュウのドット絵（通常・波動・昇龍・ジャンプ）
const spriteIdle = [
  "..HHHHHH....",
  ".HHHHHHHH...",
  ".RRRRRRRRR..",
  ".HHSSSSSH...",
  ".HSSSSSSH...",
  "..SSSSSS....",
  ".WWWWWWWW...",
  "SSWWWWWWSS..",
  "RRWWWWWWSS..",
  "..BBBBBB....",
  ".WWWWWWWW...",
  ".WWW..WWW...",
  ".WWW..WWW...",
  ".WW....WW...",
  ".SS....SS...",
  ".SS....SS..."
];

const spriteHadou = [
  "..HHHHHH....",
  ".HHHHHHHH...",
  ".RRRRRRRRR..",
  ".HHSSSSSH...",
  ".HSSSSSSH...",
  "..SSSSSS....",
  ".WWWWWWWWW..",
  ".WWWWWWSSSS.",
  ".WWWWWWSSSRR",
  "..BBBBBB....",
  ".WWWWWWWW...",
  ".WWW...WWW..",
  "WWW.....WWW.",
  "WW.......WW.",
  "SS.......SS.",
  "SS.......SS."
];

const spriteShoryu = [
  "........RR..",
  "........SS..",
  "........SS..",
  "..HHHHHHWW..",
  ".HHHHHHHHW..",
  ".RRRRRRRRR..",
  ".HHSSSSSH...",
  ".HSSSSSSH...",
  "..WWWWWWWW..",
  ".SSWWWWWW...",
  ".RRWWWWWW...",
  "...BBBBBB...",
  "..WWWWWWW...",
  "..WWW..WW...",
  "..SS...SS...",
  "........SS.."
];

const spriteJump = [
  "..HHHHHH....",
  ".HHHHHHHH...",
  ".RRRRRRRRR..",
  ".HHSSSSSH...",
  ".HSSSSSSH...",
  "..SSSSSS....",
  ".WWWWWWWW...",
  "SSWWWWWWSS..",
  "RRWWWWWWSS..",
  "..BBBBBB....",
  ".WWWWWWWWW..",
  "WWWW...WWWW.",
  "SS.......SS.",
  "............",
  "............",
  "............"
];

// 1. 通常地上敵：シャドルー兵
const spriteSoldier = [
  "....BBBBBB..",
  "...BBBBBBBB.",
  "..CCBBBBBBBB",
  "..CCSSSSSSSS",
  "...SSSSSSSS.",
  "....SSSSSS..",
  "...UUUUUUUU.",
  "..SSUUUUUUSS",
  ".BBBUUUUUUBB",
  "...BBBBBBBB.",
  "...UUUUUUUU.",
  "...UUU..UUU.",
  "...UUU..UUU.",
  "...BBB..BBB.",
  "..BBBB..BBBB",
  "..BBBB..BBBB"
];

// 2. 波動拳専用敵：シールド兵
const spriteShield = [
  ".GGGG..BBBB.",
  "GGGGGBBBBBBB",
  "GGWGGCCBBBBB",
  "GGWGGCCSSSSS",
  "GGGGGGSSSSSS",
  "GGWGGGGGGGG.",
  "GGGGGGGGGGG.",
  "GGWGGGGGGGGS",
  "GGGGGGGGGGGB",
  ".GGGG.BBBBBB",
  "......GGGGGG",
  "......GGG..G",
  "......GGG..G",
  "......BBB..B",
  ".....BBBB..B",
  ".....BBBB..B"
];

// 3. 通常空中敵：ベガ風
const spriteVega = [
  "....RRRRRR....",
  "...RRRRRRRR...",
  "..RRRRRRRRRR..",
  ".BBBYRRRRRR...",
  "..WWSSSSSSSS..",
  "...SSSSSSSS...",
  "..RRRRRRRRRRPP",
  "SSRRRRRRRRPPPP",
  "..RRRRRRRRPPPP",
  "...YYYYYYPPPPP",
  "...RRRRRRRRPP.",
  "..RRRR..RRRR..",
  ".BBBB....BBBB.",
  "BBBB......BBBB"
];

// 4. 昇龍拳専用敵：高高度ジェット兵
const spriteJet = [
  "......OOOO....",
  "....OOOOOOOO..",
  "..CCOOOOOOOOYY",
  "CCCCOOOOOOOO..",
  "..OOOOOOOOOOYY",
  "....OOOOOO....",
  "......YY......"
];

function drawSprite(sprite, x, y, pixelSize = 4) {
  for (let row = 0; row < sprite.length; row++) {
    for (let col = 0; col < sprite[row].length; col++) {
      const char = sprite[row][col];
      if (char !== '.') {
        ctx.fillStyle = palette[char];
        ctx.fillRect(x + col * pixelSize, y + row * pixelSize, pixelSize, pixelSize);
      }
    }
  }
}

function drawRyu(x, y, state) {
  let sprite = spriteIdle;
  if (state === 'shoryu') sprite = spriteShoryu;
  else if (state === 'hadou') sprite = spriteHadou;
  else if (state === 'jump') sprite = spriteJump;

  drawSprite(sprite, x, y, 4);

  if (state === 'shoryu') {
    ctx.beginPath();
    ctx.arc(x + 40, y + 8, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 100, 0, 0.5)';
    ctx.fill();
  }

  const wave = Math.sin(frameCount * 0.2) * 3;
  ctx.fillStyle = '#e53935';
  ctx.fillRect(x - 8, y + (state === 'shoryu' ? 20 : 8) + wave, 12, 4);
  ctx.fillRect(x - 14, y + (state === 'shoryu' ? 24 : 12) - wave, 10, 4);
}

// キー入力イベント
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();

  if (isGameOver && key === 'r') {
    resetGame();
    return;
  }
  if (isGameOver) return;

  if (key === 'w') {
    if (!e.repeat) {
      if (player.y >= GROUND_Y - 2 && player.shoryukenTimer === 0) {
        player.vy = -12.5;
        player.isJumping = true;
      }
      inputHistory.push('W');
      if (inputHistory.length > 6) inputHistory.shift();
      inputGraceTimer = INPUT_GRACE_FRAMES;
      updateCommandUI();
    }
  } else if (key === 'a' || key === 's' || key === 'd') {
    if (!e.repeat) {
      inputHistory.push(key.toUpperCase());
      if (inputHistory.length > 6) inputHistory.shift();
      inputGraceTimer = INPUT_GRACE_FRAMES;
      updateCommandUI();
    }
  } else if (e.code === 'Space') {
    e.preventDefault();
    if (!e.repeat) {
      checkCommand();
    }
  }
});

function updateCommandUI() {
  if (inputHistory.length === 0) {
    cmdDisplay.style.color = '#777';
    cmdDisplay.textContent = 'コマンド履歴: なし （Wでジャンプ）';
  } else {
    const recent = inputHistory.slice(-5).join(' → ');
    cmdDisplay.style.color = '#00d4ff';
    cmdDisplay.textContent = `入力中: ${recent} (残り ${inputGraceTimer}F)`;
  }
}

function checkCommand() {
  const seq4 = inputGraceTimer > 0 ? inputHistory.slice(-4).join('') : '';
  const seq3 = inputGraceTimer > 0 ? inputHistory.slice(-3).join('') : '';
  const seq2 = inputGraceTimer > 0 ? inputHistory.slice(-2).join('') : '';

  if (seq4 === 'SDSD') {
    if (superGauge >= MAX_GAUGE) {
      superGauge = 0;
      shootHadouken('shinkuu');
      cmdDisplay.style.color = '#ffaa00';
      cmdDisplay.textContent = '★ 真空波動拳！！（全敵貫通・一撃必殺） ★';
      player.poseTimer = 25;
    } else {
      shootHadouken('normal');
      cmdDisplay.style.color = '#00d4ff';
      cmdDisplay.textContent = '波動拳！（真空波動拳はゲージMAXが必要）';
      player.poseTimer = 18;
    }
  } else if (seq3 === 'DSD' && !player.isJumping) {
    executeShoryuken();
    cmdDisplay.style.color = '#ff5252';
    cmdDisplay.textContent = '昇龍拳！！';
  } else if (seq2 === 'SD') {
    shootHadouken('normal');
    cmdDisplay.style.color = '#00d4ff';
    cmdDisplay.textContent = player.isJumping ? '空中波動拳！' : '波動拳！';
    player.poseTimer = 18;
  } else {
    shootHadouken('weak');
    cmdDisplay.style.color = '#aaa';
    cmdDisplay.textContent = '弱気弾（シールド兵・飛行兵には効かない）';
    player.poseTimer = 12;
  }

  inputHistory = [];
  inputGraceTimer = 0;
}

function shootHadouken(type) {
  let radius = 14;
  let speed = 9.5;
  let color = '#00d4ff';
  let isSuper = false;

  if (type === 'shinkuu') {
    radius = 36;
    speed = 14;
    color = '#ffaa00';
    isSuper = true;
  } else if (type === 'weak') {
    radius = 8;
    speed = 6.5;
    color = '#80deea';
  }

  hadoukens.push({
    x: player.x + 52,
    y: player.y + 30,
    radius: radius,
    speed: speed,
    type: type,
    isSuper: isSuper,
    color: color
  });
}

function executeShoryuken() {
  if (player.y >= GROUND_Y - 10) {
    player.vy = -13.5;
    player.shoryukenTimer = 34;
    player.isJumping = false;
  }
}

// 詰み配置防止アルゴリズム付き・敵生成ロジック
function trySpawnEnemy() {
  if (enemies.length >= 3) return;

  const targetX = player.x + player.width;
  let latestArrivalFrames = 0;

  enemies.forEach(e => {
    const dist = Math.max(0, e.x - targetX);
    const framesToArrive = dist / e.speed;
    if (framesToArrive > latestArrivalFrames) {
      latestArrivalFrames = framesToArrive;
    }
  });

  const MIN_GAP_FRAMES = 36;
  const rand = Math.random();
  let candidate;

  if (score >= 30 && rand < 0.28) {
    candidate = {
      type: 'jet',
      x: canvas.width,
      y: 65,
      width: 56,
      height: 28,
      speed: 3.6 + Math.random() * 0.8,
      color: '#ff6d00'
    };
  } else if (score >= 15 && rand < 0.55) {
    candidate = {
      type: 'shield',
      x: canvas.width,
      y: GROUND_Y,
      width: 48,
      height: 64,
      speed: 2.0 + Math.random() * 0.8,
      color: '#00e676'
    };
  } else if (score >= 20 && rand < 0.75) {
    candidate = {
      type: 'vega',
      x: canvas.width,
      y: 85 + Math.random() * 35,
      width: 56,
      height: 56,
      speed: 2.8 + Math.random() * 0.9,
      color: '#ab47bc'
    };
  } else {
    candidate = {
      type: 'soldier',
      x: canvas.width,
      y: GROUND_Y,
      width: 48,
      height: 64,
      speed: 2.2 + Math.random() * 1.2 + Math.min(1.5, score * 0.015),
      color: '#1e88e5'
    };
  }

  const newArrivalFrames = (candidate.x - targetX) / candidate.speed;

  if (enemies.length > 0 && newArrivalFrames < latestArrivalFrames + MIN_GAP_FRAMES) {
    const requiredArrivalFrames = latestArrivalFrames + MIN_GAP_FRAMES;
    const adjustedSpeed = (candidate.x - targetX) / requiredArrivalFrames;

    if (adjustedSpeed < 1.4) {
      return;
    }
    candidate.speed = adjustedSpeed;
  }

  enemies.push(candidate);
}

function addGauge(amount) {
  superGauge = Math.min(MAX_GAUGE, superGauge + amount);
}

function addFloatingText(text, x, y, color) {
  floatingTexts.push({
    text: text,
    x: x,
    y: y,
    color: color,
    life: 30
  });
}

function createExplosion(x, y, color) {
  for (let i = 0; i < 15; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      life: 22,
      color: color
    });
  }
}

function update() {
  if (isGameOver) return;
  frameCount++;

  if (inputGraceTimer > 0) {
    inputGraceTimer--;
    updateCommandUI();

    if (inputGraceTimer === 0) {
      inputHistory = [];
      updateCommandUI();
    }
  }

  if (frameCount % Math.max(40, 95 - Math.floor(score / 3)) === 0) {
    trySpawnEnemy();
  }

  if (player.y < GROUND_Y || player.vy < 0) {
    player.y += player.vy;
    player.vy += 0.62;
    if (player.y >= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      player.isJumping = false;
    }
  }

  if (player.poseTimer > 0) player.poseTimer--;
  if (player.shoryukenTimer > 0) player.shoryukenTimer--;

  // 波動拳の移動
  for (let i = hadoukens.length - 1; i >= 0; i--) {
    const h = hadoukens[i];
    h.x += h.speed;
    if (h.x - h.radius > canvas.width) {
      hadoukens.splice(i, 1);
    }
  }

  // 敵の移動と判定
  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];
    enemy.x -= enemy.speed;

    if (enemy.x + enemy.width < 0) {
      enemies.splice(i, 1);
      score += 5;
      scoreEl.textContent = score;
      addFloatingText('DODGE! +5', 60, GROUND_Y - 10, '#80deea');
      continue;
    }

    if (enemy.type === 'vega' && enemy.x < 460) {
      enemy.y += 1.4;
    }

    if (enemy.type === 'jet' && enemy.x < 145) {
      enemy.y += 4.5;
    }

    // 昇龍拳の攻撃判定
    if (player.shoryukenTimer > 0) {
      if (
        enemy.x < player.x + player.width + 38 &&
        enemy.x + enemy.width > player.x - 10 &&
        enemy.y < player.y + player.height &&
        enemy.y + enemy.height > player.y - 35
      ) {
        if (enemy.type === 'shield') {
          enemy.x += 25;
          addFloatingText('GUARD! (波動拳で倒せ)', enemy.x, enemy.y - 10, '#00e676');
        } else {
          createExplosion(enemy.x + 24, enemy.y + 20, '#ff9800');
          const bonus = enemy.type === 'jet' ? 40 : 25;
          addFloatingText(`+${bonus} SHORYU!`, enemy.x, enemy.y - 10, '#ff9800');
          enemies.splice(i, 1);
          score += bonus;
          scoreEl.textContent = score;
          addGauge(35);
          continue;
        }
      }
    }

    // プレイヤー被弾判定
    if (
      player.shoryukenTimer === 0 &&
      enemy.x < player.x + player.width - 14 &&
      enemy.x + enemy.width > player.x + 14 &&
      enemy.y < player.y + player.height - 10 &&
      enemy.y + enemy.height > player.y + 10
    ) {
      isGameOver = true;
    }

    // 波動拳の攻撃判定
    for (let j = hadoukens.length - 1; j >= 0; j--) {
      const h = hadoukens[j];
      if (
        h.x + h.radius > enemy.x &&
        h.x - h.radius < enemy.x + enemy.width &&
        h.y + h.radius > enemy.y &&
        h.y - h.radius < enemy.y + enemy.height
      ) {
        if (enemy.type === 'shield' && h.type === 'weak') {
          createExplosion(h.x, h.y, '#00e676');
          addFloatingText('GUARD! (S→D波動拳!)', enemy.x, enemy.y - 10, '#00e676');
          hadoukens.splice(j, 1);
          break;
        }

        if (enemy.type === 'jet' && !h.isSuper) {
          createExplosion(h.x, h.y, '#ff6d00');
          addFloatingText('NO EFFECT! (昇龍拳D→S→D!)', enemy.x, enemy.y - 10, '#ff6d00');
          hadoukens.splice(j, 1);
          break;
        }

        createExplosion(enemy.x + 24, enemy.y + 30, enemy.color);
        const pts = enemy.type === 'shield' ? 30 : (h.isSuper ? 25 : 10);
        if (enemy.type === 'shield') {
          addFloatingText('SHIELD BREAK! +30', enemy.x, enemy.y - 10, '#00d4ff');
        }
        enemies.splice(i, 1);
        score += pts;
        scoreEl.textContent = score;

        if (!h.isSuper) {
          addGauge(enemy.type === 'shield' ? 30 : 20);
          hadoukens.splice(j, 1);
        }
        break;
      }
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 0.8;
    ft.life--;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }
}

function drawEnemyGuide() {
  const boxX = 240;
  const boxY = 10;
  const boxW = 548;
  const boxH = 44;

  ctx.fillStyle = 'rgba(10, 25, 47, 0.85)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.textAlign = 'left';
  ctx.font = 'bold 11px sans-serif';

  // 1. シールド兵（緑）
  drawSprite(spriteShield, boxX + 8, boxY + 6, 2);
  ctx.fillStyle = '#00e676';
  ctx.fillText('緑シールド兵', boxX + 36, boxY + 19);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('波動拳(S→D)のみ', boxX + 36, boxY + 34);

  // 2. ジェット兵（オレンジ）
  drawSprite(spriteJet, boxX + 148, boxY + 14, 2);
  ctx.fillStyle = '#ff6d00';
  ctx.fillText('オレンジ飛行兵', boxX + 182, boxY + 19);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('昇龍拳(D→S→D)のみ', boxX + 182, boxY + 34);

  // 3. 通常兵・ベガ
  drawSprite(spriteSoldier, boxX + 312, boxY + 6, 2);
  drawSprite(spriteVega, boxX + 338, boxY + 8, 2);
  ctx.fillStyle = '#90caf9';
  ctx.fillText('青兵士 / 紫ベガ', boxX + 372, boxY + 19);
  ctx.fillStyle = '#cccccc';
  ctx.fillText('全攻撃が有効', boxX + 372, boxY + 34);

  // 4. 真空波動拳（全敵貫通）
  ctx.fillStyle = '#ffd600';
  ctx.fillText('★真空波動拳', boxX + 468, boxY + 19);
  ctx.fillStyle = '#ffecb3';
  ctx.fillText('全敵を一撃貫通', boxX + 468, boxY + 34);
}

function drawSuperGauge() {
  const gaugeX = 20;
  const gaugeY = GROUND_Y + 74;
  const gaugeW = 240;
  const gaugeH = 18;
  const isMax = superGauge >= MAX_GAUGE;

  ctx.fillStyle = '#0a192f';
  ctx.fillRect(gaugeX - 2, gaugeY - 2, gaugeW + 4, gaugeH + 4);
  ctx.strokeStyle = isMax ? '#ffd600' : '#00d4ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(gaugeX - 2, gaugeY - 2, gaugeW + 4, gaugeH + 4);

  if (isMax) {
    ctx.fillStyle = Math.floor(frameCount / 6) % 2 === 0 ? '#ffd600' : '#ff6d00';
  } else {
    ctx.fillStyle = '#00b0ff';
  }
  ctx.fillRect(gaugeX, gaugeY, gaugeW * (superGauge / MAX_GAUGE), gaugeH);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  const label = isMax ? 'SUPER COMBO [MAX! 真空波動拳OK]' : `SUPER COMBO: ${superGauge}%`;
  ctx.fillText(label, gaugeX + 6, gaugeY + 14);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0f3460';
  ctx.fillRect(0, GROUND_Y + 64, canvas.width, 40);

  drawSuperGauge();
  drawEnemyGuide();

  ctx.fillStyle = '#80deea';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('【W】ジャンプ（敵を飛び越え回避 ＋5pt / 空中波動拳も可）', canvas.width - 16, GROUND_Y + 88);

  if (inputGraceTimer > 0) {
    const barWidth = 140;
    const ratio = inputGraceTimer / INPUT_GRACE_FRAMES;
    ctx.fillStyle = '#333';
    ctx.fillRect(20, 20, barWidth, 10);
    ctx.fillStyle = ratio > 0.4 ? '#00d4ff' : '#ff5252';
    ctx.fillRect(20, 20, barWidth * ratio, 10);
    ctx.fillStyle = '#fff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`INPUT WINDOW: ${inputGraceTimer}F`, 20, 44);
  }

  let ryuState = 'idle';
  if (player.shoryukenTimer > 0) ryuState = 'shoryu';
  else if (player.poseTimer > 0) ryuState = 'hadou';
  else if (player.isJumping) ryuState = 'jump';

  drawRyu(player.x, player.y, ryuState);

  enemies.forEach(enemy => {
    if (enemy.type === 'vega') {
      ctx.beginPath();
      ctx.arc(enemy.x + 28, enemy.y + 28, 30 + Math.sin(frameCount * 0.3) * 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(156, 39, 176, 0.35)';
      ctx.fill();
      drawSprite(spriteVega, enemy.x, enemy.y, 4);
    } else if (enemy.type === 'jet') {
      ctx.fillStyle = '#ff3d00';
      ctx.fillRect(enemy.x + enemy.width, enemy.y + 10, 10 + Math.random() * 8, 8);
      drawSprite(spriteJet, enemy.x, enemy.y, 4);
    } else if (enemy.type === 'shield') {
      const stepY = Math.sin(frameCount * 0.2 + enemy.x * 0.05) * 1.5;
      drawSprite(spriteShield, enemy.x, enemy.y + stepY, 4);
      ctx.strokeStyle = 'rgba(0, 230, 118, 0.6)';
      ctx.lineWidth = 2;
      ctx.strokeRect(enemy.x - 2, enemy.y + stepY, 24, 38);
    } else {
      const stepY = Math.sin(frameCount * 0.25 + enemy.x * 0.05) * 2;
      drawSprite(spriteSoldier, enemy.x, enemy.y + stepY, 4);
    }
  });

  hadoukens.forEach(h => {
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
    ctx.fillStyle = h.color;
    ctx.shadowBlur = h.isSuper ? 25 : 15;
    ctx.shadowColor = h.color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(h.x + h.radius * 0.2, h.y, h.radius * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  particles.forEach(p => {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 6, 6);
  });

  floatingTexts.forEach(ft => {
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x + 20, ft.y);
  });

  if (isGameOver) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e94560';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('YOU LOSE', canvas.width / 2, canvas.height / 2 - 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText('Rキーでコンティニュー', canvas.width / 2, canvas.height / 2 + 35);
  }
}

function resetGame() {
  score = 0;
  scoreEl.textContent = score;
  superGauge = 0;
  isGameOver = false;
  player.y = GROUND_Y;
  player.vy = 0;
  player.shoryukenTimer = 0;
  player.isJumping = false;
  enemies = [];
  hadoukens = [];
  particles = [];
  floatingTexts = [];
  inputHistory = [];
  inputGraceTimer = 0;
  cmdDisplay.style.color = '#00d4ff';
  cmdDisplay.textContent = 'コマンド履歴: なし （Wでジャンプ）';
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();