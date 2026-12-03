import React from 'react';
import { motion } from 'motion/react';
import { transitions } from '../../src/types/motion';
import { resume } from '../../src/data/resume';

const sectionVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: transitions.springNormal }
};

const itemVariants = {
  initial: { opacity: 0, x: -10 },
  animate: { opacity: 1, x: 0, transition: transitions.springNormal }
};

const sidebarVariants = {
  initial: { opacity: 0, x: -30 },
  animate: { opacity: 1, x: 0, transition: { ...transitions.springNormal, delay: 0.1 } }
};

const cardVariants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1, transition: transitions.springNormal }
};

const tocVariants = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0, transition: transitions.springNormal }
};

const drawerVariants = {
  initial: { opacity: 0, y: '100%' },
  animate: { opacity: 1, y: 0, transition: transitions.springNormal },
  exit: { opacity: 0, y: '100%', transition: transitions.springNormal }
};

// Section configuration for TOC
const sections = [
  { id: 'professional-summary', title: 'Professional Summary' },
  { id: 'technical-skills', title: 'Technical Skills' },
  { id: 'professional-experience', title: 'Professional Experience' },
  { id: 'selected-projects', title: 'Selected Projects' },
  { id: 'education', title: 'Education' },
  { id: 'additional-information', title: 'Additional Information' },
];

export const Resume: React.FC = () => {
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [downloadError, setDownloadError] = React.useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = React.useState(0);
  const [isMobile, setIsMobile] = React.useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState('professional-summary');
  const downloadingRef = React.useRef(false);
  const abortControllerRef = React.useRef<AbortController | null>(null);
  const tocRef = React.useRef<HTMLDivElement>(null);
  const sectionRefs = React.useRef<Record<string, HTMLElement>>({});

  // Mobile detection
  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Scroll spy with IntersectionObserver
  React.useEffect(() => {
    if (!sectionRefs.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
            // Update URL hash without scrolling
            if (window.location.hash !== `#${entry.target.id}`) {
              history.replaceState(null, '', `#${entry.target.id}`);
            }
          }
        });
      },
      {
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0.1,
      }
    );

    Object.values(sectionRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Sync hash on mount
  React.useEffect(() => {
    if (window.location.hash) {
      const hash = window.location.hash.slice(1);
      if (sections.some((s) => s.id === hash)) {
        setActiveSection(hash);
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }
  }, []);

  // Copy section link
  const copySectionLink = (sectionId: string) => {
    const url = `${window.location.origin}${window.location.pathname}#${sectionId}`;
    navigator.clipboard.writeText(url).then(() => {
      // Toast notification would go here
      console.log(`Copied: ${url}`);
    });
  };

  // Scroll to section on TOC click
  const handleTocClick = (sectionId: string) => {
    const element = sectionRefs.current[sectionId];
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(sectionId);
      // Close drawer on mobile
      if (isMobile) setIsDrawerOpen(false);
    }
  };

  // Share function
  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: 'Abhishek Gupta - QA Automation Engineer', url });
    } else {
      await navigator.clipboard.writeText(url);
      // Toast notification would go here
      console.log('Link copied to clipboard!');
    }
  };

  const handleDownloadPDF = async () => {
    if (downloadingRef.current) return;
    downloadingRef.current = true;
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    setIsDownloading(true);
    setDownloadProgress(0);
    setDownloadError(null);
    try {
      const { createResumePDF } = await import('../../src/utils/resumePdf');
      const pdf = await createResumePDF({
        onProgress: (percent) => {
          if (!abortController.signal.aborted) {
            setDownloadProgress(percent);
          }
        },
        signal: abortController.signal,
      });
      // Check abort before saving
      if (abortController.signal.aborted) throw new DOMException('Aborted', 'AbortError');
      await pdf.save(resume.filename, { returnPromise: true });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        console.log('PDF generation cancelled');
      } else {
        console.error('Error generating PDF:', error);
        setDownloadError('PDF download failed. Please try again.');
      }
    } finally {
      if (!abortController.signal.aborted) {
        downloadingRef.current = false;
        setIsDownloading(false);
        setDownloadProgress(0);
      }
    }
  };

  const handleCancelDownload = () => {
    abortControllerRef.current?.abort();
    downloadingRef.current = false;
    setIsDownloading(false);
    setDownloadProgress(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-1 overflow-hidden bg-[#333]"
    >
      {/* TOC Sidebar (Desktop) */}
      {!isMobile && (
        <motion.div
          variants={sidebarVariants}
          className="hidden lg:flex w-48 lg:w-56 bg-[#2A2A2A] border-r border-black/30 flex-col overflow-y-auto shrink-0 py-6 px-4 gap-6 select-none"
        >
          <motion.div variants={tocVariants} className="mb-4">
            <h3 className="text-[10px] md:text-xs font-bold text-primary uppercase tracking-wider mb-3">Contents</h3>
            <nav className="space-y-2" aria-label="Table of contents">
              {sections.map((section) => (
                <motion.button
                  key={section.id}
                  onClick={() => handleTocClick(section.id)}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded text-[10px] md:text-xs font-medium transition-colors ${
                    activeSection === section.id
                      ? 'bg-primary/20 text-primary'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                  aria-current={activeSection === section.id ? 'true' : undefined}
                >
                  {section.title}
                </motion.button>
              ))}
            </nav>
          </motion.div>

          {/* Download PDF Button */}
          {isDownloading ? (
            <div className="flex items-center gap-2 bg-primary text-white px-3 py-2 rounded-lg text-xs font-semibold shadow-lg">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="material-symbols-outlined text-[16px]"
              >
                hourglass_empty
              </motion.span>
              <span className="flex-1 text-left">Generating... {downloadProgress}%</span>
              <motion.button
                onClick={handleCancelDownload}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-2 py-1 text-white/80 hover:text-white text-xs font-medium"
              >
                Cancel
              </motion.button>
            </div>
          ) : (
            <motion.button
              onClick={handleDownloadPDF}
              disabled={isDownloading}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              <motion.span
                className="material-symbols-outlined text-[16px]"
              >
                download
              </motion.span>
              Download PDF
            </motion.button>
          )}
        </motion.div>
      )}

      {/* Mobile TOC Drawer Trigger */}
      {isMobile && (
        <motion.button
          onClick={() => setIsDrawerOpen(true)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="lg:hidden fixed bottom-4 right-4 z-50 bg-primary text-white rounded-full p-3 shadow-lg"
          aria-label="Open table of contents"
        >
          <span className="material-symbols-outlined text-[24px]">menu_book</span>
        </motion.button>
      )}

      {/* Mobile TOC Drawer */}
      {isMobile && isDrawerOpen && (
        <motion.div
          initial="initial"
          animate="animate"
          exit="exit"
          variants={drawerVariants}
          className="fixed inset-0 z-50 lg:hidden"
        >
          <motion.div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsDrawerOpen(false)}
            aria-hidden="true"
          />
          <motion.div
            variants={drawerVariants}
            className="absolute bottom-0 left-0 right-0 max-h-[80vh] bg-white rounded-t-2xl shadow-2xl overflow-hidden"
          >
            <motion.div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Table of Contents</h3>
              <motion.button
                onClick={() => setIsDrawerOpen(false)}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="p-1 text-slate-400 hover:text-slate-600"
                aria-label="Close table of contents"
              >
                <span className="material-symbols-outlined text-[24px]">close</span>
              </motion.button>
            </motion.div>
            <motion.div className="p-4 overflow-y-auto max-h-[60vh]">
              <nav className="space-y-1" aria-label="Table of contents">
                {sections.map((section) => (
                  <motion.button
                    key={section.id}
                    onClick={() => handleTocClick(section.id)}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex items-center gap-2 w-full px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                      activeSection === section.id
                        ? 'bg-primary/10 text-primary'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                    aria-current={activeSection === section.id ? 'true' : undefined}
                  >
                    {section.title}
                  </motion.button>
                ))}
              </nav>
            </motion.div>
          </motion.div>
        </motion.div>
      )}

      {/* Main View */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12 flex flex-col items-center bg-[#323232]"
      >
        {/* Mobile Download Button */}
        {isDownloading ? (
          <div className="lg:hidden mb-4 flex items-center justify-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-lg w-full max-w-[600px]">
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="material-symbols-outlined text-[18px]"
            >
              hourglass_empty
            </motion.span>
            <span className="flex-1 text-left">Generating... {downloadProgress}%</span>
            <motion.button
              onClick={handleCancelDownload}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-2 py-1 text-white/80 hover:text-white text-sm font-medium"
            >
              Cancel
            </motion.button>
          </div>
        ) : (
          <motion.button
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="lg:hidden mb-4 flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg w-full max-w-[600px]"
          >
            <motion.span
              className="material-symbols-outlined text-[18px]"
            >
              download
            </motion.span>
            Download PDF
          </motion.button>
        )}

        {downloadError && (
          <p role="alert" className="mb-4 max-w-[600px] text-sm text-red-300">
            {downloadError}
          </p>
        )}

        <motion.div
          data-resume-content
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 400, damping: 35 }}
          className="bg-white w-full max-w-[600px] md:w-[600px] shadow-2xl shrink-0 flex flex-col font-sans"
          style={{
            fontSize: 'var(--fs-body)',
            lineHeight: '1.5',
          }}
>
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-slate-900 text-white p-6 md:p-8 border-b-4 border-primary"
          >
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              style={{ fontSize: 'var(--fs-h1)', fontWeight: 700, letterSpacing: '-0.02em' }}
            >
              {resume.name}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              style={{ fontSize: 'var(--fs-h2)', fontWeight: 600, color: 'var(--color-primary)' }}
            >
              {resume.headline}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              style={{ fontSize: 'var(--fs-small)', color: '#94a3b8' }}
            >
              {resume.location}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65 }}
              className="flex flex-wrap gap-4 mt-4 text-[10px] md:text-xs text-slate-300"
            >
              <div className="flex items-center gap-1">
                <motion.span
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="material-symbols-outlined text-[14px]"
                >
                  mail
                </motion.span>
                <span>{resume.email}</span>
              </div>
              <div className="flex items-center gap-1">
                <motion.span
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                  className="material-symbols-outlined text-[14px]"
                >
                  call
                </motion.span>
                <span>{resume.phone}</span>
              </div>
              <motion.button
                onClick={handleShare}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="p-1 text-slate-300 hover:text-primary hover:bg-slate-700 rounded"
                aria-label="Share profile"
              >
                <span className="material-symbols-outlined text-[14px]">share</span>
              </motion.button>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="p-6 md:p-8 flex-1 flex flex-col gap-5 md:gap-6 text-slate-800"
          >
            {/* Professional Summary */}
            <motion.section
              ref={(el) => { if (el) sectionRefs.current['professional-summary'] = el; }}
              id="professional-summary"
              variants={sectionVariants}
              className="space-y-3"
            >
              <div className="flex items-center justify-between">
                <motion.h2
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  style={{ fontSize: 'var(--fs-h2)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', borderBottom: '2px solid var(--color-primary)', paddingBottom: '4px', marginBottom: '12px', color: '#1e293b' }}
                  >
                    Professional Summary
                </motion.h2>
                <motion.button
                  onClick={() => copySectionLink('professional-summary')}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-1 text-slate-400 hover:text-primary hover:bg-slate-100 rounded"
                  aria-label="Copy link to Professional Summary"
                >
                  <span className="material-symbols-outlined text-[14px]">link</span>
                </motion.button>
              </div>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                style={{ fontSize: 'var(--fs-body)', lineHeight: 1.7, color: '#374151' }}
              >
                {resume.summary}
              </motion.p>
            </motion.section>

            {/* Skills */}
            <motion.section
              ref={(el) => { if (el) sectionRefs.current['technical-skills'] = el; }}
              id="technical-skills"
              variants={sectionVariants}
            >
              <div className="flex items-center justify-between">
                <motion.h2
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  style={{ fontSize: 'var(--fs-h2)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', borderBottom: '2px solid var(--color-primary)', paddingBottom: '4px', marginBottom: '12px', color: '#1e293b' }}
                >
                  Technical Skills
                </motion.h2>
                <motion.button
                  onClick={() => copySectionLink('technical-skills')}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-1 text-slate-400 hover:text-primary hover:bg-slate-100 rounded"
                  aria-label="Copy link to Technical Skills"
                >
                  <span className="material-symbols-outlined text-[14px]">link</span>
                </motion.button>
              </div>
              <motion.div
                className="grid grid-cols-1 md:grid-cols-3 gap-3"
                variants={{ animate: { transition: { staggerChildren: 0.05 } } }}
              >
                {resume.skills.map((skill) => (
                  <motion.div key={skill.label} variants={itemVariants}>
                    <motion.h4
                      style={{ fontSize: 'var(--fs-h2)', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}
                    >
                      {skill.label}
                    </motion.h4>
                    <motion.p
                      style={{ fontSize: 'var(--fs-body)', lineHeight: 1.6, color: '#374151' }}
                    >
                      {skill.skills}
                    </motion.p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.section>

            {/* Experience */}
            <motion.section
              ref={(el) => { if (el) sectionRefs.current['professional-experience'] = el; }}
              id="professional-experience"
              variants={sectionVariants}
            >
              <div className="flex items-center justify-between">
                <motion.h2
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-[11px] md:text-xs font-bold uppercase tracking-widest border-b-2 border-slate-300 pb-1 mb-3 text-slate-900"
                >
                  Professional Experience
                </motion.h2>
                <motion.button
                  onClick={() => copySectionLink('professional-experience')}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-1 text-slate-400 hover:text-primary hover:bg-slate-100 rounded"
                  aria-label="Copy link to Professional Experience"
                >
                  <span className="material-symbols-outlined text-[14px]">link</span>
                </motion.button>
              </div>
              <motion.div
                className="space-y-4"
                variants={{ animate: { transition: { staggerChildren: 0.05 } } }}
              >
                {resume.experience.map((exp) => (
                  <motion.div key={exp.title} variants={itemVariants}>
                    <div className="flex justify-between items-start mb-1">
                      <motion.h3
                        whileHover={{ color: 'var(--color-accent-primary)' }}
                        className="text-[11px] md:text-xs font-bold text-slate-900"
                      >
                        {exp.title}
                      </motion.h3>
                      <span className="text-[9px] md:text-[10px] text-slate-500 font-medium whitespace-nowrap">{exp.period}</span>
                    </div>
                    <motion.p
                      className="text-[10px] text-primary font-bold mb-2"
                    >
                      {exp.company}
                    </motion.p>
                    <ul className="text-[9px] md:text-[10px] text-slate-600 space-y-1 ml-4 list-disc">
                      {exp.items.map((item, j) => (
                        <motion.li key={j} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: j * 0.05 }}>
                          {item}
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </motion.div>
            </motion.section>

            {/* Projects */}
            <motion.section
              ref={(el) => { if (el) sectionRefs.current['selected-projects'] = el; }}
              id="selected-projects"
              variants={sectionVariants}
            >
              <div className="flex items-center justify-between">
                <motion.h2
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-[11px] md:text-xs font-bold uppercase tracking-widest border-b-2 border-slate-300 pb-1 mb-3 text-slate-900"
                >
                  Selected Projects
                </motion.h2>
                <motion.button
                  onClick={() => copySectionLink('selected-projects')}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-1 text-slate-400 hover:text-primary hover:bg-slate-100 rounded"
                  aria-label="Copy link to Selected Projects"
                >
                  <span className="material-symbols-outlined text-[14px]">link</span>
                </motion.button>
              </div>
              <motion.div className="space-y-3" variants={{ animate: { transition: { staggerChildren: 0.05 } } }}>
                {resume.projects.map((proj) => (
                  <motion.div key={proj.title} variants={itemVariants}>
                    <motion.h3
                      whileHover={{ color: 'var(--color-accent-primary)' }}
                      className="text-[11px] md:text-xs font-bold text-slate-900"
                    >
                      {proj.title}
                    </motion.h3>
                    <ul className="text-[9px] md:text-[10px] text-slate-600 space-y-1 ml-4 list-disc mt-1">
                      {proj.items.map((item, j) => (
                        <motion.li key={j} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: j * 0.05 }}>
                          {item}
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </motion.div>
            </motion.section>

            {/* Education */}
            <motion.section
              ref={(el) => { if (el) sectionRefs.current['education'] = el; }}
              id="education"
              variants={sectionVariants}
            >
              <div className="flex items-center justify-between">
                <motion.h2
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-[11px] md:text-xs font-bold uppercase tracking-widest border-b-2 border-slate-300 pb-1 mb-3 text-slate-900"
                >
                  Education
                </motion.h2>
                <motion.button
                  onClick={() => copySectionLink('education')}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-1 text-slate-400 hover:text-primary hover:bg-slate-100 rounded"
                  aria-label="Copy link to Education"
                >
                  <span className="material-symbols-outlined text-[14px]">link</span>
                </motion.button>
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-[11px] md:text-xs font-bold text-slate-900">{resume.education.degree}</h3>
                    <p className="text-[10px] text-primary font-semibold">{resume.education.institution}</p>
                    <p className="text-[9px] md:text-[10px] text-slate-500">{resume.education.location} • {resume.education.grade}</p>
                  </div>
                  <span className="text-[9px] md:text-[10px] text-slate-500 font-medium whitespace-nowrap">{resume.education.period}</span>
                </div>
              </motion.div>
            </motion.section>

            {/* Additional Information */}
            <motion.section
              ref={(el) => { if (el) sectionRefs.current['additional-information'] = el; }}
              id="additional-information"
              variants={sectionVariants}
            >
              <div className="flex items-center justify-between">
                <motion.h2
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-[11px] md:text-xs font-bold uppercase tracking-widest border-b-2 border-slate-300 pb-1 mb-3 text-slate-900"
                >
                  Additional Information
                </motion.h2>
                <motion.button
                  onClick={() => copySectionLink('additional-information')}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-1 text-slate-400 hover:text-primary hover:bg-slate-100 rounded"
                  aria-label="Copy link to Additional Information"
                >
                  <span className="material-symbols-outlined text-[14px]">link</span>
                </motion.button>
              </div>
              <motion.div className="space-y-2" variants={{ animate: { transition: { staggerChildren: 0.05 } } }}>
                {resume.additional.map((info) => (
                  <motion.div key={info.label} variants={itemVariants}>
                    <motion.h4 className="text-[9px] md:text-[10px] font-bold text-slate-900">{info.label}</motion.h4>
                    <motion.p className="text-[9px] md:text-[10px] text-slate-700">{info.value}</motion.p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.section>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="p-4 text-center text-[9px] text-slate-400 border-t border-slate-200"
          >
            <p>Abhishek Gupta • QA Automation Engineer</p>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};