import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { sounds } from '../../utils/audio.js';
import { createPhantomChronoScene } from '../PocketWatchMenu/ChronoCharacter3D.js';
import { Clock, Volume2 } from 'lucide-react';
import './PersonaMascot.css';

const DIALOGUES = [
  'Press me to dive into the Chrono Pocket Watch!',
  'Take your time... or the atomic blast hits Tokyo!',
  'Need focus or a break? Open the Gear Watch!',
  'Click me to zoom over my shoulder into the Chrono Menu!'
];

const PersonaMascot = ({ recentEvent, onTriggerRoar, onOpenPocketWatch }) => {
  const canvasMountRef = useRef(null);
  const hoveredRef = useRef(false);

  const [speech, setSpeech] = useState(DIALOGUES[0]);
  const [isRoaring, setIsRoaring] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // React to recent task events (task completed / finished)
  useEffect(() => {
    if (!recentEvent) return;

    if (recentEvent.type === 'TASK_COMPLETED') {
      setIsRoaring(true);
      setSpeech(`TARGET ELIMINATED! 「 ${recentEvent.title || 'MISSION'} 」 DOWN!`);
      const timer = setTimeout(() => setIsRoaring(false), 800);
      return () => clearTimeout(timer);
    } else if (recentEvent.type === 'ALL_DONE') {
      setIsRoaring(true);
      setSpeech('PALACE SECURED! MAXIMUM ATOMIC POWER REACHED!');
      const timer = setTimeout(() => setIsRoaring(false), 1200);
      return () => clearTimeout(timer);
    } else if (recentEvent.type === 'ENERGY_REWARDED') {
      setSpeech(`CHRONO SYNC! ${recentEvent.title}`);
    }
  }, [recentEvent]);

  // Mount live animated 3D Character holding the gear stopwatch in idle state
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const width = container.clientWidth || 220;
    const height = container.clientHeight || 260;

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

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = (now - startTime) / 1000;
      chrono.updateIdleWidget(elapsed, hoveredRef.current);
      renderer.render(chrono.scene, chrono.camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      chrono.dispose();
      renderer.dispose();
    };
  }, []);

  const handleMascotClick = () => {
    sounds.playClick();
    if (onOpenPocketWatch) {
      onOpenPocketWatch();
    }
  };

  const handleTriggerRoarClick = (e) => {
    e.stopPropagation();
    sounds.playGodzillaRoar();
    setIsRoaring(true);
    setSpeech('SKREEEE-OOOONK!! CHECK THE CHRONO WATCH!');
    if (onTriggerRoar) onTriggerRoar();
    setTimeout(() => setIsRoaring(false), 900);
  };

  return (
    <>
      {/* Visual Comic Roar Burst when Roaring */}
      <AnimatePresence>
        {isRoaring && (
          <motion.div
            className="roar-comic-burst"
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
          >
            SKREEEE-OOOONK!! ⚡
          </motion.div>
        )}
      </AnimatePresence>

      <div className="persona-mascot-container">
        {/* Live 3D Cel-Shaded Character holding the Animated Gear Stopwatch */}
        <motion.div
          className={`persona-3d-stage ${isHovered ? 'is-hovered' : ''}`}
          onClick={handleMascotClick}
          onMouseEnter={() => {
            hoveredRef.current = true;
            setIsHovered(true);
            sounds.playClick();
          }}
          onMouseLeave={() => {
            hoveredRef.current = false;
            setIsHovered(false);
          }}
          whileTap={{ scale: 0.94 }}
          title="Press character to zoom over shoulder into the Chrono Stopwatch!"
        >
          {/* Neon radial shadow pedestal behind 3D character */}
          <div className="mascot-floor-glow" />

          {/* Live WebGL 3D Character & Ticking Watch */}
          <div className="mascot-3d-canvas-host" ref={canvasMountRef} />

          {/* Floating Animated Watch Callout Tag */}
          <div className="mascot-action-pill">
            <Clock size={12} className="mascot-pill-spin" />
            <span>CHRONO WATCH</span>
          </div>

          {/* Optional Roar Trigger Button */}
          <button
            type="button"
            className="mascot-roar-btn"
            onClick={handleTriggerRoarClick}
            title="Unleash Shin Godzilla Roar"
          >
            <Volume2 size={12} />
          </button>
        </motion.div>

        {/* Dynamic Comic Speech Bubble & Action Prompt */}
        <motion.div
          className="persona-speech-bubble"
          onClick={handleMascotClick}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          title="Click to dive into the Chrono Stopwatch!"
        >
          <span className="speech-sender">PHANTOM CHRONO // CLICK CHARACTER</span>
          <p className={`speech-text ${isRoaring ? 'roar-highlight' : ''}`}>
            {speech}
          </p>
        </motion.div>
      </div>
    </>
  );
};

export default PersonaMascot;
