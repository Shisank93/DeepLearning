import React, { useState } from 'react';
import { Upload, ChevronRight, Play, Cpu, Sparkles } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

const PRESETS = {
  Digit3: [
    0,0,1,1,1,1,0,0,
    0,1,0,0,0,0,1,0,
    0,0,0,0,0,1,0,0,
    0,0,0,1,1,0,0,0,
    0,0,0,0,0,1,0,0,
    0,1,0,0,0,0,1,0,
    0,0,1,1,1,1,0,0,
    0,0,0,0,0,0,0,0
  ],
  Digit1: [
    0,0,0,1,1,0,0,0,
    0,0,1,1,1,0,0,0,
    0,0,0,1,1,0,0,0,
    0,0,0,1,1,0,0,0,
    0,0,0,1,1,0,0,0,
    0,0,0,1,1,0,0,0,
    0,0,1,1,1,1,0,0,
    0,0,0,0,0,0,0,0
  ],
  Cross: [
    1,0,0,0,0,0,0,1,
    0,1,0,0,0,0,1,0,
    0,0,1,0,0,1,0,0,
    0,0,0,1,1,0,0,0,
    0,0,0,1,1,0,0,0,
    0,0,1,0,0,1,0,0,
    0,1,0,0,0,0,1,0,
    1,0,0,0,0,0,0,1
  ]
};

export default function Chapter1_WhyDL({ onComplete }) {
  const [grid, setGrid] = useState(PRESETS.Digit3);
  const [mode, setMode] = useState('ml'); // 'ml' or 'dl'
  const [filterX, setFilterX] = useState([0, 1, 0]); // horizontal feature filter
  const [filterY, setFilterY] = useState([0, 1, 0]); // vertical feature filter
  const [animating, setAnimating] = useState(false);

  const togglePixel = (idx) => {
    const next = [...grid];
    next[idx] = next[idx] === 1 ? 0 : 1;
    setGrid(next);
  };

  const handlePreset = (name) => {
    setGrid(PRESETS[name]);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Render image to hidden small canvas and extract 8x8 grid
        const canvas = document.createElement('canvas');
        canvas.width = 8;
        canvas.height = 8;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 8, 8);
        const data = ctx.getImageData(0, 0, 8, 8).data;
        const nextGrid = [];
        for (let i = 0; i < 64; i++) {
          const r = data[i * 4];
          const g = data[i * 4 + 1];
          const b = data[i * 4 + 2];
          // simple thresholding
          const brightness = (r + g + b) / 3;
          nextGrid.push(brightness < 127 ? 1 : 0);
        }
        setGrid(nextGrid);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Why Deep Learning?</h1>
        <p>
          Traditional <strong>Machine Learning (ML)</strong> algorithms rely on human experts to extract hand-engineered features from raw inputs (e.g. searching for specific edge configurations to identify a shape).
        </p>
        <p>
          In contrast, <strong>Deep Learning (DL)</strong> maps raw pixel representations directly to outputs. It automates feature extraction through layers of mathematical weights.
        </p>

        <div style={styles.tabContainer}>
          <button 
            onClick={() => setMode('ml')} 
            style={{...styles.tab, ...(mode === 'ml' ? styles.tabActive : {})}}
          >
            Machine Learning (Manual Features)
          </button>
          <button 
            onClick={() => setMode('dl')} 
            style={{...styles.tab, ...(mode === 'dl' ? styles.tabActive : {})}}
          >
            Deep Learning (Raw Pixel Flow)
          </button>
        </div>

        {mode === 'ml' ? (
          <div>
            <h3>1. Feature Engineering</h3>
            <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
              We must extract manual features first. Below, we select a vertical center filter and a horizontal center filter to find alignment lines.
            </p>
            <div style={styles.filtersBox}>
              <div style={styles.filter}>
                <span style={{ fontSize: '0.75rem' }}>Vert Filter:</span>
                <span style={styles.filterBadge}>[0, 1, 0]</span>
              </div>
              <div style={styles.filter}>
                <span style={{ fontSize: '0.75rem' }}>Horiz Filter:</span>
                <span style={styles.filterBadge}>[0, 1, 0]</span>
              </div>
            </div>
            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
              Only after these are calculated, can we make a classification decision.
            </p>
          </div>
        ) : (
          <div>
            <h3>2. Representation Learning</h3>
            <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
              The Deep Learning system removes human feature design. We feed raw pixels, and weights learn to create their own hidden representation.
            </p>
            <div style={styles.glowBox} className="glow-node-cyan">
              <Sparkles size={16} color="#06b6d4" />
              <span>Feature engineering steps disappear; filters are learned from data!</span>
            </div>
          </div>
        )}

        <div style={{ marginTop: '1rem' }}>
          <h4>Select Preset Shape or Draw Below:</h4>
          <div style={styles.presetGroup}>
            <button style={styles.smallBtn} onClick={() => handlePreset('Digit3')}>Digit "3"</button>
            <button style={styles.smallBtn} onClick={() => handlePreset('Digit1')}>Digit "1"</button>
            <button style={styles.smallBtn} onClick={() => handlePreset('Cross')}>Cross "X"</button>
            
            <label style={styles.uploadBtn}>
              <Upload size={14} /> Upload Custom
              <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
            </label>
          </div>
        </div>

        <QuizCard
          question="What is the core difference in representation between classical ML and Deep Learning?"
          options={[
            "ML uses continuous values whereas DL only uses binary categories",
            "ML requires humans to design input features, while DL learns them automatically",
            "DL requires manually designing more complex filters than classical ML"
          ]}
          correctAnswer={1}
          explanation="Deep Learning uses hidden layers to automatically discover representation features from raw pixels, eliminating hand-crafted feature engineering."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.canvasContainer} className="glass-card">
          <div style={styles.visualHeader}>
            <Cpu size={18} color="#6366f1" />
            <h3 style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>
              {mode === 'ml' ? 'ML PIPELINE' : 'DEEP LEARNING DIRECT PIPELINE'}
            </h3>
          </div>

          <div style={styles.pipelineFlex}>
            {/* 8x8 pixel editor */}
            <div style={styles.gridWrapper}>
              <div style={styles.label}>Raw Image (8x8)</div>
              <div style={styles.pixelGrid}>
                {grid.map((val, idx) => (
                  <div
                    key={idx}
                    onClick={() => togglePixel(idx)}
                    style={{
                      ...styles.pixel,
                      backgroundColor: val === 1 ? '#6366f1' : '#18181b',
                      borderColor: 'rgba(255,255,255,0.04)'
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Transition pipeline */}
            <div style={styles.arrowCol}>
              <ChevronRight size={24} color="#71717a" />
            </div>

            {/* Feature stage */}
            {mode === 'ml' ? (
              <div style={styles.featureBox} className="glass-card">
                <div style={styles.boxTitle}>Manual Feature Engineering</div>
                <div style={styles.subtext}>Extracts edges & corners</div>
                <div style={styles.filtersVisualization}>
                  <div style={styles.miniGrid}>
                    <div style={styles.miniBar} />
                    <div style={styles.miniBarActive} />
                    <div style={styles.miniBar} />
                  </div>
                  <div style={styles.miniGrid}>
                    <div style={styles.miniBar} />
                    <div style={styles.miniBarActive} />
                    <div style={styles.miniBar} />
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ ...styles.featureBox, opacity: 0.15, transform: 'scale(0.9)', transition: 'all 0.4s' }}>
                <div style={styles.boxTitle}>Manual Feature Engineering</div>
                <div style={styles.subtext}>Deleted by representation learning</div>
              </div>
            )}

            <div style={styles.arrowCol}>
              <ChevronRight size={24} color="#71717a" />
            </div>

            {/* Model output */}
            <div style={styles.outputBox} className="glass-card">
              <div style={styles.boxTitle}>Classifier Layer</div>
              <div style={styles.weightNodes}>
                <div style={styles.circleNode} />
                <div style={styles.circleNode} />
              </div>
              <div style={{ ...styles.predictionText, color: '#10b981' }}>
                Digit Identified
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  tabContainer: {
    display: 'flex',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: '10px',
    padding: '0.25rem',
    gap: '0.25rem'
  },
  tab: {
    flex: 1,
    padding: '0.6rem 0.5rem',
    borderRadius: '8px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#71717a',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  tabActive: {
    color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.06)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
  },
  filtersBox: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem'
  },
  filter: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: 'rgba(255,255,255,0.03)',
    padding: '0.4rem 0.75rem',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.05)'
  },
  filterBadge: {
    fontFamily: 'monospace',
    color: '#06b6d4',
    fontSize: '0.75rem'
  },
  glowBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    background: 'rgba(6, 182, 212, 0.05)',
    border: '1px solid rgba(6, 182, 212, 0.2)',
    borderRadius: '10px',
    color: '#e2e8f0',
    fontSize: '0.85rem',
    marginTop: '0.5rem'
  },
  presetGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
    marginTop: '0.5rem'
  },
  smallBtn: {
    padding: '0.4rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    backgroundColor: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: '#a1a1aa',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  uploadBtn: {
    padding: '0.4rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    border: '1px solid rgba(99, 102, 241, 0.2)',
    color: '#6366f1',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    transition: 'all 0.2s'
  },
  canvasContainer: {
    width: '90%',
    maxWidth: '750px',
    padding: '2rem'
  },
  visualHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    paddingBottom: '0.75rem',
    marginBottom: '1.5rem'
  },
  pipelineFlex: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem'
  },
  gridWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem'
  },
  label: {
    fontSize: '0.8rem',
    color: '#71717a',
    fontWeight: 500
  },
  pixelGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(8, 20px)',
    gridTemplateRows: 'repeat(8, 20px)',
    gap: '2px',
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: '4px',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.04)'
  },
  pixel: {
    width: '20px',
    height: '20px',
    borderRadius: '2px',
    cursor: 'pointer',
    border: '1px solid transparent',
    transition: 'background-color 0.1s'
  },
  arrowCol: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  featureBox: {
    width: '180px',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
    textAlign: 'center'
  },
  boxTitle: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#fff'
  },
  subtext: {
    fontSize: '0.7rem',
    color: '#71717a'
  },
  filtersVisualization: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '0.5rem'
  },
  miniGrid: {
    display: 'flex',
    flexDirection: 'column',
    width: '18px',
    gap: '2px'
  },
  miniBar: {
    height: '4px',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: '1px'
  },
  miniBarActive: {
    height: '4px',
    backgroundColor: '#06b6d4',
    borderRadius: '1px'
  },
  outputBox: {
    width: '150px',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.75rem',
    textAlign: 'center'
  },
  weightNodes: {
    display: 'flex',
    gap: '1.25rem'
  },
  circleNode: {
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    backgroundColor: '#6366f1',
    boxShadow: '0 0 8px rgba(99, 102, 241, 0.4)'
  },
  predictionText: {
    fontSize: '0.75rem',
    fontWeight: 600
  }
};
