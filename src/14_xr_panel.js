// ===================== 14 XR PANEL: the control panel inside the headset =====================
// A small glass panel floating in front of you, a little below eye level and tilted towards you, within arm's reach.
// Hands only (no controllers needed): tap a button with your index fingertip (direct touch, the most reliable input
// with hand tracking), or point at it and pinch. Tabs: Places (switch place without leaving VR), Time and weather,
// Viewpoints, Audiobook (how loud the place plays under a book running in another tab), Settings (posture, eye height,
// recentre, sound, drafts, exit). "Hide" tucks it away into a small round
// button just below and left of your view; a second button sits on your left wrist like a watch: turn the back of
// your wrist towards you and tap it with your right index finger to show or hide the panel.
// The panel is drawn on a canvas and only redrawn when something on it changes.
const XUI = { W: 1024, H: 672, PW: 0.56, PH: 0.3675, open: true, tab: 'time', page: 0, btns: [], hov: null, dirty: true, t: 0, drawT: -1, clock: '',
  pz: [1, 1], armed: [true, true], tipArm: [true, true], lastPress: -1, flash: null, flashT: 0, confirm: null, confirmT: 0, needPlace: 2, g: null, orb: null, wrist: null, rayHov: [null, null], pokeHov: [null, null] };
// needPlace counts frames: after a jump three still hands us the old head pose for one frame, so place on the second
try { XUI.open = localStorage.getItem('xr-panel') !== '0'; XUI.tab = localStorage.getItem('xr-tab') || 'time'; } catch (e) { }
const _xu = new THREE.Vector3(), _xu2 = new THREE.Vector3(), _xm = new THREE.Matrix4(), _xh = new THREE.Vector3();
function xuiTexMesh(w, h, cw, ch) {
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const tex = new THREE.CanvasTexture(cv);
  // no mipmaps: at arm's length the panel is drawn at about its own resolution, and rebuilding mipmaps on every redraw cost frames
  tex.encoding = THREE.sRGBEncoding; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  m.renderOrder = 999; m.frustumCulled = false; return { m, cv, ctx: cv.getContext('2d'), tex };
}
function xrUiInit() {
  if (XUI.g) { XR.rig.add(XUI.g); XR.rig.add(XUI.orb.m); XR.rig.add(XUI.wrist.m); return; }
  XUI.g = new THREE.Group(); XUI.panel = xuiTexMesh(XUI.PW, XUI.PH, XUI.W, XUI.H); XUI.g.add(XUI.panel.m); XR.rig.add(XUI.g);
  const icon = (r, draw) => { const o = xuiTexMesh(r * 2, r * 2, 128, 128), c = o.ctx; c.clearRect(0, 0, 128, 128); draw(c); o.tex.needsUpdate = true; return o; };
  const menuIcon = c => { c.fillStyle = 'rgba(16,18,24,0.88)'; c.beginPath(); c.arc(64, 64, 60, 0, TAU); c.fill(); c.strokeStyle = 'rgba(232,190,120,0.95)'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#f4efe4'; for (const y of [44, 62, 80]) { c.beginPath(); c.roundRect ? c.roundRect(36, y - 4, 56, 8, 4) : c.rect(36, y - 4, 56, 8); c.fill(); } };
  XUI.orb = icon(0.026, menuIcon); XR.rig.add(XUI.orb.m);
  XUI.wrist = icon(0.02, menuIcon); XR.rig.add(XUI.wrist.m); XUI.wrist.m.visible = false;
  xuiShow(XUI.open);
}
function xuiShow(on) { XUI.open = on; if (XUI.g) { XUI.g.visible = on; XUI.orb.m.visible = !on; } XUI.needPlace = 2; XUI.dirty = true; try { localStorage.setItem('xr-panel', on ? '1' : '0'); } catch (e) { } }
function xrUiPlace() { XUI.needPlace = 2; }
// joint poses: three writes each joint's .matrix before our frame runs (matrixWorld lags a frame until the render)
// world-locked where you are looking (yaw only), within reach, tilted to face your eyes
function xuiPlaceNow() {
  if (!XUI.g) return;
  const [yaw] = yawPitchOf(camera.quaternion), h = camera.position, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  XUI.g.position.set(h.x + fx * 0.46, h.y - 0.29, h.z + fz * 0.46); XUI.g.rotation.set(-0.56, yaw, 0, 'YXZ'); XUI.g.updateMatrixWorld(true);
  const o = XUI.orb.m; o.position.set(h.x + fx * 0.42 - rx * 0.2, h.y - 0.34, h.z + fz * 0.42 - rz * 0.2); o.lookAt(h); o.updateMatrixWorld(true);
}
// ---------- drawing ----------
function xuiRR(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
// picture tiles for the Places tab (v56): the place's thumbnail filling the tile, its name over a dark fade at the bottom
const XIMG = {};
function xuiThumb(l) { const u = thumbOf(l); if (!u) { thumbsLoad(); return null; } let im = XIMG[l.id]; if (!im || im.src !== u) { im = XIMG[l.id] = new Image(); im.onload = () => { XUI.dirty = true; }; im.src = u; } return im.complete && im.naturalWidth ? im : null; }
const XUI_GCOL = { sea: ['#1e5a70', '#d79a62'], winter: ['#1c2742', '#8ea6cf'], city: ['#3a2733', '#c0865a'], grand: ['#3a2a18', '#d6ae64'] };
function xuiTile(c, b) {
  const l = b.tile, hov = XUI.hov === b.id, fl = XUI.flash === b.id && XUI.t < XUI.flashT, r = 16;
  c.save(); xuiRR(c, b.x, b.y, b.w, b.h, r); c.clip();
  const im = xuiThumb(l);
  if (im) { const ar = b.w / b.h, ia = im.naturalWidth / im.naturalHeight; let sw = im.naturalWidth, sh = im.naturalHeight, sx = 0, sy = 0;
    if (ia > ar) { sw = sh * ar; sx = (im.naturalWidth - sw) / 2; } else { sh = sw / ar; sy = (im.naturalHeight - sh) / 2; }
    c.drawImage(im, sx, sy, sw, sh, b.x, b.y, b.w, b.h); }
  else { const gc = XUI_GCOL[placeGroup(l)] || XUI_GCOL.grand, g = c.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, gc[0]); g.addColorStop(1, gc[1]); c.fillStyle = g; c.fillRect(b.x, b.y, b.w, b.h); }
  const fade = c.createLinearGradient(0, b.y + b.h * 0.38, 0, b.y + b.h); fade.addColorStop(0, 'rgba(8,10,14,0)'); fade.addColorStop(1, 'rgba(8,10,14,0.88)'); c.fillStyle = fade; c.fillRect(b.x, b.y, b.w, b.h);
  if (b.cf) { c.fillStyle = 'rgba(227,178,107,0.82)'; c.fillRect(b.x, b.y, b.w, b.h); }
  else if (hov || fl) { c.fillStyle = fl ? 'rgba(255,243,220,0.35)' : 'rgba(255,255,255,0.14)'; c.fillRect(b.x, b.y, b.w, b.h); }
  c.restore();
  // border: gold for where you are, bright when pointed at
  xuiRR(c, b.x + 1, b.y + 1, b.w - 2, b.h - 2, r); c.lineWidth = b.here ? 5 : hov ? 3 : 2; c.strokeStyle = b.here ? '#e3b26b' : hov ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.16)'; c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const fit = (t, w, fs, wt) => { c.font = `${wt} ${fs}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`; if (c.measureText(t).width <= w) return t; while (t.length > 3 && c.measureText(t + '…').width > w) t = t.slice(0, -1); return t.trimEnd() + '…'; };
  if (b.cf) { c.fillStyle = '#1d1a14'; c.font = '700 24px system-ui, -apple-system, Segoe UI, Roboto, sans-serif'; c.textAlign = 'center'; c.fillText('Tap again to go', b.x + b.w / 2, b.y + b.h / 2 - 2);
    c.font = '500 17px system-ui, sans-serif'; c.fillText(fit(l.brand || l.name, b.w - 20, 17, 500), b.x + b.w / 2, b.y + b.h / 2 + 24); return; }
  // the full name ('Bar da Praia, Paraty') if it fits at 17-22 px, else the short brand ('Country House')
  let nm = l.name || l.brand || '', fs = 22; c.font = `700 ${fs}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`;
  while (fs > 17 && c.measureText(nm).width > b.w - 22) { fs--; c.font = `700 ${fs}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`; }
  if (c.measureText(nm).width > b.w - 22 && l.brand) { nm = l.brand; fs = 22; }
  c.fillStyle = '#f7f2e8'; c.fillText(fit(nm, b.w - 22, fs, 700), b.x + 11, b.y + b.h - 34);
  c.fillStyle = 'rgba(247,242,232,0.72)'; c.fillText(fit(l.short || '', b.w - 22, 15, 500), b.x + 11, b.y + b.h - 13);
  if (b.here || isDraft(l.id)) { const t = b.here ? 'You are here' : 'Draft'; c.font = '700 15px system-ui, sans-serif'; const tw = c.measureText(t).width + 18;
    xuiRR(c, b.x + 9, b.y + 9, tw, 26, 13); c.fillStyle = b.here ? '#e3b26b' : 'rgba(0,0,0,0.6)'; c.fill(); c.fillStyle = b.here ? '#1d1a14' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, b.x + 9 + tw / 2, b.y + 22); }
}
function xuiBtn(c, b) {
  if (b.tile) { xuiTile(c, b); return; }
  const hov = XUI.hov === b.id, fl = XUI.flash === b.id && XUI.t < XUI.flashT, on = b.on;
  xuiRR(c, b.x, b.y, b.w, b.h, Math.min(18, b.h / 2.6));
  c.fillStyle = fl ? '#fff3dc' : on ? (hov ? '#f0c886' : '#e3b26b') : hov ? 'rgba(255,255,255,0.24)' : b.dim ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.1)'; c.fill();
  c.lineWidth = 2; c.strokeStyle = on ? 'rgba(255,230,190,0.9)' : 'rgba(255,255,255,0.14)'; c.stroke();
  c.fillStyle = on || fl ? '#1d1a14' : b.dim ? 'rgba(244,239,228,0.45)' : '#f4efe4'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const lines = String(b.label).split('\n'); let fs = b.fs || 26; c.font = `600 ${fs}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`;
  while (fs > 16 && Math.max(...lines.map(l => c.measureText(l).width)) > b.w - 20) { fs -= 2; c.font = `600 ${fs}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`; }
  if (b.sub) { c.fillText(lines[0], b.x + b.w / 2, b.y + b.h / 2 - 13); let ss = Math.round(fs * 0.72); c.font = `400 ${ss}px system-ui, sans-serif`;
    while (ss > 14 && c.measureText(b.sub).width > b.w - 24) { ss--; c.font = `400 ${ss}px system-ui, sans-serif`; } c.fillStyle = on || fl ? 'rgba(29,26,20,0.75)' : 'rgba(244,239,228,0.62)'; c.fillText(b.sub, b.x + b.w / 2, b.y + b.h / 2 + 17); }
  else lines.forEach((l, i) => c.fillText(l, b.x + b.w / 2, b.y + b.h / 2 + (i - (lines.length - 1) / 2) * (fs + 4)));
}
function xuiLabel(c, txt, x, y, size, col, align) { c.font = `600 ${size}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`; c.fillStyle = col || 'rgba(244,239,228,0.6)'; c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillText(txt, x, y); }
function xuiWrap(c, txt, x, y, w, size, lh, col) {
  c.font = `400 ${size}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`; c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; let line = '';
  for (const word of txt.split(' ')) { const t = line ? line + ' ' + word : word; if (line && c.measureText(t).width > w) { c.fillText(line, x, y); y += lh; line = word; } else line = t; }
  if (line) { c.fillText(line, x, y); y += lh; } return y;
}
// lay out a row of equal buttons
function xuiRow(B, x, y, w, h, items, gap) { gap = gap === undefined ? 12 : gap; const n = items.length, bw = (w - gap * (n - 1)) / n; items.forEach((it, i) => { if (it) B.push(Object.assign({ x: x + i * (bw + gap), y, w: bw, h }, it)); }); }
function xuiLayout() {
  const B = [], W = XUI.W, P = 30, cw = W - 2 * P;
  // header: where you are, the time, and Hide
  B.push({ id: 'hide', label: 'Hide', x: W - P - 130, y: 22, w: 130, h: 58, fs: 24 });
  const sus = !!(SND.on && SND.ctx && SND.ctx.state !== 'running');
  B.push({ id: 'snd', label: sus ? 'Pinch for sound' : SND.on ? 'Sound on' : 'Sound off', on: !!SND.on && !sus, x: W - P - 130 - 12 - 190, y: 22, w: 190, h: 58, fs: 24 });
  if (XUI.tab === 'room' && !xlHas()) XUI.tab = 'time';
  xuiRow(B, P, 96, cw, 60, (xlHas() ? [['room', 'My room']] : []).concat([['places', 'Places'], ['time', 'Time & weather'], ['views', 'Viewpoints'], ['book', 'Audiobook'], ['settings', 'Settings']]).map(([k, l]) => ({ id: 'tab:' + k, label: l, on: XUI.tab === k, fs: xlHas() ? 21 : 24 })), 10);
  const y0 = 180;
  if (XUI.tab === 'room') xlLayout(B, P, y0, cw);
  if (XUI.tab === 'time') {
    xuiRow(B, P + 250, y0, cw - 250, 78, [{ id: 'h:-60', label: '− 1 h' }, { id: 'h:-15', label: '− 15 min' }, { id: 'h:15', label: '+ 15 min' }, { id: 'h:60', label: '+ 1 h' }]);
    const sh = SUNSET_H, pre = LOC.xrTimes ? LOC.xrTimes() : [['Morning', LOC.morningHour || 7.5], ['Midday', 12.5], ['Afternoon', Math.min(LOC.startHour || 15.5, sh - 1.6)], ['Golden hour', sh - 0.7], ['Sunset', sh - 0.08], ['Dusk', sh + 0.4], ['Night', Math.max(22, sh + 1.6)]];
    const near = h => Math.abs(((ENV.hour - h) % 24 + 36) % 24 - 12) < 0.12 && !ENV.rate && !ENV.sunset;
    xuiRow(B, P, y0 + 104, cw, 76, pre.map(([l, h]) => ({ id: 'p:' + h.toFixed(3), label: l, sub: fmtTime(h), on: near(h), fs: 22 })), 9);
    xuiRow(B, P, y0 + 206, cw, 70, [{ id: 'flow:0', label: 'Hold the time', on: !ENV.rate && !ENV.sunset }, { id: 'flow:1', label: UNF.C ? 'Let it unfold' : 'Let time pass', on: !!ENV.rate && !ENV.sunset }].concat(UNF.C ? [{ id: 'flow:next', label: 'What happens next' }] : []).concat([{ id: 'flow:sun', label: LOC.duskLabel || 'Watch the sunset (10 min)', on: !!ENV.sunset }]));
    const wx = LOC.xrWeather || (LOC.id === 'orient' ? [['clear', 'Clear'], ['partly', 'Cloudy'], ['snow', 'Snowstorm']] : [['clear', 'Clear'], ['partly', 'Cloudy'], ['shower', 'Passing shower'], ['rain', 'Rain']]);
    xuiRow(B, P + 150, y0 + 300, cw - 150, 70, wx.map(([k, l]) => ({ id: 'w:' + k, label: l, on: ENV.weather === k })));
    // a place's own switches (the country house's Christmas decorations): LOC.xrOptions() -> [{id, label, on}], LOC.xrOption(id)
    let opts = typeof LOC.xrOptions === 'function' ? LOC.xrOptions() : null;
    // v67: a place with the engine's turn-down (LOC.turnDown) gets its switch here too, unless its own options already carry one
    if (LOC._td && !(opts && opts.some(o => o.id === 'td'))) opts = (opts || []).concat([LOC._td.opt()]);
    XUI.optLabel = opts && opts.length ? (LOC.xrOptionsLabel || (opts.length === 1 && opts[0].id === 'td' ? 'Evening' : 'This place')) : '';
    if (opts && opts.length) xuiRow(B, P + 150, y0 + 392, cw - 150, 66, opts.map(o => ({ id: 'opt:' + o.id, label: o.label, on: !!o.on })));
  } else if (XUI.tab === 'places') {
    // v56: collection chips, then pages of twelve picture tiles (4 x 3). The old list ran off the bottom of the panel once
    // there were more than eight places, so the newest ones could not be reached in the headset.
    const F = placeFilters(LOC.id); if (!F.some(x => x[0] === PICK.f)) PICK.f = 'all';
    const L = placesIn(PICK.f, LOC.id), per = 12, pages = Math.max(1, Math.ceil(L.length / per));
    if (XUI.pplace !== PICK.f) { XUI.pplace = PICK.f; const hi = L.findIndex(l => l.id === LOC.id); XUI.ppage = hi >= 0 ? Math.floor(hi / per) : 0; }
    XUI.ppage = Math.min(Math.max(0, XUI.ppage || 0), pages - 1);
    const pw = pages > 1 ? 196 : 0;
    xuiRow(B, P, y0 - 8, cw - pw - (pw ? 12 : 0), 58, F.map(([k, n, c]) => ({ id: 'pf:' + k, label: n + '  ' + c, on: PICK.f === k, fs: 22 })), 9);
    if (pages > 1) { B.push({ id: 'pp:-1', label: '‹', sub: (XUI.ppage + 1) + ' / ' + pages, x: W - P - pw, y: y0 - 8, w: 92, h: 58, dim: XUI.ppage === 0, fs: 30 });
      B.push({ id: 'pp:1', label: '›', sub: 'more', x: W - P - 92, y: y0 - 8, w: 92, h: 58, dim: XUI.ppage >= pages - 1, fs: 30 }); }
    const cols = 4, gap = 12, bw = (cw - gap * (cols - 1)) / cols, bh = 128, ty = y0 + 64;
    L.slice(XUI.ppage * per, XUI.ppage * per + per).forEach((l, i) => { const cf = XUI.confirm === l.id && XUI.t < XUI.confirmT;
      B.push({ id: 'pl:' + l.id, tile: l, here: l.id === LOC.id, cf, x: P + (i % cols) * (bw + gap), y: ty + Math.floor(i / cols) * (bh + gap), w: bw, h: bh }); });
  } else if (XUI.tab === 'views') {
    const all = SPOTS.concat(xrSeatSpots()); XUI.views = all;
    const per = 12, pages = Math.max(1, Math.ceil(all.length / per)); XUI.page = Math.min(XUI.page, pages - 1);
    const cols = 3, bh = 92, gap = 12, bw = (cw - gap * (cols - 1)) / cols;
    all.slice(XUI.page * per, XUI.page * per + per).forEach((s, i) => B.push({ id: 'sp:' + s.id, label: s.name, sub: s.seat ? 'Seat' : '', on: !!XR.cur && XR.cur.id === s.id, x: P + (i % cols) * (bw + gap), y: y0 + Math.floor(i / cols) * (bh + gap), w: bw, h: bh, fs: 23 }));
    if (pages > 1) { B.push({ id: 'pg:-1', label: '‹', x: P, y: XUI.H - 74, w: 90, h: 54, dim: XUI.page === 0 }); B.push({ id: 'pg:1', label: '›', x: W - P - 90, y: XUI.H - 74, w: 90, h: 54, dim: XUI.page >= pages - 1 }); }
  } else if (XUI.tab === 'book') {
    // the book itself plays in ElevenReader in another browser tab (a page can't draw another site in VR); this sets how loud the place is under it
    const dk = sndDuck(); xuiRow(B, P + 220, y0, cw - 220, 84, DUCK_LV.map(([k, l, f]) => ({ id: 'duck:' + k, label: l, sub: Math.round(f * 100) + '%', on: dk === k, fs: 24 })).concat([{ id: 'surr', label: srMode() === 'off' ? 'Surround: off' : 'Surround: on', sub: 'all round you', on: srMode() !== 'off', fs: 20 }]));
    B.push({ id: 'exit', label: 'Exit VR to start a book', x: W - P - 330, y: XUI.H - 92, w: 330, h: 64, fs: 22 });
  } else if (XUI.tab === 'settings') {
    xuiRow(B, P + 220, y0, cw - 220, 74, [['auto', 'Automatic'], ['sit', 'Sitting'], ['stand', 'Standing']].map(([k, l]) => ({ id: 'pos:' + k, label: l, on: XR.posture === k })));
    xuiRow(B, P + 220, y0 + 96, cw - 220, 74, [{ id: 'adj:-2', label: 'Lower 2 cm' }, { id: 'adj:2', label: 'Raise 2 cm' }, { id: 'recentre', label: 'Recentre me' }]);
    xuiRow(B, P + 220, y0 + 192, cw - 220, 74, [{ id: 'drafts', label: showDrafts() ? 'Draft places shown' : 'Draft places hidden', on: showDrafts() },
      { id: 'edge', label: xrPic() === 'sharp' ? 'Picture: Sharp' : 'Picture: Smooth', sub: xrPic() === 'sharp' ? 'full resolution always' : 'blurs to keep frame rate', on: xrPic() === 'sharp', fs: 22 },
      { id: 'refl', label: seaReflOn() ? 'Sea reflections: on' : 'Sea reflections: off', sub: 'Santorini, Capri', on: seaReflOn(), fs: 22 }].concat(typeof BAKE !== 'undefined' && BAKE.live ? [{ id: 'bake', label: window.__bkOff ? 'Light: as before' : 'Light: new', sub: 'baked light', on: !window.__bkOff, fs: 22 }] : []));
    const mk = xrMarkMode(); xuiRow(B, P + 220, y0 + 288, cw - 220, 74, [['on', 'Markers: all'], ['faint', 'Markers: faint'], ['aim', 'Markers: aimed']].map(([k, l]) => ({ id: 'marks:' + k, label: l, on: mk === k, fs: 20 })).concat([{ id: 'pom', label: pomOn() ? 'Surface depth: on' : 'Surface depth: off', sub: 'stone relief (Santorini)', on: pomOn(), fs: 20 }, { id: 'skin', label: xhStyle() === 'hand' ? 'Hands: skin' : 'Hands: dots', on: xhStyle() === 'hand', fs: 20 }]));
    B.push({ id: 'exit', label: 'Exit VR', x: W - P - 260, y: XUI.H - 92, w: 260, h: 64 });
  }
  XUI.btns = B;
}
function xuiDraw() {
  xuiLayout(); const c = XUI.panel.ctx, W = XUI.W, H = XUI.H; c.clearRect(0, 0, W, H);
  xuiRR(c, 3, 3, W - 6, H - 6, 34); c.fillStyle = 'rgba(14,16,22,0.88)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.16)'; c.stroke();
  xuiLabel(c, LOC.name || '', 32, 50, 32, '#f4efe4');
  XUI.clock = fmtTime(ENV.hour); xuiLabel(c, XUI.clock, W - 30 - 130 - 12 - 190 - 20, 50, 30, '#e3b26b', 'right'); XUI.sndState = (SND.on ? 1 : 0) + (SND.ctx ? SND.ctx.state : '');
  const y0 = 180;
  if (XUI.tab === 'room') xlDraw(c, y0);
  if (XUI.tab === 'time') { xuiLabel(c, XUI.clock, 30, y0 + 39, 58, '#f4efe4'); xuiLabel(c, 'Weather', 30, y0 + 335, 24); if (XUI.optLabel) xuiLabel(c, XUI.optLabel, 30, y0 + 425, 24); }
  if (XUI.tab === 'settings') { xuiLabel(c, 'Posture', 30, y0 + 37, 24); xuiLabel(c, 'Eye height', 30, y0 + 120, 24); xuiLabel(c, (XR.hAdj >= 0 ? '+' : '') + XR.hAdj + ' cm', 30, y0 + 152, 22, 'rgba(244,239,228,0.45)'); xuiLabel(c, 'Options', 30, y0 + 229, 24); xuiLabel(c, 'Viewpoints', 30, y0 + 325, 24);
    xuiLabel(c, 'Each seat sets your eyes at its height.', 30, H - 30, 18, 'rgba(244,239,228,0.45)');
    // how smoothly it is running: if "late" stays above a few per cent, turning your head shows black at the edges
    const st = XR.st; XUI.statTxt = st && st.ready ? Math.round(st.fps) + ' fps · ' + (st.latePct < 0.5 ? 'none' : Math.round(st.latePct) + '%') + ' late · edge detail ' + (['full', 'high', 'medium', 'low'][Math.round(XR.fov / 0.25)] || 'low') + (XR.depthBits > 0 ? ' · depth ' + XR.depthBits + '-bit' : '') : 'measuring…';
    xuiLabel(c, 'Smoothness', 30, y0 + 412, 22); xuiLabel(c, XUI.statTxt, 170, y0 + 412, 20, st && st.ready && st.latePct >= 3 ? '#f0a070' : 'rgba(244,239,228,0.75)'); }
  if (XUI.tab === 'book') { xuiLabel(c, 'Place sound', 30, y0 + 42, 24); if (!SND.on) xuiLabel(c, 'Sound is off', 30, y0 + 72, 20, 'rgba(244,239,228,0.45)');
    let y = y0 + 132; const dot = yy => { c.fillStyle = '#e3b26b'; c.beginPath(); c.arc(40, yy, 5, 0, TAU); c.fill(); };
    for (const t of ['Your book plays in ElevenReader, in another tab of this browser window, and keeps going while you are in VR.',
      'To pause, play or skip: turn your right palm towards you and pinch to open the Quest menu. Its media controls run the book.',
      'Not playing yet? Exit VR, tap Open ElevenReader on the Places page, start your book, then come back to the Places tab and Start VR.']) { dot(y); y = xuiWrap(c, t, 60, y, W - 60 - 40, 23, 32, 'rgba(244,239,228,0.82)') + 14; } }
  for (const b of XUI.btns) xuiBtn(c, b);
  XUI.panel.tex.needsUpdate = true; XUI.dirty = false; XUI.drawT = XUI.t;
}
function xuiAt(u, v) { const x = u * XUI.W, y = (1 - v) * XUI.H; for (const b of XUI.btns) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; return null; }
// ---------- actions ----------
function xuiSetHour(h) { ENV.hour = ((h % 24) + 24) % 24; ENV.sunset = null; ENV.sunMode = null; if (typeof uiTime === 'function') uiTime(); }
function xuiPress(b) {
  if (!b || XUI.t - XUI.lastPress < 0.28) return; XUI.lastPress = XUI.t; XUI.flash = b.id; XUI.flashT = XUI.t + 0.18; XUI.dirty = true;
  const [k, a] = b.id.split(/:(.*)/s);
  if (k === 'hide') xuiShow(false);
  else if (k === 'tab') { XUI.tab = a; XUI.page = 0; XUI.confirm = null; try { localStorage.setItem('xr-tab', a); } catch (e) { } }
  else if (k === 'h') xuiSetHour(ENV.hour + (+a) / 60);
  else if (k === 'p') { if (!UNF.C || !ENV.rate) ENV.rate = 0; xuiSetHour(+a); }
  else if (k === 'flow') { if (a === 'next') unfoldGo(); else if (UNF.C && a !== 'sun') unfoldFlow(a === '1'); else if (a === 'sun') { runSunset(10); if (ENV.weather === 'shower') setWeather('partly'); } else { ENV.sunset = null; ENV.sunMode = null; ENV.rate = a === '1' ? 1 / 240 : 0; } }
  else if (k === 'w') { UNF.wxOff = true; setWeather(a); }
  else if (k === 'opt') { try { if (a === 'td' && LOC._td && !(typeof LOC.xrOptions === 'function' && LOC.xrOptions().some(o => o.id === 'td'))) LOC._td.toggle(); else if (typeof LOC.xrOption === 'function') LOC.xrOption(a); } catch (e) { console.warn(e); } }
  else if (k === 'pl') { if (a === LOC.id) return; if (XUI.confirm === a && XUI.t < XUI.confirmT) { XUI.confirm = null; placeSwap(a); } else { XUI.confirm = a; XUI.confirmT = XUI.t + 3.5; } }
  else if (k === 'pf') { pickFilterSet(a); XUI.pplace = null; XUI.confirm = null; }
  else if (k === 'pp') { XUI.ppage = (XUI.ppage || 0) + (+a); XUI.confirm = null; }
  else if (k === 'sp') { const s = (XUI.views || SPOTS).find(q => q.id === a); if (s) xrGoSpot(s); }
  else if (k === 'pg') XUI.page = Math.max(0, XUI.page + (+a));
  else if (k === 'pos') xrSetPosture(a);
  else if (k === 'adj') xrNudge(+a);
  else if (k === 'recentre') xrRecentre();
  else if (k === 'rm') xlPress(a);
  else if (k === 'snd') { try { if (SND.on && SND.ctx && SND.ctx.state !== 'running') sndUnlock(); else soundToggle(); } catch (e) { } }
  else if (k === 'drafts') showDrafts(!showDrafts());
  else if (k === 'edge') { xrPicApply(xrPic() === 'sharp' ? 'smooth' : 'sharp'); }
  else if (k === 'refl') seaReflOn(!seaReflOn());
  else if (k === 'pom') pomOn(!pomOn());
  else if (k === 'bake') bakeSwitch(!!window.__bkOff);
  else if (k === 'marks') xrMarkMode(a);
  else if (k === 'skin') xhStyle(xhStyle() === 'hand' ? 'dots' : 'hand');
  else if (k === 'duck') sndDuck(a); else if (k === 'surr') srSet(srMode() === 'off' ? 'auto' : 'off');
  else if (k === 'exit') { try { XR.session.end(); } catch (e) { } }
}
// ---------- input: rays (pinch) and fingertips (poke) ----------
function xuiSphereHit(o, d, c, r) { _xu.copy(c).sub(o); const t = _xu.dot(d); if (t < 0.05) return -1; return _xu.lengthSq() - t * t < r * r ? t : -1; }
function xrUiRay(o, d, a) {
  if (!XUI.g || XR.loading) return null; const i = XR.aims.indexOf(a);
  if (XUI.open) {
    _xm.copy(XUI.panel.m.matrixWorld).invert(); const lo = _xu.copy(o).applyMatrix4(_xm), ld = _xu2.copy(d).transformDirection(_xm);
    if (ld.z < -1e-3) { const t = -lo.z / ld.z, x = lo.x + ld.x * t, y = lo.y + ld.y * t;
      if (t > 0.03 && Math.abs(x) <= XUI.PW / 2 && Math.abs(y) <= XUI.PH / 2) { const u = x / XUI.PW + 0.5, v = y / XUI.PH + 0.5, b = xuiAt(u, v); XUI.rayHov[i] = b ? b.id : null; return { d: t, kind: 'panel', u, v }; } }
  } else if (XUI.orb.m.visible) { const t = xuiSphereHit(o, d, XUI.orb.m.position, 0.04); if (t > 0) { XUI.rayHov[i] = 'orb'; return { d: t, kind: 'orb' }; } }
  if (XUI.wrist.m.visible && a.handed !== 'left') { const t = xuiSphereHit(o, d, XUI.wrist.m.position, 0.03); if (t > 0) return { d: t, kind: 'wrist' }; }
  XUI.rayHov[i] = null; return null;
}
function xrUiSelect(h) { if (h.kind === 'panel') xuiPress(xuiAt(h.u, h.v)); else if (h.kind === 'orb') xuiShow(true); else if (h.kind === 'wrist') xuiShow(!XUI.open); }
function xuiJoint(a, name) { const J = a.hand && a.hand.joints, j = J && J[name]; return j && j.visible ? j : null; }
function xrUiUpdate(dt) {
  if (!XUI.g) return; XUI.t += dt;
  if (XUI.needPlace && --XUI.needPlace === 0) xuiPlaceNow();
  // the watch button on the back of the left wrist, shown when you look at it
  let wristOn = false; const L = XR.aims.find(a => a.handed === 'left' && a.isHand);
  if (L) { const w = xuiJoint(L, 'wrist'), im = xuiJoint(L, 'index-finger-metacarpal'), pm = xuiJoint(L, 'pinky-finger-metacarpal'), mm = xuiJoint(L, 'middle-finger-metacarpal');
    if (w && im && pm && mm) { const W = _xh.setFromMatrixPosition(w.matrix), I = new THREE.Vector3().setFromMatrixPosition(im.matrix).sub(W), P = new THREE.Vector3().setFromMatrixPosition(pm.matrix).sub(W), M = new THREE.Vector3().setFromMatrixPosition(mm.matrix).sub(W);
      const n = new THREE.Vector3().crossVectors(I, P).normalize(), arm = M.clone().negate().normalize(), pos = W.clone().addScaledVector(arm, 0.035).addScaledVector(n, 0.024), toEye = camera.position.clone().sub(pos).normalize();
      if (n.dot(toEye) > 0.55) { wristOn = true; const m = XUI.wrist.m; m.position.copy(pos); m.lookAt(camera.position); m.updateMatrixWorld(true); } } }
  XUI.wrist.m.visible = wristOn;
  // fingertip pokes
  _xm.copy(XUI.panel.m.matrixWorld).invert();
  XR.aims.forEach((a, i) => {
    a.near = false; XUI.pokeHov[i] = null; const tip = xuiJoint(a, 'index-finger-tip'); if (!tip) { XUI.pz[i] = 1; return; }
    const tw = new THREE.Vector3().setFromMatrixPosition(tip.matrix);   // the rig and hand groups sit at the origin, and .matrix is this frame's pose
    if (XUI.open) { const lp = tw.clone().applyMatrix4(_xm), inside = Math.abs(lp.x) <= XUI.PW / 2 && Math.abs(lp.y) <= XUI.PH / 2;
      a.near = lp.z > -0.05 && lp.z < 0.12 && Math.abs(lp.x) < XUI.PW / 2 + 0.06 && Math.abs(lp.y) < XUI.PH / 2 + 0.06;
      const u = lp.x / XUI.PW + 0.5, v = lp.y / XUI.PH + 0.5, b = inside ? xuiAt(u, v) : null;
      if (inside && lp.z < 0.07) XUI.pokeHov[i] = b ? b.id : null;
      if (XUI.armed[i] && XUI.pz[i] > 0.006 && lp.z <= 0.006 && lp.z > -0.04 && inside) { XUI.armed[i] = false; xuiPress(b); }
      if (lp.z > 0.03) XUI.armed[i] = true; XUI.pz[i] = lp.z; }
    else { XUI.pz[i] = 1; if (XUI.orb.m.visible && tw.distanceTo(XUI.orb.m.position) < 0.032) { if (XUI.tipArm[i]) { XUI.tipArm[i] = false; xuiShow(true); } } else if (!XUI.orb.m.visible || tw.distanceTo(XUI.orb.m.position) > 0.06) XUI.tipArm[i] = true; }
    if (wristOn && a.handed !== 'left') { const d = tw.distanceTo(XUI.wrist.m.position); if (d < 0.025 && XUI.tipArm[i] && XUI.t - XUI.lastPress > 0.5) { XUI.tipArm[i] = false; XUI.lastPress = XUI.t; xuiShow(!XUI.open); } else if (d > 0.05 && XUI.open) XUI.tipArm[i] = true; }
  });
  const hov = XUI.pokeHov[0] || XUI.pokeHov[1] || XUI.rayHov[0] || XUI.rayHov[1] || null;
  if (hov !== XUI.hov) { XUI.hov = hov; XUI.dirty = true; }
  XUI.orb.m.scale.setScalar(XUI.hov === 'orb' ? 1.25 : 1);
  if (XUI.confirm && XUI.t > XUI.confirmT) { XUI.confirm = null; XUI.dirty = true; }
  if (XUI.flash && XUI.t > XUI.flashT) { XUI.flash = null; XUI.dirty = true; }
  if (XUI.open && fmtTime(ENV.hour) !== XUI.clock && XUI.t - XUI.drawT > 0.5) XUI.dirty = true;
  if (XUI.open && XUI.sndState !== (SND.on ? 1 : 0) + (SND.ctx ? SND.ctx.state : '')) XUI.dirty = true;
  if (XUI.open && XUI.tab === 'settings' && XR.st && XR.st.ready && XUI.t - XUI.drawT > 1) XUI.dirty = true;   // the smoothness line, once a second
  if (XUI.open && XUI.dirty && XUI.t - XUI.drawT > 0.05) xuiDraw();
}
// ---------- the loading card shown while a place changes (the scene itself is being rebuilt) ----------
function xrLoadingShow(title) {
  if (!XUI.load) { const S = new THREE.Scene(), card = xuiTexMesh(0.9, 0.3, 1024, 342); S.add(card.m); S.add(new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), new THREE.MeshBasicMaterial({ color: 0x050608, side: THREE.BackSide, depthWrite: false })));
    XUI.load = { S, card }; }
  const [yaw] = yawPitchOf(camera.quaternion), h = camera.position, m = XUI.load.card.m; m.position.set(h.x - Math.sin(yaw) * 1.6, h.y - 0.05, h.z - Math.cos(yaw) * 1.6); m.rotation.set(0, yaw, 0); m.updateMatrixWorld(true);
  XUI.load.S.children[1].position.copy(h);
  XR.loading = { title, label: '', f: 0 }; xrLoadingProgress('', 0);
}
function xrLoadingProgress(label, f) {
  if (!XUI.load || !XR.loading) return; XR.loading.label = label; XR.loading.f = f; const c = XUI.load.card.ctx, W = 1024, H = 342; c.clearRect(0, 0, W, H);
  xuiRR(c, 3, 3, W - 6, H - 6, 40); c.fillStyle = 'rgba(18,20,26,0.95)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.14)'; c.stroke();
  xuiLabel(c, XR.loading.title, W / 2, 110, 46, '#f4efe4', 'center'); xuiLabel(c, label ? label + '…' : '', W / 2, 190, 28, 'rgba(244,239,228,0.6)', 'center');
  xuiRR(c, 120, 250, W - 240, 14, 7); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fill(); xuiRR(c, 120, 250, Math.max(14, (W - 240) * clamp(f, 0, 1)), 14, 7); c.fillStyle = '#e3b26b'; c.fill();
  XUI.load.card.tex.needsUpdate = true;
}
function xrLoadingFrame() { renderer.setRenderTarget(null); renderer.render(XUI.load.S, camera); }
function xrLoadingHide() { XR.loading = null; XUI.needPlace = 2; XUI.dirty = true; }
