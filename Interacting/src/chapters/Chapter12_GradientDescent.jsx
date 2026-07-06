import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Zap } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

export default function Chapter12_GradientDescent({ onComplete }) {
  const [learningRate, setLearningRate] = useState(0.3); // 0.02 (small), 0.3 (good), 0.95 (large)
  const [isRunning, setIsRunning] = useState(false);
  
  // Ball physics coordinates (math space -5 to 5)
  const [ball, setBall] = useState({ x: -3.5, y: 3.2 });
  const [history, setHistory] = useState([{ x: -3.5, y: 3.2 }]);

  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  // Constants
  const width = 300;
  const height = 300;
  const scale = width / 10; // 1 unit = 30 px
  const center = width / 2;

  const toCanvasX = (mx) => center + mx * scale;
  const toCanvasY = (my) => center - my * scale;

  // Single step of gradient descent: J(x,y) = 0.5 * (x^2 + 1.8*y^2)
  // Grad = [x, 1.8 * y]
  const stepOptimization = () => {
    setBall(prev => {
      const gradX = prev.x;
      const gradY = 1.8 * prev.y;

      const nextX = prev.x - learningRate * gradX;
      const nextY = prev.y - learningRate * gradY;

      const nextPoint = { x: nextX, y: nextY };
      
      // Prevent running to infinity on divergence
      if (Math.abs(nextX) > 10 || Math.abs(nextY) > 10) {
        setIsRunning(false);
        return prev;
      }

      setHistory(prevHist => [...prevHist, nextPoint]);

      // Check if converged close to origin
      if (Math.abs(nextX) < 0.05 && Math.abs(nextY) < 0.05) {
        setIsRunning(false);
      }

      return nextPoint;
    });
  };

  const handleReset = () => {
    setIsRunning(false);
    setBall({ x: -3.5, y: 3.2 });
    setHistory([{ x: -3.5, y: 3.2 }]);
  };

  // Run simulation interval
  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        stepOptimization();
      }, 250);
      return () => clearInterval(interval);
    }
  }, [isRunning, learningRate]);

  // Draw contours and path on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Clear
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, width, height);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(toCanvasX(i), 0);
      ctx.lineTo(toCanvasX(i), height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, toCanvasY(i));
      ctx.lineTo(width, toCanvasY(i));
      ctx.stroke();
    }

    // Draw main axes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.moveTo(center, 0);
    ctx.lineTo(center, height);
    ctx.moveTo(0, center);
    ctx.lineTo(width, center);
    ctx.stroke();

    // Draw concentric loss contours (ellipses because y factor is 1.8)
    ctx.lineWidth = 1.5;
    const contourLevels = [1, 2.5, 5, 8, 12];
    contourLevels.forEach(level => {
      // level = 0.5 * (x^2 + 1.8 * y^2)
      // semi-major axis rx = sqrt(2*level)
      // semi-minor axis ry = rx / sqrt(1.8)
      const rx = Math.sqrt(2 * level) * scale;
      const ry = rx / Math.sqrt(1.8);

      ctx.strokeStyle = `rgba(99, 102, 241, ${0.15 + (1 / level) * 0.1})`;
      ctx.beginPath();
      ctx.ellipse(center, center, rx, ry, 0, 0, 2 * Math.PI);
      ctx.stroke();
    });

    // Draw descent trajectory path
    if (history.length > 1) {
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(toCanvasX(history[0].x), toCanvasY(history[0].y));
      for (let i = 1; i < history.length; i++) {
        ctx.lineTo(toCanvasX(history[i].x), toCanvasY(history[i].y));
      }
      ctx.stroke();
    }

    // Draw step history dots
    history.forEach((pt, i) => {
      ctx.fillStyle = i === 0 ? '#6366f1' : 'rgba(6, 182, 212, 0.6)';
      ctx.beginPath();
      ctx.arc(toCanvasX(pt.x), toCanvasY(pt.y), 3.5, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Draw current ball location
    ctx.fillStyle = '#10b981';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#10b981';
    ctx.beginPath();
    ctx.arc(toCanvasX(ball.x), toCanvasY(ball.y), 7, 0, 2 * Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0; // reset
  }, [ball, history]);

  const getLRDescription = () => {
    if (learningRate <= 0.05) return 'Very Small: Stable but extremely slow convergence. Requires many epochs.';
    if (learningRate >= 0.85) return 'Very Large: Overshooting or divergence. The ball bounces wildy and leaves the bowl.';
    return 'Good Rate: Smooth, rapid convergence directly to the center minimum.';
  };

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Gradient Descent</h1>
        <p>
          Gradient Descent is the optimization engine of deep learning. 
          Parameters are updated in small steps opposite to the gradient slope:
        </p>

        <MathEngine math="w \\leftarrow w - \\alpha \\frac{\\partial J}{\\partial w}" block={true} />

        <p>
          The step size is scaled by the **Learning Rate** (\(\alpha\)).
        </p>

        <div className="slider-group" style={{ marginTop: '0.5rem' }}>
          <div className="slider-header" style={{ color: '#06b6d4' }}>
            <span>Learning Rate \(\alpha\)</span>
            <span className="slider-value">{learningRate.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.02"
            max="1.0"
            step="0.02"
            value={learningRate}
            onChange={(e) => setLearningRate(parseFloat(e.target.value))}
            className="custom-slider"
          />
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
            <button style={styles.presetBtn} onClick={() => setLearningRate(0.04)}>Small (0.04)</button>
            <button style={styles.presetBtn} onClick={() => setLearningRate(0.35)}>Good (0.35)</button>
            <button style={styles.presetBtn} onClick={() => setLearningRate(0.92)}>Large (0.92)</button>
          </div>
        </div>

        <div style={styles.feedbackCard} className="glass-card">
          <div style={styles.boxTitle}>Simulation Feedback:</div>
          <p style={{ fontSize: '0.85rem', color: '#e2e8f0', marginTop: '0.25rem' }}>{getLRDescription()}</p>
        </div>

        <div style={styles.controlsRow}>
          <button style={styles.actionBtn} onClick={() => setIsRunning(!isRunning)}>
            <Play size={14} /> {isRunning ? 'Pause' : 'Drop Ball'}
          </button>
          <button style={styles.resetBtn} onClick={handleReset}>
            <RotateCcw size={14} /> Reset Simulation
          </button>
        </div>

        <QuizCard
          question="What happens if the learning rate $\alpha$ is set too high?"
          options={[
            "The model converges immediately to the global minimum",
            "The optimization path will overshoot, oscillate, and potentially diverge away from the minimum",
            "The weights will stop updating completely"
          ]}
          correctAnswer={1}
          explanation="If the learning rate is too large, the update steps will overshoot the minimum, bouncing from side to side of the bowl, increasing the loss, and diverging out of bounds."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Zap size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>LOSS SURFACE OPTIMIZER</span>
          </div>

          <div style={styles.canvasWrapper}>
            <canvas ref={canvasRef} width={width} height={height} style={styles.canvas} />
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  presetBtn: {
    padding: '0.3rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.7rem',
    backgroundColor: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.06)',
    color: '#a1a1aa',
    cursor: 'pointer',
    flex: 1
  },
  feedbackCard: {
    padding: '1rem',
    marginTop: '0.5rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  boxTitle: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#71717a',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  controlsRow: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '0.5rem'
  },
  actionBtn: {
    flex: 1.5,
    padding: '0.65rem',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #6366f1, #10b981)',
    color: '#fff',
    border: 'none',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem'
  },
  resetBtn: {
    flex: 1,
    padding: '0.65rem',
    borderRadius: '10px',
    backgroundColor: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: '#fff',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem'
  },
  visualContainer: {
    width: '90%',
    maxWidth: '340px',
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
  canvasWrapper: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },
  canvas: {
    borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.05)'
  }
};
