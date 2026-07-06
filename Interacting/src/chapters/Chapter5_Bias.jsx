import React, { useState } from 'react';
import { Columns, ShieldCheck, HelpCircle } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

export default function Chapter5_Bias({ onComplete }) {
  const [useBias, setUseBias] = useState(false);
  const [w1, setW1] = useState(1.0);
  const [w2, setW2] = useState(-1.0);
  const [bias, setBias] = useState(0.0);

  // Constants for coordinate drawing
  const size = 300;
  const center = size / 2;
  const scale = size / 10; // 1 math unit = 30 px

  // Data clusters shifted off-center (both in positive quadrant)
  const redDots = [
    { x: 1.0, y: 3.5 },
    { x: 1.5, y: 3.0 },
    { x: 2.0, y: 4.0 },
    { x: 1.2, y: 2.5 }
  ];

  const blueDots = [
    { x: 3.5, y: 1.5 },
    { x: 3.0, y: 1.0 },
    { x: 4.0, y: 2.0 },
    { x: 2.5, y: 1.2 }
  ];

  const toSvgX = (mx) => center + mx * scale;
  const toSvgY = (my) => center - my * scale;

  // Equation of line: w1*x + w2*y + b = 0 => y = -(w1*x + b) / w2
  // We calculate points of boundary line crossing the svg edges
  const getLineCoordinates = () => {
    const activeBias = useBias ? bias : 0;
    
    // Avoid division by zero
    if (Math.abs(w2) < 0.01) {
      // vertical line: w1*x + b = 0 => x = -b/w1
      const lx = toSvgX(-activeBias / w1);
      return { x1: lx, y1: 0, x2: lx, y2: size };
    }

    const xValMin = -5;
    const xValMax = 5;
    const yValMin = -(w1 * xValMin + activeBias) / w2;
    const yValMax = -(w1 * xValMax + activeBias) / w2;

    return {
      x1: toSvgX(xValMin),
      y1: toSvgY(yValMin),
      x2: toSvgX(xValMax),
      y2: toSvgY(yValMax)
    };
  };

  const line = getLineCoordinates();

  // Evaluate if point is classified correctly
  // Red dots should have w1*x + w2*y + b >= 0 (let's say positive)
  // Blue dots should have w1*x + w2*y + b < 0 (negative)
  const activeBiasVal = useBias ? bias : 0;
  const numCorrectRed = redDots.filter(p => (w1 * p.x + w2 * p.y + activeBiasVal) >= 0).length;
  const numCorrectBlue = blueDots.filter(p => (w1 * p.x + w2 * p.y + activeBiasVal) < 0).length;
  const totalCorrect = numCorrectRed + numCorrectBlue;
  const isPerfect = totalCorrect === (redDots.length + blueDots.length);

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Understanding Bias</h1>
        <p>
          The activation threshold of a perceptron is determined by the equation \(w_1 x_1 + w_2 x_2 + b \ge 0\). 
          The **bias** \(b\) behaves like a shift parameter.
        </p>
        <p>
          Without a bias, the decision boundary \(w_1 x_1 + w_2 x_2 = 0\) **must always pass through the origin \((0,0)\)**.
        </p>

        <div style={styles.toggleRow}>
          <button
            onClick={() => {
              setUseBias(false);
              setBias(0);
            }}
            style={{...styles.toggleBtn, ...(!useBias ? styles.toggleActiveRed : {})}}
          >
            Without Bias (\(b = 0\))
          </button>
          <button
            onClick={() => setUseBias(true)}
            style={{...styles.toggleBtn, ...(useBias ? styles.toggleActiveGreen : {})}}
          >
            With Bias (\(b\) is active)
          </button>
        </div>

        <div style={styles.controls} className="glass-card">
          <div className="slider-group">
            <div className="slider-header">
              <span>Weight \(w_1\) (Rotates boundary)</span>
              <span className="slider-value">{w1.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="-2"
              max="2"
              step="0.1"
              value={w1}
              onChange={(e) => setW1(parseFloat(e.target.value))}
              className="custom-slider"
            />
          </div>

          <div className="slider-group">
            <div className="slider-header">
              <span>Weight \(w_2\) (Rotates boundary)</span>
              <span className="slider-value">{w2.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="-2"
              max="2"
              step="0.1"
              value={w2}
              onChange={(e) => setW2(parseFloat(e.target.value))}
              className="custom-slider"
            />
          </div>

          {useBias && (
            <div className="slider-group">
              <div className="slider-header" style={{ color: '#06b6d4' }}>
                <span>Bias \(b\) (Shifts line away from center)</span>
                <span className="slider-value">{bias.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="-6"
                max="6"
                step="0.2"
                value={bias}
                onChange={(e) => setBias(parseFloat(e.target.value))}
                className="custom-slider"
              />
            </div>
          )}
        </div>

        <div style={styles.accuracyMeter} className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Classification Accuracy:</span>
            <span style={{ 
              fontWeight: 'bold', 
              color: isPerfect ? '#10b981' : '#f43f5e',
              textShadow: isPerfect ? '0 0 8px rgba(16,185,129,0.3)' : 'none'
            }}>
              {((totalCorrect / 8) * 100).toFixed(0)}% ({totalCorrect}/8 points)
            </span>
          </div>
          {isPerfect ? (
            <div style={styles.successMessage}>
              <ShieldCheck size={14} /> Perfect Separation achieved!
            </div>
          ) : (
            <div style={styles.errorMessage}>
              {!useBias 
                ? 'Try enabling Bias to shift the decision line off-center.' 
                : 'Adjust the Bias slider to slide the decision line between the clusters.'}
            </div>
          )}
        </div>

        <QuizCard
          question="What is the geometric role of the bias term $b$ in a classifier?"
          options={[
            "It controls the slope and rotation of the decision boundary line",
            "It shifts the decision boundary parallelly, allowing it to separate clusters off-center from the origin",
            "It makes the decision boundary non-linear"
          ]}
          correctAnswer={1}
          explanation="Weights control the slope/angle of the boundary line, while bias shifts the line parallelly across the plane, meaning it can classify datasets that do not border the origin."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Columns size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>DECISION BOUNDARY LAB</span>
          </div>

          <div style={styles.svgWrapper}>
            <svg width={size} height={size} style={styles.svg}>
              {/* Coordinate Grid lines */}
              {[-4, -3, -2, -1, 1, 2, 3, 4].map(g => (
                <g key={g}>
                  <line x1={toSvgX(g)} y1="0" x2={toSvgX(g)} y2={size} stroke="rgba(255,255,255,0.03)" />
                  <line x1="0" y1={toSvgY(g)} x2={size} y2={toSvgY(g)} stroke="rgba(255,255,255,0.03)" />
                </g>
              ))}

              {/* Main axes */}
              <line x1="0" y1={center} x2={size} y2={center} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
              <line x1={center} y1="0" x2={center} y2={size} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />

              {/* Origin anchor */}
              <circle cx={center} cy={center} r="3" fill="#fff" opacity="0.6" />

              {/* Decision boundary line */}
              <line
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke={isPerfect ? '#10b981' : '#6366f1'}
                strokeWidth="3.5"
                style={{ transition: 'stroke 0.2s' }}
              />

              {/* Red Dots */}
              {redDots.map((pt, i) => (
                <circle
                  key={`red-${i}`}
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r="6.5"
                  fill="#f43f5e"
                  style={{ filter: 'drop-shadow(0 0 3px rgba(244,63,94,0.4))' }}
                />
              ))}

              {/* Blue Dots */}
              {blueDots.map((pt, i) => (
                <circle
                  key={`blue-${i}`}
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r="6.5"
                  fill="#06b6d4"
                  style={{ filter: 'drop-shadow(0 0 3px rgba(6,182,212,0.4))' }}
                />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  toggleRow: {
    display: 'flex',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: '10px',
    padding: '0.25rem',
    gap: '0.25rem',
    marginTop: '0.5rem'
  },
  toggleBtn: {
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
  toggleActiveRed: {
    color: '#fff',
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    border: '1px solid rgba(244, 63, 94, 0.3)'
  },
  toggleActiveGreen: {
    color: '#fff',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    border: '1px solid rgba(16, 185, 129, 0.3)'
  },
  controls: {
    padding: '1rem',
    marginTop: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  accuracyMeter: {
    padding: '1rem',
    marginTop: '0.5rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  successMessage: {
    fontSize: '0.75rem',
    color: '#10b981',
    fontWeight: 600,
    marginTop: '0.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem'
  },
  errorMessage: {
    fontSize: '0.75rem',
    color: '#a1a1aa',
    marginTop: '0.5rem'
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
