import { useRef, useState } from 'react';
import { motion } from 'framer-motion';

export function GlowButton({
  children,
  variant = 'primary',
  className = '',
  icon: Icon,
  iconPosition = 'right',
  ...props
}) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!ref.current || window.innerWidth < 768) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const baseStyles =
    'group relative inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary: 'btn-neon-gradient px-6 py-3 text-sm sm:text-base',
    secondary:
      'border border-[var(--border-glow)] bg-surface text-main hover:bg-[#3B82F6]/15 hover:border-[#00D4FF] hover:shadow-[0_0_18px_rgba(0,212,255,0.28)] px-6 py-3 text-sm sm:text-base',
    ghost:
      'text-secondary hover:text-accent hover:bg-[#3B82F6]/10 px-4 py-2 text-sm',
  };

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.4 }}
      whileTap={{ scale: 0.96 }}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {Icon && iconPosition === 'left' && (
        <Icon className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
      )}
      <span>{children}</span>
      {Icon && iconPosition === 'right' && (
        <Icon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      )}
    </motion.button>
  );
}
