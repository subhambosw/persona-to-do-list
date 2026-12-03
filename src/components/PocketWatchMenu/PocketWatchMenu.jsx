import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { sounds } from '../../utils/audio.js';
import { createPhantomChronoScene } from './ChronoCharacter3D.js';
import { X, Clock, ShieldAlert, Gamepad2, Radio, Users, Flame, CheckSquare } from 'lucide-react';
import './PocketWatchMenu.css';

const MENU_ITEMS = [
  {
    id: 'tasks',
    label: 'TASKS',
    sub: 'DAILY MISSIONS // TO-DO',
    icon: CheckSquare,
    angle: -40,
    offsetY: -175,
    offsetX: -52,
    pointerAngle: -44
  },
  {
    id: 'infiltrate',
    label: 'INFILTRATE',
    sub: 'PALACE POMODORO',
    icon: ShieldAlert,
    angle: -23,
    offsetY: -108,
    offsetX: -12,
    pointerAngle: -25
  },
  {
    id: 'boredom',
    label: 'BOREDOM',
    sub: 'SHIN DINO RUNNER',
    icon: Gamepad2,
    angle: -7,
    offsetY: -44,
    offsetX: 12,
    pointerAngle: -8
  },
  {
    id: 'radio',
    label: 'LO-FI RADIO',
    sub: 'BENEATH THE MASK',
    icon: Radio,
    angle: 4,
    offsetY: 28,
    offsetX: 20,
    pointerAngle: 4
  },
  {
    id: 'confidants',
    label: 'CONFIDANTS',
    sub: 'PHANTOM ALLIES',
    icon: Users,
    angle: 22,
    offsetY: 98,
    offsetX: 20,
    pointerAngle: 22
  },
  {
    id: 'evolution',
    label: 'EVOLUTION',
    sub: 'GODZILLA STREAK',
    icon: Flame,
    angle: 36,
    offsetY: 162,
    offsetX: -10,
    pointerAngle: 39
  }
];

/**
 * Renders individual jagged Persona 5 ransom-note letter tiles
 */
const RansomWord = ({ word, isHovered }) => {
  return (
    <span className={`ransom-word ${isHovered ? 'is-hovered' : ''}`}>
      {word.split('').map((char, idx) => {
        if (char === ' ') {
          return <span key={idx} className="ransom-space" />;
        }
        const isInverted = idx % 3 === 1 || (idx === word.length - 1 && word.length > 5);
        const rot = ((idx * 7) % 9) - 4;
        const shiftY = ((idx * 5) % 5) - 2;
        return (
          <span
            key={idx}
            className={`ransom-letter ${isInverted ? 'tile-dark' : 'tile-light'}`}
            style={{
              '--letter-rot': `${rot}deg`,
              '--letter-y': `${shiftY}px`
            }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
};

const PocketWatchMenu = ({
  isOpen,
  onClose,
  onOpenTasks,
  onOpenPomodoro,
  onOpenBoredom,
  onToggleRadio,
  onOpenConfidants,
  onOpenEvolution
}) => {
  const mountRef = useRef(null);
  const rendererRef = useRef(null);
  const chronoRef = useRef(null);

  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const closingTimerRef = useRef(null);

  const [hoveredId, setHoveredId] = useState('radio');
  const [menuVisible, setMenuVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Pre-warm Three.js WebGL context once on mount so opening the watch has ZERO shader lag!
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const chrono = createPhantomChronoScene();
    chrono.camera.aspect = width / height;
    chrono.camera.updateProjectionMatrix();

    // Render 1 warmup frame immediately
    chrono.update(0, 0, 0, 0);
    renderer.render(chrono.scene, chrono.camera);

    rendererRef.current = renderer;
    chronoRef.current = chrono;

    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !chronoRef.current) return;
      const w = mountRef.current.clientWidth || window.innerWidth;
      const h = mountRef.current.clientHeight || window.innerHeight;
      chronoRef.current.camera.aspect = w / h;
      chronoRef.current.camera.updateProjectionMatrix();
      rendererRef.current.setSize(w, h, false);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      chrono.dispose();
      renderer.dispose();
      rendererRef.current = null;
      chronoRef.current = null;
    };
  }, []);

  // Run RAF animation loop strictly when menu is open or animating close
  useEffect(() => {
    if (!isOpen && !isExiting) return;

    const handleMouseMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      const diff = targetProgressRef.current - progressRef.current;
      progressRef.current += diff * Math.min(1, dt * 10.0);

      if (chronoRef.current && rendererRef.current) {
        chronoRef.current.update(elapsed, progressRef.current, mouseRef.current.x, mouseRef.current.y);
        rendererRef.current.render(chronoRef.current.scene, chronoRef.current.camera);
      }
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isOpen, isExiting]);

  useEffect(() => {
    if (isOpen) {
      setIsExiting(false);
      progressRef.current = 0;
      targetProgressRef.current = 1;
      sounds.playSlash();
      const clickTimer = setTimeout(() => sounds.playClick(), 160);
      const showTimer = setTimeout(() => setMenuVisible(true), 220);
      return () => {
        clearTimeout(clickTimer);
        clearTimeout(showTimer);
      };
    } else {
      setMenuVisible(false);
      progressRef.current = 0;
      targetProgressRef.current = 0;
    }
  }, [isOpen]);

  const handleCloseSequence = useCallback(
    (callbackAfterClose) => {
      if (isExiting) return;
      setIsExiting(true);
      setMenuVisible(false);
      targetProgressRef.current = 0;
      sounds.playClick();

      if (closingTimerRef.current) clearTimeout(closingTimerRef.current);
      closingTimerRef.current = setTimeout(() => {
        sounds.playSlash();
        setIsExiting(false);
        onClose();
        if (callbackAfterClose) {
          setTimeout(() => callbackAfterClose(), 40);
        }
      }, 380);
    },
    [isExiting, onClose]
  );

  useEffect(() => {
    return () => {
      if (closingTimerRef.current) clearTimeout(closingTimerRef.current);
    };
  }, []);

  const triggerAction = useCallback(
    (id) => {
      const actionMap = {
        tasks: onOpenTasks,
        infiltrate: onOpenPomodoro,
        boredom: onOpenBoredom,
        radio: onToggleRadio,
        confidants: onOpenConfidants,
        evolution: onOpenEvolution
      };
      handleCloseSequence(actionMap[id]);
    },
    [
      handleCloseSequence,
      onOpenTasks,
      onOpenPomodoro,
      onOpenBoredom,
      onToggleRadio,
      onOpenConfidants,
      onOpenEvolution
    ]
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCloseSequence();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const curIdx = MENU_ITEMS.findIndex((m) => m.id === hoveredId);
        const dir = e.key === 'ArrowDown' ? 1 : -1;
        const nextIdx = (curIdx + dir + MENU_ITEMS.length) % MENU_ITEMS.length;
        sounds.playClick();
        setHoveredId(MENU_ITEMS[nextIdx].id);
      } else if (e.key === 'Enter' && menuVisible) {
        const active = MENU_ITEMS.find((m) => m.id === hoveredId);
        if (active) triggerAction(active.id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, hoveredId, menuVisible, handleCloseSequence, triggerAction]);

  const activeItem = MENU_ITEMS.find((m) => m.id === hoveredId) || MENU_ITEMS[3];
  const isActiveView = isOpen || isExiting;

  return (
    <div
      className={`chrono-dive-overlay ${isActiveView ? 'is-visible' : 'is-dormant'} ${isExiting ? 'is-exiting' : ''}`}
      aria-hidden={!isActiveView}
    >
      {/* 1. Full Crimson Halftone + Prominent Clock & Spiral Motifs */}
      <div className="crimson-halftone-wipe">
        <div className="crimson-halftone-dots" />
        <svg className="crimson-swirl-motifs" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <g transform="translate(540, 175) rotate(-14)">
            <circle cx="0" cy="0" r="122" fill="rgba(42, 0, 8, 0.34)" />
            <path d="M0 0 L0 -75 M0 0 L58 24" stroke="rgba(22, 0, 4, 0.52)" strokeWidth="16" strokeLinecap="round" />
          </g>
          <g transform="translate(880, 405) rotate(22)">
            <circle cx="0" cy="0" r="56" fill="rgba(42, 0, 8, 0.30)" />
            <path d="M0 0 L0 -34 M0 0 L26 14" stroke="rgba(22, 0, 4, 0.48)" strokeWidth="10" strokeLinecap="round" />
          </g>
          <path
            d="M1280 265 C1312 232, 1368 265, 1344 322 C1318 384, 1222 368, 1210 292 C1196 198, 1315 148, 1404 208 C1482 260, 1470 398, 1375 442"
            fill="none"
            stroke="rgba(36, 0, 7, 0.36)"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="M1070 675 C1098 646, 1142 668, 1126 712 C1104 762, 1026 750, 1018 690 C1006 614, 1102 574, 1172 622"
            fill="none"
            stroke="rgba(36, 0, 7, 0.32)"
            strokeWidth="18"
            strokeLinecap="round"
          />
        </svg>
        <div className="crimson-radial-vignette" />
      </div>

      {/* 2. Pre-warmed Fullscreen 3D Canvas */}
      <div className="chrono-3d-canvas-mount" ref={mountRef} />

      {/* 3. White Pointer Ray shooting from Gear Watch Rim -> Active Option */}
      <AnimatePresence>
        {isOpen && menuVisible && !isExiting && (
          <motion.div
            className="watch-pointer-ray-anchor"
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{
              opacity: 1,
              scaleX: 1,
              rotate: activeItem.pointerAngle
            }}
            exit={{ opacity: 0, scaleX: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          >
            <div className="watch-pointer-line" />
            <div className="watch-pointer-tip" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Persona 5 Exploding Radial Ransom-Note Menu Arc */}
      <AnimatePresence>
        {isOpen && menuVisible && !isExiting && (
          <div className="chrono-ransom-menu-fan">
            {MENU_ITEMS.map((item, index) => {
              const Icon = item.icon;
              const isHovered = hoveredId === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  className={`ransom-menu-btn ${isHovered ? 'active' : ''}`}
                  style={{ '--base-rot': `${item.angle}deg` }}
                  initial={{
                    opacity: 0,
                    x: -80,
                    y: item.offsetY * 0.45,
                    scale: 0.35,
                    rotate: item.angle
                  }}
                  animate={{
                    opacity: 1,
                    x: item.offsetX,
                    y: item.offsetY,
                    scale: isHovered ? 1.1 : 1,
                    rotate: item.angle
                  }}
                  exit={{ opacity: 0, x: -60, scale: 0.4 }}
                  transition={{
                    type: 'spring',
                    stiffness: 440,
                    damping: 24,
                    delay: index * 0.025
                  }}
                  onMouseEnter={() => {
                    if (hoveredId !== item.id) {
                      sounds.playClick();
                      setHoveredId(item.id);
                    }
                  }}
                  onFocus={() => {
                    if (hoveredId !== item.id) {
                      setHoveredId(item.id);
                    }
                  }}
                  onClick={() => triggerAction(item.id)}
                  title={`${item.label} — ${item.sub}`}
                >
                  <RansomWord word={item.label} isHovered={isHovered} />
                  <span className="ransom-sub-pill">
                    <Icon size={11} />
                    <span>{item.sub}</span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* 5. Top HUD Controls & Escape */}
      {isActiveView && (
        <div className="chrono-dive-hud-bar">
          <div className="chrono-hud-tag">
            <Clock size={14} />
            <span>CHRONO MENU // PERSONA</span>
          </div>

          <button
            type="button"
            className="chrono-hud-exit"
            onClick={() => handleCloseSequence()}
            title="Close Pocket Watch (ESC)"
          >
            <X size={16} />
            <span>BACK [ESC]</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default PocketWatchMenu;
