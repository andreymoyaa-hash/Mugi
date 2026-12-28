/* Física de plataformas con paso fijo, coyote time, jump buffering, salto variable y gravedad
 * asimétrica. Sin dependencias; sirve en navegador (window.Plat) y en Node (require). */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.Plat = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const C = { DT: 1 / 60, TILE: 16, RUN: 140, ACC: 1400, FRICTION: 1800, JUMP: 330, G_UP: 900, G_FALL: 1500, G_APEX: 450, APEX_V: 60, COYOTE: 0.10, BUFFER: 0.10, MAXFALL: 520 };
  function makeWorld(map) { return { map, w: map[0].length, h: map.length }; }
  const solid = (W, tx, ty) => ty >= 0 && ty < W.h && tx >= 0 && tx < W.w && W.map[ty][tx] === '#';
  function makeBody(x, y) { return { x, y, w: 10, h: 14, vx: 0, vy: 0, onGround: false, coyote: 0, buffer: 0, jumps: 0, prevX: x, prevY: y }; }
  function moveAxis(W, b, dx, dy) {
    // Avance en subpasos de como mucho medio tile: no atraviesa paredes a alta velocidad.
    const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / (C.TILE / 2)) || 1;
    for (let s = 0; s < steps; s++) {
      b.x += dx / steps; if (hit(W, b)) { b.x -= dx / steps; b.vx = 0; break; }
    }
    b.onGround = false;
    for (let s = 0; s < steps; s++) {
      b.y += dy / steps; if (hit(W, b)) { b.y -= dy / steps; if (dy > 0) b.onGround = true; b.vy = 0; break; }
    }
  }
  function hit(W, b) {
    const x0 = Math.floor(b.x / C.TILE), x1 = Math.floor((b.x + b.w - 0.001) / C.TILE), y0 = Math.floor(b.y / C.TILE), y1 = Math.floor((b.y + b.h - 0.001) / C.TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solid(W, tx, ty)) return true; return false;
  }
  function step(W, b, input, dt) {
    b.prevX = b.x; b.prevY = b.y;
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir) b.vx += dir * C.ACC * dt; else b.vx -= Math.sign(b.vx) * Math.min(Math.abs(b.vx), C.FRICTION * dt);
    b.vx = Math.max(-C.RUN, Math.min(C.RUN, b.vx));
    b.coyote = b.onGround ? C.COYOTE : b.coyote - dt;
    b.buffer = input.jumpPressed ? C.BUFFER : b.buffer - dt;
    if (b.buffer > 0 && b.coyote > 0) { b.vy = -C.JUMP; b.buffer = 0; b.coyote = 0; b.jumps++; }
    if (!input.jumpHeld && b.vy < 0) b.vy *= 0.55;                         // salto variable
    const g = b.vy > 0 ? C.G_FALL : (input.jumpHeld && Math.abs(b.vy) < C.APEX_V ? C.G_APEX : C.G_UP);
    b.vy = Math.min(C.MAXFALL, b.vy + g * dt);
    moveAxis(W, b, b.vx * dt, b.vy * dt);
  }
  /* Bucle de paso fijo: consume el tiempo real en pasos de DT y devuelve alpha para interpolar. */
  function makeLoop(update) { let acc = 0; return frameDt => { acc += Math.min(0.25, frameDt); while (acc >= C.DT) { update(C.DT); acc -= C.DT; } return acc / C.DT; }; }
  return { C, makeWorld, makeBody, step, makeLoop };
});
