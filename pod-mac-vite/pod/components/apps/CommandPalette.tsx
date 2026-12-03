import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { transitions } from '../../src/types/motion';
import { resume } from '../../src/data/resume';
import { PROJECTS } from '../../constants';

interface CommandPaletteItem {
  id: string;
  label: string;
  category: string;
  icon: string;
  action: () => void;
  keywords: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (id: string) => void;
}

const CATEGORIES = [
  { id: 'apps', label: 'Applications', icon: 'apps' },
  { id: 'resume', label: 'Resume Sections', icon: 'description' },
  { id: 'projects', label: 'Projects', icon: 'folder' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
] as const;

const ALL_ITEMS: CommandPaletteItem[] = [
  // Apps
  { id: 'about', label: 'About Me', category: 'apps', icon: 'person', action: () => {}, keywords: ['about', 'profile', 'bio'] },
  { id: 'chat', label: 'AI Assistant', category: 'apps', icon: 'smart_toy', action: () => {}, keywords: ['chat', 'ai', 'assistant'] },
  { id: 'mail', label: 'Mail', category: 'apps', icon: 'mail', action: () => {}, keywords: ['mail', 'email', 'contact'] },
  { id: 'terminal', label: 'Terminal', category: 'apps', icon: 'terminal', action: () => {}, keywords: ['terminal', 'cli', 'shell'] },
  { id: 'resume', label: 'Resume', category: 'apps', icon: 'description', action: () => {}, keywords: ['resume', 'cv', 'download'] },
  { id: 'settings', label: 'Settings', category: 'apps', icon: 'settings', action: () => {}, keywords: ['settings', 'preferences', 'config'] },
  { id: 'dino', label: 'Dino Run', category: 'apps', icon: 'sports_esports', action: () => {}, keywords: ['dino', 'game', 'run'] },
  { id: 'pong', label: 'Pong vs AI', category: 'apps', icon: 'sports_tennis', action: () => {}, keywords: ['pong', 'game', 'ai'] },

  // Resume Sections
  { id: 'professional-summary', label: 'Professional Summary', category: 'resume', icon: 'summarize', action: () => {}, keywords: ['summary', 'profile', 'about'] },
  { id: 'technical-skills', label: 'Technical Skills', category: 'resume', icon: 'code', action: () => {}, keywords: ['skills', 'tech', 'stack', 'playwright'] },
  { id: 'professional-experience', label: 'Professional Experience', category: 'resume', icon: 'work_history', action: () => {}, keywords: ['experience', 'work', 'jobs', 'career'] },
  { id: 'selected-projects', label: 'Selected Projects', category: 'resume', icon: 'folder_special', action: () => {}, keywords: ['projects', 'portfolio', 'work'] },
  { id: 'education', label: 'Education', category: 'resume', icon: 'school', action: () => {}, keywords: ['education', 'degree', 'university'] },
  { id: 'additional-information', label: 'Additional Information', category: 'resume', icon: 'info', action: () => {}, keywords: ['additional', 'info', 'certifications'] },

  // Projects
  ...PROJECTS.map(p => ({
    id: `project-${p.id}`,
    label: p.name,
    category: 'projects',
    icon: 'folder',
    action: () => {},
    keywords: [p.name.toLowerCase(), p.category.toLowerCase()],
  })),

  // Settings
  { id: 'wallpaper', label: 'Change Wallpaper', category: 'settings', icon: 'wallpaper', action: () => {}, keywords: ['wallpaper', 'background', 'theme'] },
  { id: 'accent', label: 'Accent Color', category: 'settings', icon: 'palette', action: () => {}, keywords: ['accent', 'color', 'theme'] },
  { id: 'wifi', label: 'Wi-Fi', category: 'settings', icon: 'wifi', action: () => {}, keywords: ['wifi', 'network', 'internet'] },
  { id: 'bluetooth', label: 'Bluetooth', category: 'settings', icon: 'bluetooth', action: () => {}, keywords: ['bluetooth', 'device'] },
];

const containerVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: transitions.springNormal },
  exit: { opacity: 0, scale: 0.95, y: -20, transition: transitions.springNormal },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.1 } },
  exit: { opacity: 0, x: 20, transition: { duration: 0.05 } },
};

function fuzzyScore(query: string, item: CommandPaletteItem): number {
  const q = query.toLowerCase().trim();
  
  const label = item.label.toLowerCase();
  const keywords = item.keywords.join(' ');
  
  // Empty query - return base score to show all items
  if (!q) return 100;
  
  // Exact match bonus
  if (label === q) return 1000;
  if (label.startsWith(q)) return 800;
  if (label.includes(q)) return 600;
  
  // Keyword match
  if (keywords.includes(q)) return 400;
  
  // Partial word match
  const words = label.split(/\s+/);
  for (const word of words) {
    if (word.startsWith(q)) return 300;
    if (word.includes(q)) return 200;
  }
  
  return 0;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ 
  isOpen, 
  onClose, 
  onSelect 
}) => {
  const [query, setQuery] = React.useState('');
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Filter and score items
  const filteredItems = React.useMemo(() => {
    return ALL_ITEMS
      .map(item => ({ item, score: fuzzyScore(query, item) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item);
  }, [query]);

  // Reset selection when query changes
  React.useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Focus input on open
  React.useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  // Handle keyboard navigation
  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredItems.length - 1));
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        const selected = filteredItems[selectedIndex];
        if (selected) {
          onSelect?.(selected.id);
          onClose();
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, onClose, onSelect]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[2000] flex items-start justify-center pt-20 px-4"
        initial="hidden"
        animate="visible"
        exit="exit"
        variants={containerVariants}
        onClick={onClose}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />

        {/* Palette */}
        <motion.div
          className="w-full max-w-2xl bg-[#1e1e1e] rounded-2xl shadow-2xl border border-white/10 overflow-hidden"
          onClick={e => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
        >
          {/* Search Input */}
          <div className="p-4 border-b border-white/10">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-[14px] material-symbols-outlined">
                search
              </span>
              <input
                ref={inputRef}
                type="text"
                placeholder="Search apps, resume, projects, settings..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#2a2a2a] border border-white/10 rounded-xl text-white placeholder-white/40 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] text-white/40 bg-white/5 rounded">
                ⌘K
              </kbd>
            </div>
          </div>

          {/* Results */}
          <AnimatePresence mode="popLayout">
            <motion.div
              key={query}
              className="max-h-[60vh] overflow-y-auto"
            >
              {filteredItems.length === 0 ? (
                <div className="p-8 text-center text-white/40">
                  <span className="material-symbols-outlined text-[48px] block mb-2">search_off</span>
                  <p>No results for "{query}"</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {CATEGORIES.map(category => {
                    const categoryItems = filteredItems.filter(item => item.category === category.id);
                    if (categoryItems.length === 0) return null;

                    return (
                      <motion.div
                        key={category.id}
                        variants={itemVariants}
                        className="p-3"
                      >
                        <div className="flex items-center gap-2 px-2 py-1 text-[10px] font-semibold text-white/40 uppercase tracking-wider">
                          <span className="material-symbols-outlined text-[14px]">{category.icon}</span>
                          <span>{category.label}</span>
                          <span className="ml-auto text-[10px] bg-white/10 px-1.5 py-0.5 rounded">
                            {categoryItems.length}
                          </span>
                        </div>
                        <div className="mt-1">
                          {categoryItems.map((item) => {
                            const globalIndex = filteredItems.findIndex(i => i.id === item.id);
                            const isSelected = globalIndex === selectedIndex;
                            const baseClasses = 'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors';
                            const selectedClasses = isSelected ? 'bg-primary/20' : 'hover:bg-white/5';
                            return (
                              <motion.button
                                key={item.id}
                                onClick={() => {
                                  onSelect?.(item.id);
                                  onClose();
                                }}
                                whileHover={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                                whileTap={{ scale: 0.98 }}
                                className={`${baseClasses} ${selectedClasses}`}
                                data-selected={isSelected}
                                role="option"
                                aria-selected={isSelected}
                              >
                                <span className="material-symbols-outlined text-[18px] text-white/70 flex-shrink-0">
                                  {item.icon}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <span className="text-sm font-medium text-white truncate block">
                                    {item.label}
                                  </span>
                                  <span className="text-[10px] text-white/40 truncate block">
                                    {category.label}
                                  </span>
                                </div>
                                {isSelected && (
                                  <span className="material-symbols-outlined text-primary text-[18px]">
                                    chevron_right
                                  </span>
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Footer Hint */}
          <div className="p-3 border-t border-white/10 flex items-center justify-between text-[10px] text-white/40">
            <span>↑↓ Navigate</span>
            <span>Enter Select</span>
            <span>Esc Close</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};