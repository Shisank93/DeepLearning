import React, { useState, useRef, useEffect } from 'react';
import { Compass, Move } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

export default function Chapter4_Vectors({ onComplete }) {
  // Vectors starting coordinates (values in grid range -4 to +4)
  const [w, setW] = useState({ x: 2.0, y: 3.0 });
  const [x, setX] = useState({ x: 3.0, y: -1.0 });
  
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(null); // 'w' or 'x'

  // Dimensions of SVG
  const size = 300;
  const center = size / 2;
  const scale = size / 10; // 1 unit = 30 pixels

  // Helper to convert screen pixel to math coordinates
  const toMathCoords = (clientX, clientY) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const pxX = clientX - rect.left;
    const pxY = clientY - rect.top;
    
    // Scale and invert Y axis
    const mathX = (pxX - center) / scale;
    const mathY = -(pxY - center) / scale;
    
    // Clamp to -4.5 to 4.5
    return {
      x: Math.max(-4.5, Math.min(4.5, Math.round(mathX * 10) / 10)),
      y: Math.max(-4.5, Math.min(4.5, Math.round(mathY * 10) / 10)),
    };
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    const coords = toMathCoords(e.clientX, e.clientY);
    if (dragging === 'w') {
      setW(coords);
    } else if (dragging === 'x') {
      setX(coords);
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging]);

  // Compute values
  const magW = Math.sqrt(w.x * w.x + w.y * w.y);
  const magX = Math.sqrt(x.x * x.x + x.y * x.y);
  
  // Dot product
  const dotProduct = w.x * x.x + w.y * x.y;
  
  // Cosine Similarity
  const cosTheta = magW * magX > 0 ? dotProduct / (magW * magX) : 0;
  
  // Angle in degrees
  let angleDeg = Math.acos(Math.max(-1, Math.min(1, cosTheta))) * (180 / Math.PI);
  if (isNaN(angleDeg)) angleDeg = 0;

  // Convert math coords to SVG pixel coords
  const toSvgX = (mx) => center + mx * scale;
  const toSvgY = (my) => center - my * scale;

  // Calculate projection coordinates of W onto X
  const projFactor = magX > 0 ? dotProduct / (magX * magX) : 0;
  const projPoint = {
    x: x.x * projFactor,
    y: x.y * projFactor
  };

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Vector Mathematics</h1>
        <p>
          In neural networks, inputs and weights are grouped into multi-dimensional arrays called **vectors**. 
          The core computation in a Perceptron, \(\sum w_i x_i\), is algebraically identical to a **vector dot product**:
        </p>
        
        <MathEngine math="\mathbf{w}^T \mathbf{x} = w_1 x_1 + w_2 x_2 + \dots + w_n x_n" block={true} />

        <p>
          Geometrically, the dot product measures alignment. It is the length of one vector projected onto another:
        </p>

        <MathEngine math="\mathbf{w}^T \mathbf{x} = \|\mathbf{w}\| \|\mathbf{x}\| \cos(\theta)" block={true} />

        <div style={styles.metricsBox} className="glass-card">
          <div style={styles.metricRow}>
            <span>Weight Vector \(\mathbf{w}\):</span>
            <span style={styles.mono}>[{w.x.toFixed(1)}, {w.y.toFixed(1)}]</span>
          </div>
          <div style={styles.metricRow}>
            <span>Input Vector \(\mathbf{x}\):</span>
            <span style={styles.mono}>[{x.x.toFixed(1)}, {x.y.toFixed(1)}]</span>
          </div>
          <div style={styles.divider} />
          <div style={styles.metricRow}>
            <span>Magnitude \(\|\mathbf{w}\|\):</span>
            <span style={styles.mono}>{magW.toFixed(2)}</span>
          </div>
          <div style={styles.metricRow}>
            <span>Magnitude \(\|\mathbf{x}\|\):</span>
            <span style={styles.mono}>{magX.toFixed(2)}</span>
          </div>
          <div style={styles.metricRow}>
            <span>Angle \(\theta\):</span>
            <span style={styles.mono}>{angleDeg.toFixed(1)}°</span>
          </div>
          <div style={styles.metricRow}>
            <span>\(\cos(\theta)\) (Similarity):</span>
            <span style={styles.mono}>{cosTheta.toFixed(3)}</span>
          </div>
          <div style={{ ...styles.metricRow, color: '#06b6d4', fontWeight: 600 }}>
            <span>Dot Product \(\mathbf{w}^T \mathbf{x}\):</span>
            <span style={styles.mono}>{dotProduct.toFixed(2)}</span>
          </div>
        </div>

        <QuizCard
          question="If weight vector $\mathbf{w}$ is perpendicular to input vector $\mathbf{x}$, what is their dot product?"
          options={[
            "Maximum possible value ($||\mathbf{w}|| ||\mathbf{x}||$)",
            "Exactly 1.0",
            "Exactly 0.0",
            "Negative"
          ]}
          correctAnswer={2}
          explanation="When two vectors are perpendicular (orthogonal), the angle $\theta$ is $90^\circ$. Since $\cos(90^\circ) = 0$, their dot product $\mathbf{w}^T \mathbf{x} = ||\mathbf{w}|| ||\mathbf{x}|| \cos(90^\circ) = 0$."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Compass size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>GEOMETRIC VECTOR PLANE</span>
            <span style={styles.hintText}><Move size={10} /> Drag vector tips</span>
          </div>

          <div style={styles.planeWrapper}>
            <svg 
              ref={svgRef}
              width={size} 
              height={size} 
              style={styles.svg}
            >
              {/* Coordinate Grid lines */}
              {[-4, -3, -2, -1, 1, 2, 3, 4].map(gridVal => {
                const pxX = toSvgX(gridVal);
                const pxY = toSvgY(gridVal);
                return (
                  <g key={gridVal}>
                    <line x1={pxX} y1="0" x2={pxX} y2={size} stroke="rgba(255,255,255,0.03)" />
                    <line x1="0" y1={pxY} x2={size} y2={pxY} stroke="rgba(255,255,255,0.03)" />
                  </g>
                );
              })}

              {/* Main axes */}
              <line x1="0" y1={center} x2={size} y2={center} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
              <line x1={center} y1="0" x2={center} y2={size} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />

              {/* Projection Line of W onto X */}
              {magX > 0 && (
                <line
                  x1={toSvgX(w.x)}
                  y1={toSvgY(w.y)}
                  x2={toSvgX(projPoint.x)}
                  y2={toSvgY(projPoint.y)}
                  stroke="#a1a1aa"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              )}

              {/* Vector X (Input) - Cyan */}
              <line 
                x1={center} 
                y1={center} 
                x2={toSvgX(x.x)} 
                y2={toSvgY(x.y)} 
                stroke="#06b6d4" 
                strokeWidth="3.5" 
              />
              <circle 
                cx={toSvgX(x.x)} 
                cy={toSvgY(x.y)} 
                r="8" 
                fill="#06b6d4" 
                cursor="grab"
                onMouseDown={() => setDragging('x')}
                style={{ filter: 'drop-shadow(0 0 4px rgba(6,182,212,0.6))' }}
              />
              <text x={toSvgX(x.x) + 10} y={toSvgY(x.y) - 10} fill="#06b6d4" fontSize="12" fontWeight="bold">x</text>

              {/* Vector W (Weight) - Indigo */}
              <line 
                x1={center} 
                y1={center} 
                x2={toSvgX(w.x)} 
                y2={toSvgY(w.y)} 
                stroke="#6366f1" 
                strokeWidth="3.5" 
              />
              <circle 
                cx={toSvgX(w.x)} 
                cy={toSvgY(w.y)} 
                r="8" 
                fill="#6366f1" 
                cursor="grab"
                onMouseDown={() => setDragging('w')}
                style={{ filter: 'drop-shadow(0 0 4px rgba(99,102,241,0.6))' }}
              />
              <text x={toSvgX(w.x) + 10} y={toSvgY(w.y) - 10} fill="#6366f1" fontSize="12" fontWeight="bold">w</text>

              {/* Origin dot */}
              <circle cx={center} cy={center} r="4" fill="#fff" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  metricsBox: {
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    marginTop: '0.5rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  metricRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem'
  },
  mono: {
    fontFamily: 'monospace',
    fontWeight: 600
  },
  divider: {
    height: '1px',
    backgroundColor: 'rgba(255,255,255,0.08)',
    margin: '0.25rem 0'
  },
  visualContainer: {
    width: '90%',
    maxWidth: '420px',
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
  hintText: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.2rem',
    fontSize: '0.7rem',
    color: '#71717a'
  },
  planeWrapper: {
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
