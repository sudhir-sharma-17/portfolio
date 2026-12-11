import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  yOffset?: number;
  className?: string;
  margin?: string;
  once?: boolean;
}

/**
 * ScrollReveal
 * Continuous scroll-linked 3D depth reveal for section headers and containers.
 * Smoothly un-tilts, rises, and fades in sync with scroll position.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  yOffset = 26,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 98%', 'start 62%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  const opacity = useTransform(smoothProgress, [0, 1], [0.25, 1]);
  const y = useTransform(smoothProgress, [0, 1], [yOffset, 0]);
  const scale = useTransform(smoothProgress, [0, 1], [0.97, 1]);
  const rotateX = useTransform(smoothProgress, [0, 1], [5, 0]);

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{
        opacity,
        y,
        scale,
        rotateX,
        transformPerspective: 1000,
        transformOrigin: 'center bottom',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
