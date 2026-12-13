import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '../navbar/Navbar';
import { Footer } from '../footer/Footer';
import { ScrollProgressBar } from '../animations/ScrollProgressBar';
import { useCinematicScroll } from '../../hooks/useCinematicScroll';
import { pageTransition } from '../animations/variants';

export function Layout({ children, showFooter = true, showNavbar = true }) {
  const scopeRef = useRef(null);
  useCinematicScroll(scopeRef);

  return (
    <div ref={scopeRef} className="flex min-h-screen flex-col bg-main text-main">
      <ScrollProgressBar />
      {showNavbar && <Navbar />}
      <motion.main
        variants={pageTransition}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex-1"
      >
        {children}
      </motion.main>
      {showFooter && <Footer />}
    </div>
  );
}
