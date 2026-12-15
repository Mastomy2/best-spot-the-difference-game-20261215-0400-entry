// scenes.js — every picture is painted in code on canvas, no image assets.
// Each painter draws the same scene twice; the "alt" set names the flags that
// differ in the twin picture, so a difference is one small branch in the art.

export const SCENE_W = 600;
export const SCENE_H = 500;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function label(c, text, x, y, size, fill, align = "center", weight = 800) {
  c.fillStyle = fill;
  c.font = `${weight} ${size}px "Segoe UI", Arial, sans-serif`;
  c.textAlign = align; c.textBaseline = "middle";
  c.fillText(text, x, y);
}
// Deterministic pseudo-random from a seed, so both panels scatter identically.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 34 * s, 15 * s, fill);
  ell(c, x - 26 * s, y + 5 * s, 24 * s, 11 * s, fill);
  ell(c, x + 27 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ell(c, x + 2 * s, y - 9 * s, 24 * s, 13 * s, fill);
}
function gull(c, x, y, s, stroke) {
  c.beginPath();
  c.moveTo(x - 13 * s, y);
  c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.strokeStyle = stroke; c.lineWidth = 2.4 * s; c.lineCap = "round"; c.stroke();
}
function lantern(c, x, y, r, body, glow = true) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 2, x, y, r * 2.6);
    g.addColorStop(0, "rgba(255,205,110,.55)");
    g.addColorStop(1, "rgba(255,205,110,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.6, 0, Math.PI * 2); c.fill();
  }
  ell(c, x, y, r * 0.82, r, body);
  c.strokeStyle = "rgba(90,40,20,.45)"; c.lineWidth = 1.4;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(r * 0.82 * Math.cos(k * 1.9)) + 1, r, 0, 0, Math.PI * 2); c.stroke();
  }
  rect(c, x - r * 0.34, y - r - 3, r * 0.68, 5, "#7a4a21");
  rect(c, x - r * 0.34, y + r - 2, r * 0.68, 5, "#7a4a21");
  line(c, x, y + r + 3, x, y + r + 11, "#d94f3d", 2.5);
}
function cat(c, x, y, s, body, stripe) {
  // Sitting cat, side profile: haunch, chest, head, ear, tail curl.
  ell(c, x, y, 17 * s, 13 * s, body);
  ell(c, x + 9 * s, y - 13 * s, 10 * s, 15 * s, body);
  circ(c, x + 13 * s, y - 30 * s, 9.5 * s, body);
  poly(c, [[x + 6 * s, y - 36 * s], [x + 8 * s, y - 46 * s], [x + 13 * s, y - 38 * s]], body);
  poly(c, [[x + 15 * s, y - 38 * s], [x + 20 * s, y - 46 * s], [x + 21 * s, y - 35 * s]], body);
  c.beginPath();
  c.moveTo(x - 14 * s, y + 6 * s);
  c.quadraticCurveTo(x - 30 * s, y + 2 * s, x - 27 * s, y - 16 * s);
  c.strokeStyle = body; c.lineWidth = 6 * s; c.lineCap = "round"; c.stroke();
  if (stripe) {
    c.strokeStyle = stripe; c.lineWidth = 3 * s;
    for (const dx of [-6, 0, 6]) line(c, x + dx * s, y - 12 * s, x + dx * s, y - 4 * s, stripe, 3 * s);
  }
  circ(c, x + 17 * s, y - 31 * s, 1.7 * s, "#241430");
  line(c, x + 20 * s, y - 27 * s, x + 27 * s, y - 28 * s, "rgba(36,20,48,.6)", 1.2 * s);
  line(c, x + 20 * s, y - 25 * s, x + 27 * s, y - 23 * s, "rgba(36,20,48,.6)", 1.2 * s);
}
function windowPane(c, x, y, w, h, lit, frame = "#4a2c3a") {
  rect(c, x - 3, y - 3, w + 6, h + 6, frame);
  rect(c, x, y, w, h, lit ? "#ffd98a" : "#3c4a63");
  if (lit) {
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "rgba(255,255,255,.5)"); g.addColorStop(0.5, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 3);
}
function awning(c, x, y, w, colA, colB) {
  const n = 7, sw = w / n;
  for (let i = 0; i < n; i++) {
    poly(c, [[x + i * sw, y], [x + (i + 1) * sw, y], [x + (i + 1) * sw + 5, y + 24], [x + i * sw + 5, y + 24]], i % 2 ? colB : colA);
    circ(c, x + i * sw + sw / 2 + 5, y + 24, sw / 2, i % 2 ? colB : colA);
  }
}
function pine(c, x, y, s, dark = "#1d4a3a", snow = null) {
  rect(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, "#5a3a22");
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (86 - i * 24) * s;
    poly(c, [[x - w / 2, top + 34 * s], [x + w / 2, top + 34 * s], [x, top]], dark);
    if (snow) poly(c, [[x - w * 0.28, top + 20 * s], [x + w * 0.28, top + 20 * s], [x, top]], snow);
  }
}
function person(c, x, y, s, coat, hat) {
  ell(c, x, y - 34 * s, 13 * s, 20 * s, coat);            // coat
  circ(c, x, y - 62 * s, 9 * s, "#f2c49b");               // head
  ell(c, x, y - 69 * s, 13 * s, 4.5 * s, hat);            // hat brim
  rr(c, x - 8 * s, y - 82 * s, 16 * s, 14 * s, 4 * s); c.fillStyle = hat; c.fill();
  rect(c, x - 10 * s, y - 16 * s, 8 * s, 16 * s, "#33304a");
  rect(c, x + 3 * s, y - 16 * s, 8 * s, 16 * s, "#33304a");
}

/* ================================================================
   Scene 1 — Lantern Harbor at dusk
   ================================================================ */
export function paintHarbor(c, alt, t) {
  // Sky and sun
  rect(c, 0, 0, 600, 500, grad(c, 0, 0, 0, 500, [[0, "#3a2a63"], [0.42, "#8a4a72"], [0.68, "#e8835a"], [1, "#f7b267"]]));
  const sunG = c.createRadialGradient(452, 268, 8, 452, 268, 130);
  sunG.addColorStop(0, "rgba(255,224,160,.95)"); sunG.addColorStop(0.32, "rgba(255,190,110,.55)"); sunG.addColorStop(1, "rgba(255,170,90,0)");
  c.fillStyle = sunG; c.fillRect(300, 120, 300, 300);
  circ(c, 452, 268, 40, "#ffe3ae");
  circ(c, 452, 268, 34, "#fff0c8");
  cloud(c, 110, 66, 1.15, "rgba(255,205,190,.85)");
  cloud(c, 330, 44, 0.85, "rgba(255,190,185,.7)");
  cloud(c, 520, 92, 1.0, "rgba(255,215,195,.8)");
  cloud(c, 210, 118, 0.7, "rgba(255,195,180,.55)");
  const stars = rng(41);
  for (let i = 0; i < 46; i++) circ(c, stars() * 600, stars() * 130, 1.3, "rgba(255,246,232,.75)");
  // Gulls (one vanishes in the twin)
  gull(c, 96, 140, 1, "#3a2a4a"); gull(c, 140, 162, 0.75, "#3a2a4a");
  gull(c, 520, 150, 0.9, "#3a2a4a");
  if (!alt.has("gullGone")) gull(c, 562, 178, 0.7, "#3a2a4a");
  gull(c, 392, 120, 0.65, "#3a2a4a");

  // Far hills + lighthouse
  poly(c, [[0, 300], [90, 238], [190, 282], [270, 300], [0, 330]], "#5a3a63");
  poly(c, [[600, 306], [512, 252], [430, 292], [600, 336]], "#6b4266");
  // lighthouse on the left point
  poly(c, [[52, 322], [66, 322], [63, 238], [55, 238]], "#f4ead8");
  poly(c, [[54, 296], [64, 296], [63, 272], [55, 272]], "#d94f3d");
  poly(c, [[55, 256], [63, 256], [63, 244], [55, 244]], "#d94f3d");
  rect(c, 50, 228, 18, 12, "#33304a");
  circ(c, 59, 234, 5, "#ffe9a8");
  poly(c, [[46, 228], [72, 228], [59, 214]], "#33304a");
  const beam = c.createLinearGradient(64, 234, 250, 200);
  beam.addColorStop(0, "rgba(255,233,168,.4)"); beam.addColorStop(1, "rgba(255,233,168,0)");
  poly(c, [[64, 230], [252, 188], [252, 226], [64, 240]], beam);

  // Harbor-front buildings
  const houses = [
    { x: 96, w: 92, h: 128, wall: "#b5654d", roof: "#5a2f3f" },
    { x: 196, w: 104, h: 158, wall: "#c98a5a", roof: "#4a2c4a" },
    { x: 308, w: 88, h: 118, wall: "#a85a6b", roof: "#3f2a4a" },
    { x: 404, w: 96, h: 142, wall: "#bd7a52", roof: "#55304a" },
  ];
  for (const hse of houses) {
    const top = 348 - hse.h;
    rect(c, hse.x, top, hse.w, hse.h, hse.wall);
    poly(c, [[hse.x - 8, top], [hse.x + hse.w + 8, top], [hse.x + hse.w / 2, top - 34]], hse.roof);
    rect(c, hse.x + hse.w - 24, top - 30, 13, 24, "#7a4a3a"); // chimney
  }
  // Windows; one goes dark in the twin
  windowPane(c, 116, 252, 22, 30, true); windowPane(c, 150, 252, 22, 30, !alt.has("windowDark"));
  windowPane(c, 116, 298, 22, 30, true); windowPane(c, 150, 298, 22, 30, false);
  windowPane(c, 222, 222, 24, 32, true); windowPane(c, 260, 222, 24, 32, true);
  windowPane(c, 222, 272, 24, 32, false); windowPane(c, 260, 272, 24, 32, true);
  windowPane(c, 330, 262, 22, 30, true); windowPane(c, 362, 262, 22, 30, true);
  windowPane(c, 428, 240, 24, 32, true); windowPane(c, 464, 240, 24, 32, false);
  windowPane(c, 428, 290, 24, 32, true);
  // Clock on the tall house (hands move in the twin)
  circ(c, 248, 196, 19, "#fff6e8");
  c.beginPath(); c.arc(248, 196, 19, 0, Math.PI * 2); c.strokeStyle = "#4a2c3a"; c.lineWidth = 4; c.stroke();
  const hourA = alt.has("clockTime") ? -Math.PI / 2 + (7.5 / 12) * Math.PI * 2 : -Math.PI / 2;
  const minA = alt.has("clockTime") ? Math.PI / 2 : -Math.PI / 2;
  line(c, 248, 196, 248 + Math.cos(hourA) * 10, 196 + Math.sin(hourA) * 10, "#33304a", 3.4);
  line(c, 248, 196, 248 + Math.cos(minA) * 14, 196 + Math.sin(minA) * 14, "#33304a", 2.4);
  circ(c, 248, 196, 2.6, "#d94f3d");

  // Café awning + hanging sign (word changes in the twin)
  awning(c, 104, 316, 76, "#2ec4b6", "#fff6e8");
  rect(c, 112, 344, 60, 4, "#4a2c3a");
  rr(c, 316, 300, 74, 30, 6); c.fillStyle = "#33304a"; c.fill();
  c.strokeStyle = "#f2b64f"; c.lineWidth = 2; c.stroke();
  label(c, alt.has("signWord") ? "CRAB" : "FISH", 353, 316, 17, "#ffd98a");
  line(c, 326, 300, 322, 288, "#33304a", 3); line(c, 380, 300, 384, 288, "#33304a", 3);
  // Door + step
  rr(c, 452, 306, 30, 42, 12); c.fillStyle = "#4a2c3a"; c.fill();
  circ(c, 475, 328, 3, "#f2b64f");

  // String of lanterns across the front (middle one turns violet)
  c.beginPath(); c.moveTo(88, 196);
  c.quadraticCurveTo(300, 248, 512, 200);
  c.strokeStyle = "rgba(40,24,48,.8)"; c.lineWidth = 2; c.stroke();
  const lanternCols = ["#ff8a5c", "#ffd166", "#ff6b5e", "#ffb35c", "#ff8a5c", "#ffd166", "#ff6b5e"];
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) / 7;
    const x = 88 + (512 - 88) * u;
    const y = 196 + (200 - 196) * u + Math.sin(u * Math.PI) * 26 + 16 + Math.sin(t * 1.6 + i) * 1.6;
    const col = i === 3 && alt.has("lanternViolet") ? "#9b6bff" : lanternCols[i];
    lantern(c, x, y, 13, col);
  }

  // Quay, crates, barrels
  rect(c, 0, 348, 600, 34, "#6b4a3a");
  rect(c, 0, 348, 600, 6, "#8a6350");
  for (let x = 8; x < 600; x += 46) line(c, x, 356, x + 30, 356, "rgba(40,24,20,.35)", 2);
  for (const [x, y] of [[128, 322], [160, 322], [144, 296]]) {
    rect(c, x, y, 30, 26, "#a9744a");
    c.strokeStyle = "#7a4f2e"; c.lineWidth = 2.4; c.strokeRect(x + 2, y + 2, 26, 22);
    line(c, x + 2, y + 2, x + 28, y + 24, "#7a4f2e", 2); line(c, x + 28, y + 2, x + 2, y + 24, "#7a4f2e", 2);
  }
  for (const x of [512, 540]) {
    ell(c, x, 330, 13, 18, "#8a5a36");
    c.strokeStyle = "#5f3c20"; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(x, 322, 12, 5, 0, 0, Math.PI * 2); c.stroke();
    line(c, x - 13, 332, x + 13, 332, "#5f3c20", 2.4);
  }
  // Dock cat (gone in the twin)
  if (!alt.has("catGone")) cat(c, 232, 336, 0.95, "#33304a", null);
  // Fisher with rod
  person(c, 566, 348, 0.92, "#2a6b7a", "#f2b64f");
  line(c, 578, 306, 600, 262, "#4a2c3a", 3);
  line(c, 600, 262, 598, 330, "rgba(255,246,232,.75)", 1.4);

  // Water with reflections and boats
  rect(c, 0, 382, 600, 118, grad(c, 0, 382, 0, 500, [[0, "#7a4a72"], [0.35, "#4a3a6b"], [1, "#2c2a55"]]));
  const sparkle = rng(97);
  for (let i = 0; i < 70; i++) {
    const x = sparkle() * 600, y = 390 + sparkle() * 104, w = 8 + sparkle() * 26;
    const shimmer = 0.25 + 0.35 * Math.abs(Math.sin(t * 2 + i * 1.7));
    rect(c, x, y, w, 2.4, `rgba(255,196,130,${shimmer.toFixed(2)})`);
  }
  // Sun path on the water
  for (let i = 0; i < 9; i++) {
    const y = 392 + i * 12, w = 30 + i * 9 + Math.sin(t * 2.4 + i) * 6;
    rr(c, 452 - w / 2, y, w, 4.5, 2); c.fillStyle = "rgba(255,214,150,.5)"; c.fill();
  }
  // Big boat with flag (flag turns teal in the twin)
  const bob = Math.sin(t * 1.8) * 2.2;
  poly(c, [[330, 424 + bob], [472, 424 + bob], [448, 452 + bob], [354, 452 + bob]], "#7a3a3a");
  poly(c, [[330, 424 + bob], [472, 424 + bob], [466, 434 + bob], [338, 434 + bob]], "#f2b64f");
  rect(c, 382, 398 + bob, 52, 26, "#f4ead8");
  windowPane(c, 392, 404 + bob, 13, 14, true); windowPane(c, 414, 404 + bob, 13, 14, true);
  line(c, 452, 424 + bob, 452, 356 + bob, "#4a2c3a", 4);
  poly(c, [[452, 360 + bob], [452, 378 + bob], [478, 369 + bob]], alt.has("flagTeal") ? "#2ec4b6" : "#d94f3d");
  lantern(c, 452, 392 + bob, 9, "#ffd166");
  ell(c, 401, 462, 76, 7, "rgba(20,16,40,.35)");
  // Small rowboat
  const bob2 = Math.sin(t * 2.1 + 2) * 2;
  poly(c, [[84, 446 + bob2], [196, 446 + bob2], [178, 466 + bob2], [102, 466 + bob2]], "#2a6b7a");
  poly(c, [[84, 446 + bob2], [196, 446 + bob2], [190, 454 + bob2], [90, 454 + bob2]], "#fff6e8");
  line(c, 128, 446 + bob2, 104, 420 + bob2, "#8a5a36", 4);
  ell(c, 140, 474, 58, 6, "rgba(20,16,40,.35)");
  // Buoy
  circ(c, 262, 452 + Math.sin(t * 2.6) * 2.4, 10, "#d94f3d");
  rect(c, 252, 448 + Math.sin(t * 2.6) * 2.4, 20, 7, "#fff6e8");
}

/* ================================================================
   Scene 2 — Miso the Cat Café garden, late morning
   ================================================================ */
export function paintCafe(c, alt, t) {
  rect(c, 0, 0, 600, 500, grad(c, 0, 0, 0, 500, [[0, "#8fd3f4"], [0.55, "#cdeffb"], [1, "#eafbe7"]]));
  // Sun with rays
  const sg = c.createRadialGradient(82, 74, 6, 82, 74, 86);
  sg.addColorStop(0, "rgba(255,236,170,.95)"); sg.addColorStop(1, "rgba(255,236,170,0)");
  c.fillStyle = sg; c.fillRect(0, 0, 190, 180);
  circ(c, 82, 74, 30, "#ffd94f"); circ(c, 82, 74, 25, "#ffe98a");
  cloud(c, 240, 58, 1.0, "rgba(255,255,255,.95)");
  cloud(c, 470, 84, 1.2, "rgba(255,255,255,.9)");
  cloud(c, 560, 40, 0.7, "rgba(255,255,255,.85)");
  gull(c, 352, 110, 0.8, "#5a7a8a"); gull(c, 396, 128, 0.6, "#5a7a8a");

  // Café building
  rect(c, 150, 150, 300, 196, "#fff1dc");
  rect(c, 150, 150, 300, 14, "#f2c49b");
  poly(c, [[132, 152], [468, 152], [418, 104], [182, 104]], "#c95a4a");
  for (let x = 160; x < 450; x += 26) line(c, x, 146, x + 12, 112, "rgba(120,40,30,.35)", 3);
  // Sign board (name changes in the twin)
  rr(c, 212, 162, 176, 42, 10); c.fillStyle = "#4a2c3a"; c.fill();
  c.strokeStyle = "#f2b64f"; c.lineWidth = 2.5; c.stroke();
  label(c, alt.has("signName") ? "MILO CAFÉ" : "MISO CAFÉ", 300, 184, 25, "#ffd98a");
  circ(c, 232, 183, 9, "#f2a65a");
  poly(c, [[226, 177], [227, 169], [232, 175]], "#f2a65a");
  poly(c, [[234, 175], [239, 169], [240, 177]], "#f2a65a");
  circ(c, 229, 182, 1.6, "#241430"); circ(c, 236, 182, 1.6, "#241430");
  // Awning + windows with cats inside
  awning(c, 176, 216, 248, "#ff8a7a", "#fff6e8");
  for (const wx of [196, 268, 340]) {
    windowPane(c, wx, 252, 52, 64, true, "#7a4a3a");
    rect(c, wx, 252, 52, 64, "rgba(255,214,150,.55)");
    cat(c, wx + 22, 306, 0.72, wx === 268 ? "#8a8fa8" : "#4a3a4a", null);
  }
  rr(c, 282, 322, 38, 24, 4); c.fillStyle = "#7a4a3a"; c.fill(); // step planter
  // Flower boxes under windows
  for (const wx of [192, 264, 336]) {
    rect(c, wx, 318, 60, 13, "#a9744a");
    const cols = ["#ff6b8a", "#ffd166", "#ff8a5c", "#c39bff", "#ff6b8a", "#ffd166"];
    for (let i = 0; i < 6; i++) {
      circ(c, wx + 7 + i * 10, 316, 5.5, cols[i]);
      circ(c, wx + 7 + i * 10, 316, 2.2, "#fff6e8");
    }
  }

  // Apple tree (one apple missing in the twin)
  rect(c, 76, 268, 20, 104, "#7a4a2e");
  poly(c, [[86, 286], [46, 238], [58, 230], [88, 268]], "#7a4a2e");
  poly(c, [[88, 278], [128, 232], [138, 242], [94, 266]], "#7a4a2e");
  for (const [x, y, r] of [[86, 196, 62], [42, 228, 42], [132, 226, 44], [86, 152, 44]]) circ(c, x, y, r, "#4d9e57");
  for (const [x, y, r] of [[70, 182, 40], [112, 206, 36], [52, 220, 28]]) circ(c, x, y, r, "#63b96b");
  const apples = [[58, 176], [104, 164], [128, 204], [72, 222], [44, 206], [96, 240], [122, 240], [84, 196]];
  apples.forEach(([x, y], i) => {
    if (i === 2 && alt.has("appleGone")) return;
    circ(c, x, y, 8, "#e63946"); ell(c, x - 3, y - 3, 3, 2, "rgba(255,255,255,.65)", -0.6);
    line(c, x, y - 8, x + 3, y - 13, "#5a3a22", 2);
  });
  // Birdhouse on the tree
  rect(c, 118, 262, 26, 30, "#f2b64f");
  poly(c, [[114, 264], [148, 264], [131, 248]], "#c95a4a");
  circ(c, 131, 274, 6, "#4a2c3a");
  line(c, 131, 286, 131, 292, "#7a4a2e", 3);

  // Garden ground, path, fence
  rect(c, 0, 346, 600, 154, grad(c, 0, 346, 0, 500, [[0, "#7ecb6b"], [1, "#4d9e57"]]));
  poly(c, [[262, 500], [300, 346], [340, 346], [392, 500]], "#f2dcb8");
  for (let i = 0; i < 5; i++) ell(c, 312 + i * 7, 372 + i * 28, 26 + i * 4, 8, "rgba(190,150,100,.5)");
  for (let x = 6; x < 600; x += 34) {
    if (x > 252 && x < 356) continue;
    poly(c, [[x, 368], [x + 9, 356], [x + 18, 368], [x + 18, 392], [x, 392]], "#fff6e8");
  }
  rect(c, 0, 374, 252, 6, "#e8dcc4"); rect(c, 356, 374, 244, 6, "#e8dcc4");
  // Cat sitting on the fence (gone in the twin)
  if (!alt.has("fenceCatGone")) cat(c, 452, 356, 0.9, "#f2a65a", "#c96a2e");
  cat(c, 96, 386, 0.85, "#fff6e8", null);

  // Flower beds (one row changes colour in the twin)
  const bed = (x0, y0, cols) => {
    ell(c, x0 + 70, y0 + 16, 78, 20, "#3d7a44");
    const r = rng(x0 * 7 + y0);
    for (let i = 0; i < 26; i++) {
      const x = x0 + r() * 140, y = y0 + r() * 26;
      circ(c, x, y, 5.5, cols[i % cols.length]);
      circ(c, x, y, 2, "#fff6e8");
    }
  };
  bed(16, 420, alt.has("flowerColour") ? ["#c39bff", "#9b6bff", "#e3d0ff"] : ["#ff6b8a", "#ffb3c6", "#ff8fab"]);
  bed(428, 428, ["#ffd166", "#ffb35c", "#ffe3ae"]);
  bed(150, 458, ["#ff8a5c", "#ffd166", "#ff6b8a"]);

  // Picnic table, umbrella (colour flips), teapot (colour flips)
  line(c, 512, 470, 512, 356, "#7a4a2e", 5);
  const umbA = alt.has("umbrellaTeal") ? "#2ec4b6" : "#ff6b8a";
  const umbB = alt.has("umbrellaTeal") ? "#d8fbf4" : "#fff0f4";
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    poly(c, [[512, 356], [512 + Math.cos(a0) * 92, 356 + Math.sin(a0) * 52], [512 + Math.cos(a1) * 92, 356 + Math.sin(a1) * 52]], i % 2 ? umbB : umbA);
  }
  circ(c, 512, 348, 6, "#f2b64f");
  ell(c, 512, 446, 66, 13, "#fff6e8");
  ell(c, 512, 442, 66, 13, "#ffeeda");
  rect(c, 504, 452, 16, 26, "#a9744a");
  // teapot + cups
  const pot = alt.has("teapotBlue") ? "#4a7ac9" : "#e63946";
  ell(c, 488, 430, 17, 13, pot);
  poly(c, [[474, 428], [460, 420], [474, 436]], pot);
  c.beginPath(); c.arc(508, 428, 9, -1.1, 1.1); c.strokeStyle = pot; c.lineWidth = 4.5; c.stroke();
  circ(c, 488, 417, 4.5, "#4a2c3a");
  const steam = Math.sin(t * 3) * 2;
  c.beginPath(); c.moveTo(466, 414); c.quadraticCurveTo(462 + steam, 402, 468, 392);
  c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 3; c.stroke();
  for (const x of [528, 550]) { rr(c, x, 432, 15, 10, 3); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = "#d9c2e4"; c.lineWidth = 1.6; c.stroke(); }
  cat(c, 566, 472, 0.8, "#4a3a4a", null);

  // Butterflies (one vanishes) + watering can
  const butterfly = (x, y, col, ph) => {
    const flap = Math.abs(Math.sin(t * 9 + ph)) * 0.7 + 0.3;
    ell(c, x - 8 * flap, y - 4, 9, 6, col, -0.6);
    ell(c, x + 8 * flap, y - 4, 9, 6, col, 0.6);
    ell(c, x - 6 * flap, y + 5, 7, 5, col, 0.5);
    ell(c, x + 6 * flap, y + 5, 7, 5, col, -0.5);
    ell(c, x, y, 2.6, 8, "#33304a");
  };
  butterfly(168 + Math.sin(t * 1.3) * 12, 118 + Math.cos(t * 1.7) * 8, "#c39bff", 0);
  if (!alt.has("butterflyGone")) butterfly(472 + Math.cos(t * 1.1) * 14, 108 + Math.sin(t * 1.5) * 9, "#ffb35c", 2);
  butterfly(330 + Math.sin(t * 0.9 + 4) * 10, 96, "#ff8fab", 4);
  // watering can by the path
  rr(c, 398, 452, 34, 26, 5); c.fillStyle = "#2a9d8f"; c.fill();
  poly(c, [[398, 458], [378, 444], [384, 438], [400, 450]], "#2a9d8f");
  circ(c, 380, 440, 6, "#21867a");
  c.beginPath(); c.arc(432, 458, 11, -1.2, 1.2); c.strokeStyle = "#21867a"; c.lineWidth = 5; c.stroke();
}

/* ================================================================
   Scene 3 — Mount Pico Observatory, clear night
   ================================================================ */
export function paintObservatory(c, alt, t) {
  rect(c, 0, 0, 600, 500, grad(c, 0, 0, 0, 500, [[0, "#0d1233"], [0.55, "#1d2a5e"], [1, "#33477e"]]));
  // Stars + milky way band
  const r = rng(1234);
  for (let i = 0; i < 190; i++) {
    const x = r() * 600, y = r() * 330, tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 2 + i));
    circ(c, x, y, r() * 1.5 + 0.5, `rgba(255,250,230,${tw.toFixed(2)})`);
  }
  c.save();
  c.translate(300, 130); c.rotate(-0.42);
  const mw = c.createLinearGradient(0, -46, 0, 46);
  mw.addColorStop(0, "rgba(190,205,255,0)"); mw.addColorStop(0.5, "rgba(190,205,255,.20)"); mw.addColorStop(1, "rgba(190,205,255,0)");
  c.fillStyle = mw; c.fillRect(-360, -46, 720, 92);
  c.restore();
  // Constellation (an extra star joins it in the twin)
  const cons = [[96, 84], [138, 62], [182, 78], [214, 52], [252, 70]];
  for (let i = 0; i < cons.length - 1; i++) line(c, cons[i][0], cons[i][1], cons[i + 1][0], cons[i + 1][1], "rgba(160,195,255,.55)", 1.6);
  for (const [x, y] of cons) { circ(c, x, y, 3.4, "#fff6d8"); circ(c, x, y, 7, "rgba(255,246,216,.25)"); }
  if (alt.has("extraStar")) {
    line(c, 252, 70, 292, 46, "rgba(160,195,255,.55)", 1.6);
    circ(c, 292, 46, 3.4, "#fff6d8"); circ(c, 292, 46, 7, "rgba(255,246,216,.25)");
  }
  // Crescent moon + halo
  const mg = c.createRadialGradient(508, 78, 8, 508, 78, 92);
  mg.addColorStop(0, "rgba(255,244,200,.5)"); mg.addColorStop(1, "rgba(255,244,200,0)");
  c.fillStyle = mg; c.fillRect(406, 0, 194, 190);
  circ(c, 508, 78, 34, "#fff3cf");
  circ(c, 526, 66, 30, "#141a42");
  circ(c, 492, 92, 5, "rgba(220,200,160,.7)"); circ(c, 484, 70, 3.6, "rgba(220,200,160,.7)");
  // Shooting star (gone in the twin)
  if (!alt.has("shootingStarGone")) {
    const sx = 356 + Math.sin(t * 0.7) * 6, sy = 118;
    const trail = c.createLinearGradient(sx, sy, sx + 74, sy - 34);
    trail.addColorStop(0, "rgba(255,255,255,.95)"); trail.addColorStop(1, "rgba(255,255,255,0)");
    c.strokeStyle = trail; c.lineWidth = 3.4; c.lineCap = "round";
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 74, sy - 34); c.stroke();
    circ(c, sx, sy, 3.6, "#ffffff");
  }

  // Snowy mountain range
  poly(c, [[0, 340], [110, 210], [210, 318], [300, 236], [420, 336], [510, 252], [600, 330], [600, 500], [0, 500]], "#2c3a66");
  poly(c, [[110, 210], [82, 248], [100, 242], [112, 256], [126, 240], [140, 250]], "#eef4ff");
  poly(c, [[300, 236], [276, 268], [292, 262], [304, 276], [316, 260], [328, 270]], "#eef4ff");
  poly(c, [[510, 252], [488, 282], [502, 276], [514, 288], [524, 274], [534, 282]], "#eef4ff");
  poly(c, [[0, 396], [160, 322], [340, 392], [480, 330], [600, 388], [600, 500], [0, 500]], "#1e2c52");

  // Observatory: dome, slit, telescope (telescope tilts in the twin)
  rect(c, 212, 330, 176, 92, "#e8e2d4");
  rect(c, 212, 330, 176, 12, "#c9bfa8");
  for (let x = 226; x < 380; x += 26) line(c, x, 344, x, 420, "rgba(120,105,80,.35)", 2);
  c.beginPath(); c.arc(300, 332, 88, Math.PI, 0); c.closePath();
  c.fillStyle = grad(c, 212, 244, 388, 332, [[0, "#9fb4d8"], [0.5, "#dfe9f7"], [1, "#8aa3c9"]]); c.fill();
  c.beginPath(); c.arc(300, 332, 88, Math.PI, 0);
  c.strokeStyle = "rgba(70,90,130,.5)"; c.lineWidth = 2.4; c.stroke();
  for (const a of [0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8]) {
    line(c, 300, 332, 300 + Math.cos(Math.PI + a) * 88, 332 + Math.sin(Math.PI + a) * 88, "rgba(70,90,130,.28)", 2);
  }
  // dome slit + telescope poking out
  poly(c, [[322, 252], [348, 258], [338, 332], [318, 332]], "#141a33");
  c.save();
  c.translate(334, 292);
  c.rotate(alt.has("telescopeTilt") ? -0.98 : -0.62);
  rr(c, -13, -86, 26, 96, 9); c.fillStyle = "#f2b64f"; c.fill();
  rr(c, -16, -92, 32, 16, 6); c.fillStyle = "#c97a26"; c.fill();
  circ(c, 0, -84, 9, "#bfe3ff");
  rect(c, -13, -40, 26, 8, "#c97a26");
  c.restore();
  circ(c, 300, 240, 7, "#ffd98a"); // dome beacon
  // Observatory windows (one goes dark) + door
  windowPane(c, 232, 358, 26, 34, true, "#5a4a3a");
  windowPane(c, 342, 358, 26, 34, !alt.has("domeWindowDark"), "#5a4a3a");
  rr(c, 286, 372, 30, 50, 13); c.fillStyle = "#5a3a4a"; c.fill();
  circ(c, 309, 398, 3, "#f2b64f");
  label(c, "MOUNT PICO", 300, 356, 13, "#5a4a6b");

  // Cabin with chimney smoke (smoke puffs shrink in the twin)
  rect(c, 66, 384, 104, 62, "#7a4a34");
  for (let y = 394; y < 446; y += 12) line(c, 66, y, 170, y, "rgba(50,28,16,.4)", 2.4);
  poly(c, [[54, 386], [182, 386], [150, 350], [86, 350]], "#4a2c3a");
  poly(c, [[54, 386], [182, 386], [168, 368], [68, 368]], "#eef4ff");
  rect(c, 140, 330, 16, 30, "#8a8fa8");
  const puffs = alt.has("smokeSmall") ? 2 : 4;
  for (let i = 0; i < puffs; i++) {
    const px = 148 + i * 13 + Math.sin(t * 1.6 + i * 1.4) * 3, py = 318 - i * 17;
    circ(c, px, py, 8 + i * 3.4, `rgba(230,238,255,${0.75 - i * 0.14})`);
  }
  windowPane(c, 84, 400, 28, 30, true, "#4a2c3a");
  rr(c, 130, 402, 26, 44, 4); c.fillStyle = "#4a2c3a"; c.fill();

  // Snow ground, path lanterns (one turns teal), pines (one missing)
  rect(c, 0, 446, 600, 54, grad(c, 0, 446, 0, 500, [[0, "#dfe9f7"], [1, "#b9cbe8"]]));
  ell(c, 120, 458, 130, 15, "rgba(255,255,255,.65)");
  ell(c, 480, 470, 150, 16, "rgba(255,255,255,.5)");
  const lampCols = ["#ffb35c", "#ffd166", "#ffb35c", "#ffd166"];
  [196, 262, 338, 404].forEach((x, i) => {
    line(c, x, 470, x, 440, "#33304a", 4);
    lantern(c, x, 432, 10, i === 2 && alt.has("lampTeal") ? "#2ec4b6" : lampCols[i]);
  });
  pine(c, 36, 452, 1.15, "#173d33", "#eef4ff");
  pine(c, 196, 446, 0.8, "#173d33", "#eef4ff");
  if (!alt.has("pineGone")) pine(c, 448, 450, 0.95, "#173d33", "#eef4ff");
  pine(c, 516, 444, 1.25, "#12332b", "#eef4ff");
  pine(c, 570, 456, 0.9, "#173d33", "#eef4ff");
  // Owl on a branch (gone in the twin)
  line(c, 470, 372, 540, 356, "#4a2c3a", 6);
  if (!alt.has("owlGone")) {
    ell(c, 506, 340, 15, 19, "#8a5a36");
    ell(c, 506, 346, 10, 13, "#e8d3ae");
    circ(c, 499, 330, 6.5, "#fff6e8"); circ(c, 513, 330, 6.5, "#fff6e8");
    circ(c, 499, 330, 3, "#241430"); circ(c, 513, 330, 3, "#241430");
    poly(c, [[502, 336], [510, 336], [506, 342]], "#f2b64f");
    poly(c, [[493, 322], [496, 312], [501, 320]], "#8a5a36");
    poly(c, [[511, 320], [516, 312], [519, 322]], "#8a5a36");
  }
  // Astronomer with a mug, footprints
  person(c, 428, 472, 0.95, "#c95a4a", "#2ec4b6");
  rr(c, 444, 428, 13, 11, 3); c.fillStyle = "#ffd166"; c.fill();
  for (let i = 0; i < 6; i++) ell(c, 330 + i * 16, 478 + (i % 2) * 7, 6, 3.4, "rgba(120,145,190,.55)", 0.4);
  // Snowman
  circ(c, 96, 470, 19, "#ffffff"); circ(c, 96, 440, 13, "#ffffff");
  circ(c, 91, 437, 2, "#241430"); circ(c, 101, 437, 2, "#241430");
  poly(c, [[96, 441], [112, 444], [96, 446]], "#ff8a3d");
  rect(c, 82, 450, 28, 7, "#d94f3d");
  line(c, 80, 462, 58, 446, "#7a4a2e", 3.4); line(c, 112, 462, 134, 448, "#7a4a2e", 3.4);
}

/* ================================================================
   Scene 4 — Paper Lantern Night Market
   ================================================================ */
function stall(c, x, y, w, awnA, awnB, sign, signCol) {
  rect(c, x, y, w, 118, "#5a3a4a");
  rect(c, x + 8, y + 34, w - 16, 62, "#3a2438");
  awning(c, x - 6, y - 6, w + 12, awnA, awnB);
  rr(c, x + w / 2 - 46, y + 8, 92, 24, 6); c.fillStyle = "#241430"; c.fill();
  c.strokeStyle = signCol; c.lineWidth = 2; c.stroke();
  label(c, sign, x + w / 2, y + 21, 14.5, signCol);
  rect(c, x - 4, y + 96, w + 8, 12, "#8a5a36"); // counter
  line(c, x + 6, y + 108, x + 6, y + 132, "#5f3c20", 6);
  line(c, x + w - 6, y + 108, x + w - 6, y + 132, "#5f3c20", 6);
}
function fruitPile(c, x, y, col, leafCol) {
  const rows = [[0, 0], [-15, 2], [15, 2], [-8, -12], [8, -12], [0, -23]];
  for (const [dx, dy] of rows) {
    circ(c, x + dx, y + dy, 10, col);
    ell(c, x + dx - 3, y + dy - 4, 3.4, 2.2, "rgba(255,255,255,.55)", -0.6);
  }
  ell(c, x + 5, y - 34, 7, 3.6, leafCol, 0.5);
}
export function paintMarket(c, alt, t) {
  rect(c, 0, 0, 600, 500, grad(c, 0, 0, 0, 500, [[0, "#1c1440"], [0.6, "#3a2158"], [1, "#5a2a52"]]));
  const r = rng(777);
  for (let i = 0; i < 90; i++) circ(c, r() * 600, r() * 190, r() * 1.4 + 0.5, "rgba(255,250,230,.8)");
  circ(c, 548, 52, 24, "#fff3cf");
  circ(c, 560, 44, 21, "#241a4a");
  // Rooftops behind the stalls
  poly(c, [[0, 210], [0, 120], [70, 92], [150, 120], [150, 210]], "#2c1c48");
  poly(c, [[150, 210], [150, 140], [240, 112], [330, 140], [330, 210]], "#33204f");
  poly(c, [[330, 210], [330, 126], [430, 96], [520, 126], [520, 210]], "#2c1c48");
  poly(c, [[520, 210], [520, 140], [600, 116], [600, 210]], "#33204f");
  const winR = rng(31);
  for (let i = 0; i < 34; i++) {
    const x = 16 + winR() * 566, y = 128 + winR() * 66;
    rect(c, x, y, 13, 17, winR() > 0.3 ? "rgba(255,205,120,.9)" : "rgba(90,100,140,.7)");
  }
  // Vertical banners (one loses its stripe in the twin)
  const banner = (x, col, stripe, word) => {
    rect(c, x, 108, 30, 104, col);
    if (stripe) rect(c, x, 108, 30, 16, "#ffd166");
    label(c, word, x + 15, 168, 15, "#fff6e8");
    poly(c, [[x, 212], [x + 30, 212], [x + 15, 228]], col);
  };
  banner(36, "#d94f3d", true, "EAT");
  banner(534, "#2a7a8c", !alt.has("bannerStripe"), "TEA");

  // Three stalls; the middle sign changes its word in the twin
  stall(c, 26, 238, 164, "#ff8a5c", "#fff6e8", "DUMPLINGS", "#ffd98a");
  stall(c, 218, 238, 164, "#2ec4b6", "#eafffb", alt.has("signWord") ? "RAMEN" : "NOODLES", "#8ff0e2");
  stall(c, 410, 238, 164, "#c95a8a", "#fff0f6", "SWEETS", "#ffc2da");
  // Dumpling steamers + steam
  for (let i = 0; i < 3; i++) {
    ell(c, 76, 330 - i * 15, 30, 10, "#d9a05a");
    ell(c, 76, 326 - i * 15, 30, 9, "#eec27e");
  }
  for (let i = 0; i < 3; i++) {
    const sx = 62 + i * 14 + Math.sin(t * 2.6 + i * 2) * 3;
    c.beginPath(); c.moveTo(sx, 288); c.quadraticCurveTo(sx - 5, 272, sx + 2, 258);
    c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 3.4; c.stroke();
  }
  // Hanging roast ducks at the dumpling stall
  for (const x of [132, 156]) {
    line(c, x, 282, x, 296, "#ffd166", 2.4);
    ell(c, x, 312, 11, 16, "#b85a2e");
    ell(c, x - 3, 306, 4, 7, "rgba(255,220,170,.6)", 0.4);
  }
  // Noodle bowls with chopsticks
  for (const x of [258, 300, 342]) {
    poly(c, [[x - 19, 322], [x + 19, 322], [x + 12, 340], [x - 12, 340]], "#4a7ac9");
    ell(c, x, 322, 19, 5.5, "#ffe9b8");
    line(c, x + 4, 320, x + 20, 296, "#7a4a2e", 3);
    line(c, x + 10, 321, x + 27, 300, "#7a4a2e", 3);
    circ(c, x - 6, 320, 4.6, "#7ecb6b");
  }
  // Sweet stall jars + fruit piles (oranges turn green in the twin)
  for (let i = 0; i < 4; i++) {
    const x = 440 + i * 34;
    rr(c, x, 296, 26, 38, 6); c.fillStyle = "rgba(220,240,255,.35)"; c.fill();
    c.strokeStyle = "rgba(255,246,232,.7)"; c.lineWidth = 2; c.stroke();
    const cols = ["#ff6b8a", "#ffd166", "#8ff0e2", "#c39bff"];
    for (let j = 0; j < 7; j++) circ(c, x + 7 + (j % 3) * 7, 326 - Math.floor(j / 3) * 9, 4.4, cols[i]);
    rect(c, x - 1, 290, 28, 8, "#8a5a36");
  }
  fruitPile(c, 66, 368, alt.has("fruitGreen") ? "#8ac94a" : "#ff9a3d", "#4d9e57");
  fruitPile(c, 128, 368, "#e63946", "#4d9e57");
  rect(c, 34, 372, 128, 10, "#8a5a36");

  // String lights + paper lanterns (one lantern missing in the twin)
  for (const [y0, sag] of [[86, 40], [150, 34]]) {
    c.beginPath(); c.moveTo(-6, y0);
    c.quadraticCurveTo(300, y0 + sag * 2, 606, y0);
    c.strokeStyle = "rgba(20,12,34,.9)"; c.lineWidth = 2.2; c.stroke();
    for (let i = 0; i < 13; i++) {
      const u = (i + 0.5) / 13;
      const x = -6 + 612 * u;
      const y = y0 + Math.sin(u * Math.PI) * sag + 8;
      const cols = ["#ffd166", "#ff8a5c", "#8ff0e2", "#ff8fab"];
      circ(c, x, y, 4.6, cols[i % 4]);
      circ(c, x, y, 10, "rgba(255,210,130,.22)");
    }
  }
  const lanternSpots = [[108, 196], [206, 178], [300, 190], [394, 178], [492, 196]];
  lanternSpots.forEach(([x, y], i) => {
    if (i === 2 && alt.has("lanternGone")) return;
    line(c, x, y - 34, x, y - 15, "rgba(20,12,34,.9)", 2);
    lantern(c, x, y + Math.sin(t * 1.7 + i * 1.3) * 1.8, 15, ["#ff6b5e", "#ffb35c", "#ff8fab", "#ffd166", "#ff6b5e"][i]);
  });

  // Street, crowd, scooter (colour flips), roof cat (gone in the twin)
  rect(c, 0, 398, 600, 102, grad(c, 0, 398, 0, 500, [[0, "#4a2c52"], [1, "#2c1a3e"]]));
  for (let x = 14; x < 600; x += 58) ell(c, x, 446 + (x % 3) * 12, 24, 5, "rgba(255,210,150,.13)");
  person(c, 196, 466, 1.0, "#2a7a8c", alt.has("hatColour") ? "#ff6b5e" : "#ffd166");
  person(c, 238, 474, 0.88, "#c95a8a", "#fff6e8");
  person(c, 392, 468, 0.96, "#4a7ac9", "#33304a");
  // child holding a balloon
  person(c, 428, 478, 0.62, "#ffd166", "#d94f3d");
  line(c, 440, 440, 458, 402, "rgba(255,246,232,.8)", 1.6);
  ell(c, 460, 384, 15, 18, "#ff6b8a");
  ell(c, 454, 376, 5, 7, "rgba(255,255,255,.55)", -0.5);
  // scooter
  const scoot = alt.has("scooterMint") ? "#5fd3b3" : "#e63946";
  circ(c, 96, 472, 15, "#241430"); circ(c, 96, 472, 7, "#c9c9d9");
  circ(c, 162, 472, 15, "#241430"); circ(c, 162, 472, 7, "#c9c9d9");
  poly(c, [[92, 472], [112, 438], [148, 438], [164, 472], [146, 472], [140, 452], [112, 452], [104, 472]], scoot);
  rr(c, 112, 428, 42, 12, 6); c.fillStyle = "#33304a"; c.fill();
  line(c, 152, 440, 166, 412, "#c9c9d9", 4.4);
  line(c, 156, 414, 176, 410, "#33304a", 4.4);
  circ(c, 170, 424, 7, "#ffe9a8");
  rr(c, 76, 432, 26, 22, 5); c.fillStyle = "#f2b64f"; c.fill(); // delivery box
  label(c, "HOT", 89, 444, 10, "#7a3a10");
  if (!alt.has("roofCatGone")) cat(c, 492, 232, 0.85, "#241430", null);
  // Crates + stools in front of stalls
  for (const x of [262, 316]) {
    rect(c, x, 452, 34, 9, "#c95a4a");
    line(c, x + 5, 461, x + 3, 480, "#8a3a30", 4.4);
    line(c, x + 29, 461, x + 31, 480, "#8a3a30", 4.4);
  }
  rect(c, 520, 444, 36, 30, "#a9744a");
  c.strokeStyle = "#7a4f2e"; c.lineWidth = 2.4; c.strokeRect(522, 446, 32, 26);
}
