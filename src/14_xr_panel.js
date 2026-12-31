// ===================== 14 XR PANEL: the menu inside the headset (v126: made for bare hands) =====================
// A sheet of dark glass 56 x 42 cm, a little below eye level and tilted towards you, within arm's reach. Hands only:
// press a button with an index fingertip, or point at it and pinch. Two pixels are one millimetre (XUI.W / XUI.PW), and
// the sizes follow Meta's guidance for hands: targets at least 32 mm, the main ones 45 mm and more, 9 mm or more between
// them, forgiving edges, a ring that shows where the finger is, and a flash and a click for every press. Nothing moves on
// hover, and nothing uses a palm-up pinch (that is the Quest's own menu gesture).
// Views (bar along the bottom): Here (viewpoints, turning, recentre), Places (pictures, then a page for each place), Time,
// Scene (weather and the place's own switches), Sound (audiobook), Settings (Comfort, Picture, Advanced), and My room
// where a place has it. The × tucks it away into the round Menu button, which stays near your hands; a second one sits
// on the back of your left wrist. The first visit starts with a short hand lesson (XUI.lesson).
// The panel is drawn on a canvas and only redrawn when something on it changes.
const XUI = { W: 1120, H: 840, PW: 0.56, PH: 0.42, open: true, tab: 'views', set: 'comfort', page: 0, btns: [], txt: [], hov: null, dirty: true, t: 0, drawT: -1, clock: '', lesson: 0, far: false, swing: 0, swingN: 0, orbAway: 0,
  pz: [1, 1], armed: [true, true], tipArm: [true, true], lastPress: -1, flash: null, flashT: 0, confirm: null, needPlace: 2, g: null, orb: null, wrist: null, rayHov: [null, null], pokeHov: [null, null] };
const XTABS = [['views', 'Here', 'pin'], ['places', 'Places', 'pic'], ['time', 'Time', 'clock'], ['wx', 'Scene', 'sun'], ['book', 'Sound', 'snd'], ['settings', 'Settings', 'set']];
// needPlace counts frames: after a jump three still hands us the old head pose for one frame, so place on the second
try { XUI.open = localStorage.getItem('xr-panel') !== '0'; XUI.tab = localStorage.getItem('xr-tab') || 'views'; } catch (e) { }
if (!XTABS.some(t => t[0] === XUI.tab)) XUI.tab = 'views';
const XC_INK = '#0c1418', XC_PAPER = '#f5efe5', XC_SUN = '#ffb866', XC_DIM = 'rgba(245,239,229,0.7)', XF_UI = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', XF_NAME = 'Marcellus, Georgia, serif';
const _xu = new THREE.Vector3(), _xu2 = new THREE.Vector3(), _xm = new THREE.Matrix4(), _xh = new THREE.Vector3();
function xuiTexMesh(w, h, cw, ch) {
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const tex = new THREE.CanvasTexture(cv);
  // no mipmaps: at arm's length the panel is drawn at about its own resolution, and rebuilding mipmaps on every redraw cost frames
  tex.encoding = THREE.sRGBEncoding; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  m.renderOrder = 999; m.frustumCulled = false; return { m, cv, ctx: cv.getContext('2d'), tex };
}
const XICON = { pin: 'M12 21.5S5 15 5 9.5a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', pic: 'M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2zM4 16.5l5-5 4 4 2.5-2.5 5 4.5M15.5 10.2a1.2 1.2 0 1 0 0-2.400 1.2 1.2 0 0 0 0 2.400z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5.200l3.5 2', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  snd: 'M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11', mute: 'M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM16 9.5l5 5M21 9.5l-5 5', set: 'M4 7h9M17 7h3M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM4 17h3M11 17h9M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  room: 'M4 20V9.5L12 4l8 5.5V20zM10 20v-6h4v6', x: 'M6 6l12 12M18 6L6 18', left: 'M9 5.5L4.5 10 9 14.5M4.5 10H14a5.5 5.5 0 0 1 0 9h-2', right: 'M15 5.5l4.5 4.5-4.5 4.5M19.5 10H10a5.5 5.5 0 0 0 0 9h2', mid: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2v5M12 17v5M2 12h5M17 12h5', back: 'M14.5 5L7.5 12l7 7', fwd: 'M9.5 5l7 7-7 7' };
const XPATH = {};
function xuiIcon(c, n, x, y, size, col, w) { const p = XPATH[n] || (XPATH[n] = new Path2D(XICON[n])); c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 24, size / 24); c.strokeStyle = col; c.lineWidth = w || 1.7; c.lineCap = c.lineJoin = 'round'; c.stroke(p); c.restore(); }
function xrUiInit() {
  if (XUI.g) { XR.rig.add(XUI.g); XR.rig.add(XUI.orb.m); XR.rig.add(XUI.wrist.m); return; }
  XUI.g = new THREE.Group(); XUI.panel = xuiTexMesh(XUI.PW, XUI.PH, XUI.W, XUI.H); XUI.g.add(XUI.panel.m); XR.rig.add(XUI.g);
  // the ring that closes in on the glass as each fingertip gets near it
  const rg = new THREE.RingGeometry(0.72, 1, 36), rm = new THREE.MeshBasicMaterial({ color: 0xffb866, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, toneMapped: false });
  XUI.tips = [0, 1].map(() => { const m = new THREE.Mesh(rg, rm); m.renderOrder = 1000; m.frustumCulled = false; m.visible = false; XUI.g.add(m); return m; });
  const icon = (r, word) => { const o = xuiTexMesh(r * 2, r * 2, 256, 256), draw = () => { const c = o.ctx; c.clearRect(0, 0, 256, 256); c.fillStyle = 'rgba(12,20,24,0.92)'; c.beginPath(); c.arc(128, 128, 120, 0, TAU); c.fill(); c.strokeStyle = XC_SUN; c.lineWidth = 9; c.stroke();
      const y0 = word ? 88 : 128; c.fillStyle = XC_PAPER; for (const y of [-30, 0, 30]) { xuiRR(c, 128 - (word ? 42 : 56), y0 + y * (word ? 0.8 : 1.15) - 6, word ? 84 : 112, 12, 6); c.fill(); }
      if (word) { c.font = '600 50px ' + XF_UI; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Menu', 128, 162); } o.tex.needsUpdate = true; }; draw(); return o; };
  XUI.orb = icon(0.036, true); XR.rig.add(XUI.orb.m);
  XUI.wrist = icon(0.022, false); XR.rig.add(XUI.wrist.m); XUI.wrist.m.visible = false;
  try { document.fonts.load('40px Marcellus').then(() => { XUI.dirty = true; }); } catch (e) { }
  xuiShow(XUI.open);
}
function xuiShow(on) {
  if (XUI.lesson && XUI.lesson < 3) on = true;
  if (on && XUI.lesson === 4) { xuiLessonEnd(); return; }
  if (!on && XUI.lesson === 3) XUI.lesson = 4;
  XUI.open = on; if (XUI.g) { XUI.g.visible = on; XUI.orb.m.visible = !on; } XUI.needPlace = 2; XUI.dirty = true; if (!XUI.lesson) try { localStorage.setItem('xr-panel', on ? '1' : '0'); } catch (e) { } }
function xrUiPlace() { XUI.needPlace = 2; }
// ---------- the hand lesson: 1 touch, 2 point and pinch, 3 put the menu away, 4 (menu away) bring it back ----------
function xuiLessonStart() { XUI.lesson = 1; XUI.far = false; XUI.confirm = null; xuiShow(true); }
function xuiLessonSeen() { try { return localStorage.getItem('xr-lesson') === '1'; } catch (e) { return false; } }
function xuiLessonEnd() { XUI.lesson = 0; XUI.far = false; try { localStorage.setItem('xr-lesson', '1'); } catch (e) { } XUI.tab = xlHas() ? 'room' : 'views'; xuiShow(true); }
// joint poses: three writes each joint's .matrix before our frame runs (matrixWorld lags a frame until the render)
// world-locked where you are looking (yaw only), within reach, tilted to face your eyes; for the pinch lesson it stands
// out of reach, twice the size
function xuiPlaceNow() {
  if (!XUI.g) return;
  const [yaw] = yawPitchOf(camera.quaternion), h = camera.position, fx = -Math.sin(yaw), fz = -Math.cos(yaw), D = XUI.far ? 1.15 : 0.47;
  XUI.g.position.set(h.x + fx * D, h.y - (XUI.far ? 0.2 : 0.27), h.z + fz * D); XUI.g.rotation.set(XUI.far ? -0.17 : -0.54, yaw, 0, 'YXZ'); XUI.g.scale.setScalar(XUI.far ? 2 : 1); XUI.g.updateMatrixWorld(true); xuiPlaceOrb();
}
function xuiPlaceOrb() {
  const [yaw] = yawPitchOf(camera.quaternion), h = camera.position, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), o = XUI.orb.m;
  o.position.set(h.x + fx * 0.42 - rx * 0.17, h.y - 0.3, h.z + fz * 0.42 - rz * 0.17); o.lookAt(h); o.updateMatrixWorld(true); XUI.orbAway = 0;
}
// how far round from straight ahead a point is (yaw only, radians)
function xuiOff(p) { const [yaw] = yawPitchOf(camera.quaternion), a = Math.atan2(-(p.x - camera.position.x), -(p.z - camera.position.z)); return Math.abs(((a - yaw) % TAU + TAU + PI) % TAU - PI); }
// turning with the menu's buttons: the menu keeps its place in front of you, so the same button can be pressed again
function xuiTurn(d) { if (XL.on) return; const p = xrBasePose(); if (!p) return; const [yaw] = yawPitchOf(camera.quaternion), h = xrHeadXZ(p); xrPlace(h.x, h.z, yaw + d, p); XUI.swingH = h; XR.fade = Math.max(XR.fade, 0.85); XUI.swing = d; XUI.swingN = 2; }
// ---------- drawing ----------
function xuiRR(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
// pictures: the small ones for the tiles, the poster for a place's own page and the loading card (both stay over a change of place)
const XIMG = {};
function xuiImg(key, u) { let im = XIMG[key]; if (!im || im.src !== u) { im = XIMG[key] = new Image(); im.onload = () => { XUI.dirty = true; if (XR.loading) xrLoadingProgress(XR.loading.label, XR.loading.f); }; im.src = u; } return im.complete && im.naturalWidth ? im : null; }
function xuiThumb(l) { const u = thumbOf(l); if (!u) { thumbsLoad(); return null; } return xuiImg(l.id, u); }
function xuiPoster(l) { const u = posterOf(l.id); if (!u) posterLoad(l.id); return (u && xuiImg('p:' + l.id, u)) || xuiThumb(l); }
function xuiCover(c, im, x, y, w, h) { const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k; c.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, x, y, w, h); }
function xuiFit(c, t, w, fs, wt, fam, min) { c.font = `${wt} ${fs}px ${fam}`; while (fs > (min || 20) && c.measureText(t).width > w) c.font = `${wt} ${--fs}px ${fam}`; if (c.measureText(t).width > w) { while (t.length > 3 && c.measureText(t + '…').width > w) t = t.slice(0, -1); t = t.trimEnd() + '…'; } return t; }
function xuiTile(c, b) {
  const l = b.tile, hov = XUI.hov === b.id, fl = XUI.flash === b.id && XUI.t < XUI.flashT, r = 24, im = xuiThumb(l), ph = b.h - 46;
  c.save(); xuiRR(c, b.x, b.y, b.w, ph, r); c.clip(); c.fillStyle = '#26343a'; c.fillRect(b.x, b.y, b.w, ph); if (im) xuiCover(c, im, b.x, b.y, b.w, ph);
  if (fl) { c.fillStyle = 'rgba(255,184,102,0.45)'; c.fillRect(b.x, b.y, b.w, ph); } c.restore();
  if (hov || b.here) { xuiRR(c, b.x + 3, b.y + 3, b.w - 6, ph - 6, r - 3); c.lineWidth = 6; c.strokeStyle = b.here ? XC_SUN : XC_PAPER; c.stroke(); }
  c.fillStyle = XC_PAPER; c.textAlign = 'left'; c.textBaseline = 'middle'; const nm = xuiFit(c, l.name || l.brand || '', b.w - 12, 27, 600, XF_UI, 23); c.fillText(nm, b.x + 6, b.y + b.h - 20);
  if (b.here) { const t = 'You are here'; c.font = '600 22px ' + XF_UI; const tw = c.measureText(t).width + 28; xuiRR(c, b.x + 14, b.y + 14, tw, 38, 19); c.fillStyle = b.here ? XC_SUN : 'rgba(12,20,24,0.8)'; c.fill(); c.fillStyle = b.here ? XC_INK : XC_PAPER; c.textAlign = 'center'; c.fillText(t, b.x + 14 + tw / 2, b.y + 34); }
}
// a button: pri = the main thing to do (apricot), on = chosen (paper), nav = the bar along the bottom, icon alone or over/beside its label
function xuiBtn(c, b) {
  if (b.tile) { xuiTile(c, b); return; }
  const hov = XUI.hov === b.id && !b.dim, fl = XUI.flash === b.id && XUI.t < XUI.flashT, inv = b.on || b.pri || fl, col = inv ? XC_INK : b.dim ? 'rgba(245,239,229,0.35)' : XC_PAPER, mx = b.x + b.w / 2, my = b.y + b.h / 2;
  xuiRR(c, b.x, b.y, b.w, b.h, Math.min(26, b.h / 3)); c.fillStyle = fl ? '#ffd9a8' : b.pri ? XC_SUN : b.on ? XC_PAPER : hov ? 'rgba(245,239,229,0.27)' : b.nav || b.dim ? 'rgba(245,239,229,0.04)' : 'rgba(245,239,229,0.13)'; c.fill();
  if (hov) { xuiRR(c, b.x + 2, b.y + 2, b.w - 4, b.h - 4, Math.min(24, b.h / 3)); c.lineWidth = 4; c.strokeStyle = inv ? '#fff' : XC_PAPER; c.stroke(); }
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (b.icon && !b.label) { xuiIcon(c, b.icon, mx, my, 40, col); return; }
  if (b.nav) { xuiIcon(c, b.icon, mx, my - 17, 38, col); c.fillText(xuiFit(c, b.label, b.w - 10, 24, 600, XF_UI, 20), mx, my + 26); return; }
  const iw = b.icon ? 50 : 0, fs = b.fs || 30, lab = xuiFit(c, b.label, b.w - 28 - iw, fs, 600, XF_UI, 22), tw = c.measureText(lab).width, ly = b.sub ? my - 15 : my;
  if (b.icon) xuiIcon(c, b.icon, mx - tw / 2 - 5, my, 40, col);
  c.fillText(lab, mx + iw / 2, ly);
  if (b.sub) { c.fillStyle = inv ? 'rgba(12,20,24,0.75)' : b.dim ? 'rgba(245,239,229,0.35)' : XC_DIM; c.fillText(xuiFit(c, b.sub, b.w - 24 - iw, 23, 400, XF_UI, 20), mx + iw / 2, my + 21); }
}
function xuiLabel(c, txt, x, y, size, col, align) { c.font = `600 ${size}px ${XF_UI}`; c.fillStyle = col || XC_DIM; c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillText(txt, x, y); }
function xuiWrap(c, txt, x, y, w, size, lh, col, font, max) {
  c.font = font || `400 ${size}px ${XF_UI}`; c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; const L = []; let line = '';
  for (const word of txt.split(' ')) { const t = line ? line + ' ' + word : word; if (line && c.measureText(t).width > w) { L.push(line); line = word; } else line = t; } if (line) L.push(line);
  if (max && L.length > max) { L.length = max; L[max - 1] = L[max - 1].replace(/[\s,.;:]*$/, '') + '…'; }
  for (const t of L) { c.fillText(t, x, y); y += lh; } return y;
}
// lay out a row of equal buttons
function xuiRow(B, x, y, w, h, items, gap) { gap = gap === undefined ? 20 : gap; const n = items.length, bw = (w - gap * (n - 1)) / n; items.forEach((it, i) => { if (it) B.push(Object.assign({ x: x + i * (bw + gap), y, w: bw, h }, it)); }); }
// a grid of up to `rows` rows between y and y1, buttons no taller than hMax
function xuiGrid(B, x, y, w, y1, cols, items, hMax) { const g = 20, rows = Math.ceil(items.length / cols), h = Math.min(hMax, (y1 - y - g * (rows - 1)) / rows), bw = (w - g * (cols - 1)) / cols; items.forEach((it, i) => B.push(Object.assign({ x: x + (i % cols) * (bw + g), y: y + Math.floor(i / cols) * (h + g), w: bw, h }, it))); return y + rows * (h + g); }
const XY0 = 122, XY1 = 700;   // the part of the panel between the header and the bar along the bottom
function xuiLayout() {
  const B = [], T = [], W = XUI.W, P = 30, cw = W - 2 * P; XUI.btns = B; XUI.txt = T;
  const say = (t, x, y, size, o) => T.push(Object.assign({ t, x, y, size }, o));
  if (XUI.lesson) { xuiLessonLayout(B, say); return; }
  // header: where you are, the time, sound, and the × that puts the menu away
  const sus = !!(SND.on && SND.ctx && SND.ctx.state !== 'running');
  B.push({ id: 'hide', icon: 'x', x: W - P - 76, y: 22, w: 76, h: 76 }, { id: 'snd', icon: SND.on && !sus ? 'snd' : 'mute', x: W - P - 76 * 2 - 20, y: 22, w: 76, h: 76 });
  say(LOC.name || '', P + 4, 62, 44, { name: 1, w: 610 }); say(fmtTime(ENV.hour), W - P - 76 * 2 - 48, 62, 38, { col: XC_SUN, align: 'right' });
  if (XUI.tab === 'room' && !xlHas()) XUI.tab = 'views';
  xuiRow(B, P, XY1 + 24, cw, 92, (xlHas() ? [['room', 'My room', 'room']] : []).concat(XTABS).map(([k, l, i]) => ({ id: 'tab:' + k, label: l, icon: i, nav: 1, on: XUI.tab === k || (k === 'settings' && XUI.tab === 'rdperf') })), 18);
  const y0 = XY0, tab = XUI.tab;
  if (tab === 'room') xlLayout(B, P, y0, cw);
  else if (tab === 'views') {
    const all = SPOTS.concat(xrSeatSpots()), many = all.length > 9, per = many ? 8 : 9, pages = Math.max(1, Math.ceil(all.length / per)); XUI.views = all; XUI.page = Math.min(XUI.page, pages - 1);
    const it = all.slice(XUI.page * per, XUI.page * per + per).map(s => ({ id: 'sp:' + s.id, label: s.name, sub: s.seat ? 'Seat' : '', on: !!XR.cur && XR.cur.id === s.id })), g = 20, bw = (cw - 2 * g) / 3, bh = 134;
    xuiGrid(B, P, y0, cw, y0 + 3 * bh + 2 * g, 3, it, bh); for (const b of B) if (b.id.startsWith('sp:')) b.h = bh, b.y = y0 + Math.floor(it.findIndex(q => q.id === b.id) / 3) * (bh + g);
    if (many) { const x = P + 2 * (bw + g), y = y0 + 2 * (bh + g); xuiRow(B, x, y, bw, bh, [{ id: 'pg:-1', icon: 'back', dim: XUI.page === 0 }, { id: 'pg:1', icon: 'fwd', dim: XUI.page >= pages - 1 }]); }
    xuiRow(B, P, XY1 - 108, cw, 108, [{ id: 'turn:1', label: 'Turn left', icon: 'left' }, { id: 'recentre', label: 'Recentre', icon: 'mid' }, { id: 'turn:-1', label: 'Turn right', icon: 'right' }]);
  } else if (tab === 'time') {
    say(fmtTime(ENV.hour), P + 4, y0 + 50, 76, { name: 1 });
    xuiRow(B, P + 270, y0, cw - 270, 100, [{ id: 'h:-60', label: '− 1 h' }, { id: 'h:-15', label: '− 15 min' }, { id: 'h:15', label: '+ 15 min' }, { id: 'h:60', label: '+ 1 h' }]);
    const sh = SUNSET_H, pre = LOC.xrTimes ? LOC.xrTimes() : [['Morning', LOC.morningHour || 7.5], ['Midday', 12.5], ['Afternoon', Math.min(LOC.startHour >= 13 ? LOC.startHour : 15.5, sh - 1.6)], ['Golden hour', sh - 0.7], ['Sunset', sh - 0.08], ['Dusk', sh + 0.4], ['Night', Math.max(22, sh + 1.6)]];
    const near = h => Math.abs(((ENV.hour - h) % 24 + 36) % 24 - 12) < 0.12 && !ENV.rate && !ENV.sunset;
    xuiGrid(B, P, y0 + 134, cw, XY1 - 134, 4, pre.map(([l, h]) => ({ id: 'p:' + h.toFixed(3), label: l, sub: fmtTime(h), on: near(h) })), 130);
    xuiRow(B, P, XY1 - 100, cw, 100, [{ id: 'flow:0', label: 'Hold the time', on: !ENV.rate && !ENV.sunset }, { id: 'flow:1', label: UNF.C ? 'Let it unfold' : 'Let time pass', on: !!ENV.rate && !ENV.sunset }].concat(UNF.C ? [{ id: 'flow:next', label: 'What happens next', dim: !unfNext() }] : [], [{ id: 'flow:sun', label: LOC.duskLabel || 'Watch the sunset', sub: LOC.duskLabel ? '' : '10 minutes', on: !!ENV.sunset }]));
  } else if (tab === 'wx') {
    const wx = LOC.xrWeather || (LOC.id === 'orient' ? [['clear', 'Clear'], ['partly', 'Cloudy'], ['snow', 'Snowstorm']] : [['clear', 'Clear'], ['partly', 'Cloudy'], ['shower', 'Passing shower'], ['rain', 'Rain']]);
    say('Weather', P + 4, y0 + 16, 27); let y = xuiGrid(B, P, y0 + 44, cw, y0 + 290, Math.min(4, wx.length), wx.map(([k, l]) => ({ id: 'w:' + k, label: l, on: ENV.weather === k })), 116);
    // a place's own switches (the country house's Christmas decorations): LOC.xrOptions() -> [{id, label, on}], LOC.xrOption(id)
    let opts = typeof LOC.xrOptions === 'function' ? LOC.xrOptions() : null;
    // v67: a place with the engine's turn-down (LOC.turnDown) gets its switch here too, unless its own options already carry one
    if (LOC._td && !(opts && opts.some(o => o.id === 'td'))) opts = (opts || []).concat([LOC._td.opt()]);
    if (opts && opts.length) { y += 34; say(LOC.xrOptionsLabel || (opts.length === 1 && opts[0].id === 'td' ? 'Evening' : 'This place'), P + 4, y, 27); xuiGrid(B, P, y + 28, cw, XY1, Math.min(opts.length > 6 ? 4 : 3, opts.length), opts.map(o => ({ id: 'opt:' + o.id, label: o.label, on: !!o.on })), 116); }
  } else if (tab === 'places') xuiPlacesLayout(B, say, P, cw);
  else if (tab === 'book') {
    // the book itself plays in ElevenReader in another browser tab (a page can't draw another site in VR); this sets how loud the place is under it
    const dk = sndDuck(); say(SND.on ? 'How loud this place is' : 'How loud this place is (sound is off now)', P + 4, y0 + 16, 27);
    xuiRow(B, P, y0 + 44, cw, 116, DUCK_LV.map(([k, l, f]) => ({ id: 'duck:' + k, label: l, sub: Math.round(f * 100) + '%', on: dk === k })));
    say('Listening to an audiobook', P + 4, y0 + 218, 34, { name: 1, col: XC_PAPER });
    say('Your book plays in ElevenReader, in another tab of the browser, and carries on while you are in here. To pause or skip, open the Quest’s own menu and use its media controls.', P + 4, y0 + 268, 27, { wrap: cw - 8, lh: 38 });
    say('Not playing yet? Leave VR, start your book, then come back in.', P + 4, y0 + 410, 27, { wrap: cw - 8, lh: 38 });
    if (scoreHas()) { const mv = scoreVol(); B.push({ id: 'score', label: 'Music: ' + SCORE_LV.find(l => l[0] === mv)[1].toLowerCase(), sub: scoreNow().split(', ')[0] || 'tap to change', on: mv !== 'off', x: P + 235, y: XY1 - 100, w: 310, h: 100 }); B.push({ id: 'scnext', label: 'Next piece', x: P + 560, y: XY1 - 100, w: 185, h: 100 }); }
    B.push({ id: 'surr', label: 'Surround', sub: srMode() === 'off' ? 'off' : 'on, all round you', on: srMode() !== 'off', x: P, y: XY1 - 100, w: 220, h: 100 });
    B.push({ id: 'exit', label: 'Leave VR', x: W - P - 300, y: XY1 - 100, w: 300, h: 100 });
  } else if (tab === 'settings') xuiSettingsLayout(B, say, P, cw);
}
// Places: collections, then pages of six pictures; a picture opens that place's own page, with one big button to go there
function xuiPlacesLayout(B, say, P, cw) {
  const y0 = XY0, W = XUI.W, l = XUI.confirm && LOCS[XUI.confirm];
  if (l) { const here = l.id === LOC.id, x = P + 440, w = W - P - x; XUI.txt.push({ poster: l, x: P, y: y0, w: 400, h: XY1 - y0 });
    say(l.name, x, y0 + 36, 50, { name: 1, wrap: w, lh: 56, max: 2, flow: 1 }); say(l.short || '', x, 0, 27, { wrap: w, lh: 36, max: 2, flow: 1, col: XC_SUN, gap: 6 }); say(l.blurb || '', x, 0, 26, { wrap: w, lh: 36, max: 6, flow: 1, gap: 14 });
    B.push({ id: 'pback', icon: 'back', x, y: XY1 - 120, w: 120, h: 120 }, here ? { id: 'go:' + l.id, label: 'You are here', dim: true, x: x + 140, y: XY1 - 120, w: w - 140, h: 120 } : { id: 'go:' + l.id, label: 'Go there', pri: true, fs: 38, x: x + 140, y: XY1 - 120, w: w - 140, h: 120 }); return; }
  const F = placeFilters(LOC.id); if (!F.some(x => x[0] === PICK.f)) PICK.f = 'all';
  const L = placesIn(PICK.f, LOC.id), per = 6, pages = Math.max(1, Math.ceil(L.length / per));
  if (XUI.pplace !== PICK.f) { XUI.pplace = PICK.f; const hi = L.findIndex(q => q.id === LOC.id); XUI.ppage = hi >= 0 ? Math.floor(hi / per) : 0; }
  XUI.ppage = Math.min(Math.max(0, XUI.ppage || 0), pages - 1);
  const pw = 270, fw = cw - pw - 24 - 14 * (F.length - 1), ws = F.map(f => f[1].length + 4), wt = ws.reduce((a, b) => a + b, 0); let fx = P; F.forEach(([k, n], i) => { const w = fw * ws[i] / wt; B.push({ id: 'pf:' + k, label: n, on: PICK.f === k, fs: 25, x: fx, y: y0, w, h: 76 }); fx += w + 14; });
  if (pages > 1) { const x = W - P - pw; B.push({ id: 'pp:-1', icon: 'back', x, y: y0, w: 92, h: 76, dim: XUI.ppage === 0 }, { id: 'pp:1', icon: 'fwd', x: x + pw - 92, y: y0, w: 92, h: 76, dim: XUI.ppage >= pages - 1 }); say((XUI.ppage + 1) + ' / ' + pages, x + pw / 2, y0 + 38, 25, { align: 'center' }); }
  const g = 22, bw = (cw - 2 * g) / 3, ty = y0 + 100, bh = (XY1 - ty - g) / 2;
  L.slice(XUI.ppage * per, XUI.ppage * per + per).forEach((q, i) => B.push({ id: 'pl:' + q.id, tile: q, here: q.id === LOC.id, x: P + (i % 3) * (bw + g), y: ty + Math.floor(i / 3) * (bh + g), w: bw, h: bh }));
}
function xuiSettingsLayout(B, say, P, cw) {
  const y0 = XY0, W = XUI.W, x = P + 200, w = cw - 200, h = 96, ry = i => y0 + 112 + i * 120, lab = (t, i) => say(t, P + 4, ry(i) + h / 2, 27);
  xuiRow(B, P, y0, cw, 80, [['comfort', 'Comfort'], ['picture', 'Picture'], ['adv', 'More']].map(([k, l]) => ({ id: 'set:' + k, label: l, on: XUI.set === k })));
  if (XUI.set === 'comfort') {
    lab('You are', 0); xuiRow(B, x, ry(0), w, h, [['auto', 'Work it out'], ['sit', 'Sitting'], ['stand', 'Standing']].map(([k, l]) => ({ id: 'pos:' + k, label: l, on: XR.posture === k })));
    lab('Eye height', 1); xuiRow(B, x, ry(1), w, h, [{ id: 'adj:-2', label: 'Lower' }, { id: 'adj:2', label: 'Higher' }]); say(XR.hAdj ? (XR.hAdj > 0 ? '+' : '−') + Math.abs(XR.hAdj) + ' cm' : 'as built', P + 4, ry(1) + h / 2 + 30, 23, { col: 'rgba(245,239,229,0.5)' });
    const mk = xrMarkMode(); lab('Glowing rings', 2); xuiRow(B, x, ry(2), w, h, [['on', 'Bright'], ['faint', 'Faint'], ['aim', 'Only aimed at']].map(([k, l]) => ({ id: 'marks:' + k, label: l, on: mk === k })));
  } else if (XUI.set === 'picture') {
    const O = [{ id: 'edge', label: xrPic() === 'sharp' ? 'Sharp' : 'Smooth', sub: xrPic() === 'sharp' ? 'always full detail' : 'softens to keep up', on: xrPic() === 'sharp' }, { id: 'refl', label: 'Sea reflections', sub: seaReflOn() ? 'on' : 'off', on: seaReflOn() }, { id: 'pom', label: 'Stone relief', sub: pomOn() ? 'on' : 'off', on: pomOn() }];
    if (typeof BAKE !== 'undefined' && BAKE.live) O.push({ id: 'bake', label: 'Baked light', sub: window.__bkOff ? 'off' : 'on', on: !window.__bkOff });
    xuiGrid(B, P, ry(0), cw, ry(0) + 252, 2, O, 116);
    // how smoothly it is running: if "late" stays above a few per cent, turning your head shows black at the edges
    const st = XR.st; XUI.statTxt = st && st.ready ? Math.round(st.fps) + ' frames a second, ' + (st.latePct < 0.5 ? 'none' : Math.round(st.latePct) + '%') + ' late' : 'measuring…'; say('Running at', P + 4, ry(2) + 46, 23); say(XUI.statTxt, P + 4, ry(2) + 80, 27, { col: st && st.ready && st.latePct >= 3 ? '#ffa585' : XC_PAPER });
    if (XR.depthBits > 0) say('Edges ' + (['full', 'high', 'medium', 'low'][Math.round(XR.fov / 0.25)] || 'low') + ', depth ' + XR.depthBits + '-bit', P + 4, ry(2) + 114, 23);
  } else xuiGrid(B, P, ry(0), cw, ry(0) + 252, 2, [{ id: 'lesson', label: 'Hand lesson', sub: 'show me again' }, { id: 'skin', label: 'Your hands', sub: xhStyle() === 'hand' ? 'shown as hands' : 'shown as dots', on: xhStyle() === 'hand' }, { id: 'rdperf', label: 'Performance test', sub: 'takes 75 seconds' }], 116);
  B.push({ id: 'exit', label: 'Leave VR', x: W - P - 300, y: XY1 - 100, w: 300, h: 100 });
}
function xuiLessonLayout(B, say) {
  const W = XUI.W, n = XUI.lesson, S = [['Press the button with a fingertip', 'Reach out and push right through it, as if it were a tablet hanging in the air.', 'Press me'], ['Now point at it and pinch', 'Aim your hand so the line lands on the button, then tap thumb and finger together. The same pinch on the floor, or on a glowing ring, takes you there.', 'Pinch me'],
    ['Put the menu away with the ×', 'To bring it back, press the round Menu button in front of you. There is another on the back of your left wrist, like a watch.', '']][Math.min(n, 3) - 1];
  say(Math.min(n, 3) + ' of 3', 60, 74, 27, { col: XC_SUN }); say(S[0], 60, 178, 62, { name: 1, wrap: 1000, lh: 70, flow: 1 }); say(S[1], 60, 0, 34, { wrap: 960, lh: 48, flow: 1, gap: 22 });
  if (S[2]) B.push({ id: 'ls:' + n, label: S[2], pri: true, fs: 46, x: 60, y: 500, w: 560, h: 200 }); else B.push({ id: 'hide', icon: 'x', pri: true, x: W - 60 - 130, y: 40, w: 130, h: 130 });
  B.push({ id: 'ls:skip', label: n < 3 ? 'Skip the lesson' : 'Got it', x: W - 60 - 300, y: 720, w: 300, h: 84, fs: 28 });
}
function xuiDraw() {
  xuiLayout(); const c = XUI.panel.ctx, W = XUI.W, H = XUI.H; c.clearRect(0, 0, W, H);
  xuiRR(c, 3, 3, W - 6, H - 6, 46); c.fillStyle = 'rgba(12,20,24,0.93)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(245,239,229,0.2)'; c.stroke();
  XUI.clock = fmtTime(ENV.hour); XUI.sndState = (SND.on ? 1 : 0) + (SND.ctx ? SND.ctx.state : '');
  let fy = 0;
  for (const t of XUI.txt) {
    if (t.poster) { c.save(); xuiRR(c, t.x, t.y, t.w, t.h, 30); c.clip(); c.fillStyle = '#26343a'; c.fillRect(t.x, t.y, t.w, t.h); const im = xuiPoster(t.poster); if (im) xuiCover(c, im, t.x, t.y, t.w, t.h); c.restore(); continue; }
    const col = t.col || (t.name ? XC_PAPER : XC_DIM), font = (t.name ? '400 ' : t.wrap ? '400 ' : '600 ') + t.size + 'px ' + (t.name ? XF_NAME : XF_UI);
    if (t.wrap) { const y = xuiWrap(c, t.t, t.x, t.flow && !t.y ? fy + (t.gap || 0) : t.y, t.wrap, t.size, t.lh, col, font, t.max); if (t.flow) fy = y; continue; }
    const s = t.w ? xuiFit(c, t.t, t.w, t.size, 400, t.name ? XF_NAME : XF_UI, 28) : (c.font = font, t.t); c.fillStyle = col; c.textAlign = t.align || 'left'; c.textBaseline = 'middle'; c.fillText(s, t.x, t.y); }
  if (XUI.tab === 'room' && !XUI.lesson) xlDraw(c, XY0);
  for (const b of XUI.btns) xuiBtn(c, b);
  XUI.panel.tex.needsUpdate = true; XUI.dirty = false; XUI.drawT = XUI.t;
}
// the button under a point; one that just misses counts for the nearest button within 4 mm
function xuiAt(u, v) { const x = u * XUI.W, y = (1 - v) * XUI.H; let best = null, bd = 8; for (const b of XUI.btns) { const d = Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)); if (d === 0) return b; if (d <= bd) { bd = d; best = b; } } return best; }
// ---------- actions ----------
function xuiSetHour(h) { ENV.hour = ((h % 24) + 24) % 24; ENV.sunset = null; ENV.sunMode = null; if (typeof uiTime === 'function') uiTime(); }
// a short soft tick for every press (only with the place's sound on)
function xuiClick() { const A = SND.ctx; if (!SND.on || !A || A.state !== 'running') return; try { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime; o.frequency.setValueAtTime(1150, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.05); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + 0.08); } catch (e) { } }
function xuiPress(b) {
  if (!b || b.dim || XUI.t - XUI.lastPress < 0.28) return; XUI.lastPress = XUI.t; XUI.flash = b.id; XUI.flashT = XUI.t + 0.18; XUI.dirty = true; xuiClick();
  const [k, a] = b.id.split(/:(.*)/s);
  if (k === 'hide') xuiShow(false);
  else if (k === 'ls') { if (a === 'skip') xuiLessonEnd(); else { XUI.lesson = +a + 1; XUI.far = XUI.lesson === 2; XUI.needPlace = 2; } }
  else if (k === 'lesson') xuiLessonStart();
  else if (k === 'set') XUI.set = a;
  else if (k === 'turn') xuiTurn(+a * PI / 4);
  else if (k === 'tab') { XUI.tab = a; XUI.page = 0; XUI.confirm = null; try { localStorage.setItem('xr-tab', a); } catch (e) { } }
  else if (k === 'h') xuiSetHour(ENV.hour + (+a) / 60);
  else if (k === 'p') { if (!UNF.C || !ENV.rate) ENV.rate = 0; xuiSetHour(+a); }
  else if (k === 'flow') { if (a === 'next') unfoldGo(); else if (UNF.C && a !== 'sun') unfoldFlow(a === '1'); else if (a === 'sun') { runSunset(10); if (ENV.weather === 'shower') setWeather('partly'); } else { ENV.sunset = null; ENV.sunMode = null; ENV.rate = a === '1' ? 1 / 240 : 0; } }
  else if (k === 'w') { UNF.wxOff = true; setWeather(a); }
  else if (k === 'opt') { try { if (a === 'td' && LOC._td && !(typeof LOC.xrOptions === 'function' && LOC.xrOptions().some(o => o.id === 'td'))) LOC._td.toggle(); else if (typeof LOC.xrOption === 'function') LOC.xrOption(a); } catch (e) { console.warn(e); } }
  else if (k === 'pl') { XUI.confirm = a; posterLoad(a); }
  else if (k === 'pback') XUI.confirm = null;
  else if (k === 'go') { if (a !== LOC.id) { XUI.confirm = null; placeSwap(a); } }
  else if (k === 'pf') { pickFilterSet(a); XUI.pplace = null; XUI.confirm = null; }
  else if (k === 'pp') { XUI.ppage = (XUI.ppage || 0) + (+a); XUI.confirm = null; }
  else if (k === 'sp') { const s = (XUI.views || SPOTS).find(q => q.id === a); if (s) xrGoSpot(s); }
  else if (k === 'pg') XUI.page = Math.max(0, XUI.page + (+a));
  else if (k === 'pos') xrSetPosture(a);
  else if (k === 'adj') { const h0 = XR.hAdj; xrNudge(+a); if (!XL.on) { XUI.g.position.y += (XR.hAdj - h0) / 100; XUI.g.updateMatrixWorld(true); } }   // the menu goes up and down with you
  else if (k === 'recentre') xrRecentre();
  else if (k === 'rm') xlPress(a);
  else if (k === 'snd') { try { if (SND.on && SND.ctx && SND.ctx.state !== 'running') sndUnlock(); else soundToggle(); } catch (e) { } }
  else if (k === 'edge') { xrPicApply(xrPic() === 'sharp' ? 'smooth' : 'sharp'); }
  else if (k === 'refl') seaReflOn(!seaReflOn());
  else if (k === 'pom') pomOn(!pomOn());
  else if (k === 'bake') bakeSwitch(!!window.__bkOff);
  else if (k === 'marks') xrMarkMode(a);
  else if (k === 'skin') xhStyle(xhStyle() === 'hand' ? 'dots' : 'hand');
  else if (k === 'duck') sndDuck(a); else if (k === 'score') scoreVol(SCORE_LV[(SCORE_LV.findIndex(l => l[0] === scoreVol()) + 1) % SCORE_LV.length][0]); else if (k === 'scnext') scoreSkip(); else if (k === 'surr') srSet(srMode() === 'off' ? 'auto' : 'off');
  else if (k === 'exit') { try { XR.session.end(); } catch (e) { } }
}
// ---------- input: rays (pinch) and fingertips (poke) ----------
function xuiSphereHit(o, d, c, r) { _xu.copy(c).sub(o); const t = _xu.dot(d); if (t < 0.05) return -1; return _xu.lengthSq() - t * t < r * r ? t : -1; }
function xrUiRay(o, d, a) {
  if (!XUI.g || XR.loading) return null; const i = XR.aims.indexOf(a);
  if (XUI.open) {
    _xm.copy(XUI.panel.m.matrixWorld).invert(); const lo = _xu.copy(o).applyMatrix4(_xm), ld = _xu2.copy(d).transformDirection(_xm);
    if (ld.z < -1e-3) { const t = -lo.z / ld.z, x = lo.x + ld.x * t, y = lo.y + ld.y * t;
      if (t > 0.03 && Math.abs(x) <= XUI.PW / 2 && Math.abs(y) <= XUI.PH / 2) { const u = x / XUI.PW + 0.5, v = y / XUI.PH + 0.5, b = xuiAt(u, v); XUI.rayHov[i] = b ? b.id : null; return { d: t * XUI.g.scale.x, kind: 'panel', u, v, b }; } }
  } else if (XUI.orb.m.visible) { const t = xuiSphereHit(o, d, XUI.orb.m.position, 0.05); if (t > 0) { XUI.rayHov[i] = 'orb'; return { d: t, kind: 'orb' }; } }
  if (XUI.wrist.m.visible && a.handed !== 'left') { const t = xuiSphereHit(o, d, XUI.wrist.m.position, 0.03); if (t > 0) return { d: t, kind: 'wrist' }; }
  XUI.rayHov[i] = null; return null;
}
function xrUiSelect(h) { if (h.kind === 'panel') xuiPress(h.b || xuiAt(h.u, h.v)); else if (h.kind === 'orb') xuiShow(true); else if (h.kind === 'wrist') xuiWrist(); }
// the wrist button: opens the menu in front of you, fetches it when it is open but behind you, and puts it away otherwise
function xuiWrist() { XUI.flash = null; xuiClick(); if (XUI.open && xuiOff(XUI.g.position) > 0.9) { XUI.needPlace = 1; XUI.dirty = true; } else xuiShow(!XUI.open); }
function xuiJoint(a, name) { const J = a.hand && a.hand.joints, j = J && J[name]; return j && j.visible ? j : null; }
function xrUiUpdate(dt) {
  if (!XUI.g) return; XUI.t += dt;
  if (XUI.needPlace && --XUI.needPlace === 0) xuiPlaceNow();
  if (XUI.swingN && --XUI.swingN === 0) { const h = XUI.swingH, g = XUI.g, c = Math.cos(XUI.swing), s = Math.sin(XUI.swing), x = g.position.x - h.x, z = g.position.z - h.z; g.position.set(h.x + c * x + s * z, g.position.y, h.z - s * x + c * z); g.rotation.y += XUI.swing; g.updateMatrixWorld(true); }
  // the round Menu button follows, lazily: once you have looked or moved away from it for a moment it comes along
  if (!XUI.open) { const o = XUI.orb.m.position; XUI.orbAway = xuiOff(o) > 0.95 || o.distanceTo(camera.position) > 0.85 ? XUI.orbAway + dt : 0; if (XUI.orbAway > 0.8) xuiPlaceOrb(); }
  // the watch button on the back of the left wrist, shown when you look at it
  let wristOn = false; const L = XR.aims.find(a => a.handed === 'left' && a.isHand);
  if (L) { const w = xuiJoint(L, 'wrist'), im = xuiJoint(L, 'index-finger-metacarpal'), pm = xuiJoint(L, 'pinky-finger-metacarpal'), mm = xuiJoint(L, 'middle-finger-metacarpal');
    if (w && im && pm && mm) { const W = _xh.setFromMatrixPosition(w.matrix), I = new THREE.Vector3().setFromMatrixPosition(im.matrix).sub(W), P = new THREE.Vector3().setFromMatrixPosition(pm.matrix).sub(W), M = new THREE.Vector3().setFromMatrixPosition(mm.matrix).sub(W);
      const n = new THREE.Vector3().crossVectors(I, P).normalize(), arm = M.clone().negate().normalize(), pos = W.clone().addScaledVector(arm, 0.035).addScaledVector(n, 0.024), toEye = camera.position.clone().sub(pos).normalize();
      if (n.dot(toEye) > 0.55) { wristOn = true; const m = XUI.wrist.m; m.position.copy(pos); m.lookAt(camera.position); m.updateMatrixWorld(true); } } }
  XUI.wrist.m.visible = wristOn;
  // fingertip pokes
  _xm.copy(XUI.panel.m.matrixWorld).invert();
  // while the menu is being moved, a finger may be left behind the glass or far from it: it has to come out in front again before it can press
  const moving = XUI.needPlace > 0 || XUI.swingN > 0; if (moving) XUI.moved = 2; else if (XUI.moved) XUI.moved--;
  XR.aims.forEach((a, i) => {
    a.near = false; XUI.pokeHov[i] = null; const ring = XUI.tips[i]; ring.visible = false; const tip = xuiJoint(a, 'index-finger-tip'); if (!tip) { XUI.pz[i] = 1; return; }
    const tw = new THREE.Vector3().setFromMatrixPosition(tip.matrix);   // the rig and hand groups sit at the origin, and .matrix is this frame's pose
    if (XUI.open && !XUI.far) { const lp = tw.clone().applyMatrix4(_xm), inside = Math.abs(lp.x) <= XUI.PW / 2 && Math.abs(lp.y) <= XUI.PH / 2;
      a.near = lp.z > -0.05 && lp.z < 0.12 && Math.abs(lp.x) < XUI.PW / 2 + 0.06 && Math.abs(lp.y) < XUI.PH / 2 + 0.06;
      const u = lp.x / XUI.PW + 0.5, v = lp.y / XUI.PH + 0.5, b = inside ? xuiAt(u, v) : null;
      if (inside && lp.z < 0.07) XUI.pokeHov[i] = b ? b.id : null;
      if (inside && lp.z < 0.07 && lp.z > -0.04) { ring.visible = true; ring.position.set(lp.x, lp.y, 0.001); ring.scale.setScalar(0.005 + 0.12 * Math.max(0, lp.z)); }
      if (XUI.moved) { XUI.armed[i] = false; XUI.pz[i] = -1; return; }
      if (XUI.armed[i] && XUI.pz[i] > 0.006 && lp.z <= 0.006 && lp.z > -0.04 && inside) { XUI.armed[i] = false; xuiPress(b); }
      if (lp.z > 0.024) XUI.armed[i] = true; XUI.pz[i] = lp.z; }
    else { XUI.pz[i] = 1; if (XUI.orb.m.visible && tw.distanceTo(XUI.orb.m.position) < 0.045) { if (XUI.tipArm[i]) { XUI.tipArm[i] = false; xuiShow(true); } } else if (!XUI.orb.m.visible || tw.distanceTo(XUI.orb.m.position) > 0.075) XUI.tipArm[i] = true; }
    if (wristOn && a.handed !== 'left') { const d = tw.distanceTo(XUI.wrist.m.position); if (d < 0.03 && XUI.tipArm[i] && XUI.t - XUI.lastPress > 0.5) { XUI.tipArm[i] = false; XUI.lastPress = XUI.t; xuiWrist(); } else if (d > 0.05 && XUI.open) XUI.tipArm[i] = true; }
  });
  const hov = XUI.pokeHov[0] || XUI.pokeHov[1] || XUI.rayHov[0] || XUI.rayHov[1] || null;
  if (hov !== XUI.hov) { XUI.hov = hov; XUI.dirty = true; }
  XUI.orb.m.scale.setScalar(XUI.hov === 'orb' ? 1.15 : 1);
  if (XUI.flash && XUI.t > XUI.flashT) { XUI.flash = null; XUI.dirty = true; }
  if (XUI.open && fmtTime(ENV.hour) !== XUI.clock && XUI.t - XUI.drawT > 0.5) XUI.dirty = true;
  if (XUI.open && XUI.sndState !== (SND.on ? 1 : 0) + (SND.ctx ? SND.ctx.state : '')) XUI.dirty = true;
  if (XUI.open && XUI.tab === 'settings' && XR.st && XR.st.ready && XUI.t - XUI.drawT > 1) XUI.dirty = true;   // the smoothness line, once a second
  if (XUI.open && XUI.dirty && XUI.t - XUI.drawT > 0.05) xuiDraw();
}
// ---------- the loading card shown while a place changes (the scene itself is being rebuilt) ----------
function xrLoadingShow(l) {
  if (!XUI.load) { const S = new THREE.Scene(), card = xuiTexMesh(1.3, 0.65, 1280, 640); S.add(card.m); S.add(new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), new THREE.MeshBasicMaterial({ color: 0x050709, side: THREE.BackSide, depthWrite: false })));
    XUI.load = { S, card }; }
  const [yaw] = yawPitchOf(camera.quaternion), h = camera.position, m = XUI.load.card.m; m.position.set(h.x - Math.sin(yaw) * 1.7, h.y - 0.05, h.z - Math.cos(yaw) * 1.7); m.rotation.set(0, yaw, 0); m.updateMatrixWorld(true);
  XUI.load.S.children[1].position.copy(h);
  XR.loading = { l: { id: l.id, name: l.name || '', short: l.short || '', blurb: l.blurb || '' }, label: '', f: 0 }; xrLoadingProgress('', 0);
}
function xrLoadingProgress(label, f) {
  if (!XUI.load || !XR.loading) return; XR.loading.label = label; XR.loading.f = f; const c = XUI.load.card.ctx, l = XR.loading.l, W = 1280, H = 640, x = 560, w = 660; c.clearRect(0, 0, W, H);
  c.save(); xuiRR(c, 3, 3, W - 6, H - 6, 44); c.clip(); c.fillStyle = XC_INK; c.fillRect(0, 0, W, H); const im = xuiPoster(l); if (im) xuiCover(c, im, 0, 0, 500, H); else { c.fillStyle = '#26343a'; c.fillRect(0, 0, 500, H); } c.restore();
  let y = xuiWrap(c, l.name, x, 96, w, 62, 68, XC_PAPER, '400 62px ' + XF_NAME, 2); y = xuiWrap(c, l.short, x, y + 6, w, 29, 38, XC_SUN, null, 2); xuiWrap(c, l.blurb, x, y + 16, w, 27, 38, XC_DIM, null, 5);
  xuiWrap(c, label ? loadSay(label) + (/[.…]$/.test(label) ? '' : '…') : 'On the way…', x, 526, w, 27, 34, XC_PAPER, null, 2);
  xuiRR(c, x, 580, w, 10, 5); c.fillStyle = 'rgba(245,239,229,0.18)'; c.fill(); xuiRR(c, x, 580, Math.max(10, w * clamp(f, 0, 1)), 10, 5); c.fillStyle = XC_SUN; c.fill();
  XUI.load.card.tex.needsUpdate = true;
}
function xrLoadingFrame() { renderer.setRenderTarget(null); renderer.render(XUI.load.S, camera); }
function xrLoadingHide() { XR.loading = null; XUI.needPlace = 2; XUI.dirty = true; }
