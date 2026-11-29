# Podfolio UX Optimization Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement Phase 1 UX improvements: Mobile Touch Experience, Accessibility (WCAG 2.1 AA), and Resume App Enhancements for the macOS-inspired portfolio platform.

**Architecture:** Three parallel workstreams (Mobile, a11y, Resume) modifying ~12 existing files. Each workstream is independently testable. No new dependencies. Changes are backward compatible.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS 4, Motion (Framer Motion), lucide-react, jsPDF. Existing codebase patterns: lazy-loaded apps, motion variants, localStorage persistence, custom hooks.

**Spec:** `docs/superpowers/specs/2026-11-29-podfolio-ux-optimization-design.md` (Phase 1 sections only)

---

## Global Constraints

- No new heavy dependencies (use existing: `motion`, `react`, `lucide-react`)
- WCAG 2.1 AA compliance for all new/modified UI
- Touch targets minimum 44×44px (WCAG 2.5.5)
- Reduced motion: `@media (prefers-reduced-motion: reduce)` disables animations
- Mobile-first responsive breakpoints: 640px (sm), 768px (md), 1024px (lg), 1280px (xl)
- Preserve existing lazy-loading architecture and window management
- All interactive elements keyboard accessible (Tab, Escape, Arrow keys)
- Print styles must not break resume layout
- SEO meta tags in `index.html` only (no SSR)

---

## Review Focus

| Input / Failure Mode | Expected Behavior | Owner Task |
|---------------------|-------------------|------------|
| Touch drag on window title bar (mobile) | Swipe down → minimize, not scroll page | Task 1 |
| Keyboard navigation in dock (mobile) | Arrow keys move focus, Enter opens, Escape closes | Task 2 |
| Screen reader on chat message arrival | `aria-live="polite"` announces new message | Task 5 |
| Print resume (Ctrl+P) | Clean output, no UI chrome, proper page breaks | Task 8 |
| Deep link `#experience` on resume load | Scroll to section, highlight heading | Task 9 |
| Reduced motion preference | All `motion` animations disabled | Task 3 |
| Focus trap in modal/window | Tab cycles within, Escape exits | Task 4 |

---

## File Map

| File | Responsibility | Workstream |
|------|---------------|------------|
| `components/WindowFrame.tsx` | Touch handlers, focus trap, keyboard handlers, mobile full-screen | Mobile + a11y |
| `components/Dock.tsx` | Auto-hide, swipe gesture, keyboard nav, ARIA labels, touch targets | Mobile + a11y |
| `components/MenuBar.tsx` | ARIA labels, keyboard support | a11y |
| `components/Desktop.tsx` | Mobile window stacking (single active) | Mobile |
| `components/AppLoadBoundary.tsx` | Loading announcements (`aria-live`) | a11y |
| `components/apps/Chat.tsx` | Pull-to-refresh, live region for messages | Mobile + a11y |
| `components/apps/Resume.tsx` | TOC, deep linking, share, print styles, progress, SEO meta | Resume |
| `src/utils/resumePdf.ts` | Progress callback, error handling | Resume |
| `src/hooks/useWindowManager.ts` | Mobile-aware window state | Mobile |
| `src/types/motion.ts` | Reduced motion variants | a11y |
| `index.css` | Focus styles, print styles, fluid typography, reduced motion | a11y + Resume |
| `index.html` | SEO meta tags (Open Graph, Twitter Cards, JSON-LD) | Resume |

---

## Phase 1A: Mobile Touch Experience

### Task 1: WindowFrame Touch Gestures & Mobile Behavior

**Files:**
- Modify: `components/WindowFrame.tsx`

**Interfaces:**
- Consumes: `isMobile` state (existing), `onMinimize` prop
- Produces: Touch event handlers for swipe-down-to-minimize

- [ ] **Step 1: Write failing test for swipe gesture detection**

```tsx
// tests/WindowFrame.swipe.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { WindowFrame } from '../components/WindowFrame';

test('swipe down on title bar triggers minimize on mobile', () => {
  const onMinimize = vi.fn();
  render(<WindowFrame app={{id: 'test', title: 'Test', isOpen: true, isMinimized: false, zIndex: 1}} onFocus={vi.fn()} onClose={vi.fn()} onMinimize={onMinimize} />);
  const titleBar = screen.getByRole('heading', {name: 'Test'}).closest('div');
  fireEvent.touchStart(titleBar, {touches: [{clientY: 100}]});
  fireEvent.touchMove(titleBar, {touches: [{clientY: 180}]}); // 80px down
  fireEvent.touchEnd(titleBar);
  expect(onMinimize).toHaveBeenCalled();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/WindowFrame.swipe.test.tsx`
Expected: FAIL - no swipe handler exists

- [ ] **Step 3: Implement touch handlers in `components/WindowFrame.tsx`**

Add to component:
- `useRef` for touch start position
- `onTouchStart`, `onTouchMove`, `onTouchEnd` on title bar (passive: true)
- Threshold: 60px vertical swipe down → call `onMinimize()`
- Prevent default only when swipe detected (not on horizontal scroll)
- Disable drag/resize on mobile (existing `isMobile` check)

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/WindowFrame.swipe.test.tsx`
Expected: PASS

- [ ] **Step 5: Add mobile full-screen styles**

Modify `containerStyle`: on mobile, `left: 0, top: 0, width: '100vw', height: 'calc(100vh - 120px)', borderRadius: 0`

- [ ] **Step 6: Commit**

```bash
git add components/WindowFrame.tsx tests/WindowFrame.swipe.test.tsx
git commit -m "feat(mobile): add swipe-down-to-minimize and full-screen windows on mobile"
```

---

### Task 2: Dock Auto-Hide, Swipe Gesture & Keyboard Navigation

**Files:**
- Modify: `components/Dock.tsx`

**Interfaces:**
- Consumes: `openApp`, `activeApp`, `windows` props
- Produces: Auto-hide state, swipe-up handler, keyboard handlers (ArrowLeft/Right, Enter, Escape)

- [ ] **Step 1: Write failing tests**

```tsx
// tests/Dock.mobile.test.tsx
test('dock auto-hides on mobile and shows on swipe up', () => { ... });
test('Arrow keys navigate dock items, Enter opens, Escape closes', () => { ... });
test('touch targets are at least 44x44px', () => { ... });
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- tests/Dock.mobile.test.tsx`

- [ ] **Step 3: Implement in `components/Dock.tsx`**

Changes:
- State: `isVisible` (mobile), `focusedIndex` (keyboard)
- `useEffect`: on mobile, hide dock after 2s idle; `pointer-events: none` when hidden
- Swipe up from bottom edge (50px threshold) → show dock
- Keyboard: `onKeyDown` on container → ArrowLeft/Right change `focusedIndex`, Enter → `openApp`, Escape → blur
- Touch targets: `min-h-[44px] min-w-[44px]` on all buttons
- ARIA: `role="toolbar"`, `aria-label="Application dock"`, each button `aria-label={item.label}`

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- tests/Dock.mobile.test.tsx`

- [ ] **Step 5: Commit**

```bash
git add components/Dock.tsx tests/Dock.mobile.test.tsx
git commit -m "feat(mobile): dock auto-hide, swipe-up reveal, keyboard navigation, 44px touch targets"
```

---

### Task 3: Desktop Mobile Window Stacking & Reduced Motion Variants

**Files:**
- Modify: `components/Desktop.tsx`
- Modify: `src/types/motion.ts`

**Interfaces:**
- Consumes: `windows`, `activeApp` from `useWindowManager`
- Produces: Mobile-only single-window rendering

- [ ] **Step 1: Write failing test**

```tsx
// tests/Desktop.mobile.test.tsx
test('only active window renders on mobile', () => { ... });
```

- [ ] **Step 2: Run test to verify it fails**

- [ ] **Step 3: Implement in `components/Desktop.tsx`**

In render: if `isMobile` (from `useMediaQuery` or `window.innerWidth < 768`), filter `sortedWindows` to only `activeApp`

- [ ] **Step 4: Implement reduced motion variants in `src/types/motion.ts`**

Add:
```ts
export const reducedMotionVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0 } },
  exit: { opacity: 0, transition: { duration: 0 } }
};
```
Export helper: `const getVariants = (base) => prefersReducedMotion ? reducedMotionVariants : base`

- [ ] **Step 5: Run tests**

- [ ] **Step 6: Commit**

```bash
git add components/Desktop.tsx src/types/motion.ts tests/Desktop.mobile.test.tsx
git commit -m "feat(mobile): single-window stacking on mobile; add reduced-motion variants"
```

---

### Task 4: Chat Pull-to-Refresh & Touch Scroll

**Files:**
- Modify: `components/apps/Chat.tsx`

**Interfaces:**
- Consumes: `messages`, `isTyping`, `error`, `sendMessage`, `clearHistory` from `useChat`
- Produces: Pull-to-refresh handler, touch scroll momentum

- [ ] **Step 1: Write failing test**

```tsx
// tests/Chat.pullRefresh.test.tsx
test('pull down on messages list triggers retry on error', () => { ... });
```

- [ ] **Step 2: Run test to verify it fails**

- [ ] **Step 3: Implement in `components/apps/Chat.tsx`**

Add to messages container:
- `onTouchStart`/`onTouchMove`/`onTouchEnd` tracking `scrollTop === 0` and drag distance > 80px
- On release: if error exists, call `sendMessage()` retry; else refresh (no-op for now)
- Visual indicator: animated arrow during pull
- Add `-webkit-overflow-scrolling: touch` to messages container className

- [ ] **Step 4: Run test to verify it passes**

- [ ] **Step 5: Commit**

```bash
git add components/apps/Chat.tsx tests/Chat.pullRefresh.test.tsx
git commit -m "feat(mobile): chat pull-to-retry on error, touch scroll momentum"
```

---

### Task 5: useWindowManager Mobile Awareness

**Files:**
- Modify: `src/hooks/useWindowManager.ts`

**Interfaces:**
- Consumes: `INITIAL_WINDOWS`
- Produces: `isMobile` derived state, mobile-specific open/close behavior

- [ ] **Step 1: Write failing test**

```tsx
// tests/useWindowManager.mobile.test.ts
test('on mobile, opening new window closes previous', () => { ... });
```

- [ ] **Step 2: Run test to verify it fails**

- [ ] **Step 3: Implement in `src/hooks/useWindowManager.ts`**

Add:
- `isMobile` state synced with `window.innerWidth < 768`
- On mobile: `openApp` closes all other windows before opening new one
- Return `isMobile` for consumers

- [ ] **Step 4: Run test to verify it passes**

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useWindowManager.ts tests/useWindowManager.mobile.test.ts
git commit -m "feat(mobile): useWindowManager mobile awareness - single window on mobile"
```

---

## Phase 1B: Accessibility (WCAG 2.1 AA)

### Task 6: WindowFrame Focus Trap & ARIA

**Files:**
- Modify: `components/WindowFrame.tsx`

**Interfaces:**
- Consumes: `children`, `app.id`, `onClose`
- Produces: Focus trap, `role="dialog"`, `aria-modal="true"`, `aria-labelledby`

- [ ] **Step 1: Write failing tests**

```tsx
// tests/WindowFrame.a11y.test.tsx
test('focus traps within window on mount', () => { ... });
test('Escape key closes window', () => { ... });
test('ARIA dialog attributes present', () => { ... });
test('focus returns to trigger on close', () => { ... });
```

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement in `components/WindowFrame.tsx`**

Add:
- `useRef` for focusable elements query
- `useEffect` on mount: focus first focusable element
- `onKeyDown` on container: Tab/Shift+Tab cycle within, Escape → `onClose`
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby="window-title-{app.id}"`
- Title bar `id="window-title-{app.id}"`
- Focus restoration: store `document.activeElement` before open, restore on close

- [ ] **Step 4: Run tests to verify they pass**

- [ ] **Step 5: Commit**

```bash
git add components/WindowFrame.tsx tests/WindowFrame.a11y.test.tsx
git commit -m "feat(a11y): WindowFrame focus trap, ARIA dialog, Escape close, focus restoration"
```

---

### Task 7: Dock & MenuBar ARIA & Keyboard Support

**Files:**
- Modify: `components/Dock.tsx`
- Modify: `components/MenuBar.tsx`

**Interfaces:**
- Dock: Consumes `openApp`, `activeApp`, `windows`; Produces keyboard nav, ARIA toolbar
- MenuBar: Consumes wifi/bluetooth toggles; Produces ARIA labels, keyboard toggles

- [ ] **Step 1: Write failing tests**

```tsx
// tests/Dock.a11y.test.tsx
test('dock has role=toolbar and aria-label', () => { ... });
// tests/MenuBar.a11y.test.tsx
test('MenuBar toggles have aria-labels and keyboard support', () => { ... });
```

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement Dock in `components/Dock.tsx`**

Add to container:
- `role="toolbar"`, `aria-label="Application dock"`
- Each button: `aria-label={item.label}`, `aria-pressed={isActive}`, `role="button"`
- Keyboard handler already in Task 2

- [ ] **Step 4: Implement MenuBar in `components/MenuBar.tsx`**

Add:
- Wifi/Bluetooth buttons: `aria-label`, `aria-pressed`, `role="switch"`
- Clock: `aria-live="polite"` for time updates
- Keyboard: Space/Enter toggles, Escape closes menus

- [ ] **Step 5: Run tests to verify they pass**

- [ ] **Step 6: Commit**

```bash
git add components/Dock.tsx components/MenuBar.tsx tests/Dock.a11y.test.tsx tests/MenuBar.a11y.test.tsx
git commit -m "feat(a11y): Dock toolbar ARIA, MenuBar switch roles, keyboard support"
```

---

### Task 8: AppLoadBoundary Loading Announcements & Skip Link

**Files:**
- Modify: `components/AppLoadBoundary.tsx`
- Modify: `index.html` (skip link)
- Modify: `src/App.tsx` (skip link target)

**Interfaces:**
- AppLoadBoundary: Consumes `children`, `fallback`; Produces `aria-live="polite"` loading announcement
- Skip link: `href="#main-content"`, visually hidden until focus

- [ ] **Step 1: Write failing tests**

```tsx
// tests/AppLoadBoundary.a11y.test.tsx
test('loading fallback announces via aria-live', () => { ... });
// tests/skipLink.test.tsx
test('skip link appears on focus and jumps to main', () => { ... });
```

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement AppLoadBoundary in `components/AppLoadBoundary.tsx`**

Wrap fallback in `<div aria-live="polite" aria-atomic="true">Loading {appName}…</div>`

- [ ] **Step 4: Implement skip link**

In `index.html` after `<body>`:
```html
<a href="#main-content" class="skip-link">Skip to main content</a>
```
In `src/App.tsx` Desktop wrapper: `<main id="main-content">`

CSS in `index.css`:
```css
.skip-link { position: absolute; top: -100%; left: 50%; transform: translateX(-50%); padding: 8px 16px; background: var(--accent-color); color: white; z-index: 9999; }
.skip-link:focus { top: 8px; }
```

- [ ] **Step 5: Run tests to verify they pass**

- [ ] **Step 6: Commit**

```bash
git add components/AppLoadBoundary.tsx index.html src/App.tsx index.css tests/AppLoadBoundary.a11y.test.tsx tests/skipLink.test.tsx
git commit -m "feat(a11y): AppLoadBoundary live announcements, skip to main content link"
```

---

### Task 9: Chat Live Regions & Semantic Structure

**Files:**
- Modify: `components/apps/Chat.tsx`

**Interfaces:**
- Consumes: `messages`, `isTyping`, `error` from `useChat`
- Produces: `aria-live="polite"` for messages, `aria-live="assertive"` for errors

- [ ] **Step 1: Write failing tests**

```tsx
// tests/Chat.a11y.test.tsx
test('new messages announced via aria-live polite', () => { ... });
test('errors announced via aria-live assertive', () => { ... });
test('message list has role=log', () => { ... });
```

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement in `components/apps/Chat.tsx`**

Changes:
- Messages container: `role="log"`, `aria-live="polite"`, `aria-atomic="false"`
- Error message: `role="alert"`, `aria-live="assertive"`
- Typing indicator: `aria-live="polite"`, `aria-busy="true"`
- Input: `aria-label="Chat input"`, connected to send button via `aria-describedby`

- [ ] **Step 4: Run tests to verify they pass**

- [ ] **Step 5: Commit**

```bash
git add components/apps/Chat.tsx tests/Chat.a11y.test.tsx
git commit -m "feat(a11y): Chat live regions for messages, errors, typing; semantic log role"
```

---

### Task 10: Global Focus Styles, Reduced Motion, High Contrast

**Files:**
- Modify: `index.css`
- Modify: `src/types/motion.ts` (already done in Task 3)

**Interfaces:**
- Consumes: CSS custom properties, `prefers-reduced-motion`, `prefers-contrast`
- Produces: Visible focus rings, disabled animations, high contrast overrides

- [ ] **Step 1: Write failing tests (visual regression)**

```tsx
// tests/global.a11y.test.tsx
test('focus-visible ring on all interactive elements', () => { ... });
test('animations disabled at prefers-reduced-motion', () => { ... });
```

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement in `index.css`**

Add:
```css
/* Focus visible */
*:focus-visible { outline: 2px solid var(--accent-color); outline-offset: 2px; }

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* High contrast */
@media (prefers-contrast: more) {
  :root { --color-border: currentColor; --color-bg: Canvas; --color-text: CanvasText; }
}

/* Fluid typography */
:root { --fs-base: clamp(0.875rem, 0.875rem + 0vw, 1rem); }
```

- [ ] **Step 4: Run tests to verify they pass**

- [ ] **Step 5: Commit**

```bash
git add index.css tests/global.a11y.test.tsx
git commit -m "feat(a11y): global focus styles, reduced motion, high contrast, fluid type"
```

---

## Phase 1C: Resume App Enhancements

### Task 11: Resume Table of Contents & Deep Linking

**Files:**
- Modify: `components/apps/Resume.tsx`

**Interfaces:**
- Consumes: `resume` data (sections with headings)
- Produces: TOC component (desktop sidebar, mobile drawer), scroll spy, URL hash sync

- [ ] **Step 1: Write failing tests**

```tsx
// tests/Resume.toc.test.tsx
test('TOC renders with all section headings', () => { ... });
test('clicking TOC link scrolls to section and updates URL hash', () => { ... });
test('scroll spy highlights active section in TOC', () => { ... });
test('TOC is sidebar on desktop, drawer on mobile', () => { ... });
```

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement in `components/apps/Resume.tsx`**

Add:
- Extract section IDs from resume data: `professional-summary`, `technical-skills`, `professional-experience`, `selected-projects`, `education`, `additional-information`
- Add `id` to each `<section>` element
- TOC component: sticky `aside` on `lg:` (≥1024px), fixed bottom drawer on mobile with toggle button
- `IntersectionObserver` for scroll spy (highlight active section)
- `useEffect` sync URL hash on scroll, scroll to hash on mount
- Copy link: click heading → `navigator.clipboard.writeText(location.href)` → toast

- [ ] **Step 4: Run tests to verify they pass**

- [ ] **Step 5: Commit**

```bash
git add components/apps/Resume.tsx tests/Resume.toc.test.tsx
git commit -m "feat(resume): table of contents, deep linking, scroll spy, copy section link"
```

---

### Task 12: Resume Print Styles & PDF Progress

**Files:**
- Modify: `components/apps/Resume.tsx`
- Modify: `src/utils/resumePdf.ts`
- Modify: `index.css`

**Interfaces:**
- Resume: Consumes `resume`, `isDownloading`; Produces print media query styles, progress UI
- resumePdf: Consumes `resume`; Produces PDF with progress callback support

- [ ] **Step 1: Write failing tests**

```tsx
// tests/Resume.print.test.tsx
test('print media hides UI chrome (dock, menubar, sidebar)', () => { ... });
test('PDF download shows progress bar and cancel button', () => { ... });
```

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement print styles in `index.css`**

```css
@media print {
  /* Hide all UI chrome */
  .dock-container, .menubar, .skip-link, .toc-sidebar, .toc-drawer,
  button[aria-label="Download PDF"], .toast { display: none !important; }
  
  /* Resume container */
  [data-resume-content] {
    box-shadow: none !important;
    border: none !important;
    max-width: none !important;
    width: 100% !important;
  }
  
  /* Page breaks */
  section { break-inside: avoid; }
  h2 { break-after: avoid; }
  
  /* Typography */
  * { color: black !important; background: white !important; }
  body { font-size: 11pt; line-height: 1.4; }
}
```

- [ ] **Step 4: Implement PDF progress in `src/utils/resumePdf.ts`**

Modify `createResumePDF()` to accept optional `onProgress?: (percent: number) => void`
Call during page generation (approximate per section)

- [ ] **Step 5: Update Resume component**

Add progress state, progress bar UI during download, cancel button (abort PDF generation)

- [ ] **Step 6: Run tests to verify they pass**

- [ ] **Step 7: Commit**

```bash
git add components/apps/Resume.tsx src/utils/resumePdf.ts index.css tests/Resume.print.test.tsx
git commit -m "feat(resume): print styles, PDF progress bar with cancel, error recovery"
```

---

### Task 13: Resume Share Button & SEO Meta Tags

**Files:**
- Modify: `components/apps/Resume.tsx`
- Modify: `index.html`

**Interfaces:**
- Resume: Consumes `resume`; Produces share button (Web Share API + clipboard fallback)
- index.html: Produces Open Graph, Twitter Cards, JSON-LD Person schema

- [ ] **Step 1: Write failing tests**

```tsx
// tests/Resume.share.test.tsx
test('share button uses Web Share API on mobile', () => { ... });
test('share button falls back to clipboard on desktop', () => { ... });
// tests/seo.test.tsx
test('index.html contains Open Graph tags', () => { ... });
test('index.html contains JSON-LD Person schema', () => { ... });
```

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement share in `components/apps/Resume.tsx`**

Add button in header:
```tsx
const handleShare = async () => {
  const url = window.location.href;
  if (navigator.share) {
    await navigator.share({ title: 'Abhishek Gupta - QA Automation Engineer', url });
  } else {
    await navigator.clipboard.writeText(url);
    // show toast "Link copied!"
  }
};
```

- [ ] **Step 4: Implement SEO in `index.html`**

Add to `<head>`:
```html
<!-- Open Graph -->
<meta property="og:type" content="profile" />
<meta property="og:title" content="Abhishek Gupta - QA Automation Engineer" />
<meta property="og:description" content="QA Automation Engineer specializing in Playwright, TypeScript, AI-assisted testing, and CI/CD pipelines." />
<meta property="og:image" content="/og-image.png" />
<meta property="og:url" content="https://your-domain.com" />

<!-- Twitter Cards -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Abhishek Gupta - QA Automation Engineer" />
<meta name="twitter:description" content="QA Automation Engineer | Playwright · TypeScript · AI-Assisted Testing · CI/CD" />

<!-- JSON-LD Person Schema -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Abhishek Gupta",
  "jobTitle": "QA Automation Engineer",
  "url": "https://your-domain.com",
  "email": "mailto:abhishekg9630@gmail.com",
  "knowsAbout": ["Playwright", "TypeScript", "Test Automation", "CI/CD", "AI-Assisted Testing", "JavaScript", "Python", "GraphQL"],
  "worksFor": { "@type": "Organization", "name": "Successive Digital" }
}
</script>
```

- [ ] **Step 5: Run tests to verify they pass**

- [ ] **Step 6: Commit**

```bash
git add components/apps/Resume.tsx index.html tests/Resume.share.test.tsx tests/seo.test.tsx
git commit -m "feat(resume): share button (Web Share API + clipboard), SEO meta tags (OG, Twitter, JSON-LD)"
```

---

### Task 14: Resume Fluid Typography & Error Recovery

**Files:**
- Modify: `components/apps/Resume.tsx`
- Modify: `index.css`

**Interfaces:**
- Consumes: `resume` data, `downloadError` state
- Produces: Fluid type scale, retry button on error

- [ ] **Step 1: Write failing tests**

```tsx
// tests/Resume.typography.test.tsx
test('font sizes use clamp() for fluid scaling', () => { ... });
test('error shows retry button that re-triggers download', () => { ... });
```

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement fluid typography in `index.css`**

```css
[data-resume-content] {
  --fs-h1: clamp(1.75rem, 1.5rem + 1.25vw, 2.5rem);
  --fs-h2: clamp(1.125rem, 1rem + 0.625vw, 1.5rem);
  --fs-body: clamp(0.875rem, 0.875rem + 0.25vw, 1rem);
  --fs-small: clamp(0.75rem, 0.75rem + 0.125vw, 0.875rem);
}
```

Apply to heading/paragraph styles in Resume component.

- [ ] **Step 4: Implement error recovery**

In Resume component: on `downloadError`, show retry button calling `handleDownloadPDF` again

- [ ] **Step 5: Run tests to verify they pass**

- [ ] **Step 6: Commit**

```bash
git add components/apps/Resume.tsx index.css tests/Resume.typography.test.tsx
git commit -m "feat(resume): fluid typography with clamp(), error retry button"
```

---

## Phase 1D: Validation & Integration

### Task 15: Run Full Test Suite & Type Check

**Files:** All modified files

- [ ] **Step 1: Run type check**

Run: `cd pod-mac-vite/pod && npm run typecheck`
Expected: PASS (no TypeScript errors)

- [ ] **Step 2: Run all tests**

Run: `cd pod-mac-vite/pod && npm test`
Expected: PASS (all new and existing tests)

- [ ] **Step 3: Build production**

Run: `cd pod-mac-vite/pod && npm run build`
Expected: PASS (successful build, bundle size within budget)

- [ ] **Step 4: Lint**

Run: `cd pod-mac-vite/pod && npm run lint`
Expected: PASS (no lint errors)

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: validation - typecheck, tests, build, lint all pass"
```

---

### Task 16: Manual Accessibility & Mobile Audit

**Files:** N/A (manual verification)

- [ ] **Step 1: Keyboard audit**

Tab through entire app: verify focus visible, logical order, Escape closes windows, Arrow keys navigate dock

- [ ] **Step 2: Screen reader audit (NVDA/VoiceOver)**

Navigate key flows: verify announcements for chat messages, loading states, errors

- [ ] **Step 3: Mobile device test**

Real device (iOS Safari, Chrome Android): verify touch gestures, dock swipe, window full-screen, pull-to-refresh

- [ ] **Step 4: Print test**

Chrome Print Preview → Save as PDF: verify clean output, no UI chrome, proper page breaks

- [ ] **Step 5: Lighthouse audit**

Run Lighthouse (mobile & desktop): Performance ≥90, Accessibility ≥95, Best Practices ≥90, SEO ≥90

- [ ] **Step 6: Document results**

Create `docs/superpowers/plans/2026-11-29-podfolio-ux-optimization-phase1-validation.md` with results

- [ ] **Step 7: Commit**

```bash
git add docs/superpowers/plans/2026-11-29-podfolio-ux-optimization-phase1-validation.md
git commit -m "docs: Phase 1 validation results - a11y, mobile, print, Lighthouse"
```

---

## Execution Order

```
Tasks 1-5 (Mobile)     →  Tasks 6-10 (a11y)  →  Tasks 11-14 (Resume)  →  Tasks 15-16 (Validation)
     │                      │                      │                          │
  Parallel               Parallel               Parallel                   Sequential
```

Within each workstream, tasks can run in parallel (different files). Cross-workstream dependencies: Task 3 (reduced motion) before Task 10; Task 5 (isMobile) before Tasks 1, 2, 4.

---

## Estimated Effort

| Workstream | Tasks | Est. Hours |
|------------|-------|------------|
| Mobile | 5 | 8-12 |
| Accessibility | 5 | 10-15 |
| Resume | 4 | 8-12 |
| Validation | 2 | 4-6 |
| **Total** | **16** | **30-45** |

---

## Next Steps After Phase 1

Phase 2 (Enhancements):
1. Command Palette (`Cmd/Ctrl+K`) - global search
2. Onboarding tour (Driver.js or custom)
3. Performance: skeleton screens, prefetch on hover

Phase 3 (Polish):
1. Multiple "Hire Me" CTAs
2. Analytics / visitor insights
3. Blog / writing section