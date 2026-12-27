"use client";

import React, { useEffect, useRef } from "react";

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

const RIBBON_TOP =
  "OPTIMISTIC DEMOCRACY  ·  VALIDATOR EQUIVALENCE  ·  WEIGHTED RUBRIC  ·  STUDIONET 61999  ·  AUTONOMOUS ADJUDICATION  ·  ";
const RIBBON_BOTTOM =
  "DETERMINISTIC VERDICTS  ·  CUSTOM VALIDATOR TOLERANCE  ·  VERIFIED APPEALS  ·  PUBLIC DELIVERABLES  ·  GENLAYER INTELLIGENT CONTRACT  ·  ";

export function LiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const nodeCount = Math.min(44, Math.max(24, Math.floor(width / 34)));
    const nodes: NodePoint[] = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.36,
      r: 1.2 + Math.random() * 1.4,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }

      const maxDist = 175;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.16;
            ctx.strokeStyle =
              (i + j) % 5 === 0
                ? `rgba(30, 158, 110, ${(alpha * 1.35).toFixed(3)})`
                : `rgba(245, 245, 242, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.fillStyle =
          i % 4 === 0 ? "rgba(77, 201, 154, 0.42)" : "rgba(245, 245, 242, 0.28)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = window.requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="ambient-sweep absolute -left-24 -top-24 h-[520px] w-[520px] rounded-full bg-[#1E9E6E]/10 blur-[140px]" />
      <div className="ambient-sweep absolute right-0 top-1/3 h-[440px] w-[440px] rounded-full bg-[#F5F5F2]/[0.045] blur-[140px]" />

      <canvas ref={canvasRef} className="absolute inset-0 opacity-90" />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-20 select-none overflow-hidden opacity-[0.085]"
      >
        <div className="marquee-track-left font-display text-[54px] font-bold tracking-[0.08em] text-[#F5F5F2] sm:text-[76px]">
          <span className="whitespace-nowrap pr-8">{RIBBON_TOP}</span>
          <span className="whitespace-nowrap pr-8">{RIBBON_TOP}</span>
        </div>
        <div className="marquee-track-right mt-2 font-display text-[44px] font-semibold tracking-[0.1em] text-[#F5F5F2] sm:text-[62px]">
          <span className="whitespace-nowrap pr-8">{RIBBON_BOTTOM}</span>
          <span className="whitespace-nowrap pr-8">{RIBBON_BOTTOM}</span>
        </div>
      </div>
    </div>
  );
}
