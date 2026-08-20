"use client";

import { useEffect, useRef } from "react";

type Card = {
  x: number;
  y: number;
  vx: number;
  wobble: number;
  wobbleSpeed: number;
  color: string;
  w: number;
  h: number;
};

const RAIL_COUNT = 3;

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  // Fallback for engines without roundRect (older browsers).
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The hero's backdrop — small index-card silhouettes drifting left to
 *  right across faint conveyor rails, tinted with the site's own outcome
 *  palette (stamp / clearance / redline / manila-line). A literal read of
 *  "candidates moving through a pipeline" rather than a generic decorative
 *  background — reuses the exact CSS tokens defined in globals.css so it
 *  never drifts out of sync with the rest of the palette. */
export default function PipelineField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rootStyles = getComputedStyle(document.documentElement);
    const colors = ["--stamp", "--clearance", "--redline", "--manila-line"].map(
      (token) => rootStyles.getPropertyValue(token).trim() || "#b8862b"
    );

    let cards: Card[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    const mouse = { x: -9999, y: -9999 };

    function spawn(x: number): Card {
      const w = 24 + Math.random() * 12;
      return {
        x,
        y: Math.random() * height,
        vx: 0.1 + Math.random() * 0.14,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.004 + Math.random() * 0.004,
        color: colors[Math.floor(Math.random() * colors.length)],
        w,
        h: w * 0.66,
      };
    }

    function resize() {
      const parent = canvas!.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(10, Math.min(Math.round((width * height) / 26000), 22));
      cards = Array.from({ length: count }, () => spawn(Math.random() * width));
    }

    function onMove(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }
    function onLeave() {
      mouse.x = -9999;
      mouse.y = -9999;
    }

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);

    let raf = 0;
    function frame() {
      ctx!.clearRect(0, 0, width, height);

      // Faint conveyor rails the cards drift along.
      ctx!.strokeStyle = "rgba(20, 24, 28, 0.05)";
      ctx!.lineWidth = 1;
      ctx!.setLineDash([2, 10]);
      for (let i = 1; i <= RAIL_COUNT; i++) {
        const y = (height / (RAIL_COUNT + 1)) * i;
        ctx!.beginPath();
        ctx!.moveTo(0, y);
        ctx!.lineTo(width, y);
        ctx!.stroke();
      }
      ctx!.setLineDash([]);

      for (const c of cards) {
        c.x += c.vx;
        c.wobble += c.wobbleSpeed;
        c.y += Math.sin(c.wobble) * 0.15;

        const dx = c.x - mouse.x;
        const dy = c.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 70) {
          const force = ((70 - dist) / 70) * 0.6;
          c.y += (dy / dist) * force;
        }

        if (c.x - c.w > width) {
          c.x = -c.w;
          c.y = Math.random() * height;
        }

        ctx!.save();
        ctx!.globalAlpha = 0.16;
        ctx!.fillStyle = c.color;
        ctx!.shadowColor = c.color;
        ctx!.shadowBlur = 5;
        roundedRectPath(ctx!, c.x, c.y, c.w, c.h, 3);
        ctx!.fill();
        ctx!.shadowBlur = 0;

        ctx!.globalAlpha = 0.3;
        ctx!.strokeStyle = c.color;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(c.x + 5, c.y + c.h * 0.42);
        ctx!.lineTo(c.x + c.w - 5, c.y + c.h * 0.42);
        ctx!.moveTo(c.x + 5, c.y + c.h * 0.68);
        ctx!.lineTo(c.x + c.w - 9, c.y + c.h * 0.68);
        ctx!.stroke();
        ctx!.restore();
      }

      raf = requestAnimationFrame(frame);
    }

    if (reduceMotion) {
      frame();
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-auto absolute inset-0 -z-10"
    />
  );
}
