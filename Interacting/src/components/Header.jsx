import React, { useState } from 'react';
import { Layers, ChevronDown, Compass, Award, Play, HelpCircle, X, Sparkles, BookOpen } from 'lucide-react';

export const SECTIONS = [
  { id: 'home', label: 'Home', isSpecial: true },
  { id: 'roadmap', label: 'Roadmap', isSpecial: true },
  { id: 1, label: 'Ch 1: Why DL?' },
  { id: 2, label: 'Ch 2: History' },
  { id: 3, label: 'Ch 3: Perceptron' },
  { id: 4, label: 'Ch 4: Vectors' },
  { id: 5, label: 'Ch 5: Bias' },
  { id: 6, label: 'Ch 6: Activations' },
  { id: 7, label: 'Ch 7: Why Activations?' },
  { id: 8, label: 'Ch 8: Neural Networks' },
  { id: 9, label: 'Ch 9: Forward Prop' },
  { id: 10, label: 'Ch 10: Loss' },
  { id: 11, label: 'Ch 11: Gradient' },
  { id: 12, label: 'Ch 12: Gradient Descent' },
  { id: 13, label: 'Ch 13: Backprop' },
  { id: 'sandbox', label: 'Sandbox', isSpecial: true },
  { id: 'challenge', label: 'Challenge Mode', isSpecial: true },
  { id: 'summary', label: 'Summary', isSpecial: true }
];

export default function Header({ currentSection, onNavigate, progress = {} }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const getCurrentLabel = () => {
    const active = SECTIONS.find(s => s.id === currentSection);
    return active ? active.label : 'Select Section';
  };

  const getCompletedCount = () => {
    return Object.values(progress).filter(Boolean).length;
  };

  const totalChapters = SECTIONS.filter(s => typeof s.id === 'number').length;

  return (
    <header style={styles.header}>
      {/* Brand logo */}
      <div style={styles.brand} onClick={() => onNavigate('home')}>
        <Layers size={20} color="#6366f1" style={{ filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.6))' }} />
        <span style={styles.brandText}>Antigravity <span style={styles.brandSub}>DL Lab</span></span>
      </div>

      {/* Main Chapter Selector dropdown */}
      <div style={{ position: 'relative' }}>
        <button style={styles.dropdownButton} onClick={() => setDropdownOpen(!dropdownOpen)}>
          <BookOpen size={16} />
          <span>{getCurrentLabel()}</span>
          <ChevronDown size={14} style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }} />
        </button>

        {dropdownOpen && (
          <>
            <div style={styles.backdrop} onClick={() => setDropdownOpen(false)} />
            <div style={styles.dropdownMenu} className="glass-card">
              <div style={styles.dropdownHeader}>Interactive Roadmap</div>
              <div style={styles.dropdownGrid}>
                {SECTIONS.map((section) => {
                  const isCompleted = progress[section.id];
                  const isActive = currentSection === section.id;
                  return (
                    <button
                      key={section.id}
                      onClick={() => {
                        onNavigate(section.id);
                        setDropdownOpen(false);
                      }}
                      style={{
                        ...styles.dropdownItem,
                        ...(isActive ? styles.dropdownItemActive : {}),
                        ...(section.isSpecial ? styles.specialItem : {})
                      }}
                    >
                      <span style={{
                        ...styles.statusDot,
                        backgroundColor: isActive 
                          ? '#06b6d4' 
                          : isCompleted 
                            ? '#10b981' 
                            : 'rgba(255,255,255,0.15)'
                      }} />
                      {section.label}
                      {isCompleted && <span style={styles.completedBadge}>✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Right Controls */}
      <div style={styles.rightControls}>
        {/* Progress Tracker */}
        <div style={styles.progressContainer}>
          <div style={styles.progressBarBg}>
            <div style={{
              ...styles.progressBarFill,
              width: `${(getCompletedCount() / totalChapters) * 100}%`
            }} />
          </div>
          <span style={styles.progressText}>
            {getCompletedCount()}/{totalChapters} Chapters
          </span>
        </div>

        {/* Action icons */}
        <button 
          title="Roadmap Overview" 
          onClick={() => onNavigate('roadmap')} 
          style={{ ...styles.navIcon, color: currentSection === 'roadmap' ? '#06b6d4' : '#fff' }}
        >
          <Compass size={18} />
        </button>

        <button 
          title="Interactive Sandbox" 
          onClick={() => onNavigate('sandbox')} 
          style={{ ...styles.navIcon, color: currentSection === 'sandbox' ? '#6366f1' : '#fff' }}
        >
          <Play size={18} />
        </button>

        <button 
          title="Challenge Mode" 
          onClick={() => onNavigate('challenge')} 
          style={{ ...styles.navIcon, color: currentSection === 'challenge' ? '#f59e0b' : '#fff' }}
        >
          <Award size={18} />
        </button>

        <button 
          title="Keyboard Shortcuts" 
          onClick={() => setShortcutsOpen(true)} 
          style={styles.navIcon}
        >
          <HelpCircle size={18} />
        </button>
      </div>

      {/* Shortcuts Modal */}
      {shortcutsOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent} className="glass-card">
            <div style={styles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={18} color="#6366f1" />
                <h3>Keyboard Controls & Shortcuts</h3>
              </div>
              <button style={styles.closeBtn} onClick={() => setShortcutsOpen(false)}>
                <X size={18} />
              </button>
            </div>
            
            <div style={styles.shortcutGrid}>
              <div style={styles.shortcutRow}>
                <span style={styles.kbd}>Right Arrow</span>
                <span>Next Chapter / Step</span>
              </div>
              <div style={styles.shortcutRow}>
                <span style={styles.kbd}>Left Arrow</span>
                <span>Previous Chapter / Step</span>
              </div>
              <div style={styles.shortcutRow}>
                <span style={styles.kbd}>R</span>
                <span>Go to Learning Roadmap</span>
              </div>
              <div style={styles.shortcutRow}>
                <span style={styles.kbd}>S</span>
                <span>Open Sandbox Workspace</span>
              </div>
              <div style={styles.shortcutRow}>
                <span style={styles.kbd}>C</span>
                <span>Launch Challenge Mode</span>
              </div>
              <div style={styles.shortcutRow}>
                <span style={styles.kbd}>H</span>
                <span>Go to Welcome Screen</span>
              </div>
            </div>
            
            <div style={styles.modalFooter}>
              Press any of the key bindings at any point in the dashboard.
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

const styles = {
  header: {
    height: '60px',
    backgroundColor: 'rgba(9, 9, 11, 0.8)',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 2rem',
    zIndex: 100,
    userSelect: 'none'
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    cursor: 'pointer',
    transition: 'opacity 0.2s'
  },
  brandText: {
    fontWeight: 700,
    fontSize: '1.05rem',
    letterSpacing: '-0.02em',
    color: '#fff'
  },
  brandSub: {
    color: '#a1a1aa',
    fontWeight: 400,
    fontSize: '0.9rem'
  },
  dropdownButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: '#fff',
    padding: '0.5rem 1rem',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: 500,
    transition: 'background-color 0.2s'
  },
  dropdownMenu: {
    position: 'absolute',
    top: '50px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '380px',
    maxHeight: '420px',
    overflowY: 'auto',
    zIndex: 1000,
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  dropdownHeader: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#71717a',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '0.5rem'
  },
  dropdownGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '0.25rem'
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    background: 'transparent',
    border: 'none',
    color: '#a1a1aa',
    padding: '0.5rem 0.75rem',
    borderRadius: '8px',
    textAlign: 'left',
    cursor: 'pointer',
    fontSize: '0.85rem',
    width: '100%',
    transition: 'background-color 0.2s, color 0.2s'
  },
  dropdownItemActive: {
    background: 'rgba(255,255,255,0.06)',
    color: '#fff',
    fontWeight: 600
  },
  specialItem: {
    color: '#6366f1',
    fontWeight: 500
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%'
  },
  completedBadge: {
    marginLeft: 'auto',
    color: '#10b981',
    fontSize: '0.75rem',
    fontWeight: 700
  },
  rightControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem'
  },
  progressContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '0.25rem',
    marginRight: '0.5rem'
  },
  progressBarBg: {
    width: '100px',
    height: '4px',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: '2px',
    overflow: 'hidden'
  },
  progressBarFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #6366f1, #06b6d4)',
    transition: 'width 0.3s ease'
  },
  progressText: {
    fontSize: '0.7rem',
    color: '#71717a',
    fontFamily: 'monospace'
  },
  navIcon: {
    background: 'transparent',
    border: 'none',
    color: '#71717a',
    cursor: 'pointer',
    width: '34px',
    height: '34px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.2s, color 0.2s'
  },
  backdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    zIndex: 999,
    background: 'transparent'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0,0,0,0.6)',
    backdropFilter: 'blur(4px)',
    zIndex: 10000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalContent: {
    width: '420px',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    paddingBottom: '0.75rem'
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: '#71717a',
    cursor: 'pointer'
  },
  shortcutGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  },
  shortcutRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '0.9rem'
  },
  kbd: {
    fontFamily: 'monospace',
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.15)',
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.8rem',
    color: '#06b6d4',
    boxShadow: '0 2px 0 rgba(0,0,0,0.3)'
  },
  modalFooter: {
    fontSize: '0.75rem',
    color: '#71717a',
    textAlign: 'center',
    borderTop: '1px solid rgba(255,255,255,0.08)',
    paddingTop: '0.75rem'
  }
};
