import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import type { AppId, AppWindow } from '../src/types';

interface DockProps {
  openApp: (id: AppId) => void;
  activeApp: AppId;
  windows: AppWindow[];
}

const springConfig = { type: 'spring' as const, stiffness: 500, damping: 35, mass: 0.8 };

export const Dock: React.FC<DockProps> = ({ openApp, activeApp, windows }) => {
  const [hoveredId, setHoveredId] = useState<AppId | null>(null);
  const [dockWidth, setDockWidth] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const container = document.querySelector('.dock-container');
    if (container) {
      setDockWidth(container.getBoundingClientRect().width);
    }
  }, []);

  // Auto-hide dock on mobile after 2s idle
  useEffect(() => {
    if (!isMobile) {
      setIsVisible(true);
      return;
    }
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, [isMobile]);

  const resetHideTimer = useCallback(() => {
    if (!isMobile) return;
    setIsVisible(true);
  }, [isMobile]);

  // Swipe up from bottom edge to reveal dock
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!isMobile) return;
    const touch = e.touches[0];
    // Check if touch started near bottom edge (within 50px)
    if (touch.clientY > window.innerHeight - 50) {
      resetHideTimer();
    }
  }, [isMobile, resetHideTimer]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isMobile) return;
    const touch = e.touches[0];
    // Swipe up detection - if moved up more than 30px from bottom
    if (touch.clientY < window.innerHeight - 80) {
      resetHideTimer();
    }
  }, [isMobile, resetHideTimer]);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isMobile) return;
    const maxIndex = dockItems.length - 1;

    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        setFocusedIndex(prev => Math.min(prev + 1, maxIndex));
        resetHideTimer();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        setFocusedIndex(prev => Math.max(prev - 1, 0));
        resetHideTimer();
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        openApp(dockItems[focusedIndex].id);
        break;
      case 'Escape':
        e.preventDefault();
        // Blur the focused button
        const focusedButton = document.activeElement as HTMLElement;
        if (focusedButton && focusedButton.tagName === 'BUTTON') {
          focusedButton.blur();
        }
        break;
    }
  }, [isMobile, focusedIndex, openApp, resetHideTimer]);

  // Focus the button when focusedIndex changes
  useEffect(() => {
    if (!isMobile) return;
    const button = dockRef.current?.querySelectorAll('button')[focusedIndex] as HTMLElement;
    button?.focus();
  }, [focusedIndex, isMobile]);

  const dockItems = [
    { id: 'about' as AppId, icon: 'person', label: 'About Me', color: 'bg-indigo-500', iconColor: 'text-white' },
    { id: 'chat' as AppId, icon: 'smart_toy', label: 'AI Assistant', color: 'bg-gradient-to-tr from-cyan-500 to-blue-500', iconColor: 'text-white' },
    { id: 'mail' as AppId, icon: 'mail', label: 'Mail', color: 'bg-sky-500', badge: 1, iconColor: 'text-white' },
    { id: 'terminal' as AppId, icon: 'terminal', label: 'Terminal', color: 'bg-gray-800', iconColor: 'text-white' },
  //   { id: 'games' as AppId, icon: 'sports_esports', label: 'Games', color: 'bg-gradient-to-r from-orange-500 to-red-500', iconColor: 'text-white' },
    { id: 'resume' as AppId, icon: 'description', label: 'Resume', color: 'bg-white', iconColor: 'text-gray-800' },
    { id: 'settings' as AppId, icon: 'settings', label: 'Settings', color: 'bg-gray-400', iconColor: 'text-white' },
  ];

  const dockContainerClass = `fixed bottom-2 md:bottom-4 left-1/2 -translate-x-1/2 z-[1000] dock-container`;
  const dockInnerClass = `dock-glass flex items-end gap-2 md:gap-3 px-2 md:px-3 py-2 md:py-2.5 rounded-[20px] md:rounded-[24px] shadow-2xl h-14 md:h-[72px] transition-all duration-300 ease-out hover:px-3 md:hover:px-6 ${isMobile && !isVisible ? 'pointer-events-none opacity-0' : ''}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30, delay: 0.5 }}
      className={dockContainerClass}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onKeyDown={handleKeyDown}
      role="toolbar"
      aria-label="Application dock"
    >
      <motion.div
        ref={dockRef}
        className={dockInnerClass}
        animate={{ opacity: isMobile && !isVisible ? 0 : 1 }}
      >
        {dockItems.map((item, index) => {
          const appState = windows.find(w => w.id === item.id);
          const isOpen = appState?.isOpen;
          const isActive = activeApp === item.id;
          const isHovered = hoveredId === item.id;
          const isFocused = index === focusedIndex && isMobile;

          return (
            <motion.button
              key={item.id}
              onClick={() => openApp(item.id)}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => { if (isMobile) setFocusedIndex(index); }}
              whileHover={{ scale: isHovered ? 1.4 : 1, y: isHovered ? -12 : 0 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 500, damping: 35, mass: 0.8 }}
              className={`group relative min-h-[44px] min-w-[44px] w-10 h-10 md:w-12 md:h-12 rounded-xl ${item.color} flex items-center justify-center transition-all duration-200 ease-out shadow-lg z-[10] ${isFocused ? 'ring-2 ring-primary ring-offset-2 ring-offset-[#1c1c1e]' : ''}`}
              style={{ zIndex: isHovered ? 20 : 10 }}
              role="button"
              aria-label={item.label}
              aria-pressed={isActive}
              tabIndex={isMobile ? 0 : -1}
            >
              <motion.span
                animate={{ 
                  scale: isHovered ? 1.3 : 1,
                  rotate: isHovered ? [0, -5, 5, -5, 0] : 0
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={`material-symbols-outlined ${item.iconColor || 'text-white'} text-[24px] md:text-[30px] drop-shadow-md`}
                aria-hidden="true"
              >
                {item.icon}
              </motion.span>

              <div
                className="absolute -top-8 md:-top-12 opacity-0 group-hover:opacity-100 bg-black/60 backdrop-blur text-white text-[11px] md:text-[12px] py-1 px-2 md:px-3 rounded-md transition-opacity duration-200 whitespace-nowrap border border-white/10 shadow-lg pointer-events-none"
              >
                {item.label}
              </div>

              {isOpen && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30, delay: 0.2 }}
                  className={`absolute -bottom-1.5 md:-bottom-2 w-1 h-1 rounded-full ${isActive ? 'bg-white shadow-[0_0_5px_white]' : 'bg-white/40'}`}
                />
              )}

              {item.badge && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -top-1 -right-1 md:-top-1.5 md:-right-1.5 w-4 h-4 md:w-5 md:h-5 bg-red-500 rounded-full border-2 border-white/20 text-[9px] md:text-[10px] flex items-center justify-center font-bold shadow-sm"
                >
                  {item.badge}
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </motion.div>
    </motion.div>
  );
};