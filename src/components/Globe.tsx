"use client";

import { useEffect, useRef } from "react";
import { clients, home } from "@/lib/content";
import { landDots, toVec } from "@/lib/globe";
import Flag from "./Flag";

type V3 = readonly [number, number, number];

const SPIN = 0.00011; // rad per ms, about one turn a minute
const TILT = 0.38; // lean the north pole towards the viewer
const TILT_MIN = -0.5; // how far a drag can tip the globe either way
const TILT_MAX = 1.2;
const START_YAW = -0.75; // Sri Lanka and Malaysia face front at load
const STAGGER = 450; // ms between arcs drawing in
const DRAW = 1400; // ms for one arc to draw in
const SAMPLES = 72;

const WHITE = "254,255,250";
const ACCENT = "210,250,0";

// Great-circle path from a to b, lifted off the surface so long hops arc higher
function arc(a: V3, b: V3): V3[] {
  const w = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const lift = 0.1 + 0.32 * (w / Math.PI);
  return Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const t = i / SAMPLES;
    const ka = Math.sin((1 - t) * w) / Math.sin(w);
    const kb = Math.sin(t * w) / Math.sin(w);
    const h = 1 + lift * Math.sin(Math.PI * t);
    return [(ka * a[0] + kb * b[0]) * h, (ka * a[1] + kb * b[1]) * h, (ka * a[2] + kb * b[2]) * h];
  });
}

// A dotted globe that turns slowly, with dotted lines streaming from Sri Lanka
// to each client country. Drag to turn it; it carries on with a little momentum,
// then settles back into its slow spin. Drawn on a 2D canvas; the flag labels
// are HTML laid over it and moved every frame.
export default function Globe() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const host = wrap.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!host || !cv || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = landDots();
    const origin = toVec(home.lat, home.lon);
    const places = [home, ...clients].map((p) => toVec(p.lat, p.lon));
    const arcs = clients.map((c) => arc(origin, toVec(c.lat, c.lon)));

    let W = 1;
    let R = 1;
    let yaw = START_YAW;
    let tilt = TILT;
    let vyaw = 0; // rad per ms, left over from a drag
    let drag: { x: number; y: number; t: number } | null = null;
    let shownAt = -1; // when the globe first scrolled into view

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, cv.clientWidth);
      R = W * 0.36;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(W * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // rotate into view space: yaw about y, then tilt about x
    let cy = Math.cos(tilt);
    let sy = Math.sin(tilt);
    const view = (p: V3, c: number, s: number): V3 => {
      const x = p[0] * c + p[2] * s;
      const z = -p[0] * s + p[2] * c;
      return [x, p[1] * cy - z * sy, p[1] * sy + z * cy];
    };
    // 1 in front of the globe, dimmer behind it, gone where the globe hides it
    const seen = (v: V3) => {
      if (v[2] >= 0) return 1;
      const off = Math.hypot(v[0], v[1]) - 1;
      return off > 0 ? 0.35 : Math.max(0, 0.35 + v[2] * 3);
    };
    const sx = (v: V3) => W / 2 + v[0] * R;
    const syy = (v: V3) => W / 2 - v[1] * R;

    const frame = (now: number, dt: number) => {
      if (!drag) {
        yaw += dt * ((still ? 0 : SPIN) + vyaw);
        vyaw *= Math.pow(0.94, dt / 16);
        tilt += (TILT - tilt) * Math.min(1, dt * 0.0015); // drift back upright
      }
      cy = Math.cos(tilt);
      sy = Math.sin(tilt);
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      const mid = W / 2;
      ctx.clearRect(0, 0, W, W);

      // atmosphere and body
      const glow = ctx.createRadialGradient(mid, mid, R * 0.9, mid, mid, R * 1.35);
      glow.addColorStop(0, `rgba(${ACCENT},0.14)`);
      glow.addColorStop(1, `rgba(${ACCENT},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, W);
      const body = ctx.createRadialGradient(mid - R * 0.35, mid - R * 0.4, 0, mid, mid, R);
      body.addColorStop(0, "rgba(20,64,100,1)");
      body.addColorStop(1, "rgba(9,39,66,1)");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(mid, mid, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${ACCENT},0.35)`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // land: front dots bright towards the centre, back dots skipped
      const size = Math.max(1, R / 170);
      for (const d of dots) {
        const v = view(d, c, s);
        if (v[2] < 0.02) continue;
        ctx.fillStyle = `rgba(${WHITE},${(0.18 + 0.62 * v[2]).toFixed(3)})`;
        ctx.fillRect(sx(v) - size / 2, syy(v) - size / 2, size, size);
      }

      // arcs draw in one after another, then stream dots outwards
      const since = shownAt < 0 ? 0 : now - shownAt;
      arcs.forEach((pts, k) => {
        const grow = still ? 1 : Math.min(1, Math.max(0, (since - k * STAGGER) / DRAW));
        if (grow <= 0) return;
        const end = Math.round(grow * SAMPLES);
        const vs = pts.slice(0, end + 1).map((p) => view(p, c, s));

        ctx.lineWidth = 1;
        for (let i = 1; i < vs.length; i++) {
          const a = seen(vs[i]);
          if (!a) continue;
          ctx.strokeStyle = `rgba(${ACCENT},${(0.22 * a).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(sx(vs[i - 1]), syy(vs[i - 1]));
          ctx.lineTo(sx(vs[i]), syy(vs[i]));
          ctx.stroke();
        }

        const phase = still ? 0 : ((now / 1600 + k * 0.33) % 1) * 3;
        for (let i = 0; i < end; i += 3) {
          const v = vs[Math.min(end, Math.floor(i + phase))];
          const a = seen(v);
          if (!a) continue;
          ctx.fillStyle = `rgba(${ACCENT},${(0.95 * a).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx(v), syy(v), Math.max(1.2, R / 150), 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // pins, with a ping on Sri Lanka; labels follow their pin
      places.forEach((p, i) => {
        const v = view(p, c, s);
        const a = v[2] > 0 ? Math.min(1, v[2] * 5) : 0;
        const x = sx(v);
        const y = syy(v);
        const el = labels.current[i];
        if (el) {
          el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
          el.style.opacity = a.toFixed(2);
          el.style.visibility = a > 0.05 ? "visible" : "hidden";
          // near the right edge the tag swings under-left so it isn't cut off
          el.toggleAttribute("data-flip", i > 0 && x > W * 0.6);
        }
        if (!a) return;
        const home = i === 0;
        ctx.fillStyle = home ? `rgba(${ACCENT},${a})` : `rgba(${WHITE},${a})`;
        ctx.beginPath();
        ctx.arc(x, y, home ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        const t = still ? 0.5 : ((now + i * 500) % 2000) / 2000;
        ctx.strokeStyle = `rgba(${ACCENT},${(a * (1 - t)).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, 5 + t * (home ? 16 : 10), 0, Math.PI * 2);
        ctx.stroke();
      });
    };

    // grab anywhere on the globe; sideways turns it, up and down tips it
    const onDown = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      const k = W / r.width;
      const dx = (e.clientX - r.left) * k - W / 2;
      const dy = (e.clientY - r.top) * k - W / 2;
      if (dx * dx + dy * dy > (R * 1.15) ** 2) return;
      drag = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      vyaw = 0;
      host.dataset.dragging = "";
      cv.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const k = W / cv.getBoundingClientRect().width / R;
      const dYaw = (e.clientX - drag.x) * k;
      yaw += dYaw;
      tilt = Math.min(TILT_MAX, Math.max(TILT_MIN, tilt + (e.clientY - drag.y) * k));
      const dt = Math.max(1, e.timeStamp - drag.t);
      vyaw = still ? 0 : Math.max(-0.004, Math.min(0.004, dYaw / dt)); // cap flick speed
      drag = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    };
    const onUp = () => {
      if (!drag) return;
      drag = null;
      delete host.dataset.dragging;
    };
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    let visible = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && shownAt < 0) shownAt = performance.now();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(host);

    let last = performance.now();
    let raf = requestAnimationFrame(function loop(now) {
      const dt = Math.min(50, now - last);
      last = now;
      if (visible) frame(now, dt);
      raf = requestAnimationFrame(loop);
    });
    frame(last, 0);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div ref={wrap} className="globe" aria-hidden="true">
      <canvas ref={canvas} />
      {[home, ...clients].map((p, i) => (
        <div
          key={p.country}
          ref={(el) => {
            labels.current[i] = el;
          }}
          className="globe-label"
          data-home={i === 0 || undefined}
        >
          <span className="globe-tag">
            {"flag" in p ? <Flag code={p.flag} /> : p.country}
          </span>
        </div>
      ))}
    </div>
  );
}
