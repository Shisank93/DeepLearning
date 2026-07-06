import React from 'react';
import { Award, Compass, RefreshCw, Layers, CheckCircle2 } from 'lucide-react';

export default function Summary({ progress = {}, onNavigate, onResetProgress }) {
  const completedCount = Object.values(progress).filter(Boolean).length;
  const isFinishedAll = completedCount >= 13;

  return (
    <div style={styles.container}>
      <div style={styles.card} className="glass-card">
        <div style={styles.header}>
          <Award size={36} color={isFinishedAll ? '#10b981' : '#6366f1'} style={styles.glowIcon} />
          <h2>Course Completion Summary</h2>
        </div>

        {isFinishedAll ? (
          <div style={styles.certificate} className="glow-node-cyan">
            <div style={styles.certHeader}>CONGRATULATIONS</div>
            <div style={styles.certTitle}>Certificate of Intuition</div>
            <div style={styles.certDesc}>This certifies that the user has successfully interacted with vectors, activated neurons, calculated losses, and propagated gradients back to build a solid geometric intuition of</div>
            <div style={styles.certSubject}>DEEP LEARNING & BACKPROPAGATION</div>
            <div style={styles.certFooter}>
              <span>Issued by Antigravity Interactive Engine</span>
              <span>100% Complete</span>
            </div>
          </div>
        ) : (
          <div style={styles.inProgressBox}>
            <Compass size={24} color="#6366f1" />
            <p>You have completed <strong>{completedCount} out of 13</strong> chapters. Finish all chapters to unlock your Certificate of Intuition!</p>
          </div>
        )}

        <div style={styles.recapList}>
          <h3>Concept Recaps</h3>
          <div style={styles.recapGrid}>
            <div style={styles.recapItem} className="glass-card">
              <CheckCircle2 size={16} color="#10b981" />
              <div>
                <strong>Perceptron</strong>: Maps inputs to binary step outcomes via weights and bias.
              </div>
            </div>
            <div style={styles.recapItem} className="glass-card">
              <CheckCircle2 size={16} color="#10b981" />
              <div>
                <strong>Vector Math</strong>: Dot product measures alignment and projects weights onto inputs.
              </div>
            </div>
            <div style={styles.recapItem} className="glass-card">
              <CheckCircle2 size={16} color="#10b981" />
              <div>
                <strong>Activations</strong>: Curvature (non-linearities) bends coordinate grids to isolate non-linear classes.
              </div>
            </div>
            <div style={styles.recapItem} className="glass-card">
              <CheckCircle2 size={16} color="#10b981" />
              <div>
                <strong>Loss & Optimization</strong>: Gradient descent slides parameters down loss surfaces by stepping opposite to the slope.
              </div>
            </div>
          </div>
        </div>

        <div style={styles.actionRow}>
          <button style={styles.btnPrimary} onClick={() => onNavigate('roadmap')}>
            View Roadmap Path
          </button>
          <button style={styles.btnSecondary} onClick={onResetProgress}>
            <RefreshCw size={14} /> Restart Course
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
    padding: '2rem',
    backgroundColor: '#09090b',
    overflowY: 'auto'
  },
  card: {
    width: '100%',
    maxWidth: '650px',
    padding: '2.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    textAlign: 'center',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem'
  },
  glowIcon: {
    filter: 'drop-shadow(0 0 10px rgba(99, 102, 241, 0.4))'
  },
  certificate: {
    padding: '2.5rem',
    backgroundColor: 'rgba(18, 18, 24, 0.95)',
    border: '2.5px solid #06b6d4',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    position: 'relative',
    boxShadow: '0 0 25px rgba(6,182,212,0.15)'
  },
  certHeader: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#06b6d4',
    letterSpacing: '0.2em'
  },
  certTitle: {
    fontSize: '1.5rem',
    fontWeight: 700,
    letterSpacing: '-0.02em',
    color: '#fff'
  },
  certDesc: {
    fontSize: '0.8rem',
    lineHeight: '1.5',
    color: '#a1a1aa'
  },
  certSubject: {
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#6366f1',
    letterSpacing: '0.05em'
  },
  certFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.7rem',
    color: '#71717a',
    borderTop: '1px solid rgba(255,255,255,0.08)',
    paddingTop: '0.75rem',
    marginTop: '0.5rem'
  },
  inProgressBox: {
    padding: '1.5rem',
    backgroundColor: 'rgba(99,102,241,0.04)',
    border: '1px solid rgba(99,102,241,0.12)',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.9rem',
    color: '#e2e8f0'
  },
  recapList: {
    textAlign: 'left'
  },
  recapGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.75rem',
    marginTop: '0.75rem'
  },
  recapItem: {
    padding: '0.75rem 1rem',
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'flex-start',
    fontSize: '0.8rem',
    lineHeight: '1.4',
    border: '1px solid rgba(255,255,255,0.04)'
  },
  actionRow: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
    marginTop: '1rem'
  },
  btnPrimary: {
    background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
    border: 'none',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '10px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  btnSecondary: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '10px',
    fontWeight: 500,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem'
  }
};
