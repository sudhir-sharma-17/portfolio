import React from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';

/**
 * ScrollProgress
 * Sleek fixed top hairline bar that smoothly tracks page scroll progress.
 */
export const ScrollProgress: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] z-[70] origin-left pointer-events-none bg-gradient-to-r from-zinc-500 via-white to-zinc-300 shadow-[0_0_10px_rgba(255,255,255,0.45)]"
    />
  );
};
