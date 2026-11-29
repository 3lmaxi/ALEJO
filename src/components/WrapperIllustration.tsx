import { motion } from 'framer-motion';
import type { WrapperType } from '../types/calendar';

interface WrapperIllustrationProps {
  wrapper: WrapperType;
  isOpen?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function WrapperIllustration({
  wrapper,
  isOpen = false,
  size = 'md',
}: WrapperIllustrationProps) {
  const dimensions =
    size === 'sm' ? 'w-20 h-20' : size === 'lg' ? 'w-52 h-52 sm:w-60 sm:h-60' : 'w-40 h-40';

  if (wrapper === 'giftbox') {
    return (
      <div className={`relative flex items-center justify-center ${dimensions}`} style={{ perspective: 800 }}>
        {/* Warm inner glow when opening */}
        <motion.div
          animate={{
            opacity: isOpen ? 1 : 0.25,
            scale: isOpen ? 1.35 : 0.85,
          }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-4 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255,228,150,0.85) 0%, rgba(231,200,115,0.2) 55%, transparent 75%)',
          }}
        />

        {/* Box Base */}
        <svg viewBox="0 0 200 200" className="relative z-10 h-full w-full overflow-visible drop-shadow-xl">
          <defs>
            <linearGradient id="boxRed" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D62839" />
              <stop offset="100%" stopColor="#8E0E1D" />
            </linearGradient>
            <linearGradient id="goldRibbon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5DE93" />
              <stop offset="50%" stopColor="#E7C873" />
              <stop offset="100%" stopColor="#B8872E" />
            </linearGradient>
          </defs>

          {/* Box body */}
          <rect x="40" y="84" width="120" height="84" rx="10" fill="url(#boxRed)" />
          {/* Inner dark cavity visible when lid opens */}
          <motion.rect
            x="45"
            y="84"
            width="110"
            height="14"
            rx="4"
            fill="#3B0610"
            animate={{ opacity: isOpen ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          />
          {/* Vertical gold ribbon on body */}
          <rect x="90" y="84" width="20" height="84" fill="url(#goldRibbon)" />
          {/* Subtle shadow under lid */}
          <rect x="40" y="84" width="120" height="8" fill="rgba(0,0,0,0.18)" />

          {/* Animated Lid + Bow */}
          <motion.g
            animate={
              isOpen
                ? { y: -42, x: -10, rotate: -18, scale: 1.03 }
                : { y: 0, x: 0, rotate: 0, scale: 1 }
            }
            transition={{ type: 'spring', stiffness: 150, damping: 16 }}
            style={{ originX: '40px', originY: '84px' }}
          >
            {/* Lid */}
            <rect x="34" y="64" width="132" height="24" rx="7" fill="#C41E32" stroke="#9B1122" strokeWidth="1" />
            <rect x="90" y="64" width="20" height="24" fill="url(#goldRibbon)" />

            {/* Sculpted Gold Bow */}
            <path
              d="M100 64 C82 40, 54 44, 62 60 C67 68, 88 66, 100 64 Z"
              fill="url(#goldRibbon)"
              stroke="#B8872E"
              strokeWidth="1"
            />
            <path
              d="M100 64 C118 40, 146 44, 138 60 C133 68, 112 66, 100 64 Z"
              fill="url(#goldRibbon)"
              stroke="#B8872E"
              strokeWidth="1"
            />
            <circle cx="100" cy="62" r="7.5" fill="#F5DE93" stroke="#B8872E" strokeWidth="1.2" />
          </motion.g>

          {/* Sparkles when open */}
          {isOpen && (
            <motion.g
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: [0, 1, 0.8], y: -26 }}
              transition={{ duration: 0.7 }}
            >
              <circle cx="72" cy="68" r="3" fill="#FFF4C2" />
              <circle cx="100" cy="52" r="4" fill="#FFE680" />
              <circle cx="128" cy="65" r="2.8" fill="#FFF4C2" />
            </motion.g>
          )}
        </svg>
      </div>
    );
  }

  if (wrapper === 'envelope') {
    return (
      <div className={`relative flex items-center justify-center ${dimensions}`} style={{ perspective: 800 }}>
        <motion.div
          animate={{ opacity: isOpen ? 0.95 : 0.2, scale: isOpen ? 1.3 : 0.9 }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none absolute inset-4 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255,228,150,0.7) 0%, transparent 70%)',
          }}
        />
        <svg viewBox="0 0 200 200" className="relative z-10 h-full w-full overflow-visible drop-shadow-xl">
          <defs>
            <linearGradient id="envPaper" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="100%" stopColor="#EFE4D6" />
            </linearGradient>
            <linearGradient id="waxSeal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C92235" />
              <stop offset="100%" stopColor="#7A0C1B" />
            </linearGradient>
          </defs>

          {/* Back interior */}
          <rect x="28" y="60" width="144" height="96" rx="10" fill="#590D1C" />

          {/* Inner letter peeking out when open */}
          <motion.g
            animate={isOpen ? { y: -28, opacity: 1 } : { y: 8, opacity: 0.4 }}
            transition={{ type: 'spring', stiffness: 160, damping: 18 }}
          >
            <rect x="42" y="66" width="116" height="72" rx="6" fill="#FAF5EE" stroke="#E7C873" strokeWidth="1.5" />
            <line x1="58" y1="84" x2="142" y2="84" stroke="#C6973F" strokeWidth="2" strokeLinecap="round" />
            <line x1="58" y1="96" x2="128" y2="96" stroke="#D8C7B8" strokeWidth="2" strokeLinecap="round" />
          </motion.g>

          {/* Envelope front folds */}
          <path d="M28 64 L100 116 L172 64 L172 156 L28 156 Z" fill="url(#envPaper)" stroke="#DFD2C3" strokeWidth="1.5" />
          <path d="M28 156 L82 106 M172 156 L118 106" stroke="#DFD2C3" strokeWidth="1.5" />

          {/* Top Flap */}
          <motion.g
            animate={isOpen ? { scaleY: -0.75, y: -4 } : { scaleY: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 140, damping: 16 }}
            style={{ originX: '100px', originY: '60px' }}
          >
            <path d="M28 60 L100 118 L172 60 Z" fill="#F8F1E7" stroke="#DFD2C3" strokeWidth="1.5" />
            {/* Wax Seal */}
            <circle cx="100" cy="108" r="15" fill="url(#waxSeal)" stroke="#E7C873" strokeWidth="1.5" />
            <path
              d="M100 114 C100 114 92 108 92 104 C92 101.5 94 99.5 96.5 99.5 C98.2 99.5 99.4 100.5 100 101.8 C100.6 100.5 101.8 99.5 103.5 99.5 C106 99.5 108 101.5 108 104 C108 108 100 114 100 114 Z"
              fill="#E7C873"
            />
          </motion.g>
        </svg>
      </div>
    );
  }

  // 'door' — Puerta con luz
  return (
    <div className={`relative flex items-center justify-center ${dimensions}`} style={{ perspective: 900 }}>
      <motion.div
        animate={{ opacity: isOpen ? 1 : 0.25, scale: isOpen ? 1.4 : 0.9 }}
        transition={{ duration: 0.6 }}
        className="pointer-events-none absolute inset-4 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(255,232,163,0.9) 0%, rgba(231,200,115,0.2) 60%, transparent 75%)',
        }}
      />
      <svg viewBox="0 0 200 200" className="relative z-10 h-full w-full overflow-visible drop-shadow-xl">
        <defs>
          <linearGradient id="doorGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF6D1" />
            <stop offset="100%" stopColor="#E7C873" />
          </linearGradient>
          <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8B1628" />
            <stop offset="100%" stopColor="#4A0916" />
          </linearGradient>
        </defs>

        {/* Outer Gold Frame */}
        <path
          d="M52 170 L52 72 A48 48 0 0 1 148 72 L148 170 Z"
          fill="#C6973F"
          stroke="#F5DE93"
          strokeWidth="2.5"
        />

        {/* Radiant interior when door swings open */}
        <path d="M58 166 L58 74 A42 42 0 0 1 142 74 L142 166 Z" fill="url(#doorGlow)" />

        {/* Swinging Door Panel */}
        <motion.g
          animate={isOpen ? { rotateY: -62 } : { rotateY: 0 }}
          transition={{ type: 'spring', stiffness: 130, damping: 16 }}
          style={{ originX: '58px', originY: '120px' }}
        >
          <path d="M58 166 L58 74 A42 42 0 0 1 142 74 L142 166 Z" fill="url(#doorWood)" stroke="#E7C873" strokeWidth="1.5" />
          {/* Decorative arch molding */}
          <path
            d="M68 156 L68 78 A32 32 0 0 1 132 78 L132 156 Z"
            fill="none"
            stroke="rgba(231,200,115,0.45)"
            strokeWidth="1.5"
          />
          {/* Small star */}
          <circle cx="100" cy="74" r="6" fill="#E7C873" />
          {/* Brass handle */}
          <circle cx="128" cy="118" r="4.5" fill="#F5DE93" />
        </motion.g>
      </svg>
    </div>
  );
}

