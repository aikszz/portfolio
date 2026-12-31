"use client";

import { useEffect, useRef } from "react";

// Far to near. `shift` is how many pixels a layer moves with the mouse.
const LAYERS = [
  { shift: 10, density: 17000, radius: 1.2, alpha: 0.4, link: 150 },
  { shift: 26, density: 28000, radius: 1.8, alpha: 0.55, link: 185 },
  { shift: 52, density: 65000, radius: 2.6, alpha: 0.8, link: 220 },
];
const ORANGE = "255, 148, 92";
const PURPLE = "168, 122, 255";
const MARGIN = 60; // extra drawing area so edges never show while shifting

interface Node {
  x: number;
  y: number;
  phase: number;
  color: string;
}

export default function ParallaxBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // Animate only with a real mouse, a wide screen, and motion allowed.
    const query = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );
    let width = 0;
    let height = 0;
    let layers: Node[][] = [];
    let frame = 0;
    let visible = true;
    const target = { x: 0.5, y: 0.4 };
    const pointer = { ...target };

    const glow = (x: number, y: number, r: number, color: string, alpha: number) => {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, `rgba(${color}, ${alpha})`);
      gradient.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      // Ambient purple and orange light.
      glow(width * 0.15, height * 0.2, width * 0.55, "92, 52, 160", 0.35);
      glow(width * 0.9, height * 0.85, width * 0.45, "150, 70, 90", 0.22);

      layers.forEach((nodes, i) => {
        const layer = LAYERS[i];
        const dx = (0.5 - pointer.x) * layer.shift;
        const dy = (0.5 - pointer.y) * layer.shift;
        const points = nodes.map((n) => ({
          x: n.x + dx + Math.sin(time / 4000 + n.phase) * 8,
          y: n.y + dy + Math.cos(time / 5000 + n.phase) * 8,
          color: n.color,
        }));

        // Network lines between close neighbours, fading with distance.
        ctx.lineWidth = 1;
        for (let a = 0; a < points.length; a++) {
          for (let b = a + 1; b < points.length; b++) {
            const distance = Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y);
            if (distance > layer.link) continue;
            ctx.strokeStyle = `rgba(${PURPLE}, ${(1 - distance / layer.link) * layer.alpha * 0.6})`;
            ctx.beginPath();
            ctx.moveTo(points[a].x, points[a].y);
            ctx.lineTo(points[b].x, points[b].y);
            ctx.stroke();
          }
        }

        points.forEach((p, n) => {
          glow(p.x, p.y, layer.radius * 6, p.color, layer.alpha * 0.3);
          ctx.fillStyle = `rgba(${p.color}, ${layer.alpha})`;
          ctx.strokeStyle = ctx.fillStyle;
          ctx.beginPath();
          // A few nodes are diamonds, like decision points in a flowchart.
          if (n % 7 === 0) {
            const s = layer.radius * 3;
            ctx.moveTo(p.x, p.y - s);
            ctx.lineTo(p.x + s, p.y);
            ctx.lineTo(p.x, p.y + s);
            ctx.lineTo(p.x - s, p.y);
            ctx.closePath();
            ctx.stroke();
          } else {
            ctx.arc(p.x, p.y, layer.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      });

      if (query.matches) {
        glow(pointer.x * width, pointer.y * height, 340, PURPLE, 0.18);
        glow(pointer.x * width, pointer.y * height, 180, ORANGE, 0.14);
      }
    };

    const loop = (time: number) => {
      pointer.x += (target.x - pointer.x) * 0.05; // easing
      pointer.y += (target.y - pointer.y) * 0.05;
      draw(time);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (query.matches && visible) frame = requestAnimationFrame(loop);
      else {
        Object.assign(pointer, { x: 0.5, y: 0.5 });
        draw(0); // still picture on phones and for reduced motion
      }
    };

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === width && h === height) return;
      width = w;
      height = h;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      layers = LAYERS.map((layer) =>
        Array.from({ length: Math.min(60, Math.ceil((width * height) / layer.density)) }, (_, n) => ({
          x: -MARGIN + Math.random() * (width + MARGIN * 2),
          y: -MARGIN + Math.random() * (height + MARGIN * 2),
          phase: Math.random() * Math.PI * 2,
          color: n % 3 === 0 ? ORANGE : PURPLE,
        })),
      );
      start();
    };

    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      target.x = (event.clientX - box.left) / box.width;
      target.y = (event.clientY - box.top) / box.height;
    };

    const size = new ResizeObserver(resize);
    size.observe(canvas);
    // Stop drawing once the hero is scrolled out of view.
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    view.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    query.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      window.removeEventListener("pointermove", move);
      query.removeEventListener("change", start);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ background: "linear-gradient(160deg, #15161d 0%, #1d1430 55%, #121319 100%)" }}
    />
  );
}