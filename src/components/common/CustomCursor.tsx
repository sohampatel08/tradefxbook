'use client';

import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import styles from './CustomCursor.module.css';

export default function CustomCursor() {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Position motion values
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Smooth spring physics for the trailing outer ring
  const springConfig = { damping: 30, stiffness: 220, mass: 0.8 };
  const outerX = useSpring(mouseX, springConfig);
  const outerY = useSpring(mouseY, springConfig);

  // Progressive spring configurations for the trailing stardust tail (snake effect)
  const trailX = [
    useSpring(mouseX, { damping: 18, stiffness: 350 }),
    useSpring(mouseX, { damping: 22, stiffness: 280 }),
    useSpring(mouseX, { damping: 26, stiffness: 220 }),
    useSpring(mouseX, { damping: 30, stiffness: 170 }),
    useSpring(mouseX, { damping: 34, stiffness: 130 }),
    useSpring(mouseX, { damping: 38, stiffness: 100 }),
  ];

  const trailY = [
    useSpring(mouseY, { damping: 18, stiffness: 350 }),
    useSpring(mouseY, { damping: 22, stiffness: 280 }),
    useSpring(mouseY, { damping: 26, stiffness: 220 }),
    useSpring(mouseY, { damping: 30, stiffness: 170 }),
    useSpring(mouseY, { damping: 34, stiffness: 130 }),
    useSpring(mouseY, { damping: 38, stiffness: 100 }),
  ];

  useEffect(() => {
    // Check if device supports touch
    const touchCheck = window.matchMedia('(pointer: coarse)').matches;
    if (touchCheck) {
      setIsTouchDevice(true);
      return;
    }

    const moveCursor = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    // Watch for hovered interactive elements
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'A' ||
          target.tagName === 'BUTTON' ||
          target.closest('a') ||
          target.closest('button') ||
          target.closest('[role="button"]') ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          window.getComputedStyle(target).cursor === 'pointer')
      ) {
        setIsHovered(true);
      } else {
        setIsHovered(false);
      }
    };

    window.addEventListener('mousemove', moveCursor);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [mouseX, mouseY, isVisible]);

  if (isTouchDevice || !isVisible) return null;

  return (
    <>
      {/* Trailing stardust tail dots */}
      {trailX.map((xVal, index) => {
        // Dot sizes: 10px, 8.5px, 7px, 5.5px, 4px, 2.5px
        const size = 10 - index * 1.5;
        // Fade opacity: 0.35 down to 0.05
        const opacity = 0.35 - index * 0.05;
        // Color transition: first 3 are violet-toned, remaining are emerald-toned
        const colorClass = index < 3 ? styles.trailViolet : styles.trailEmerald;

        return (
          <motion.div
            key={index}
            className={`${styles.trailDot} ${colorClass}`}
            style={{
              x: xVal,
              y: trailY[index],
              width: size,
              height: size,
              opacity: isHovered ? 0 : opacity,
              translateX: '-50%',
              translateY: '-50%',
            }}
            animate={{
              scale: isClicking ? 0.6 : 1,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          />
        );
      })}

      {/* Outer trailing ring */}
      <motion.div
        className={styles.outerCursor}
        style={{
          x: outerX,
          y: outerY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: isHovered ? 1.5 : isClicking ? 0.85 : 1,
          borderColor: isHovered ? 'var(--color-secondary)' : 'var(--color-primary)',
          backgroundColor: isHovered ? 'var(--color-secondary-dim)' : 'rgba(124, 58, 237, 0.03)',
        }}
        transition={{ type: 'tween', ease: 'easeOut', duration: 0.15 }}
      />
      {/* Center dot */}
      <motion.div
        className={styles.innerCursor}
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: isHovered ? 0 : isClicking ? 0.8 : 1,
          backgroundColor: isClicking ? 'var(--color-secondary)' : 'var(--color-primary)',
        }}
        transition={{ type: 'tween', ease: 'easeOut', duration: 0.15 }}
      />
    </>
  );
}
