"use client";

import { useEffect, useRef } from "react";
import { delaGothic, hubot } from "@/app/fonts";
import { nodes } from "@/lib/content";

type RGB = readonly [number, number, number];
type Projected = [x: number, y: number, scale: number, depth: number];
type Basis = { u: number[]; v: number[]; r: number };

const NODE_COLS: RGB[] = [
  [210, 250, 0],
  [254, 255, 250],
  [186, 226, 40],
  [232, 246, 170],
];
// quark tones; the last is the particle haze
const COLS: RGB[] = [
  [210, 250, 0],
  [254, 255, 250],
  [168, 206, 30],
  [236, 246, 214],
];
const pal = {
  coil: [210, 250, 0] as RGB, // gluon springs
  orb: [254, 255, 250] as RGB, // the three quarks
  ring: [200, 216, 226] as RGB,
  glow: [[236, 255, 190], [210, 250, 0]] as const satisfies readonly RGB[],
  ink: [9, 39, 66] as RGB,
  panel: [6, 29, 51] as RGB,
  white: [254, 255, 250] as RGB,
  text: [206, 213, 214] as RGB,
};
// orbits in genuinely different 3D planes (normals spread over the sphere)
const ORBITS = [
  { n: [0.15, 1, 0.2], r: 1.0, prec: 0.00005, speed: 0.00017 },
  { n: [0.95, 0.35, 0.3], r: 0.84, prec: -0.00007, speed: -0.00021 },
  { n: [-0.6, 0.45, 0.75], r: 1.14, prec: 0.00004, speed: 0.00014 },
  { n: [0.35, -0.55, 0.8], r: 0.94, prec: -0.00006, speed: -0.00018 },
];
const REVEAL_EVERY = 3000; // ms between auto-revealed nodes
const PARTICLES = 700;

const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// The hero's interactive atom: a nucleus of three quarks bound by gluon coils,
// with one node per service orbiting it. Drawn on a 2D canvas with a hand-rolled
// perspective projection; pointer events are read from the enclosing <section>.
export default function HeroAtom() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest<HTMLElement>("section");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const fonts = { display: delaGothic.style.fontFamily, body: hubot.style.fontFamily };
    const spin = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;
    const N = nodes.length;

    let W = 1;
    let H = 1;
    let dpr = 1;
    let yaw = 0;
    let pitch = 0.35;
    let vyaw = 0;
    let vpitch = 0;
    const par = { x: 0, y: 0, tx: 0, ty: 0 };
    let drag: { x: number; y: number } | null = null;
    let ptr: { x: number; y: number } | null = null;
    let hover = -1;
    let active = 0;
    let shownActive = -1;
    let labelA = 0;
    let lastInteract = -1e9;
    let lastCycle = 0;
    let geo = { cx: 0, cy: 0, R: 1 };

    const parts = Array.from({ length: PARTICLES }, () => ({
      rr: 0.15 + Math.pow(Math.random(), 0.6) * 0.62,
      th: Math.random() * Math.PI * 2,
      ph: Math.acos(2 * Math.random() - 1),
      sp: (0.0001 + Math.random() * 0.0003) * (Math.random() < 0.5 ? 1 : -1),
      seed: Math.random() * 1000,
      c: Math.random() < 0.6 ? 3 : Math.floor(Math.random() * 3),
      s: 0.6 + Math.random() * 1.3,
    }));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, canvas.clientWidth);
      H = Math.max(1, canvas.clientHeight);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    };

    // pointer position in canvas space; the canvas may be moved and scaled by
    // the hero's scroll transform, so map back through its on-screen rect
    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const k = W / r.width;
      return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
    };
    const nearAtom = (pt: { x: number; y: number }) => {
      const dx = pt.x - geo.cx;
      const dy = pt.y - geo.cy;
      return dx * dx + dy * dy < (geo.R * 1.35) * (geo.R * 1.35);
    };
    const over = (e: PointerEvent, selector: string) => e.target instanceof Element && !!e.target.closest(selector);

    const onDown = (e: PointerEvent) => {
      if (over(e, "a,button,input,textarea")) return;
      if (!nearAtom(local(e))) return;
      drag = { x: e.clientX, y: e.clientY };
      vyaw = 0;
      vpitch = 0;
      lastInteract = performance.now();
      host.style.cursor = "grabbing";
      try {
        host.setPointerCapture(e.pointerId);
      } catch {}
    };
    const onMove = (e: PointerEvent) => {
      const pt = local(e);
      ptr = pt;
      par.tx = (pt.x / W - 0.5) * 2;
      par.ty = (pt.y / H - 0.5) * 2;
      if (nearAtom(pt)) lastInteract = performance.now();
      if (drag) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        drag.x = e.clientX;
        drag.y = e.clientY;
        yaw += dx * 0.008;
        pitch = Math.max(-1.2, Math.min(1.2, pitch + dy * 0.006));
        vyaw = dx * 0.008;
        vpitch = dy * 0.006;
      } else {
        host.style.cursor = over(e, "a,button") ? "" : hover >= 0 ? "pointer" : nearAtom(pt) ? "grab" : "";
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!drag) return;
      drag = null;
      host.style.cursor = "grab";
      try {
        host.releasePointerCapture(e.pointerId);
      } catch {}
    };
    const onLeave = () => {
      ptr = null;
      hover = -1;
      par.tx = 0;
      par.ty = 0;
      if (!drag) host.style.cursor = "";
    };

    const frame = (t: number, dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);

      const mobile = W < 860;
      const cx = mobile ? W * 0.5 : W * 0.73;
      const cy = mobile ? Math.min(260, H * 0.3) : H * 0.48;
      const R = mobile ? Math.min(W * 0.32, 170) : Math.min(W * 0.17, H * 0.29);
      const Rn = R * 0.2;
      const f = R * 3.2;
      geo = { cx, cy, R };
      // callouts stay clear of the headline column on wide screens
      const textRight = mobile ? 0 : Math.max(0, (W - 1320) / 2) + 32 + 640;

      // rotation: slow auto spin + drag inertia + gentle cursor parallax
      par.x += (par.tx - par.x) * 0.04;
      par.y += (par.ty - par.y) * 0.04;
      if (!drag) {
        yaw += dt * 0.00013 * spin + vyaw;
        vyaw *= 0.95;
        pitch += vpitch;
        vpitch *= 0.9;
        pitch += (0.35 - pitch) * 0.006;
      }
      const viewYaw = yaw + par.x * 0.35;
      const viewPitch = pitch + par.y * 0.22;
      const cyw = Math.cos(viewYaw);
      const syw = Math.sin(viewYaw);
      const cp = Math.cos(viewPitch);
      const sp = Math.sin(viewPitch);
      const proj = (x: number, y: number, z: number): Projected => {
        const x1 = x * cyw - z * syw;
        const z1 = x * syw + z * cyw;
        const y2 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const s = f / (f + z2);
        return [cx + x1 * s, cy + y2 * s, s, z2];
      };
      const depthA = (s: number) => Math.max(0, Math.min(1, (s - 0.72) * 1.9));

      // orbit bases (each plane slowly precesses around the vertical axis)
      const bases: Basis[] = ORBITS.map((o) => {
        const pa = t * o.prec * (0.3 + spin * 0.7);
        const cpa = Math.cos(pa);
        const spa = Math.sin(pa);
        let nx = o.n[0] * cpa - o.n[2] * spa;
        let ny = o.n[1];
        let nz = o.n[0] * spa + o.n[2] * cpa;
        const nl = Math.sqrt(nx * nx + ny * ny + nz * nz);
        nx /= nl;
        ny /= nl;
        nz /= nl;
        const ax = Math.abs(ny) < 0.9 ? 0 : 1;
        const ay = Math.abs(ny) < 0.9 ? 1 : 0;
        let ux = ay * nz;
        let uy = -ax * nz;
        let uz = ax * ny - ay * nx;
        const ul = Math.sqrt(ux * ux + uy * uy + uz * uz);
        ux /= ul;
        uy /= ul;
        uz /= ul;
        const vx = ny * uz - nz * uy;
        const vy = nz * ux - nx * uz;
        const vz = nx * uy - ny * ux;
        return { u: [ux, uy, uz], v: [vx, vy, vz], r: o.r * R };
      });
      const orbitPoint = (b: Basis, a: number) => {
        const ca = Math.cos(a) * b.r;
        const sa = Math.sin(a) * b.r;
        return proj(b.u[0] * ca + b.v[0] * sa, b.u[1] * ca + b.v[1] * sa, b.u[2] * ca + b.v[2] * sa);
      };

      // node positions
      const scr: Projected[] = [];
      for (let ni = 0; ni < N; ni++) {
        const base = (ni < 4 ? 0 : Math.PI) + (ni % 4) * 0.8;
        scr.push(orbitPoint(bases[ni % 4], base + t * ORBITS[ni % 4].speed * (0.3 + spin * 0.7)));
      }

      // hover detection
      let hov = -1;
      if (ptr && !drag) {
        let best = 30 * 30;
        for (let hi = 0; hi < N; hi++) {
          const ddx = scr[hi][0] - ptr.x;
          const ddy = scr[hi][1] - ptr.y;
          const d2 = ddx * ddx + ddy * ddy;
          if (d2 < best) {
            best = d2;
            hov = hi;
          }
        }
      }
      if (hov !== hover) {
        hover = hov;
        if (!drag) host.style.cursor = hov >= 0 ? "pointer" : "";
      }
      if (hov >= 0) {
        active = hov;
        lastCycle = t;
      }

      // auto reveal, one node at a time
      const interacting = drag || hover >= 0 || t - lastInteract < 2500;
      if (interacting) lastCycle = t;
      else if (t - lastCycle > REVEAL_EVERY) {
        lastCycle = t;
        active = (active + 1) % N;
      }
      const activeOrbit = active % 4;
      const ac = NODE_COLS[active % 4];

      const drawRings = (front: boolean) => {
        for (let oi = 0; oi < 4; oi++) {
          const b = bases[oi];
          const isA = oi === activeOrbit;
          const segs = 120;
          let prev = orbitPoint(b, 0);
          ctx.setLineDash(front ? [] : [2, 6]);
          for (let k = 1; k <= segs; k++) {
            const q = orbitPoint(b, (k / segs) * Math.PI * 2);
            const zm = (q[3] + prev[3]) / 2;
            if (zm <= 0 === front) {
              const da = depthA((q[2] + prev[2]) / 2);
              ctx.lineWidth = (isA ? 0.8 : 0.5) + da * (isA ? 1.8 : 1.1);
              ctx.strokeStyle = isA ? rgba(ac, 0.1 + da * 0.6) : rgba(pal.ring, 0.04 + da * 0.26);
              ctx.beginPath();
              ctx.moveTo(prev[0], prev[1]);
              ctx.lineTo(q[0], q[1]);
              ctx.stroke();
            }
            prev = q;
          }
        }
        ctx.setLineDash([]);
      };
      const drawNodes = (front: boolean) => {
        for (let di = 0; di < N; di++) {
          const sq = scr[di];
          if (sq[3] <= 0 !== front) continue;
          const nc = NODE_COLS[di % 4];
          const on = di === active;
          const a = 0.25 + depthA(sq[2]) * 0.75;
          const s2 = sq[2] * sq[2];
          const gr = (on ? 34 : 18) * s2;
          const g = ctx.createRadialGradient(sq[0], sq[1], 0, sq[0], sq[1], gr);
          g.addColorStop(0, rgba(nc, on ? 0.95 : 0.7 * a));
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(sq[0] - gr, sq[1] - gr, gr * 2, gr * 2);
          ctx.fillStyle = rgba(pal.white, on ? 1 : 0.6 * a);
          ctx.beginPath();
          ctx.arc(sq[0], sq[1], (on ? 4.5 : 3.2) * s2, 0, Math.PI * 2);
          ctx.fill();
          if (on) {
            ctx.strokeStyle = rgba(nc, 0.8);
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(sq[0], sq[1], (11 + Math.sin(t * 0.005) * 2.5) * s2, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      };

      ctx.globalCompositeOperation = "lighter";
      const g0 = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.3);
      g0.addColorStop(0, rgba(pal.glow[0], 0.1));
      g0.addColorStop(0.5, rgba(pal.glow[1], 0.05));
      g0.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g0;
      ctx.fillRect(cx - R * 1.3, cy - R * 1.3, R * 2.6, R * 2.6);

      // back half: rings and nodes behind the nucleus
      drawRings(false);
      drawNodes(false);

      // particle haze
      for (const pp of parts) {
        pp.th += pp.sp * dt * (0.4 + spin * 0.6);
        const rad = pp.rr * R * (1 + Math.sin(t * 0.0006 + pp.seed) * 0.05);
        const sph = Math.sin(pp.ph);
        const pr = proj(rad * sph * Math.cos(pp.th), rad * Math.cos(pp.ph), rad * sph * Math.sin(pp.th));
        ctx.globalAlpha = 0.06 + depthA(pr[2]) * 0.5;
        ctx.fillStyle = rgba(COLS[pp.c], 1);
        const ps = pp.s * pr[2];
        ctx.fillRect(pr[0], pr[1], ps, ps);
      }
      ctx.globalAlpha = 1;

      // occluder: the nucleus hides what passes behind it
      ctx.globalCompositeOperation = "source-over";
      const oc = ctx.createRadialGradient(cx, cy, 0, cx, cy, Rn * 2.2);
      oc.addColorStop(0, rgba(pal.ink, 0.85));
      oc.addColorStop(0.6, rgba(pal.ink, 0.6));
      oc.addColorStop(1, rgba(pal.ink, 0));
      ctx.fillStyle = oc;
      ctx.beginPath();
      ctx.arc(cx, cy, Rn * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "lighter";

      // nucleus: three quarks bound by gluon coils
      const Q: number[][] = [];
      for (let qi = 0; qi < 3; qi++) {
        const ang = (qi * Math.PI * 2) / 3 + t * 0.0004 - Math.PI / 2;
        const br = Rn * (1 + 0.1 * Math.sin(t * 0.0012 + qi * 2.1));
        Q.push([Math.cos(ang) * br, Math.sin(ang) * br, Math.sin(ang * 2 + t * 0.0008) * Rn * 0.5]);
      }
      for (let a1 = 0; a1 < 3; a1++) {
        const b1 = (a1 + 1) % 3;
        const A = Q[a1];
        const B = Q[b1];
        const dx = B[0] - A[0];
        const dy = B[1] - A[1];
        const dz = B[2] - A[2];
        const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const mx = dx / L;
        const my = dy / L;
        const mz = dz / L;
        let px = my;
        let py = -mx;
        const pz = 0;
        const pl = Math.sqrt(px * px + py * py) || 1;
        px /= pl;
        py /= pl;
        const qx = my * pz - mz * py;
        const qy = mz * px - mx * pz;
        const qz = mx * py - my * px;
        const steps = 140;
        const turns = 8;
        const cr = Rn * 0.16;
        const phase = t * 0.005 + a1;
        const pts: Projected[] = [];
        for (let s3 = 0; s3 <= steps; s3++) {
          const tt = s3 / steps;
          const th2 = tt * turns * Math.PI * 2 + phase;
          const rr2 = cr * (0.4 + 0.6 * Math.sin(Math.PI * tt));
          pts.push(
            proj(
              A[0] + dx * tt + (Math.cos(th2) * px + Math.sin(th2) * qx) * rr2,
              A[1] + dy * tt + (Math.cos(th2) * py + Math.sin(th2) * qy) * rr2,
              A[2] + dz * tt + (Math.cos(th2) * pz + Math.sin(th2) * qz) * rr2,
            ),
          );
        }
        const ca2 = pal.coil;
        const cb2 = pal.coil;
        const chunks = 8;
        const per = steps / chunks;
        // pass 0 is a wide soft glow, pass 1 the bright core
        for (let pass = 0; pass < 2; pass++) {
          for (let ch = 0; ch < chunks; ch++) {
            const mix = (ch + 0.5) / chunks;
            const blend: RGB = [
              Math.round(ca2[0] + (cb2[0] - ca2[0]) * mix),
              Math.round(ca2[1] + (cb2[1] - ca2[1]) * mix),
              Math.round(ca2[2] + (cb2[2] - ca2[2]) * mix),
            ];
            ctx.strokeStyle = rgba(blend, pass ? 0.85 : 0.08);
            const i0 = Math.floor(ch * per);
            ctx.lineWidth = (pass ? 1.3 : 6) * pts[i0][2];
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(pts[i0][0], pts[i0][1]);
            for (let j = i0 + 1; j <= Math.min(steps, Math.floor((ch + 1) * per) + 1); j++) {
              ctx.lineTo(pts[j][0], pts[j][1]);
            }
            ctx.stroke();
          }
        }
      }
      for (let qb = 0; qb < 3; qb++) {
        const qp = proj(Q[qb][0], Q[qb][1], Q[qb][2]);
        const qc = pal.orb;
        const rq = Rn * 0.75 * qp[2];
        const gq = ctx.createRadialGradient(qp[0], qp[1], 0, qp[0], qp[1], rq);
        gq.addColorStop(0, rgba(pal.white, 0.95));
        gq.addColorStop(0.15, rgba(qc, 0.9));
        gq.addColorStop(0.4, rgba(qc, 0.2));
        gq.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gq;
        ctx.beginPath();
        ctx.arc(qp[0], qp[1], rq, 0, Math.PI * 2);
        ctx.fill();
      }

      // front half: rings and nodes in front of the nucleus
      drawRings(true);
      drawNodes(true);

      // callout for the active node: leader line + tag with what we do
      ctx.globalCompositeOperation = "source-over";
      if (shownActive !== active) {
        shownActive = active;
        labelA = 0;
      }
      labelA += (1 - labelA) * 0.09;
      const la = labelA;
      const P = scr[active];
      const node = nodes[active];
      const c3 = NODE_COLS[active % 4];
      let vx2 = P[0] - cx;
      let vy2 = P[1] - cy;
      const vl = Math.sqrt(vx2 * vx2 + vy2 * vy2) || 1;
      vx2 /= vl;
      vy2 /= vl;
      const lead = 30 + 16 * la;
      const ex = P[0] + vx2 * lead;
      const ey = P[1] + vy2 * lead;
      const num = `${String(active + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
      const bodyFont = `400 13px ${fonts.body}`;
      const titleFont = `400 16px ${fonts.display}`;
      ctx.font = bodyFont;
      const bodyLines = wrap(ctx, node.body, 230);
      const lw = Math.max(...bodyLines.map((line) => ctx.measureText(line).width));
      ctx.font = titleFont;
      const tw = ctx.measureText(node.title).width;
      const bw = Math.max(tw, lw) + 32;
      const bh = 64 + bodyLines.length * 18;
      let side = P[0] >= cx ? 1 : -1;
      let bx = side > 0 ? ex + 20 : ex - 20 - bw;
      const minX = Math.max(12, textRight);
      if (bx < minX) {
        side = 1;
        bx = Math.max(minX, ex + 20);
      }
      bx = Math.min(W - 12 - bw, bx);
      const by = Math.max(80, Math.min(H - 70 - bh, ey - bh / 2));
      const hx = side > 0 ? bx : bx + bw;
      const hy = Math.max(by + 16, Math.min(by + bh - 16, ey));
      const lift = (1 - la) * 8;
      ctx.globalAlpha = la;
      ctx.strokeStyle = rgba(c3, 0.9);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(P[0] + vx2 * 12, P[1] + vy2 * 12);
      ctx.lineTo(ex, ey);
      ctx.lineTo(hx, hy + lift);
      ctx.stroke();
      ctx.fillStyle = rgba(c3, 1);
      ctx.beginPath();
      ctx.arc(ex, ey, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.rect(bx, by + lift, bw, bh);
      ctx.fillStyle = rgba(pal.panel, 0.92);
      ctx.fill();
      ctx.stroke();
      ctx.textBaseline = "alphabetic";
      ctx.font = `600 10px ${fonts.body}`;
      ctx.fillStyle = rgba(c3, 1);
      ctx.fillText(num, bx + 16, by + lift + 22);
      ctx.font = titleFont;
      ctx.fillStyle = rgba(pal.white, 1);
      ctx.fillText(node.title, bx + 16, by + lift + 44);
      ctx.font = bodyFont;
      ctx.fillStyle = rgba(pal.text, 1);
      bodyLines.forEach((line, i) => ctx.fillText(line, bx + 16, by + lift + 66 + i * 18));
      ctx.globalAlpha = 1;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // no need to draw while the hero is scrolled out of view
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(host);

    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerup", onUp);
    host.addEventListener("pointercancel", onUp);
    host.addEventListener("pointerleave", onLeave);

    let last = performance.now();
    let raf = requestAnimationFrame(function loop(now) {
      const dt = Math.min(50, now - last);
      last = now;
      if (visible) frame(now, dt);
      raf = requestAnimationFrame(loop);
    });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerup", onUp);
      host.removeEventListener("pointercancel", onUp);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}
