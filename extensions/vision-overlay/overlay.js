/* global chrome, document, window, requestAnimationFrame */
(() => {
  const slot = '__dragonballisticsGuideCleanup__';
  if (typeof window[slot] === 'function') {
    window[slot]();
    return;
  }

  const root = document.createElement('div');
  root.id = 'dragonballistics-guide-root';
  root.style.cssText =
    'position:fixed;inset:0;z-index:2147483647;pointer-events:none;isolation:isolate';
  const shadow = root.attachShadow({ mode: 'closed' });
  const css = document.createElement('style');
  css.textContent = `
    :host { all:initial; }
    * {box-sizing:border-box}
    canvas {position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .panel {position:absolute;top:70px;right:16px;width:260px;max-width:calc(100% - 24px);
      border:1px solid #347b89;border-radius:12px;background:rgba(9,20,33,.9);
      color:#eef8ff;font:12px/1.4 system-ui,sans-serif;pointer-events:auto;
      box-shadow:0 12px 30px #0008;overflow:hidden}
    .head {display:flex;align-items:center;justify-content:space-between;gap:8px;
      padding:10px 12px;border-bottom:1px solid #ffffff22;cursor:move;touch-action:none}
    .head b {color:#70ebe4;font-size:11px;letter-spacing:.07em}
    .head button {font-size:18px;background:none;border:0;color:white;cursor:pointer}
    .inner {padding:12px;display:grid;gap:10px}
    .measurements {display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .box {padding:8px;border:1px solid #ffffff22;border-radius:8px;background:#ffffff0a}
    .box small {display:block;color:#a4bdca;font-size:9px}
    .box strong {font-variant-numeric:tabular-nums}
    .controls {display:flex;gap:8px;align-items:center;flex-wrap:wrap}
    .controls button {padding:6px 8px;background:#174457;color:white;border:1px solid #ffffff33;border-radius:6px;cursor:pointer}
    input {accent-color:#70ebe4}
    .hint {color:#a4bdca;font-size:10px;line-height:1.5}
    .note {color:#f7c779;font-size:10px}
  `;
  const canvas = document.createElement('canvas');
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="head"><b>DRAGONBALLISTICS · REGLA</b><button type="button" title="Cerrar">×</button></div>
    <div class="inner">
      <div class="measurements">
        <div class="box"><small>CURSOR (PX)</small><strong data-id="cursor">—</strong></div>
        <div class="box"><small>DISTANCIA A–B</small><strong data-id="distance">—</strong></div>
        <div class="box"><small>ÁNGULO GEOMÉTRICO</small><strong data-id="angle">—</strong></div>
        <div class="box"><small>ESCALA</small><strong>Píxeles</strong></div>
      </div>
      <div class="controls"><label><input data-id="grid" type="checkbox" checked> Cuadrícula</label>
        <button data-id="clear" type="button">Limpiar A–B</button></div>
      <div class="hint">Alt+Q: fija A · Alt+W: fija B. Arrastra la cabecera para mover el panel.</div>
      <div class="note">Solo geometría visual: sin lectura de viento, cálculo de potencia ni recomendaciones de disparo.</div>
    </div>
  `;
  shadow.append(css, canvas, panel);

  const readout = (id) => panel.querySelector('[data-id="' + id + '"]');
  let mouse = null,
    a = null,
    b = null,
    grid = true,
    scheduled = false,
    closed = false,
    dragging = null;
  const paint = () => {
    scheduled = false;
    if (closed) return;
    const w = root.clientWidth,
      h = root.clientHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(w * pixelRatio),
      ch = Math.round(h * pixelRatio);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (grid) {
      ctx.strokeStyle = 'rgba(112,235,228,.18)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
        ctx.stroke();
      }
    }
    if (mouse) {
      ctx.strokeStyle = '#ffc978';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(mouse.x, 0);
      ctx.lineTo(mouse.x, h);
      ctx.moveTo(0, mouse.y);
      ctx.lineTo(w, mouse.y);
      ctx.stroke();
      ctx.setLineDash([]);
      readout('cursor').textContent = Math.round(mouse.x) + ', ' + Math.round(mouse.y);
    }
    for (const [point, label, color] of [
      [a, 'A', '#70ebe4'],
      [b, 'B', '#ffc978'],
    ]) {
      if (!point) continue;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.font = 'bold 13px system-ui';
      ctx.fillText(label, point.x + 10, point.y - 10);
    }
    if (a && b) {
      const dx = b.x - a.x,
        dy = a.y - b.y;
      const distance = Math.hypot(dx, dy),
        angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      readout('distance').textContent = distance.toFixed(1) + ' px';
      readout('angle').textContent = angle.toFixed(1) + '°';
    } else {
      readout('distance').textContent = '—';
      readout('angle').textContent = '—';
    }
  };
  const requestPaint = () => {
    if (!scheduled && !closed) {
      scheduled = true;
      requestAnimationFrame(paint);
    }
  };
  const move = (ev) => {
    if (dragging) return;
    const rect = root.getBoundingClientRect();
    mouse = { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    requestPaint();
  };
  const key = (ev) => {
    if (!mouse || !ev.altKey || ev.ctrlKey || ev.metaKey || ev.repeat) return;
    if (ev.code === 'KeyQ') a = { ...mouse };
    else if (ev.code === 'KeyW') b = { ...mouse };
    else return;
    ev.preventDefault();
    requestPaint();
  };
  const fullscreen = () => {
    const parent = document.fullscreenElement || document.documentElement;
    if (root.parentNode !== parent) parent.appendChild(root);
    requestPaint();
  };
  const end = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('mousemove', move, true);
    window.removeEventListener('keydown', key, true);
    window.removeEventListener('resize', requestPaint);
    document.removeEventListener('fullscreenchange', fullscreen);
    root.remove();
    delete window[slot];
  };
  panel.querySelector('.head button').addEventListener('click', end);
  readout('grid').addEventListener('change', (ev) => {
    grid = ev.target.checked;
    requestPaint();
  });
  readout('clear').addEventListener('click', () => {
    a = null;
    b = null;
    requestPaint();
  });
  const header = panel.querySelector('.head');
  header.addEventListener('pointerdown', (ev) => {
    if (ev.target.closest('button')) return;
    const bounds = panel.getBoundingClientRect();
    dragging = { x: ev.clientX - bounds.x, y: ev.clientY - bounds.y };
    header.setPointerCapture(ev.pointerId);
  });
  header.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    const r = root.getBoundingClientRect();
    panel.style.left =
      Math.max(0, Math.min(r.width - panel.offsetWidth, ev.clientX - r.left - dragging.x)) + 'px';
    panel.style.top =
      Math.max(0, Math.min(r.height - panel.offsetHeight, ev.clientY - r.top - dragging.y)) + 'px';
    panel.style.right = 'auto';
  });
  header.addEventListener('pointerup', () => {
    dragging = null;
  });
  header.addEventListener('pointercancel', () => {
    dragging = null;
  });

  document.addEventListener('mousemove', move, true);
  window.addEventListener('keydown', key, true);
  window.addEventListener('resize', requestPaint);
  document.addEventListener('fullscreenchange', fullscreen);
  window[slot] = end;
  fullscreen();
})();
