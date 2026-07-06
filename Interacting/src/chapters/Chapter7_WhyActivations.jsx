import React, { useState } from 'react';
import { Layers2, RefreshCw } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

export default function Chapter7_WhyActivations({ onComplete }) {
  const [numLayers, setNumLayers] = useState(3);
  const [activationOn, setActivationOn] = useState(false);

  // SVG parameters
  const size = 300;
  const center = size / 2;
  const scale = size / 8; // -4 to +4 grid range

  // Define weight matrices for our mock layers (2x2 rotation and scale matrices)
  // We use fixed matrices that look clean: rotating by 15 deg, scaling by 0.9
  const layers = Array.from({ length: numLayers }).map((_, idx) => {
    const angle = (15 * Math.PI) / 180; // 15 degrees per layer
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      w11: cos * 0.9, w12: -sin * 0.9,
      w21: sin * 0.9, w22: cos * 0.9,
      b1: 0.1 * (idx % 2 === 0 ? 1 : -1),
      b2: -0.1 * (idx % 2 === 0 ? 1 : -1)
    };
  });

  // Activation: Leaky ReLU prevents all points from collapsing to zero,
  // creating a beautiful folded grid.
  const activate = (val) => {
    if (!activationOn) return val;
    return val >= 0 ? val : 0.15 * val;
  };

  // Run point through network layers
  const feedForwardPoint = (x, y) => {
    let currX = x;
    let currY = y;

    for (let i = 0; i < numLayers; i++) {
      const L = layers[i];
      // Linear matrix dot product + bias
      const nextX = L.w11 * currX + L.w12 * currY + L.b1;
      const nextY = L.w21 * currX + L.w22 * currY + L.b2;
      
      // Activation function
      currX = activate(nextX);
      currY = activate(nextY);
    }

    return { x: currX, y: currY };
  };

  // Generate SVG path for a grid line: subdivide to show curves/folds
  const getGridLinePath = (fixedVal, isVertical) => {
    let d = '';
    const steps = 30;
    
    for (let i = 0; i <= steps; i++) {
      // sweep coordinate from -4 to +4
      const sweepVal = -4 + (i * 8) / steps;
      const xInput = isVertical ? fixedVal : sweepVal;
      const yInput = isVertical ? sweepVal : fixedVal;

      const output = feedForwardPoint(xInput, yInput);
      
      // Convert to SVG pixels
      const pxX = center + output.x * scale;
      const pxY = center - output.y * scale;

      if (i === 0) {
        d += `M ${pxX} ${pxY}`;
      } else {
        d += ` L ${pxX} ${pxY}`;
      }
    }
    return d;
  };

  // Math equations expressions
  const linearFormula = `y = W_3 W_2 W_1 x = W_{combined} x`;
  const nonLinearFormula = `y = \\text{ReLU}(W_3 \\text{ReLU}(W_2 \\text{ReLU}(W_1 x)))`;

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Why Activation Functions?</h1>
        <p>
          Without non-linear activations, stacking multiple linear layers is mathematically useless.
          This is because **the composition of linear transformations is always linear**.
        </p>

        <div style={styles.configCard} className="glass-card">
          <div style={styles.configRow}>
            <span>Stack Layers:</span>
            <div style={styles.layerButtons}>
              {[2, 5, 10, 20].map(n => (
                <button
                  key={n}
                  onClick={() => setNumLayers(n)}
                  style={{
                    ...styles.smallBtn,
                    ...(numLayers === n ? styles.smallBtnActive : {})
                  }}
                >
                  {n} Layers
                </button>
              ))}
            </div>
          </div>

          <div style={styles.configRow}>
            <span>Activation:</span>
            <div style={styles.toggleGroup}>
              <button
                onClick={() => setActivationOn(false)}
                style={{
                  ...styles.toggleBtn,
                  ...(!activationOn ? styles.toggleActiveRed : {})
                }}
              >
                OFF (Still Linear)
              </button>
              <button
                onClick={() => setActivationOn(true)}
                style={{
                  ...styles.toggleBtn,
                  ...(activationOn ? styles.toggleActiveGreen : {})
                }}
              >
                ON (Non-Linear ReLU)
              </button>
            </div>
          </div>
        </div>

        <div style={styles.mathExpansion} className="glass-card">
          <div style={styles.boxTitle}>Mathematical Expansion</div>
          {activationOn ? (
            <div>
              <MathEngine math={nonLinearFormula} block={true} />
              <p style={styles.subtext}>
                Each layer applies \(f(Wx+b)\). Space bends and warps at threshold boundaries. The network can approximate *any* complex curved boundary.
              </p>
            </div>
          ) : (
            <div>
              <MathEngine math={linearFormula} block={true} />
              <p style={styles.subtext}>
                All matrices multiply into a single matrix. Stacking 20 layers simplifies to \(y = W_{combined} x + b_{combined}\). 
                The space remains flat and linear.
              </p>
            </div>
          )}
        </div>

        <QuizCard
          question="Why does a network of 100 linear layers classify no better than a single linear layer?"
          options={[
            "Because linear layers cannot compute matrix products",
            "Because multiplying linear layers together always collapses to a single linear layer $W_{combined} x + b_{combined}$",
            "Because linear layers have no weights"
          ]}
          correctAnswer={1}
          explanation="Linear operators are closed under composition. Multiplying consecutive matrices $W_3 \cdot W_2 \cdot W_1$ produces another matrix $W_{combined}$. Without non-linear activation in between, stacking layers is redundant."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Layers2 size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>COORDINATE SPACE TRANSFORMER</span>
          </div>

          <div style={styles.svgWrapper}>
            <svg width={size} height={size} style={styles.svg}>
              {/* Draw morphed grid lines */}
              {[-3, -2, -1, 0, 1, 2, 3].map(fixedVal => (
                <g key={fixedVal}>
                  {/* Vertical lines morphed */}
                  <path
                    d={getGridLinePath(fixedVal, true)}
                    fill="none"
                    stroke="rgba(6, 182, 212, 0.4)"
                    strokeWidth="1"
                  />
                  {/* Horizontal lines morphed */}
                  <path
                    d={getGridLinePath(fixedVal, false)}
                    fill="none"
                    stroke="rgba(99, 102, 241, 0.4)"
                    strokeWidth="1"
                  />
                </g>
              ))}

              {/* Morphed Main Axes (thicker) */}
              <path
                d={getGridLinePath(0, true)}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2"
              />
              <path
                d={getGridLinePath(0, false)}
                fill="none"
                stroke="#6366f1"
                strokeWidth="2"
              />
            </svg>
          </div>
          
          <div style={styles.indicatorText}>
            {activationOn 
              ? 'Warped Grid: Non-linear folds allow dividing curvy spaces'
              : 'Flat Grid: Space rotates and shears, but grid lines stay parallel'}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  configCard: {
    padding: '1rem',
    marginTop: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  configRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.85rem',
    fontWeight: 500
  },
  layerButtons: {
    display: 'flex',
    gap: '0.25rem'
  },
  smallBtn: {
    padding: '0.35rem 0.6rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    color: '#a1a1aa',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  smallBtnActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderColor: '#6366f1',
    color: '#fff',
    fontWeight: 600
  },
  toggleGroup: {
    display: 'flex',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: '8px',
    padding: '0.15rem',
    gap: '0.15rem'
  },
  toggleBtn: {
    padding: '0.35rem 0.6rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#71717a',
    cursor: 'pointer',
    fontWeight: 600,
    transition: 'all 0.2s'
  },
  toggleActiveRed: {
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    color: '#f43f5e'
  },
  toggleActiveGreen: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    color: '#10b981'
  },
  mathExpansion: {
    padding: '1rem',
    marginTop: '0.5rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  boxTitle: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#71717a',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '0.5rem'
  },
  subtext: {
    fontSize: '0.8rem',
    color: '#a1a1aa',
    lineHeight: '1.4',
    marginTop: '0.5rem'
  },
  visualContainer: {
    width: '90%',
    maxWidth: '380px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    paddingBottom: '0.5rem'
  },
  svgWrapper: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },
  svg: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.05)'
  },
  indicatorText: {
    fontSize: '0.75rem',
    color: '#71717a',
    textAlign: 'center',
    marginTop: '0.5rem',
    lineHeight: '1.3'
  }
};
