import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

interface ScrollDepthProps {
  children: React.ReactNode;
  className?: string;
  yOffset?: number;
  tiltDeg?: number;
  minScale?: number;
  minOpacity?: number;
}

/**
 * ScrollDepth
 * Continuous scroll-linked 3D depth wrapper: elements gently un-tilt,
 * rise, and scale into place in real time as they scroll into view.
 */
export const ScrollDepth: React.FC<ScrollDepthProps> = ({
  children,
  className = '',
  yOffset = 30,
  tiltDeg = 6,
  minScale = 0.95,
  minOpacity = 0.35,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 98%', 'start 58%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  const opacity = useTransform(smoothProgress, [0, 1], [minOpacity, 1]);
  const y = useTransform(smoothProgress, [0, 1], [yOffset, 0]);
  const scale = useTransform(smoothProgress, [0, 1], [minScale, 1]);
  const rotateX = useTransform(smoothProgress, [0, 1], [tiltDeg, 0]);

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
