// Ambulance Rush — 2D HTML5 Canvas Game Engine & Renderer
(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // HUD Elements
  const hudLevel = document.getElementById('hud-level');
  const hudLevelName = document.getElementById('hud-level-name');
  const hudTimer = document.getElementById('hud-timer');
  const timerBar = document.getElementById('timer-bar');
  const hudHp = document.getElementById('hud-hp');
  const hpBar = document.getElementById('hp-bar');
  const hudSiren = document.getElementById('hud-siren');
  const sirenBar = document.getElementById('siren-bar');
  const hudScore = document.getElementById('hud-score');

  const objBanner = document.getElementById('objective-banner');
  const objText = document.getElementById('objective-text');
  const tutToast = document.getElementById('tutorial-toast');
  const tutText = document.getElementById('tutorial-text');

  // Overlays
  const overlayMenu = document.getElementById('overlay-menu');
  const levelGrid = document.getElementById('level-grid');
  const menuCareerScore = document.getElementById('menu-career-score');
  const overlayPause = document.getElementById('overlay-pause');
  const overlayResult = document.getElementById('overlay-result');
  const resultBadge = document.getElementById('result-badge');
  const resultTitle = document.getElementById('result-title');
  const resultStars = document.getElementById('result-stars');
  const resultSubtitle = document.getElementById('result-subtitle');
  const resTime = document.getElementById('res-time');
  const resHp = document.getElementById('res-hp');
  const resScore = document.getElementById('res-score');
  const btnResNext = document.getElementById('btn-res-next');

  // Save Data
  const STORAGE_KEY = 'ambulance_rush_save_v1';

  function createDefaultSave() {
    return { unlocked: 1, stars: {}, bestTimes: {}, totalScore: 0 };
  }

  let saveData = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...createDefaultSave(), ...JSON.parse(raw) };
      }
    } catch (_) {}
    return createDefaultSave();
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (_) {}
  }

  // Game State
  // Transitions: 'menu' <-> 'playing' -> ('win' | 'lose'), and 'playing' <-> 'paused'
  let currentLevelIdx = 0;
  let state = 'menu'; // 'menu' | 'playing' | 'paused' | 'win' | 'lose'
  let level = null;
  let timeLeft = 45;
  let score = 0;
  let elapsed = 0;
  let hitCooldown = 0;
  let returningToHospital = false;

  // Input State
  const keys = {};
  let pointerActive = false;
  let pointerX = 0;
  let pointerY = 0;

  // Entities
  let player = null;
  let traffic = [];
  let emergencies = [];
  let trains = [];
  let particles = [];
  let popups = [];
  let raindrops = [];
  let trees = [];

  // Initialize decorative trees once
  function generateTrees(lvl) {
    trees = [];
    const candidates = [
      { x: 30, y: 40 }, { x: 35, y: 580 }, { x: 965, y: 40 }, { x: 965, y: 580 },
      { x: 220, y: 35 }, { x: 480, y: 35 }, { x: 740, y: 35 },
      { x: 220, y: 585 }, { x: 480, y: 585 }, { x: 740, y: 585 },
      { x: 30, y: 200 }, { x: 30, y: 390 }, { x: 970, y: 200 }, { x: 970, y: 390 }
    ];
    for (const c of candidates) {
      let blocked = false;
      for (const r of lvl.roads) {
        if (c.x > r.x - 18 && c.x < r.x + r.w + 18 && c.y > r.y - 18 && c.y < r.y + r.h + 18) {
          blocked = true;
          break;
        }
      }
      if (!blocked) trees.push({ x: c.x, y: c.y, r: 14 + (c.x % 5) });
    }
  }

  function initRain() {
    raindrops = [];
    for (let i = 0; i < 110; i++) {
      raindrops.push({
        x: Math.random() * W,
        y: Math.random() * H,
        len: 10 + Math.random() * 12,
        speed: 420 + Math.random() * 180
      });
    }
  }

  function startLevel(idx) {
    currentLevelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    level = LEVELS[currentLevelIdx];
    state = 'playing';
    timeLeft = level.timeLimit;
    elapsed = 0;
    hitCooldown = 0;
    returningToHospital = false;
    particles = [];
    popups = [];

    player = {
      x: level.start.x,
      y: level.start.y,
      vx: 0,
      vy: 0,
      angle: level.start.angle || 0,
      hp: 100,
      r: 16,
      sirenTimer: 0,      // >0 means active
      sirenCooldown: 0,   // >0 means recharging
      hydroplane: 0
    };

    emergencies = level.emergencies.map(e => ({ ...e, rescued: false }));

    traffic = level.traffic.map(t => ({
      ...t,
      w: t.vx !== 0 ? 34 : 20,
      h: t.vx !== 0 ? 20 : 34,
      yieldFactor: 1
    }));

    trains = level.trains.map(tr => ({
      ...tr,
      timer: tr.period * 0.45,
      y: -tr.length - 40,
      active: false,
      warned: false
    }));

    generateTrees(level);
    if (level.weather === 'rain') initRain();
    else raindrops = [];

    overlayMenu.classList.add('hidden');
    overlayPause.classList.add('hidden');
    overlayResult.classList.add('hidden');

    objBanner.classList.remove('hidden');
    updateObjectiveBanner();

    if (level.tutorial) {
      tutText.textContent = level.tutorial;
      tutToast.classList.remove('hidden');
    } else {
      tutToast.classList.add('hidden');
    }

    SFX.stopSiren();
    updateHUD();
  }

  function updateObjectiveBanner() {
    const remaining = emergencies.filter(e => !e.rescued).length;
    if (remaining > 0) {
      objText.textContent = remaining === 1
        ? `🚑 Reach Emergency: ${emergencies.find(e => !e.rescued).label}`
        : `🚑 Reach ${remaining} Emergency Sites!`;
    } else if (level.returnToHospital && returningToHospital) {
      objText.textContent = '🏥 Patient Onboard! Rush back to the Hospital Bay!';
    }
  }

  function renderLevelGrid() {
    levelGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= saveData.unlocked;
      const tile = document.createElement('div');
      tile.className = 'level-tile' + (unlocked ? '' : ' locked') + (idx === currentLevelIdx ? ' active' : '');
      const st = saveData.stars[lvl.id] || 0;
      const starStr = st > 0 ? '★'.repeat(st) + '☆'.repeat(3 - st) : '☆☆☆';
      const bestTime = saveData.bestTimes && saveData.bestTimes[lvl.id];
      const timeLabel = bestTime ? ` • ${bestTime.toFixed(1)}s` : '';
      tile.innerHTML = `
        <span class="tile-num">LEVEL ${lvl.id}</span>
        <span class="tile-name">${lvl.name}</span>
        <span class="tile-stars">${unlocked ? starStr + timeLabel : '🔒'}</span>
      `;
      if (unlocked) {
        tile.addEventListener('click', () => {
          SFX.playClick();
          startLevel(idx);
        });
      }
      levelGrid.appendChild(tile);
    });
  }

  function showMenu() {
    state = 'menu';
    SFX.stopSiren();
    objBanner.classList.add('hidden');
    tutToast.classList.add('hidden');
    overlayPause.classList.add('hidden');
    overlayResult.classList.add('hidden');
    if (menuCareerScore) {
      menuCareerScore.textContent = `Best Career Score: ${(saveData.totalScore || 0).toLocaleString()}`;
    }
    renderLevelGrid();
    overlayMenu.classList.remove('hidden');
  }

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      SFX.suspendAll();
      overlayPause.classList.remove('hidden');
    } else if (state === 'paused') {
      state = 'playing';
      lastTime = performance.now();
      SFX.resumeAll();
      overlayPause.classList.add('hidden');
    }
  }

  function endLevel(won, reason) {
    state = won ? 'win' : 'lose';
    SFX.stopSiren();
    overlayResult.classList.remove('hidden');

    if (won) {
      SFX.playWin();
      const timeBonus = Math.round(timeLeft * 35);
      const hpBonus = Math.round(player.hp * 8);
      const levelScore = 500 + timeBonus + hpBonus;
      score += levelScore;

      let stars = 1;
      if (timeLeft >= level.timeLimit * 0.3 && player.hp >= 60) stars = 2;
      if (timeLeft >= level.timeLimit * 0.48 && player.hp >= 85) stars = 3;

      saveData.stars[level.id] = Math.max(saveData.stars[level.id] || 0, stars);
      const prevBest = saveData.bestTimes[level.id];
      saveData.bestTimes[level.id] = prevBest ? Math.min(prevBest, elapsed) : elapsed;
      if (level.id >= saveData.unlocked && level.id < LEVELS.length) {
        saveData.unlocked = level.id + 1;
      }
      saveData.totalScore = Math.max(saveData.totalScore, score);
      persistSave();

      resultBadge.className = 'result-badge win';
      resultBadge.textContent = 'MISSION COMPLETE';
      resultTitle.textContent = currentLevelIdx === LEVELS.length - 1
        ? 'City Saved! All 10 Levels Complete!'
        : 'Patient Rescued!';
      resultStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      resultSubtitle.textContent = reason || 'Fastest safe route achieved.';
      resTime.textContent = `${timeLeft.toFixed(1)}s`;
      resHp.textContent = `${Math.max(0, Math.round(player.hp))}%`;
      resScore.textContent = levelScore.toLocaleString();

      btnResNext.style.display = currentLevelIdx < LEVELS.length - 1 ? 'inline-block' : 'none';
    } else {
      SFX.playLose();
      resultBadge.className = 'result-badge lose';
      resultBadge.textContent = 'DISPATCH FAILED';
      resultTitle.textContent = reason || 'Time Expired!';
      resultStars.textContent = '☆☆☆';
      resultSubtitle.textContent = 'Try a safer, faster route or use SPACE for Siren Boost.';
      resTime.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;
      resHp.textContent = `${Math.max(0, Math.round(player.hp))}%`;
      resScore.textContent = '0';
      btnResNext.style.display = 'none';
    }
    updateHUD();
  }

  // Helpers
  function isOnRoad(x, y) {
    for (const r of level.roads) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return true;
    }
    return false;
  }

  function circleRectCollide(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < cr * cr;
  }

  function resolveCircleRect(ent, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(ent.x, rx + rw));
    const closestY = Math.max(ry, Math.min(ent.y, ry + rh));
    const dx = ent.x - closestX;
    const dy = ent.y - closestY;
    const distSq = dx * dx + dy * dy;
    if (distSq < ent.r * ent.r) {
      const dist = Math.sqrt(distSq) || 0.001;
      const overlap = ent.r - dist;
      ent.x += (dx / dist) * overlap;
      ent.y += (dy / dist) * overlap;
      return true;
    }
    return false;
  }

  function spawnParticles(x, y, color, count = 12, speed = 130) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.7) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.4 + Math.random() * 0.4,
        maxLife: 0.8,
        color,
        size: 2.5 + Math.random() * 3
      });
    }
  }

  function addPopup(x, y, text, color = '#f8fafc') {
    popups.push({ x, y, text, color, life: 1.1 });
  }

  function damagePlayer(amount, label) {
    if (hitCooldown > 0) return;
    player.hp = Math.max(0, player.hp - amount);
    hitCooldown = 0.65;
    SFX.playHit();
    spawnParticles(player.x, player.y, '#ef4444', 14, 150);
    addPopup(player.x, player.y - 22, label || `-${amount} HP`, '#fca5a5');
    if (player.hp <= 0) {
      endLevel(false, 'Ambulance Disabled!');
    }
  }

  function activateSiren() {
    if (state !== 'playing') return;
    if (player.sirenTimer <= 0 && player.sirenCooldown <= 0) {
      player.sirenTimer = 3.2;
      player.sirenCooldown = 6.5;
      SFX.startSiren();
      addPopup(player.x, player.y - 26, 'SIREN BOOST!', '#38bdf8');
    }
  }

  // Update Loop
  function update(dt) {
    if (state !== 'playing') return;

    elapsed += dt;
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      endLevel(false, 'Golden Hour Expired!');
      return;
    }

    if (hitCooldown > 0) hitCooldown -= dt;

    // Siren timers
    if (player.sirenTimer > 0) {
      player.sirenTimer -= dt;
      if (player.sirenTimer <= 0) {
        player.sirenTimer = 0;
        SFX.stopSiren();
      }
    }
    if (player.sirenCooldown > 0) {
      player.sirenCooldown = Math.max(0, player.sirenCooldown - dt);
    }

    // Input direction
    let ix = 0;
    let iy = 0;
    if (keys['ArrowUp'] || keys['KeyW']) iy -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) iy += 1;
    if (keys['ArrowLeft'] || keys['KeyA']) ix -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) ix += 1;

    if (ix === 0 && iy === 0 && pointerActive) {
      const dx = pointerX - player.x;
      const dy = pointerY - player.y;
      const d = Math.hypot(dx, dy);
      if (d > 14) {
        ix = dx / d;
        iy = dy / d;
      }
    }

    const len = Math.hypot(ix, iy);
    if (len > 0) {
      ix /= len;
      iy /= len;
    }

    const onRoad = isOnRoad(player.x, player.y);
    let maxSpeed = onRoad ? 240 : 120;
    if (player.sirenTimer > 0) maxSpeed *= 1.24;

    // Check puddles
    let inPuddle = false;
    for (const p of level.puddles) {
      if (Math.hypot(player.x - p.x, player.y - p.y) < p.r + player.r * 0.6) {
        inPuddle = true;
        break;
      }
    }
    if (inPuddle) {
      maxSpeed *= 0.62;
      player.hydroplane = 0.25;
    } else if (player.hydroplane > 0) {
      player.hydroplane = Math.max(0, player.hydroplane - dt);
    }

    const accel = player.hydroplane > 0 ? 3.2 : 11.0;
    const targetVx = ix * maxSpeed;
    const targetVy = iy * maxSpeed;
    player.vx += (targetVx - player.vx) * Math.min(1, accel * dt);
    player.vy += (targetVy - player.vy) * Math.min(1, accel * dt);

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    if (Math.hypot(player.vx, player.vy) > 12) {
      const targetAngle = Math.atan2(player.vy, player.vx);
      let diff = targetAngle - player.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.angle += diff * Math.min(1, 12 * dt);
    }

    // Arena bounds
    player.x = Math.max(player.r + 6, Math.min(W - player.r - 6, player.x));
    player.y = Math.max(player.r + 6, Math.min(H - player.r - 6, player.y));

    // Building collisions
    for (const b of level.buildings) {
      if (resolveCircleRect(player, b.x, b.y, b.w, b.h)) {
        player.vx *= 0.5;
        player.vy *= 0.5;
      }
    }

    // Cone / barrier collisions
    for (const c of level.cones) {
      if (resolveCircleRect(player, c.x, c.y, c.w, c.h)) {
        damagePlayer(12, '-12 HP');
      }
    }

    // Fire zones
    for (const f of level.fires) {
      if (Math.hypot(player.x - f.x, player.y - f.y) < f.r + player.r * 0.5) {
        damagePlayer(18, 'FIRE -18 HP');
      }
    }

    // Traffic Lights (red light penalty if crossing intersection center on red)
    for (const l of level.lights) {
      const cycle = ((elapsed + l.offset) % l.period) / l.period;
      l.isRed = cycle >= 0.5;
      if (l.isRed && Math.hypot(player.x - l.x, player.y - l.y) < 22 && player.sirenTimer <= 0) {
        damagePlayer(10, 'RED LIGHT -10 HP');
      }
    }

    // Moving Traffic
    for (const t of traffic) {
      const distToPlayer = Math.hypot(player.x - t.x, player.y - t.y);
      const yielding = player.sirenTimer > 0 && distToPlayer < 190;
      const mult = yielding ? 0.22 : 1.0;

      t.x += t.vx * mult * dt;
      t.y += t.vy * mult * dt;

      if (t.vx !== 0) {
        if (t.x > t.maxX) t.x = t.minX;
        if (t.x < t.minX) t.x = t.maxX;
      }
      if (t.vy !== 0) {
        if (t.y > t.maxY) t.y = t.minY;
        if (t.y < t.minY) t.y = t.maxY;
      }

      if (circleRectCollide(player.x, player.y, player.r, t.x - t.w / 2, t.y - t.h / 2, t.w, t.h)) {
        damagePlayer(18, 'CRASH -18 HP');
        player.vx = -player.vx * 0.6;
        player.vy = -player.vy * 0.6;
      }
    }

    // Trains
    for (const tr of trains) {
      tr.timer += dt;
      const cyclePos = tr.timer % tr.period;
      const warnStart = tr.period - 2.3;
      tr.warning = cyclePos >= warnStart || tr.active;

      if (!tr.active && cyclePos < 0.15 && tr.timer > 1) {
        tr.active = true;
        tr.y = -tr.length - 20;
        SFX.playTrainHorn();
      }
      if (tr.active) {
        tr.y += tr.speed * dt;
        if (circleRectCollide(player.x, player.y, player.r, tr.x - 16, tr.y, 32, tr.length)) {
          damagePlayer(35, 'TRAIN HIT -35 HP');
          player.x += player.x < tr.x ? -28 : 28;
        }
        if (tr.y > H + 40) {
          tr.active = false;
        }
      }
    }

    // Emergencies pickup
    for (const e of emergencies) {
      if (!e.rescued && Math.hypot(player.x - e.x, player.y - e.y) < player.r + 22) {
        e.rescued = true;
        SFX.playPickup();
        spawnParticles(e.x, e.y, '#10b981', 22, 170);
        addPopup(e.x, e.y - 24, 'PATIENT RESCUED!', '#34d399');
        score += 250;

        const allDone = emergencies.every(em => em.rescued);
        if (allDone) {
          if (level.returnToHospital) {
            returningToHospital = true;
            updateObjectiveBanner();
          } else {
            endLevel(true, 'All patients reached safely!');
            return;
          }
        } else {
          updateObjectiveBanner();
        }
      }
    }

    // Hospital return check
    if (level.returnToHospital && returningToHospital) {
      const h = level.hospital;
      if (circleRectCollide(player.x, player.y, player.r, h.x - 10, h.y - 10, h.w + 20, h.h + 20)) {
        endLevel(true, 'Patient delivered safely to Hospital!');
        return;
      }
    }

    // Particles & Popups
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 28 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    // Rain
    for (const r of raindrops) {
      r.x -= r.speed * 0.25 * dt;
      r.y += r.speed * dt;
      if (r.y > H) {
        r.y = -20;
        r.x = Math.random() * (W + 120);
      }
    }

    updateHUD();
  }

  function updateHUD() {
    if (!level) return;
    hudLevel.textContent = `LVL ${level.id} / ${LEVELS.length}`;
    hudLevelName.textContent = level.name;
    hudTimer.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;
    timerBar.style.width = `${Math.max(0, (timeLeft / level.timeLimit) * 100)}%`;

    const hpVal = player ? Math.max(0, Math.round(player.hp)) : 100;
    hudHp.textContent = `${hpVal}%`;
    hpBar.style.width = `${hpVal}%`;

    if (player && player.sirenTimer > 0) {
      hudSiren.textContent = 'ACTIVE!';
      sirenBar.style.width = `${(player.sirenTimer / 3.2) * 100}%`;
    } else if (player && player.sirenCooldown > 0) {
      hudSiren.textContent = `${player.sirenCooldown.toFixed(1)}s`;
      sirenBar.style.width = `${((6.5 - player.sirenCooldown) / 6.5) * 100}%`;
    } else {
      hudSiren.textContent = 'READY';
      sirenBar.style.width = '100%';
    }

    hudScore.textContent = score.toLocaleString();
  }

  // Rendering
  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (!level) return;

    // 1. Grass / Terrain Base
    ctx.fillStyle = level.night ? '#0f2419' : '#1b3b2b';
    ctx.fillRect(0, 0, W, H);

    // Subtle terrain grid
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // 2. Sidewalks / Curbs under roads
    ctx.fillStyle = '#475569';
    for (const r of level.roads) {
      ctx.fillRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12);
    }

    // 3. Asphalt Roads
    ctx.fillStyle = '#1e293b';
    for (const r of level.roads) {
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }

    // Dashed Lane Markings
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 14]);
    for (const r of level.roads) {
      ctx.beginPath();
      if (r.w >= r.h) {
        ctx.moveTo(r.x + 10, r.y + r.h / 2);
        ctx.lineTo(r.x + r.w - 10, r.y + r.h / 2);
      } else {
        ctx.moveTo(r.x + r.w / 2, r.y + 10);
        ctx.lineTo(r.x + r.w / 2, r.y + r.h - 10);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 4. Railway Tracks
    for (const tr of trains) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(tr.x - 16, 0, 32, H);
      ctx.fillStyle = '#78350f';
      for (let y = 8; y < H; y += 18) {
        ctx.fillRect(tr.x - 14, y, 28, 5);
      }
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tr.x - 10, 0, 3, H);
      ctx.fillRect(tr.x + 7, 0, 3, H);
    }

    // 5. Puddles
    for (const p of level.puddles) {
      const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.65)');
      grad.addColorStop(1, 'rgba(14, 116, 144, 0.35)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r, p.r * 0.78, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 6. Fire / Hazmat Zones
    for (const f of level.fires) {
      const pulse = 0.85 + Math.sin(elapsed * 9) * 0.15;
      const grad = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r * pulse);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      grad.addColorStop(0.45, 'rgba(249, 115, 22, 0.85)');
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 16px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText('🔥', f.x, f.y + 6);
    }

    // 7. Construction Cones / Barriers
    for (const c of level.cones) {
      ctx.fillStyle = '#f97316';
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(c.x + 4, c.y + 6, c.w - 8, 6);
      ctx.fillRect(c.x + 4, c.y + c.h - 12, c.w - 8, 6);
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x, c.y, c.w, c.h);
    }

    // 8. Traffic Lights
    for (const l of level.lights) {
      ctx.save();
      ctx.fillStyle = l.isRed ? 'rgba(239, 68, 68, 0.25)' : 'rgba(34, 197, 94, 0.18)';
      ctx.beginPath();
      ctx.arc(l.x, l.y, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(l.x, l.y, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = l.isRed ? '#ef4444' : '#22c55e';
      ctx.beginPath();
      ctx.arc(l.x, l.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9. Buildings
    for (const b of level.buildings) {
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(b.x + 6, b.y + 6, b.w, b.h);
      // Base
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      // Roof
      ctx.fillStyle = b.roof;
      ctx.fillRect(b.x + 5, b.y + 5, b.w - 10, b.h - 10);
      // Label
      if (b.label) {
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.font = 'bold 11px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 4);
      }
    }

    // 10. Hospital
    const h = level.hospital;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(h.x + 5, h.y + 5, h.w, h.h);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.strokeStyle = returningToHospital ? '#22c55e' : '#ef4444';
    ctx.lineWidth = returningToHospital ? 4 : 2;
    ctx.strokeRect(h.x, h.y, h.w, h.h);
    // Red Cross
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(h.x + h.w / 2 - 5, h.y + 12, 10, 28);
    ctx.fillRect(h.x + h.w / 2 - 14, h.y + 21, 28, 10);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px Segoe UI';
    ctx.textAlign = 'center';
    ctx.fillText('HOSPITAL', h.x + h.w / 2, h.y + h.h - 10);

    // 11. Trees
    for (const t of trees) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.arc(t.x + 3, t.y + 3, t.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(t.x - 3, t.y - 3, t.r * 0.65, 0, Math.PI * 2); ctx.fill();
    }

    // 12. Emergencies
    for (const e of emergencies) {
      if (e.rescued) continue;
      const pulse = 18 + Math.sin(elapsed * 7) * 6;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(e.x, e.y, pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(e.x, e.y, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText('+', e.x, e.y + 5);

      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 11px Segoe UI';
      ctx.fillText(e.label, e.x, e.y - 24);
    }

    // 13. Civilian Traffic
    for (const t of traffic) {
      ctx.save();
      ctx.translate(t.x, t.y);
      if (t.vy !== 0) ctx.rotate(t.vy > 0 ? Math.PI / 2 : -Math.PI / 2);
      else if (t.vx < 0) ctx.rotate(Math.PI);

      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(-15, -8, 34, 20);
      ctx.fillStyle = t.color;
      ctx.fillRect(-17, -10, 34, 20);
      // Windshield
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(2, -7, 8, 14);
      // Headlights
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(15, -8, 3, 4);
      ctx.fillRect(15, 4, 3, 4);
      ctx.restore();
    }

    // 14. Trains & Warning Bells
    for (const tr of trains) {
      if (tr.warning) {
        const blink = Math.floor(elapsed * 8) % 2 === 0;
        ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
        ctx.beginPath(); ctx.arc(tr.x - 24, 255, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(tr.x + 24, 365, 7, 0, Math.PI * 2); ctx.fill();
      }
      if (tr.active) {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(tr.x - 14, tr.y, 28, tr.length);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(tr.x - 10, tr.y + 8, 20, tr.length - 16);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(tr.x - 10, tr.y + tr.length - 8, 20, 6);
      }
    }

    // 15. Player Ambulance
    if (player) {
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.rotate(player.angle);

      // Siren Wave Rings
      if (player.sirenTimer > 0) {
        const waveR = 26 + ((elapsed * 90) % 45);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, waveR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(-18, -10, 40, 24);

      // Body
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-20, -12, 40, 24);

      // Red emergency stripe
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-20, -2, 30, 4);

      // Windshield
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(8, -9, 8, 18);

      // Lightbar (red/blue alternating)
      const flash = Math.floor(elapsed * 12) % 2 === 0;
      ctx.fillStyle = flash ? '#ef4444' : '#3b82f6';
      ctx.fillRect(-2, -10, 5, 10);
      ctx.fillStyle = flash ? '#3b82f6' : '#ef4444';
      ctx.fillRect(-2, 0, 5, 10);

      // Headlights
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(18, -10, 3, 5);
      ctx.fillRect(18, 5, 3, 5);

      ctx.restore();
    }

    // 16. Night Lighting Overlay
    if (level.night && player) {
      ctx.save();
      ctx.fillStyle = 'rgba(4, 9, 20, 0.68)';
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      // Cut out headlight cone
      const hx = player.x + Math.cos(player.angle) * 20;
      const hy = player.y + Math.sin(player.angle) * 20;
      ctx.moveTo(hx, hy);
      ctx.arc(hx, hy, 220, player.angle - 0.45, player.angle + 0.45);
      ctx.closePath();
      ctx.fill('evenodd');
      ctx.restore();
    }

    // 17. Rain Particles
    if (raindrops.length > 0) {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const r of raindrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.25, r.y + r.len);
      }
      ctx.stroke();
    }

    // 18. FX Particles & Popups
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const pop of popups) {
      ctx.globalAlpha = Math.min(1, pop.life);
      ctx.fillStyle = pop.color;
      ctx.font = 'bold 13px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;
  }

  // Main Loop
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // Event Listeners
  const btnSound = document.getElementById('btn-sound');

  function toggleMuteUI() {
    const muted = SFX.toggleMute();
    btnSound.textContent = muted ? '🔇' : '🔊';
  }

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      activateSiren();
    }
    if (e.code === 'KeyR' && state !== 'menu') {
      startLevel(currentLevelIdx);
    }
    if (e.code === 'KeyM') {
      toggleMuteUI();
    }
    if (e.code === 'KeyP') {
      togglePause();
    }
    if (e.code === 'Escape' && state !== 'menu') {
      SFX.playClick();
      showMenu();
    }
    if (e.code === 'Enter' && (state === 'win' || state === 'lose')) {
      e.preventDefault();
      SFX.playClick();
      if (state === 'win' && currentLevelIdx < LEVELS.length - 1) {
        startLevel(currentLevelIdx + 1);
      } else {
        startLevel(currentLevelIdx);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'playing') {
      togglePause();
    }
  });

  function updatePointer(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    pointerX = ((clientX - rect.left) / rect.width) * W;
    pointerY = ((clientY - rect.top) / rect.height) * H;
  }

  canvas.addEventListener('mousedown', (e) => { pointerActive = true; updatePointer(e); });
  window.addEventListener('mousemove', (e) => { if (pointerActive) updatePointer(e); });
  window.addEventListener('mouseup', () => { pointerActive = false; });
  canvas.addEventListener('touchstart', (e) => { pointerActive = true; updatePointer(e); }, { passive: true });
  canvas.addEventListener('touchmove', (e) => { if (pointerActive) updatePointer(e); }, { passive: true });
  canvas.addEventListener('touchend', () => { pointerActive = false; });

  // Buttons
  btnSound.addEventListener('click', toggleMuteUI);

  document.getElementById('btn-levels').addEventListener('click', () => {
    SFX.playClick();
    showMenu();
  });

  document.getElementById('btn-restart').addEventListener('click', () => {
    SFX.playClick();
    startLevel(currentLevelIdx);
  });

  document.getElementById('btn-play-current').addEventListener('click', () => {
    SFX.playClick();
    startLevel(currentLevelIdx);
  });

  document.getElementById('btn-unlock-all').addEventListener('click', () => {
    SFX.playClick();
    saveData.unlocked = LEVELS.length;
    persistSave();
    renderLevelGrid();
  });

  document.getElementById('btn-res-menu').addEventListener('click', () => {
    SFX.playClick();
    showMenu();
  });

  document.getElementById('btn-res-retry').addEventListener('click', () => {
    SFX.playClick();
    startLevel(currentLevelIdx);
  });

  btnResNext.addEventListener('click', () => {
    SFX.playClick();
    if (currentLevelIdx < LEVELS.length - 1) {
      startLevel(currentLevelIdx + 1);
    }
  });

  // Boot
  btnSound.textContent = SFX.muted ? '🔇' : '🔊';
  showMenu();
  requestAnimationFrame(loop);
})();
