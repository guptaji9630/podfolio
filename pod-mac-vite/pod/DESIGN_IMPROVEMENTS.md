# Podfolio Design Improvements — Apple HIG Alignment

Based on Apple Human Interface Guidelines review of the current podfolio macOS-style portfolio.

---

## Current State Analysis

| Component | Current | HIG Alignment | Priority |
|-----------|---------|---------------|----------|
| **Typography** | Inter font | ❌ Should use San Francisco (system font) | High |
| **Color System** | Custom CSS vars | ❌ Should use semantic system colors | High |
| **Materials** | Custom `glass-panel` | ⚠️ Partially aligned, needs Liquid Glass | High |
| **Spacing** | Arbitrary values | ❌ Should follow 8pt grid | Medium |
| **WindowFrame** | Custom frame | ⚠️ Traffic lights wrong, no window states | High |
| **MenuBar** | Custom bar | ❌ Missing Apple menu, standard menus | High |
| **Dock** | Custom dock | ⚠️ Magnification ok, but indicators wrong | Medium |
| **Buttons** | Custom styles | ❌ No semantic roles, wrong hit targets | High |
| **Motion** | Framer Motion springs | ⚠️ Needs Apple-standard curves | Medium |
| **Accessibility** | Basic focus-visible | ❌ Missing ARIA, VoiceOver, Dynamic Type | High |

---

## Key Improvements by Component

### 1. Typography (index.css)
**HIG Reference**: `foundations/typography.md` — Use San Francisco system font
- Replace `font-family: 'Inter', ...` with system font stack
- Use semantic text styles (display, title, body, caption, etc.)
- Support Dynamic Type scaling

### 2. Color System (index.css)
**HIG Reference**: `foundations/color.md` — Semantic system colors
- Replace custom `--color-primary` with semantic `AccentColor`
- Use system colors: `label`, `secondaryLabel`, `tertiaryLabel`, `separator`, `systemBackground`, `systemGroupedBackground`
- Support light/dark mode properly

### 3. Materials / Liquid Glass (index.css)
**HIG Reference**: `foundations/materials.md` — Liquid Glass for navigation/chrome, standard materials for content
- **MenuBar, Dock, WindowFrame title bar**: Liquid Glass (regular variant)
- **Window content, cards, panels**: Standard materials (regular/thick)
- **Never use Liquid Glass in content layer**

### 4. WindowFrame (WindowFrame.tsx)
**HIG Reference**: `components/presentation/windows.md` — macOS window anatomy
- **Traffic lights**: Exact macOS specs (12×12pt, 8pt spacing, colors: #FF453A, #FFD60A, #30D158)
- **Title bar**: 22pt height (not 40pt), centered title, proper proxy icon area
- **Window states**: Main/Key/Inactive visual distinctions
- **Resize handles**: System-standard, not custom
- **Minimum size**: 350×250pt per HIG

### 5. MenuBar (MenuBar.tsx)
**HIG Reference**: `components/menus-and-actions/the-menu-bar.md` — macOS menu bar
- **Apple menu** (always leading): About, Settings, Services, Hide, Hide Others, Show All, Quit
- **Standard menus in order**: App, File, Edit, Format, View, Window, Help
- **Height**: 24pt (not 28-32pt)
- **Menu bar extras** (trailing): Wi-Fi, Bluetooth, Battery, Clock
- **Hidden in full screen** until pointer reaches top

### 6. Dock (Dock.tsx)
**HIG Reference**: `components/menus-and-actions/dock-menus.md` + macOS Dock behavior
- **Magnification**: Scale 1.4-1.6x on hover (current: 1.4x ✓)
- **Running indicators**: Small dot (6pt) below active app, larger for frontmost
- **Labels**: Tooltip on hover (current: tooltip ✓)
- **Position**: Bottom center, fixed
- **Background**: Liquid Glass (regular) with subtle border

### 7. Buttons (index.css + components)
**HIG Reference**: `components/menus-and-actions/buttons.md` — macOS push buttons
- **Hit target**: Minimum 44×44pt (60×60pt visionOS)
- **Roles**: Primary (accent), Default (Return key), Cancel (Escape), Destructive (red)
- **Styles**: Push button (standard), Square button (icon-only), Help button (circular ?)
- **States**: Default, hover, pressed, disabled, focused
- **Spring loading**: Support on macOS with Force Touch

### 8. Motion (index.css + motion configs)
**HIG Reference**: `foundations/motion.md` — Fluid motion
- **Standard curves**: `cubic-bezier(0.4, 0, 0.2, 1)` (ease-out)
- **Spring**: `cubic-bezier(0.34, 1.56, 0.64, 1)` for bouncy
- **Durations**: Fast 150ms, Normal 250ms, Slow 350ms
- **Respects**: `prefers-reduced-motion`

### 9. Accessibility (all components)
**HIG Reference**: `foundations/accessibility.md`
- **Contrast**: 4.5:1 minimum (7:1 for AAA)
- **Dynamic Type**: Support all text size categories
- **VoiceOver**: Proper labels, roles, traits
- **Focus**: Visible focus rings (2pt accent color)
- **Hit targets**: 44×44pt minimum

---

## Implementation Plan

### Phase 1: Foundation (index.css)
1. [ ] Update font stack to San Francisco system font
2. [ ] Define semantic color tokens (CSS custom properties)
3. [ ] Update glass/material utilities to match Liquid Glass specs
4. [ ] Add spacing scale (8pt grid)
5. [ ] Add typography scale with semantic names
6. [ ] Ensure `prefers-reduced-motion` support

### Phase 2: Core Chrome Components
1. [ ] **MenuBar**: Restructure to match macOS menu bar anatomy
2. [ ] **WindowFrame**: Fix traffic lights, title bar height, window states
3. [ ] **Dock**: Fix running indicators, background material

### Phase 3: Component Library
1. [ ] Button system with semantic roles
2. [ ] Input system with proper states
3. [ ] Card/panel system with standard materials

### Phase 4: Apps Polish
1. [ ] Settings: Use proper sidebar navigation (not custom tabs)
2. [ ] AboutMe: Use system typography scale
3. [ ] All apps: Ensure 44×44pt hit targets

---

## Quick Wins (Do First)

| Change | File | Effort | Impact |
|--------|------|--------|--------|
| Fix traffic light button colors/sizes | WindowFrame.tsx | Low | High |
| Fix title bar height (22pt) | WindowFrame.tsx | Low | High |
| Add system font stack | index.css | Low | High |
| Fix Dock running indicator (6pt dot) | Dock.tsx | Low | Medium |
| Add semantic color tokens | index.css | Medium | High |

---

## Risk Notes

- **Breaking changes**: Color/token changes affect all components — test thoroughly
- **Font loading**: San Francisco only available on Apple platforms; use fallback stack
- **Window state management**: Requires tracking key/main/inactive across all windows
- **Menu bar complexity**: Full menu bar implementation is significant work; consider phased approach