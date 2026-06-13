'use client';

import { useEffect, useRef } from 'react';

export interface SummonCircleCanvasProps {
  // 0 = idle ambient spin, 1 = forging at full intensity
  intensity?: number;
  className?: string;
}

interface Particle {
  a: number; // angle
  r: number; // radius fraction
  speed: number;
  size: number;
  life: number;
}

export function SummonCircleCanvas({
  intensity = 0,
  className,
}: SummonCircleCanvasProps): JSX.Element {
  const ref = useRef<HTMLCanvasElement>(null);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let running = true;
    let t = 0;
    const particles: Particle[] = [];

    const ACCENT = '#5fe6e0';

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawn = (count: number, w: number, h: number) => {
      for (let i = 0; i < count; i++) {
        particles.push({
          a: Math.random() * Math.PI * 2,
          r: 0.42 + Math.random() * 0.12,
          speed: 0.0015 + Math.random() * 0.004,
          size: 0.8 + Math.random() * 1.8,
          life: 1,
        });
      }
      // keep the pool bounded relative to canvas area
      const cap = Math.floor((w * h) / 9000) + 30;
      while (particles.length > cap) particles.shift();
    };

    const drawRing = (
      cx: number,
      cy: number,
      radius: number,
      rotation: number,
      ticks: number,
      alpha: number,
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation);
      ctx.strokeStyle = ACCENT;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
      // runic ticks
      ctx.globalAlpha = alpha * 1.4;
      for (let i = 0; i < ticks; i++) {
        const ang = (i / ticks) * Math.PI * 2;
        const inner = radius - 6;
        const outer = radius + (i % 3 === 0 ? 10 : 4);
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        ctx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
        ctx.stroke();
      }
      ctx.restore();
    };

    const frame = () => {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;
      const base = Math.min(w, h);

      const inten = intensityRef.current;
      const speedMul = reduced ? 0 : 1 + inten * 3.2;
      t += 0.016 * speedMul;

      ctx.clearRect(0, 0, w, h);

      // central glow
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 0.4);
      glow.addColorStop(0, `rgba(95,230,224,${0.06 + inten * 0.14})`);
      glow.addColorStop(1, 'rgba(95,230,224,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      drawRing(cx, cy, base * 0.2, t * 0.6, 24, 0.22 + inten * 0.3);
      drawRing(cx, cy, base * 0.3, -t * 0.4, 36, 0.16 + inten * 0.26);
      drawRing(cx, cy, base * 0.4, t * 0.25, 48, 0.1 + inten * 0.2);

      // rising particles
      if (!reduced) spawn(Math.round(1 + inten * 3), w, h);
      ctx.fillStyle = ACCENT;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.a += p.speed * speedMul;
        p.r -= 0.0009 * (1 + inten);
        p.life -= 0.004 * (1 + inten);
        if (p.life <= 0 || p.r <= 0.05) {
          particles.splice(i, 1);
          continue;
        }
        const px = cx + Math.cos(p.a) * base * p.r;
        const py = cy + Math.sin(p.a) * base * p.r;
        ctx.globalAlpha = Math.max(0, p.life) * (0.4 + inten * 0.4);
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    if (reduced) {
      // draw a single static frame
      const rect = canvas.getBoundingClientRect();
      const base = Math.min(rect.width, rect.height);
      drawRing(rect.width / 2, rect.height / 2, base * 0.2, 0, 24, 0.3);
      drawRing(rect.width / 2, rect.height / 2, base * 0.3, 0.5, 36, 0.2);
      drawRing(rect.width / 2, rect.height / 2, base * 0.4, 1, 48, 0.14);
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
