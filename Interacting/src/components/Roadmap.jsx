import React from 'react';
import { Award, Compass, Play, BookOpen } from 'lucide-react';
import { SECTIONS } from './Header';

export default function Roadmap({ currentSection, onNavigate, progress = {} }) {
  const chapters = SECTIONS.filter(s => typeof s.id === 'number');

  const getStatus = (id) => {
    if (currentSection === id) return 'current';
    if (progress[id]) return 'completed';
    
    // Check if the previous one is completed (to allow sequential unlocking visualization)
    const index = chapters.findIndex(c => c.id === id);
    if (index === 0) return 'unlocked';
    const prevChapter = chapters[index - 1];
    if (progress[prevChapter.id]) return 'unlocked';
    
    return 'locked';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#10b981'; // green
      case 'current': return '#06b6d4'; // cyan
      case 'unlocked': return '#6366f1'; // indigo
      default: return 'rgba(255,255,255,0.15)'; // gray
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <Compass size={24} color="#6366f1" />
        <h2>Your Deep Learning Learning Path</h2>
        <p style={{ marginTop: '0.25rem' }}>Interact with the nodes to jump into any chapter of deep learning.</p>
      </div>

      <div style={styles.mapWrapper}>
        {/* SVG connection lines connecting nodes */}
        <svg style={styles.svgOverlay}>
          {chapters.map((ch, idx) => {
            if (idx === chapters.length - 1) return null;
            const nextCh = chapters[idx + 1];
            
            const col = idx % 2;
            const nextCol = (idx + 1) % 2;
            
            // simple grid calculation for line routing
            const x1 = col === 0 ? '30%' : '70%';
            const y1 = `${50 + idx * 100}px`;
            const x2 = nextCol === 0 ? '30%' : '70%';
            const y2 = `${50 + (idx + 1) * 100}px`;

            const status = getStatus(nextCh.id);
            const isCompleted = progress[ch.id];

            return (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isCompleted ? '#10b981' : 'rgba(255,255,255,0.06)'}
                strokeWidth={isCompleted ? 3 : 2}
                strokeDasharray={status === 'locked' ? '4 4' : 'none'}
                style={{ transition: 'stroke 0.3s, stroke-width 0.3s' }}
              />
            );
          })}
        </svg>

        {/* Render Chapters */}
        <div style={styles.nodeList}>
          {chapters.map((ch, idx) => {
            const status = getStatus(ch.id);
            const color = getStatusColor(status);
            const alignRight = idx % 2 === 1;

            return (
              <div 
                key={ch.id} 
                style={{
                  ...styles.nodeRow,
                  justifyContent: alignRight ? 'flex-end' : 'flex-start',
                  // Alternate alignment offset
                  paddingLeft: alignRight ? '0' : '15%',
                  paddingRight: alignRight ? '15%' : '0',
                }}
              >
                <div 
                  onClick={() => onNavigate(ch.id)}
                  style={{
                    ...styles.nodeCard,
                    borderColor: currentSection === ch.id ? '#06b6d4' : 'rgba(255,255,255,0.08)',
                    opacity: status === 'locked' ? 0.6 : 1
                  }}
                  className="glass-card"
                >
                  <div style={{ ...styles.nodeIndicator, backgroundColor: color }}>
                    {idx + 1}
                  </div>
                  
                  <div style={styles.nodeDetails}>
                    <div style={styles.nodeTitle}>{ch.label}</div>
                    <div style={{
                      ...styles.nodeStatusLabel,
                      color: color
                    }}>
                      {status.toUpperCase()}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={styles.footer}>
        <button style={styles.startBtn} onClick={() => {
          // Find first uncompleted chapter
          const next = chapters.find(c => !progress[c.id]) || chapters[0];
          onNavigate(next.id);
        }}>
          <Play size={16} />
          <span>Resume Journey</span>
        </button>
        <button style={styles.sandboxBtn} onClick={() => onNavigate('sandbox')}>
          <BookOpen size={16} />
          <span>Enter Sandbox Playground</span>
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
    height: '100%',
    padding: '3rem 2rem',
    overflowY: 'auto',
    backgroundColor: '#09090b',
    position: 'relative'
  },
  header: {
    textAlign: 'center',
    marginBottom: '3rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.25rem'
  },
  mapWrapper: {
    position: 'relative',
    width: '100%',
    maxWidth: '800px',
    marginBottom: '3rem'
  },
  svgOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 0
  },
  nodeList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '40px',
    position: 'relative',
    zIndex: 1
  },
  nodeRow: {
    display: 'flex',
    width: '100%'
  },
  nodeCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    width: '320px',
    padding: '1.25rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    userSelect: 'none'
  },
  nodeIndicator: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '0.95rem',
    color: '#000',
    boxShadow: '0 0 12px rgba(255,255,255,0.1)'
  },
  nodeDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  },
  nodeTitle: {
    fontWeight: 600,
    fontSize: '0.95rem',
    color: '#fff'
  },
  nodeStatusLabel: {
    fontSize: '0.7rem',
    fontWeight: 700,
    letterSpacing: '0.05em'
  },
  footer: {
    display: 'flex',
    gap: '1.5rem',
    marginTop: '2rem',
    zIndex: 5
  },
  startBtn: {
    background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
    border: 'none',
    color: 'white',
    padding: '0.9rem 2rem',
    borderRadius: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)',
    transition: 'transform 0.2s'
  },
  sandboxBtn: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: 'white',
    padding: '0.9rem 2rem',
    borderRadius: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'background-color 0.2s'
  }
};
