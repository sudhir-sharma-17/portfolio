import React, { useEffect, useRef } from 'react';

interface MeshNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

/**
 * AmbientBackground
 * Light slate-mist background with:
 * - Animated connected neural/constellation node-graph mesh
 * - Subtle dot-matrix texture and soft radial depth
 * - Faint mathematical/AI annotations
 */
export const AmbientBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const nodeCount = width < 768 ? 34 : 64;
    const maxDist = width < 768 ? 130 : 175;

    const nodes: MeshNode[] = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.4 + Math.random() * 1.4,
    }));

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Move nodes
      if (!prefersReducedMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;
        }
      }

      // Draw connecting lines
      ctx.lineWidth = 0.85;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.22;
            ctx.strokeStyle = `rgba(71, 85, 105, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const n of nodes) {
        ctx.fillStyle = 'rgba(51, 65, 85, 0.34)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 6% 6%, rgba(243, 229, 196, 0.72) 0%, rgba(244, 240, 230, 0.25) 18%, transparent 36%), radial-gradient(circle at 92% 92%, rgba(182, 224, 214, 0.68) 0%, rgba(188, 216, 238, 0.42) 18%, transparent 38%), linear-gradient(135deg, #F3EFE5 0%, #ECEFF2 38%, #ECEFF2 68%, #E0ECF0 100%)',
      }}
    >
      {/* Subtle Dot-Matrix Texture */}
      <div className="absolute inset-0 bg-tech-dots opacity-45" />

      {/* Fine Paper Grain */}
      <div className="absolute inset-0 bg-grain opacity-35" />

      {/* Top-Left Warm Yellowish-Cream Ambient Glow (compact corner spread) */}
      <div
        className="absolute -top-[10%] -left-[6%] w-[360px] sm:w-[460px] h-[320px] rounded-full blur-[90px] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(240, 217, 170, 0.45) 0%, rgba(245, 231, 200, 0.16) 45%, transparent 72%)',
        }}
      />

      {/* Bottom-Right Soft Light Blue & Green Mix Ambient Glow (compact corner spread) */}
      <div
        className="absolute -bottom-[10%] -right-[6%] w-[380px] sm:w-[480px] h-[340px] rounded-full blur-[90px] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 60% 60%, rgba(176, 220, 205, 0.45) 0%, rgba(182, 214, 238, 0.35) 45%, transparent 72%)',
        }}
      />

      {/* Soft Center Radial Highlight for Readability (behind mesh) */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] sm:w-[950px] h-[520px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.45) 0%, rgba(244, 247, 249, 0.18) 55%, transparent 80%)',
        }}
      />

      {/* Animated Neural / Constellation Mesh Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Faint Floating Mathematical Annotations */}
      <div className="hidden md:block absolute inset-0 font-mono text-[11px] text-primary-dim/30 select-none">
        <span className="absolute top-[30%] left-[7%] animate-ambient-1">f(x) = Σ wᵢxᵢ</span>
        <span className="absolute bottom-[12%] left-[8%] animate-ambient-2">∑ f(x)</span>
        <span className="absolute top-[28%] right-[6%] animate-ambient-3">f(x)</span>
        <span className="absolute bottom-[18%] right-[9%] animate-ambient-1">p(x | z)</span>
      </div>
    </div>
  );
};
