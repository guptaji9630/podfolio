import React, { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import { Desktop } from '../components/Desktop';
import { MenuBar } from '../components/MenuBar';
import { Dock } from '../components/Dock';
import { CommandPalette } from '../components/apps/CommandPalette';
import type { AppWindow, AppId } from './types';
import { useWindowManager } from './hooks/useWindowManager';
import { WALLPAPERS } from './config/constants';
import { storage, KEYS } from './utils/storage';
import { soundManager } from './utils/sound';

const INITIAL_WINDOWS: AppWindow[] = [
  { id: 'about', title: 'About Abhishek', isOpen: true, isMinimized: false, zIndex: 10 },
  { id: 'chat', title: 'AI Assistant', isOpen: false, isMinimized: false, zIndex: 1 },
  { id: 'finder', title: 'Finder', isOpen: false, isMinimized: false, zIndex: 1 },
  { id: 'mail', title: 'Mail', isOpen: false, isMinimized: false, zIndex: 1 },
  { id: 'resume', title: 'Resume.pdf', isOpen: false, isMinimized: false, zIndex: 1 },
  { id: 'settings', title: 'System Settings', isOpen: false, isMinimized: false, zIndex: 1 },
  { id: 'terminal', title: 'Terminal', isOpen: false, isMinimized: false, zIndex: 1 },
  { id: 'games', title: 'Games', isOpen: false, isMinimized: false, zIndex: 1 },
  { id: 'dino', title: 'Dino Run', isOpen: false, isMinimized: false, zIndex: 1 },
  { id: 'pong', title: 'Pong vs AI', isOpen: false, isMinimized: false, zIndex: 1 },
];

const App: React.FC = () => {
  useEffect(() => () => soundManager.dispose(), []);
  const [wallpaper, setWallpaper] = useState<string>(
    storage.get(KEYS.WALLPAPER, WALLPAPERS[0]) || WALLPAPERS[0]
  );
  const [wifiEnabled, setWifiEnabled] = useState<boolean>(
    storage.get<boolean>(KEYS.WIFI_ENABLED, true) ?? true
  );
  const [bluetoothEnabled, setBluetoothEnabled] = useState<boolean>(
    storage.get<boolean>(KEYS.BLUETOOTH_ENABLED, true) ?? true
  );
  const [accentColor, setAccentColor] = useState<string>(
    storage.get(KEYS.ACCENT_COLOR, '#0a84ff') || '#0a84ff'
  );
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  const { windows, activeApp, openApp, closeApp, focusApp, minimizeApp } =
    useWindowManager(INITIAL_WINDOWS);

  // Global keyboard handler for Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K (Mac) or Ctrl+K (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const ALLOWED_GAME_IDS: AppId[] = ['dino', 'pong'];
    const ALLOWED_PONG_MODES = ['classic', 'survival'];

    const handleMessage = (event: MessageEvent) => {
      // Validate origin - only accept messages from same origin
      if (event.origin !== window.location.origin) return;

      if (event.data?.type === 'LAUNCH_GAME' && event.data.payload) {
        const { gameId, mode } = event.data.payload;
        if (gameId && ALLOWED_GAME_IDS.includes(gameId as AppId)) {
          if (mode && gameId === 'pong' && ALLOWED_PONG_MODES.includes(mode)) {
            sessionStorage.setItem('pong_mode', mode);
          } else if (mode) {
            // Invalid mode for pong or mode for non-pong game
            return;
          }
          openApp(gameId as AppId);
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [openApp]);

  // Open Resume when a resume-section hash is present (for copied section links)
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const resumeSections = ['professional-summary', 'technical-skills', 'professional-experience', 'selected-projects', 'education', 'additional-information'];
    if (hash && resumeSections.includes(hash)) {
      openApp('resume');
      setTimeout(() => {
        const section = document.getElementById(hash);
        if (section) section.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, [openApp]);

  const handleWallpaperChange = useCallback((url: string) => {
    setWallpaper(url);
    storage.set(KEYS.WALLPAPER, url);
  }, []);

  const handleWifiToggle = useCallback((enabled: boolean) => {
    setWifiEnabled(enabled);
    storage.set(KEYS.WIFI_ENABLED, enabled);
  }, []);

  const handleBluetoothToggle = useCallback((enabled: boolean) => {
    setBluetoothEnabled(enabled);
    storage.set(KEYS.BLUETOOTH_ENABLED, enabled);
  }, []);

  const handleAccentColorChange = useCallback((color: string) => {
    setAccentColor(color);
    storage.set(KEYS.ACCENT_COLOR, color);
  }, []);

  return (
    <div
      className="h-screen w-screen bg-cover bg-center relative overflow-hidden flex flex-col transition-all duration-1000"
      style={{ 
        backgroundImage: `url('${wallpaper}')`,
        '--accent-color': accentColor,
      } as React.CSSProperties & { '--accent-color': string }}
    >
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px] pointer-events-none" />

      <MenuBar 
        activeAppTitle={windows.find(w => w.id === activeApp)?.title || 'Finder'}
        wifiEnabled={wifiEnabled}
        bluetoothEnabled={bluetoothEnabled}
        onWifiToggle={handleWifiToggle}
        onBluetoothToggle={handleBluetoothToggle}
      />

      <div id="main-content" role="main" className="flex-1 relative flex">
        <Desktop
          windows={windows}
          activeApp={activeApp}
          onFocus={focusApp}
          onClose={closeApp}
          onMinimize={minimizeApp}
          wallpaper={wallpaper}
          setWallpaper={handleWallpaperChange}
          wallpapers={WALLPAPERS}
          wifiEnabled={wifiEnabled}
          setWifiEnabled={handleWifiToggle}
          bluetoothEnabled={bluetoothEnabled}
          setBluetoothEnabled={handleBluetoothToggle}
          accentColor={accentColor}
          setAccentColor={handleAccentColorChange}
        />
      </div>

      <Dock openApp={openApp} activeApp={activeApp} windows={windows} />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelect={(id) => {
          // Handle app IDs
          if (['about', 'chat', 'mail', 'terminal', 'resume', 'settings', 'dino', 'pong'].includes(id)) {
            openApp(id as AppId);
            return;
          }
          // Handle resume sections - open resume and scroll to section
          if (['professional-summary', 'technical-skills', 'professional-experience', 'selected-projects', 'education', 'additional-information'].includes(id)) {
            openApp('resume');
            // Scroll to section after a brief delay for window to open
            setTimeout(() => {
              const section = document.getElementById(id);
              if (section) section.scrollIntoView({ behavior: 'smooth' });
            }, 150);
            return;
          }
          // Handle project selections - open finder or navigate to project
          if (id.startsWith('project-')) {
            openApp('finder');
            return;
          }
          // Handle settings - open settings
          if (['wallpaper', 'accent', 'wifi', 'bluetooth'].includes(id)) {
            openApp('settings');
            return;
          }
        }}
      />
    </div>
  );
};

const MCPPlayground = lazy(() => import('./components/MCPPlayground'));
const MCPCanvas = lazy(() => import('./components/MCPCanvas'));
const RoutedApp: React.FC = () => {
  const path = window.location.pathname;
  if (path === '/mcp' || path === '/mcp/canvas') return <Suspense fallback={<div role="status" className="p-6 bg-[#1e1e1e] text-white min-h-screen">Loading canvas tools…</div>}>
    {path === '/mcp/canvas' ? <MCPCanvas /> : <MCPPlayground />}
  </Suspense>;
  return <App />;
};
export default RoutedApp;
