import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { sounds } from '../../utils/audio.js';
import { createPhantomChronoScene } from '../PocketWatchMenu/ChronoCharacter3D.js';
import { Clock } from 'lucide-react';
import './PersonaMascot.css';

const DIALOGUES = [
  'Press me to dive into the Chrono Pocket Watch!',
  'Take your time... open the Chrono Watch to check your Missions!',
  'Need focus, missions, or a break? Click the Chrono Watch!',
  'Looking cool! Click to zoom over my shoulder into the Chrono Menu!'
];

const PersonaMascot = ({
  recentEvent,
  onOpenPocketWatch,
  isCenteredStage = true,
  isHidden = false
}) => {
  const canvasMountRef = useRef(null);
  const hoveredRef = useRef(false);

  const [speech, setSpeech] = useState(DIALOGUES[0]);
  const [isAlertPulse, setIsAlertPulse] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // React to recent task events without Godzilla roar voice
  useEffect(() => {
    if (!recentEvent) return;

    if (recentEvent.type === 'TASK_COMPLETED') {
      setIsAlertPulse(true);
      setSpeech(`MISSION CLEARED! 「 ${recentEvent.title || 'TARGET'} 」 SECURED!`);
      const timer = setTimeout(() => setIsAlertPulse(false), 800);
      return () => clearTimeout(timer);
    } else if (recentEvent.type === 'ALL_DONE') {
      setIsAlertPulse(true);
      setSpeech('PALACE SECURED! ALL MISSIONS COMPLETE!');
      const timer = setTimeout(() => setIsAlertPulse(false), 1200);
      return () => clearTimeout(timer);
    } else if (recentEvent.type === 'ENERGY_REWARDED') {
      setSpeech(`CHRONO SYNC! ${recentEvent.title}`);
    }
  }, [recentEvent]);

  // Mount live animated 3D Black & White Persona Man holding the gear stopwatch
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 360;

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

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(120, Math.round(entry.contentRect.width));
        const h = Math.max(120, Math.round(entry.contentRect.height));
        chrono.camera.aspect = w / h;
        chrono.camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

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
      resizeObserver.disconnect();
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

  return (
    <div
      className={`persona-mascot-container ${isCenteredStage ? 'is-centered' : 'is-corner'} ${isHidden ? 'is-hidden' : ''}`}
    >
      {/* Live 3D Black & White Persona Man holding the Animated Gear Stopwatch */}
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
        title="Press Persona to zoom over shoulder into the Chrono Stopwatch!"
      >
        <div className="mascot-floor-glow" />
        <div className="mascot-3d-canvas-host" ref={canvasMountRef} />

        {/* Floating Animated Watch Callout Tag */}
        <div className="mascot-action-pill">
          <Clock size={12} className="mascot-pill-spin" />
          <span>{isCenteredStage ? 'PRESS CHRONO WATCH' : 'CHRONO WATCH'}</span>
        </div>
      </motion.div>

      {/* Dynamic Comic Speech Bubble & Action Prompt */}
      <motion.div
        className="persona-speech-bubble"
        onClick={handleMascotClick}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        title="Click to dive into the Chrono Stopwatch!"
      >
        <span className="speech-sender">PHANTOM CHRONO // CLICK TO DIVE</span>
        <p className={`speech-text ${isAlertPulse ? 'roar-highlight' : ''}`}>
          {speech}
        </p>
      </motion.div>
    </div>
  );
};

export default PersonaMascot;
