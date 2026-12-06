import React, { useEffect, useRef } from 'react';

interface MeshNode {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  ampX: number;
  ampY: number;
  freqX: number;
  freqY: number;
  phaseX: number;
  phaseY: number;
  r: number;
}

/**
 * AmbientBackground
 * Matte carbon-black background with:
 * - Animated randomized neural/constellation node-graph mesh
 * - Subtle dot-matrix texture and soft radial depth
 * - Faint mathematical/AI annotations
 */
interface AmbientBackgroundProps {
  showWebAnimation?: boolean;
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({
  showWebAnimation = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!showWebAnimation) return;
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

    const nodeCount = width < 768 ? 20 : 36;
    const maxDist = width < 768 ? 120 : 155;

    const nodes: MeshNode[] = Array.from({ length: nodeCount }, () => {
      const baseX = Math.random() * width;
      const baseY = Math.random() * height;
      return {
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        ampX: 35 + Math.random() * 85,
        ampY: 25 + Math.random() * 65,
        freqX: 0.12 + Math.random() * 0.18,
        freqY: 0.12 + Math.random() * 0.18,
        phaseX: Math.random() * Math.PI * 2,
        phaseY: Math.random() * Math.PI * 2,
        r: 1.5 + Math.random() * 1.3,
      };
    });

    const startTime = performance.now();

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      const elapsed = (now - startTime) * 0.001;

      // Each node drifts independently in random organic 2D paths
      if (!prefersReducedMotion) {
        for (const n of nodes) {
          n.x = n.baseX + Math.sin(elapsed * n.freqX + n.phaseX) * n.ampX;
          n.y = n.baseY + Math.cos(elapsed * n.freqY + n.phaseY) * n.ampY;
        }
      }

      // Draw crisp silver connecting lines on black background
      ctx.lineWidth = 0.85;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.22;
            ctx.strokeStyle = `rgba(228, 228, 231, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const n of nodes) {
        ctx.fillStyle = 'rgba(244, 244, 245, 0.36)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());

    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [showWebAnimation]);

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 0% 0%, rgba(244, 244, 245, 0.16) 0%, rgba(161, 161, 170, 0.08) 18%, rgba(63, 63, 70, 0.04) 32%, transparent 48%), #08080A',
      }}
    >
      {/* Subtle Dot-Matrix Texture */}
      <div className="absolute inset-0 bg-tech-dots opacity-55" />

      {/* Fine Analog Grain */}
      <div className="absolute inset-0 bg-grain opacity-50" />

      {/* Soft Center Neutral Depth */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] sm:w-[950px] h-[520px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.035) 0%, rgba(255, 255, 255, 0.01) 55%, transparent 80%)',
        }}
      />

      {/* Animated Neural / Constellation Mesh Canvas */}
      {showWebAnimation && <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />}

      {/* Faint Floating Mathematical Annotations */}
      <div className="hidden md:block absolute inset-0 font-mono text-[11px] text-primary-dim/25 select-none">
        <span className="absolute top-[30%] left-[7%] animate-ambient-1">f(x) = Σ wᵢxᵢ</span>
        <span className="absolute bottom-[12%] left-[8%] animate-ambient-2">∑ f(x)</span>
        <span className="absolute top-[28%] right-[6%] animate-ambient-3">f(x)</span>
        <span className="absolute bottom-[18%] right-[9%] animate-ambient-1">p(x | z)</span>
      </div>
    </div>
  );
};
