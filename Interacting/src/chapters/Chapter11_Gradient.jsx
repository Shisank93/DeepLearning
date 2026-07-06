import React, { useState } from 'react';
import { Sparkles, HelpCircle } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

export default function Chapter11_Gradient({ onComplete }) {
  const [w, setW] = useState(2.0);

  // Parabolic loss function: J(w) = 0.5 * w^2
  // Derivative: dJ/dw = w
  const lossVal = 0.5 * w * w;
  const gradient = w;

  // SVG parameters
  const size = 300;
  const center = size / 2;
  const scale = size / 8; // -4 to +4 range

  const toSvgX = (mx) => center + mx * scale;
  const toSvgY = (my) => size - 30 - my * scale; // offset slightly from bottom

  // Generate SVG path for J(w) = 0.5 * w^2
  const getCurvePath = () => {
    let d = '';
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const mw = -3.5 + (i * 7.0) / steps;
      const ml = 0.5 * mw * mw;
      
      const px = toSvgX(mw);
      const py = toSvgY(ml);
      
      if (i === 0) d += `M ${px} ${py}`;
      else d += ` L ${px} ${py}`;
    }
    return d;
  };

  // Tangent line equation: y - y0 = m * (x - x0) => y = m*(x - x0) + y0
  // m = gradient = w
  // x0 = w, y0 = lossVal
  const getTangentCoordinates = () => {
    const tangentLength = 1.2; // in math units
    const dx = tangentLength / Math.sqrt(1 + gradient * gradient);
    const dy = dx * gradient;

    const x1 = w - dx;
    const y1 = lossVal - dy;
    const x2 = w + dx;
    const y2 = lossVal + dy;

    return {
      x1: toSvgX(x1),
      y1: toSvgY(y1),
      x2: toSvgX(x2),
      y2: toSvgY(y2)
    };
  };

  const tangent = getTangentCoordinates();

  const getGradientDirectionInfo = () => {
    if (Math.abs(gradient) < 0.1) {
      return {
        text: 'Zero Gradient: You have reached the local minimum!',
        color: '#10b981',
        glow: 'glow-node-cyan'
      };
    } else if (gradient > 0) {
      return {
        text: 'Positive Gradient: Slope points uphill. To minimize loss, we must DECREASE the weight (move left).',
        color: '#f43f5e',
        glow: ''
      };
    } else {
      return {
        text: 'Negative Gradient: Slope points downhill. To minimize loss, we must INCREASE the weight (move right).',
        color: '#f59e0b',
        glow: ''
      };
    }
  };

  const info = getGradientDirectionInfo();

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>What is a Gradient?</h1>
        <p>
          The **gradient** is the vector of partial derivatives of the loss function with respect to the network weights. 
          It tells us the slope of the loss curve at any point.
        </p>

        <MathEngine math="J(w) = \\frac{1}{2} w^2 \\implies \\frac{\\partial J}{\\partial w} = w" block={true} />

        <div className="slider-group" style={{ marginTop: '0.5rem' }}>
          <div className="slider-header" style={{ color: '#06b6d4' }}>
            <span>Adjust Weight \(w\)</span>
            <span className="slider-value">{w.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="-3"
            max="3"
            step="0.05"
            value={w}
            onChange={(e) => setW(parseFloat(e.target.value))}
            className="custom-slider"
          />
        </div>

        <div style={styles.metrics} className="glass-card">
          <div style={styles.metricRow}>
            <span>Weight <MathEngine math="w" />:</span>
            <span style={styles.mono}>{w.toFixed(2)}</span>
          </div>
          <div style={styles.metricRow}>
            <span>Current Loss <MathEngine math="J(w)" />:</span>
            <span style={styles.mono}>{lossVal.toFixed(4)}</span>
          </div>
          <div style={{ ...styles.metricRow, color: '#06b6d4', fontWeight: 600 }}>
            <span>Slope <MathEngine math="\frac{\partial J}{\partial w}" />:</span>
            <span style={styles.mono}>{gradient.toFixed(2)}</span>
          </div>
        </div>

        <div style={{ ...styles.directionCard, borderLeft: `3px solid ${info.color}` }} className={`glass-card ${info.glow}`}>
          <div style={styles.boxTitle}>Instantaneous Direction:</div>
          <p style={{ fontSize: '0.85rem', color: '#f4f4f5', lineHeight: '1.4', marginTop: '0.25rem' }}>{info.text}</p>
        </div>

        <QuizCard
          question="Which statement describes the relationship between the gradient and optimization direction?"
          options={[
            "We should always update parameters by moving in the direction of the gradient",
            "We should always update parameters by moving in the opposite direction of the gradient ($-\\nabla J$)",
            "Gradient value is always positive at the optimum"
          ]}
          correctAnswer={1}
          explanation="Gradients point in the direction of steepest increase. Since we want to MINIMIZE the loss, we must step in the opposite direction of the gradient ($-\\nabla J$). This is called gradient descent."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Sparkles size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>INSTANTANEOUS SLOPE VIEWER</span>
          </div>

          <div style={styles.svgWrapper}>
            <svg width={size} height={size} style={styles.svg}>
              {/* Axes */}
              <line x1="20" y1={toSvgY(0)} x2={size - 20} y2={toSvgY(0)} stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
              <line x1={center} y1="20" x2={center} y2={size - 20} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

              {/* Curve J(w) */}
              <path d={getCurvePath()} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2.5" />

              {/* Tangent line at w */}
              <line
                x1={tangent.x1}
                y1={tangent.y1}
                x2={tangent.x2}
                y2={tangent.y2}
                stroke="#06b6d4"
                strokeWidth="3"
              />

              {/* Dynamic point bubble */}
              <circle
                cx={toSvgX(w)}
                cy={toSvgY(lossVal)}
                r="6.5"
                fill="#6366f1"
                style={{ filter: 'drop-shadow(0 0 5px rgba(99,102,241,0.7))' }}
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  metrics: {
    padding: '1rem',
    marginTop: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  metricRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem'
  },
  mono: {
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#fff'
  },
  directionCard: {
    padding: '1rem',
    marginTop: '0.5rem',
    borderRadius: '8px'
  },
  boxTitle: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#71717a',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  visualContainer: {
    width: '90%',
    maxWidth: '400px',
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
  }
};
