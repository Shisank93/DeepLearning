import React, { useState } from 'react';
import { History, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import QuizCard from '../components/QuizCard';

const MILESTONES = [
  {
    id: 'rosenblatt',
    year: '1958',
    title: 'Frank Rosenblatt\'s Perceptron',
    desc: 'Rosenblatt invents the Perceptron, a hardware machine that mimics biological neurons. It learns to classify simple binary patterns (like AND/OR gates) by adjusting weights.'
  },
  {
    id: 'xor_failure',
    year: '1969',
    title: 'Minsky & Papert\'s XOR Failure',
    desc: 'Marvin Minsky and Seymour Papert publish a proof showing a single-layer Perceptron cannot solve non-linearly separable problems like the XOR logic gate. Funding dries up, triggering the first "AI Winter".'
  },
  {
    id: 'mlp_rise',
    year: '1986',
    title: 'Multi Layer Perceptron (Backprop)',
    desc: 'Rumelhart, Hinton, and Williams popularize Backpropagation. Adding hidden layers (MLP) lets networks learn non-linear boundaries, solving the XOR problem once and for all.'
  },
  {
    id: 'modern_dl',
    year: '2012',
    title: 'AlexNet & Modern Deep Learning',
    desc: 'GPU computing enables deep convolutional networks (AlexNet) to win ImageNet, sparking the modern Deep Learning revolution.'
  }
];

export default function Chapter2_History({ onComplete }) {
  const [activeMilestone, setActiveMilestone] = useState('rosenblatt');

  // Interactive XOR coordinates
  const xorPoints = [
    { x: 50, y: 50, label: '0', val: 0 },
    { x: 250, y: 50, label: '1', val: 1 },
    { x: 50, y: 250, label: '1', val: 1 },
    { x: 250, y: 250, label: '0', val: 0 },
  ];

  // Separator line offset for XOR
  const [lineSlope, setLineSlope] = useState(-1);
  const [lineIntercept, setLineIntercept] = useState(150);

  return (
    <div className="split-pane">
      {/* Left Pane */}
      <div className="text-pane">
        <h1>History of Perceptron</h1>
        <p>
          Deep Learning was not built overnight. It underwent decades of breakthrough discoveries, mathematical proofs, and funding winters.
        </p>

        <div className="timeline-container">
          <div className="timeline-line" />
          {MILESTONES.map((m) => (
            <div
              key={m.id}
              onClick={() => setActiveMilestone(m.id)}
              className={`timeline-item ${activeMilestone === m.id ? 'active' : ''}`}
            >
              <div className="timeline-dot" />
              <div className="timeline-content">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={styles.year}>{m.year}</span>
                  <span style={styles.milestoneTitle}>{m.title}</span>
                </div>
                <p style={styles.milestoneDesc}>{m.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <QuizCard
          question="Why did Minsky and Papert's XOR proof trigger the first AI Winter?"
          options={[
            "They proved that computation in computers would always be too slow",
            "They showed that a single-layer perceptron cannot solve non-linearly separable tasks like XOR",
            "They argued that backpropagation was mathematically flawed"
          ]}
          correctAnswer={1}
          explanation="By proving that a single linear perceptron could not learn the simple XOR relationship, they convinced the scientific community that perceptrons had fundamental limits, stopping funding for nearly two decades."
          onComplete={onComplete}
        />
      </div>

      {/* Right Pane */}
      <div className="visual-pane">
        <div style={styles.canvasContainer} className="glass-card">
          <div style={styles.visualHeader}>
            <History size={18} color="#06b6d4" />
            <h3 style={{ fontSize: '0.85rem' }}>HISTORICAL LAB VIEW</h3>
          </div>

          {activeMilestone === 'rosenblatt' && (
            <div style={styles.visualBody}>
              <h4>Milestone 1: Linear Separability (AND Gate)</h4>
              <p style={{ fontSize: '0.8rem', color: '#a1a1aa', margin: '0.5rem 0' }}>
                A single line can separate AND outcomes (only (1,1) is active).
              </p>
              <div style={styles.gridContainer}>
                {/* 2D Plane representation */}
                <svg width="300" height="300" style={styles.svgGrid}>
                  {/* Grid background lines */}
                  <line x1="0" y1="150" x2="300" y2="150" stroke="rgba(255,255,255,0.06)" />
                  <line x1="150" y1="0" x2="150" y2="300" stroke="rgba(255,255,255,0.06)" />
                  {/* Separator line */}
                  <line x1="0" y1="220" x2="220" y2="0" stroke="#6366f1" strokeWidth="3" />
                  {/* Points */}
                  <circle cx="75" cy="225" r="8" fill="#f43f5e" /> {/* (0,0) -> 0 */}
                  <circle cx="225" cy="225" r="8" fill="#f43f5e" /> {/* (1,0) -> 0 */}
                  <circle cx="75" cy="75" r="8" fill="#f43f5e" />  {/* (0,1) -> 0 */}
                  <circle cx="225" cy="75" r="8" fill="#10b981" />  {/* (1,1) -> 1 */}
                </svg>
                <div style={styles.legend}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <div style={{ ...styles.colorDot, backgroundColor: '#10b981' }} /> Active (1)
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <div style={{ ...styles.colorDot, backgroundColor: '#f43f5e' }} /> Inactive (0)
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeMilestone === 'xor_failure' && (
            <div style={styles.visualBody}>
              <div style={styles.warningBanner}>
                <AlertTriangle size={16} color="#f59e0b" />
                <span>Try to separate XOR using the linear sliders below:</span>
              </div>
              <div style={styles.gridContainer}>
                <svg width="300" height="300" style={styles.svgGrid}>
                  <line x1="0" y1="150" x2="300" y2="150" stroke="rgba(255,255,255,0.06)" />
                  <line x1="150" y1="0" x2="150" y2="300" stroke="rgba(255,255,255,0.06)" />
                  
                  {/* Interactive Drag Line */}
                  <line 
                    x1="0" 
                    y1={lineIntercept} 
                    x2="300" 
                    y2={lineIntercept + lineSlope * 300} 
                    stroke="#f59e0b" 
                    strokeWidth="3" 
                  />

                  {/* XOR points */}
                  <circle cx="75" cy="225" r="8" fill="#f43f5e" /> {/* (0,0) = 0 */}
                  <circle cx="225" cy="75" r="8" fill="#f43f5e" /> {/* (1,1) = 0 */}
                  <circle cx="225" cy="225" r="8" fill="#10b981" /> {/* (1,0) = 1 */}
                  <circle cx="75" cy="75" r="8" fill="#10b981" /> {/* (0,1) = 1 */}
                </svg>

                <div style={{ width: '100%', marginTop: '1rem' }}>
                  <div className="slider-group">
                    <div className="slider-header">
                      <span>Line Rotation (Slope)</span>
                      <span className="slider-value">{lineSlope.toFixed(2)}</span>
                    </div>
                    <input 
                      type="range" 
                      min="-3" 
                      max="3" 
                      step="0.1" 
                      value={lineSlope} 
                      onChange={(e) => setLineSlope(parseFloat(e.target.value))}
                      className="custom-slider"
                    />
                  </div>
                  <div className="slider-group">
                    <div className="slider-header">
                      <span>Line Height (Intercept)</span>
                      <span className="slider-value">{lineIntercept}</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="300" 
                      step="5" 
                      value={lineIntercept} 
                      onChange={(e) => setLineIntercept(parseInt(e.target.value))}
                      className="custom-slider"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeMilestone === 'mlp_rise' && (
            <div style={styles.visualBody}>
              <h4>Milestone 3: Multi-Layer Perceptron (XOR Solved)</h4>
              <p style={{ fontSize: '0.8rem', color: '#a1a1aa', margin: '0.5rem 0' }}>
                Adding a hidden layer maps the inputs to a space where they are linearly separable!
              </p>
              <div style={styles.gridContainer}>
                <svg width="300" height="300" style={styles.svgGrid}>
                  <line x1="0" y1="150" x2="300" y2="150" stroke="rgba(255,255,255,0.06)" />
                  <line x1="150" y1="0" x2="150" y2="300" stroke="rgba(255,255,255,0.06)" />
                  
                  {/* Two decision lines representing two hidden units */}
                  <line x1="0" y1="120" x2="300" y2="300" stroke="#6366f1" strokeWidth="2" strokeDasharray="3 3" />
                  <line x1="0" y1="0" x2="300" y2="180" stroke="#06b6d4" strokeWidth="2" strokeDasharray="3 3" />

                  {/* Bending classification boundary contour */}
                  <path d="M 0,60 Q 150,150 300,60" fill="none" stroke="#10b981" strokeWidth="3" />

                  {/* Points */}
                  <circle cx="75" cy="225" r="8" fill="#f43f5e" /> {/* (0,0) = 0 */}
                  <circle cx="225" cy="75" r="8" fill="#f43f5e" /> {/* (1,1) = 0 */}
                  <circle cx="225" cy="225" r="8" fill="#10b981" /> {/* (1,0) = 1 */}
                  <circle cx="75" cy="75" r="8" fill="#10b981" /> {/* (0,1) = 1 */}
                </svg>
              </div>
            </div>
          )}

          {activeMilestone === 'modern_dl' && (
            <div style={styles.visualBody}>
              <h4>Milestone 4: Infinite Dimensional Space Separation</h4>
              <p style={{ fontSize: '0.8rem', color: '#a1a1aa', margin: '0.5rem 0' }}>
                Deep networks can bend, fold, and stretch coordinates to isolate complex data distributions.
              </p>
              <div style={styles.gridContainer}>
                <svg width="300" height="300" style={styles.svgGrid}>
                  {/* Drawing a nested complex loop representing spiral separation */}
                  <path 
                    d="M 150,150 C 180,180 200,100 150,80 C 100,60 100,200 180,220 C 250,240 250,70 120,40" 
                    fill="none" 
                    stroke="#6366f1" 
                    strokeWidth="3" 
                  />
                  {/* Spiral dots */}
                  <circle cx="150" cy="150" r="5" fill="#10b981" />
                  <circle cx="170" cy="120" r="5" fill="#10b981" />
                  <circle cx="120" cy="130" r="5" fill="#10b981" />
                  <circle cx="210" cy="170" r="5" fill="#f43f5e" />
                  <circle cx="90" cy="90" r="5" fill="#f43f5e" />
                  <circle cx="240" cy="80" r="5" fill="#f43f5e" />
                </svg>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  canvasContainer: {
    width: '90%',
    maxWidth: '500px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  visualHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    paddingBottom: '0.5rem'
  },
  visualBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  warningBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    border: '1px solid rgba(245, 158, 11, 0.2)',
    padding: '0.5rem 0.75rem',
    borderRadius: '8px',
    fontSize: '0.8rem',
    color: '#f59e0b'
  },
  gridContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
    marginTop: '0.5rem'
  },
  svgGrid: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.05)'
  },
  legend: {
    display: 'flex',
    gap: '1.5rem',
    fontSize: '0.8rem'
  },
  colorDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%'
  },
  year: {
    fontFamily: 'monospace',
    fontWeight: 700,
    color: '#6366f1',
    fontSize: '0.85rem'
  },
  milestoneTitle: {
    fontWeight: 600,
    fontSize: '0.9rem',
    color: '#fff'
  },
  milestoneDesc: {
    fontSize: '0.8rem',
    color: '#a1a1aa',
    marginTop: '0.25rem',
    lineHeight: '1.4'
  }
};
