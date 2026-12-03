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
    angle: -20,
    offsetY: -148,
    offsetX: -12,
    pointerAngle: -32
  },
  {
    id: 'infiltrate',
    label: 'INFILTRATE',
    sub: 'PALACE POMODORO',
    icon: ShieldAlert,
    angle: -11,
    offsetY: -86,
    offsetX: 12,
    pointerAngle: -16
  },
  {
    id: 'boredom',
    label: 'BOREDOM',
    sub: 'SHIN DINO RUNNER',
    icon: Gamepad2,
    angle: -2,
    offsetY: -18,
    offsetX: 28,
    pointerAngle: -2
  },
  {
    id: 'radio',
    label: 'LO-FI RADIO',
    sub: 'BENEATH THE MASK',
    icon: Radio,
    angle: 8,
    offsetY: 50,
    offsetX: 20,
    pointerAngle: 14
  },
  {
    id: 'confidants',
    label: 'CONFIDANTS',
    sub: 'PHANTOM ALLIES',
    icon: Users,
    angle: 17,
    offsetY: 118,
    offsetX: 2,
    pointerAngle: 28
  },
  {
    id: 'evolution',
    label: 'EVOLUTION',
    sub: 'GODZILLA STREAK',
    icon: Flame,
    angle: 26,
    offsetY: 184,
    offsetX: -18,
    pointerAngle: 41
  }
];

/**
 * Renders individual jagged Persona 5 ransom-note letter tiles (like STATUS / UPGRADES / MUSIC)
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
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const closingTimerRef = useRef(null);

  const [hoveredId, setHoveredId] = useState('tasks');
  const [menuVisible, setMenuVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsExiting(false);
      targetProgressRef.current = 1;
      sounds.playSlash();
      const clickTimer = setTimeout(() => sounds.playClick(), 180);
      const showTimer = setTimeout(() => setMenuVisible(true), 240);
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
        onClose();
        if (callbackAfterClose) {
          setTimeout(() => callbackAfterClose(), 40);
        }
      }, 420);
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

  useEffect(() => {
    if (!isOpen || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const chrono = createPhantomChronoScene();
    chrono.camera.aspect = width / height;
    chrono.camera.updateProjectionMatrix();

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth || window.innerWidth;
      const h = mountRef.current.clientHeight || window.innerHeight;
      chrono.camera.aspect = w / h;
      chrono.camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const handleMouseMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      const diff = targetProgressRef.current - progressRef.current;
      progressRef.current += diff * Math.min(1, dt * 8.5);

      chrono.update(elapsed, progressRef.current, mouseRef.current.x, mouseRef.current.y);
      renderer.render(chrono.scene, chrono.camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      chrono.dispose();
      renderer.dispose();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const activeItem = MENU_ITEMS.find((m) => m.id === hoveredId) || MENU_ITEMS[0];

  return (
    <div className={`chrono-dive-overlay ${isExiting ? 'is-exiting' : ''}`}>
      {/* 1. Diagonal Crimson Halftone + Swirling Clock Motif Wipe (GPU CSS Keyframe Curtain) */}
      <div className={`crimson-halftone-wipe ${isExiting ? 'is-exiting' : 'is-entering'}`}>
        <div className="crimson-halftone-dots" />
        <svg className="crimson-swirl-motifs" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <g className="motif-clock" transform="translate(520, 170) rotate(-14)">
            <circle cx="0" cy="0" r="110" fill="rgba(45, 0, 8, 0.25)" />
            <path d="M0 0 L0 -65 M0 0 L50 22" stroke="rgba(45, 0, 8, 0.42)" strokeWidth="14" strokeLinecap="round" />
          </g>
          <g className="motif-clock-small" transform="translate(860, 420) rotate(22)">
            <circle cx="0" cy="0" r="54" fill="rgba(45, 0, 8, 0.22)" />
            <path d="M0 0 L0 -32 M0 0 L24 14" stroke="rgba(45, 0, 8, 0.38)" strokeWidth="8" strokeLinecap="round" />
          </g>
          <path
            d="M1260 280 C1290 250, 1340 280, 1320 330 C1295 385, 1210 370, 1200 300 C1188 215, 1295 170, 1375 225 C1445 272, 1435 395, 1350 435"
            fill="none"
            stroke="rgba(40, 0, 8, 0.28)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M1060 660 C1085 635, 1125 655, 1110 695 C1090 740, 1020 730, 1012 675 C1002 605, 1090 570, 1155 612"
            fill="none"
            stroke="rgba(40, 0, 8, 0.26)"
            strokeWidth="14"
            strokeLinecap="round"
          />
        </svg>
        <div className="crimson-radial-vignette" />
      </div>

      {/* 2. Real-Time 3D Cel-Shaded Over-The-Shoulder Character & Hinged Gear Watch */}
      <div className="chrono-3d-canvas-mount" ref={mountRef} />

      {/* 3. Dynamic Pointer Line shooting out from right side of Gear Watch -> hovered menu word */}
      <AnimatePresence>
        {menuVisible && !isExiting && (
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

      {/* 4. Persona 5 Staggered Ransom-Note Cutout Menu Fan */}
      <AnimatePresence>
        {menuVisible && !isExiting && (
          <div className="chrono-ransom-menu-fan">
            {MENU_ITEMS.map((item, index) => {
              const Icon = item.icon;
              const isHovered = hoveredId === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  className={`ransom-menu-btn ${isHovered ? 'active' : ''}`}
                  style={{
                    '--base-rot': `${item.angle}deg`
                  }}
                  initial={{
                    opacity: 0,
                    x: -70,
                    y: item.offsetY,
                    scale: 0.55,
                    rotate: item.angle
                  }}
                  animate={{
                    opacity: 1,
                    x: item.offsetX,
                    y: item.offsetY,
                    scale: isHovered ? 1.08 : 1,
                    rotate: item.angle
                  }}
                  exit={{ opacity: 0, x: -50, scale: 0.6 }}
                  transition={{
                    type: 'spring',
                    stiffness: 420,
                    damping: 24,
                    delay: index * 0.035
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
      <div className="chrono-dive-hud-bar">
        <div className="chrono-hud-tag">
          <Clock size={14} />
          <span>CHRONO MENU // P5 × SHIN GODZILLA</span>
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
    </div>
  );
};

export default PocketWatchMenu;
