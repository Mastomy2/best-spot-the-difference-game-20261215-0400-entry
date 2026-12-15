// main.js — Twin Lanterns game loop, input, HUD and scoring.
// Two canvases paint the same scene; the right one carries the level's
// difference flags. Clicking either picture marks the spot on both.

import { LEVELS } from "./levels.js";
import { SCENE_W, SCENE_H } from "./scenes.js";
import * as sfx from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvasLeft = $("canvas-left");
const canvasRight = $("canvas-right");
const ctxLeft = canvasLeft.getContext("2d");
const ctxRight = canvasRight.getContext("2d");

const state = {
  levelIndex: 0,
  found: new Set(),          // indexes into level.differences
  foundAt: new Map(),        // index -> timestamp for the pop animation
  score: 0,
  sceneScore: 0,
  combo: 1,
  lastFindAt: 0,
  mistakes: 0,
  hintsLeft: 3,
  hint: null,                // {index, until}
  wrongMarks: [],            // {x, y, until}
  timeLeft: 180,
  playing: false,
  paused: false,
  finished: false,
  completed: new Set(),
  crosshair: { x: SCENE_W / 2, y: SCENE_H / 2, visible: false },
  toastTimer: 0,
  lastTickSecond: -1,
};

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().differences.length - state.found.size;
const altFlags = () => new Set(level().differences.map((d) => d.flag));

/* ---------------- HUD ---------------- */
function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
function refreshHud() {
  $("level-name").textContent = level().name;
  $("remain-count").textContent = remaining();
  $("remain-dots").innerHTML = level().differences
    .map((_, i) => `<i class="${state.found.has(i) ? "found" : ""}"></i>`).join("");
  $("timer").textContent = fmtTime(state.timeLeft);
  $("timer").classList.toggle("low", state.timeLeft <= 20 && state.playing);
  $("time-fill").style.width = `${Math.max(0, (state.timeLeft / level().seconds) * 100)}%`;
  $("score").textContent = state.score.toLocaleString("en-US");
  $("combo").textContent = `×${state.combo}`;
  $("mistakes").textContent = state.mistakes;
  $("hint-count").textContent = state.hintsLeft;
  $("btn-hint").disabled = state.hintsLeft <= 0 || !state.playing;
  document.querySelectorAll(".level-tab").forEach((tab, i) => {
    tab.classList.toggle("active", i === state.levelIndex);
    tab.classList.toggle("done", state.completed.has(i));
  });
  const foundLabels = [...state.found].map((i) => level().differences[i].label);
  $("found-list").textContent = foundLabels.length
    ? foundLabels.slice(-3).join(" · ")
    : "nothing yet — trust your eyes";
}
function toast(text, bad = false, ms = 1900) {
  const el = $("toast");
  el.textContent = text;
  el.className = `show${bad ? " bad" : ""}`;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => { el.className = ""; }, ms);
}

/* ---------------- scene flow ---------------- */
function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.combo = 1;
  state.mistakes = 0;
  state.sceneScore = 0;
  state.hintsLeft = level().hints;
  state.hint = null;
  state.wrongMarks = [];
  state.timeLeft = level().seconds;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  $("overlay").hidden = true;
  $("btn-pause").textContent = "Pause";
  refreshHud();
  toast(`${level().name} — find ${level().differences.length} differences`, false, 2200);
}
function showOverlay({ kicker, title, body, stats, nextLabel }) {
  $("overlay-kicker").textContent = kicker;
  $("overlay-title").textContent = title;
  $("overlay-body").textContent = body;
  $("overlay-stats").innerHTML = stats
    .map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("");
  $("btn-next").textContent = nextLabel;
  $("overlay").hidden = false;
}
function completeLevel() {
  state.playing = false;
  state.finished = true;
  state.completed.add(state.levelIndex);
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  state.sceneScore += timeBonus;
  sfx.playWin();
  refreshHud();
  const last = state.levelIndex === LEVELS.length - 1;
  const allDone = state.completed.size === LEVELS.length;
  showOverlay({
    kicker: allDone ? "Every scene solved" : "Scene complete",
    title: allDone ? "Twin Lanterns champion" : "Every secret found",
    body: allDone
      ? "Four scenes, twenty-eight differences, one very sharp pair of eyes. Replay any scene to beat your score."
      : `${level().place} Time bonus +${timeBonus}. The next picture is already hanging beside its twin.`,
    stats: [
      [state.sceneScore.toLocaleString("en-US"), "scene score"],
      [fmtTime(state.timeLeft), "time to spare"],
      [state.mistakes, state.mistakes === 1 ? "mistake" : "mistakes"],
      [state.score.toLocaleString("en-US"), "total score"],
    ],
    nextLabel: last ? "Back to Lantern Harbor" : `Next: ${LEVELS[state.levelIndex + 1].name}`,
  });
}
function timeOut() {
  state.playing = false;
  state.finished = true;
  sfx.playLose();
  refreshHud();
  showOverlay({
    kicker: "Time's up",
    title: `${remaining()} still hiding`,
    body: `The lanterns dim over ${level().name}. ${remaining()} difference${remaining() === 1 ? "" : "s"} stayed hidden — study the pair once more and try again.`,
    stats: [
      [`${state.found.size}/${level().differences.length}`, "found"],
      [state.mistakes, state.mistakes === 1 ? "mistake" : "mistakes"],
      [state.score.toLocaleString("en-US"), "total score"],
    ],
    nextLabel: "Try this scene again",
  });
}

/* ---------------- marking differences ---------------- */
function markSpot(x, y, holder) {
  if (!state.playing || state.paused || state.finished) return;
  const diffs = level().differences;
  let hit = -1, best = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < best) { hit = i; best = dist; }
  });
  // Clicking an already-found difference is a gentle no-op, never a penalty.
  const already = diffs.some((d, i) => state.found.has(i) && Math.hypot(x - d.x, y - d.y) <= d.r);
  if (hit === -1 && already) { toast("Already found that one"); return; }

  if (hit >= 0) {
    const now = performance.now();
    state.combo = now - state.lastFindAt < 12000 ? Math.min(state.combo + 1, 8) : 1;
    state.lastFindAt = now;
    state.found.add(hit);
    state.foundAt.set(hit, now);
    if (state.hint && state.hint.index === hit) state.hint = null;
    const gained = 150 * state.combo;
    state.score += gained;
    state.sceneScore += gained;
    sfx.playFound(state.combo);
    toast(`Found: ${diffs[hit].label}  +${gained}`);
    refreshHud();
    if (remaining() === 0) setTimeout(completeLevel, 650);
  } else {
    state.mistakes += 1;
    state.combo = 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 40);
    state.sceneScore = Math.max(0, state.sceneScore - 40);
    state.wrongMarks.push({ x, y, until: performance.now() + 900 });
    sfx.playMistake();
    toast("Not a difference — −5s", true, 1400);
    if (holder) {
      holder.classList.remove("shake");
      void holder.offsetWidth;
      holder.classList.add("shake");
    }
    refreshHud();
    if (state.timeLeft <= 0) timeOut();
  }
}
function useHint() {
  if (!state.playing || state.paused || state.hintsLeft <= 0) return;
  const open = level().differences.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.hint = { index: pick, until: performance.now() + 2600 };
  state.score = Math.max(0, state.score - 60);
  sfx.playHint();
  toast("The ring is circling one secret…");
  refreshHud();
}

/* ---------------- drawing markers over the paintings ---------------- */
function drawMarkers(c, now, t) {
  const diffs = level().differences;
  diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    const age = (now - (state.foundAt.get(i) || now)) / 1000;
    const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.35 : 1;
    const r = Math.max(21, d.r * 0.74) * pop * (1 + Math.sin(t * 3 + i) * 0.02);
    c.beginPath(); c.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
    c.strokeStyle = "rgba(36,20,48,.55)"; c.lineWidth = 7; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
    c.strokeStyle = "#ffd166"; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, r - 2, 0, Math.PI * 2);
    c.strokeStyle = "rgba(46,196,182,.9)"; c.lineWidth = 2.4; c.stroke();
    // check badge at the ring's shoulder
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    c.beginPath(); c.arc(bx, by, 11, 0, Math.PI * 2);
    c.fillStyle = "#2ec4b6"; c.fill();
    c.strokeStyle = "#fff6e8"; c.lineWidth = 2.4; c.stroke();
    c.beginPath();
    c.moveTo(bx - 5, by); c.lineTo(bx - 1.5, by + 4); c.lineTo(bx + 5.5, by - 4.5);
    c.strokeStyle = "#ffffff"; c.lineWidth = 3; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
  });
  if (state.hint && now < state.hint.until) {
    const d = diffs[state.hint.index];
    const pulse = 1 + Math.sin(t * 7) * 0.16;
    const r = Math.max(30, d.r * 0.95) * pulse;
    c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
    c.strokeStyle = "rgba(46,196,182,.95)"; c.lineWidth = 4;
    c.setLineDash([10, 8]); c.lineDashOffset = -t * 40; c.stroke();
    c.setLineDash([]);
    c.beginPath(); c.arc(d.x, d.y, r + 12 + Math.sin(t * 7) * 5, 0, Math.PI * 2);
    c.strokeStyle = "rgba(46,196,182,.35)"; c.lineWidth = 3; c.stroke();
  }
  for (const m of state.wrongMarks) {
    if (now > m.until) continue;
    const a = (m.until - now) / 900;
    c.strokeStyle = `rgba(255,80,70,${a.toFixed(2)})`;
    c.lineWidth = 5; c.lineCap = "round";
    c.beginPath();
    c.moveTo(m.x - 13, m.y - 13); c.lineTo(m.x + 13, m.y + 13);
    c.moveTo(m.x + 13, m.y - 13); c.lineTo(m.x - 13, m.y + 13);
    c.stroke();
  }
  if (state.crosshair.visible && state.playing && !state.paused) {
    const { x, y } = state.crosshair;
    c.strokeStyle = "rgba(255,246,232,.95)"; c.lineWidth = 2.4;
    c.beginPath(); c.arc(x, y, 17, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "#ff6b5e";
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      c.beginPath();
      c.moveTo(x + dx * 10, y + dy * 10);
      c.lineTo(x + dx * 24, y + dy * 24);
      c.stroke();
    }
    c.beginPath(); c.arc(x, y, 2.6, 0, Math.PI * 2); c.fillStyle = "#ff6b5e"; c.fill();
  }
  if (state.paused) {
    c.fillStyle = "rgba(28,15,40,.55)";
    c.fillRect(0, 0, SCENE_W, SCENE_H);
    c.fillStyle = "#fff6e8";
    c.font = '800 34px "Segoe UI", Arial, sans-serif';
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("Paused", SCENE_W / 2, SCENE_H / 2 - 14);
    c.font = '600 16px "Segoe UI", Arial, sans-serif';
    c.fillStyle = "#ffd98a";
    c.fillText("Press P or the Pause button to keep hunting", SCENE_W / 2, SCENE_H / 2 + 22);
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;
  if (state.playing && !state.paused && !state.finished) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
      state.lastTickSecond = sec;
      sfx.playTick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; refreshHud(); timeOut(); }
    else if (Math.floor(now / 200) !== Math.floor((now - dt * 1000) / 200)) refreshHud();
  }
  for (const [c, alt] of [[ctxLeft, new Set()], [ctxRight, altFlags()]]) {
    c.setTransform(2, 0, 0, 2, 0, 0);
    level().paint(c, alt, t);
    drawMarkers(c, now, t);
  }
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}
for (const canvas of [canvasLeft, canvasRight]) {
  canvas.addEventListener("pointerdown", (event) => {
    const p = canvasPoint(canvas, event);
    state.crosshair = { ...p, visible: false };
    markSpot(p.x, p.y, canvas.parentElement);
  });
  canvas.addEventListener("pointermove", (event) => {
    const p = canvasPoint(canvas, event);
    state.crosshair.x = p.x; state.crosshair.y = p.y;
  });
}
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 42 : 15;
  const moves = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
  if (moves[key]) {
    event.preventDefault();
    state.crosshair.visible = true;
    state.crosshair.x = Math.min(SCENE_W - 8, Math.max(8, state.crosshair.x + moves[key][0]));
    state.crosshair.y = Math.min(SCENE_H - 8, Math.max(8, state.crosshair.y + moves[key][1]));
  } else if (key === "enter" || key === " ") {
    if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
    event.preventDefault();
    state.crosshair.visible = true;
    markSpot(state.crosshair.x, state.crosshair.y, canvasLeft.parentElement);
  } else if (key === "h") useHint();
  else if (key === "r") { sfx.playClick(); startLevel(state.levelIndex); }
  else if (key === "p") togglePause();
  else if (key === "m") toggleSound();
  else if (key >= "1" && key <= "4") startLevel(Number(key) - 1);
});
function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  $("btn-pause").textContent = state.paused ? "Resume" : "Pause";
  sfx.playClick();
}
function toggleSound() {
  sfx.setMuted(!sfx.isMuted());
  $("btn-sound").textContent = sfx.isMuted() ? "Sound: Off" : "Sound: On";
  if (!sfx.isMuted()) sfx.playClick();
}
$("btn-hint").addEventListener("click", useHint);
$("btn-restart").addEventListener("click", () => { sfx.playClick(); startLevel(state.levelIndex); });
$("btn-pause").addEventListener("click", togglePause);
$("btn-sound").addEventListener("click", toggleSound);
$("btn-replay").addEventListener("click", () => { sfx.playClick(); startLevel(state.levelIndex); });
$("btn-next").addEventListener("click", () => {
  sfx.playClick();
  if (state.finished && remaining() > 0) startLevel(state.levelIndex); // retry after timeout
  else startLevel((state.levelIndex + 1) % LEVELS.length);
});

/* ---------------- level tabs ---------------- */
const tabs = $("level-tabs");
LEVELS.forEach((lv, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "level-tab";
  b.textContent = `${i + 1}. ${lv.name.replace("Mount Pico ", "").replace("Paper Lantern ", "")}`;
  b.title = lv.place;
  b.addEventListener("click", () => { sfx.playClick(); startLevel(i); });
  tabs.appendChild(b);
});

/* ---------------- screenshot poses (?shot=...) ----------------
   Deterministic mid-game states so the entry screenshots show real play:
   markers on found differences, several still hiding, counter visible. */
function applyShotPose(name) {
  const poses = {
    cover: { level: 0, found: [0, 3, 5], score: 1250, combo: 3, time: 134, mistakes: 1 },
    cafe: { level: 1, found: [0, 4, 5], score: 2100, combo: 2, time: 121, mistakes: 0 },
    observatory: { level: 2, found: [1, 2, 5, 6], score: 3400, combo: 4, time: 96, mistakes: 1 },
    market: { level: 3, found: [0, 5], score: 4650, combo: 2, time: 88, mistakes: 2, hint: 3 },
  };
  const pose = poses[name];
  if (!pose) return false;
  startLevel(pose.level);
  state.completed = new Set(LEVELS.map((_, i) => i).filter((i) => i < pose.level));
  state.found = new Set(pose.found);
  state.foundAt = new Map(pose.found.map((i) => [i, performance.now() - 4000]));
  state.score = pose.score;
  state.combo = pose.combo;
  state.timeLeft = pose.time;
  state.mistakes = pose.mistakes;
  if (pose.hint !== undefined) {
    state.hintsLeft = 1;
    state.hint = { index: pose.hint, until: performance.now() + 60000 };
  }
  state.playing = true;
  $("toast").className = "";
  refreshHud();
  // Freeze the clock in a pose so the screenshot timer reads as staged.
  state.paused = false;
  const freeze = () => { state.timeLeft = pose.time; refreshHud(); };
  freeze();
  setInterval(freeze, 250);
  return true;
}

const shot = new URLSearchParams(location.search).get("shot");
if (!applyShotPose(shot)) startLevel(0, false);
requestAnimationFrame(frame);
