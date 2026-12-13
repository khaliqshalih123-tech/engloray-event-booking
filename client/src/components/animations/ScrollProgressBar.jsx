import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Glowing Electric Blue -> Vivid Purple scroll progress indicator
 * driven smoothly by Framer Motion useScroll + useSpring.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0% 50%' }}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] shadow-[0_0_12px_rgba(0,212,255,0.75)]"
    />
  );
}
