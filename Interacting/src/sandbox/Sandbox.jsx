import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RefreshCw, Layers } from 'lucide-react';
import MathEngine from '../components/MathEngine';

// Generate Datasets in math range -4 to +4
const generateData = (type) => {
  const data = [];
  if (type === 'clusters') {
    // Linear clusters: Blue in bottom-left, Red in top-right
    for (let i = 0; i < 15; i++) {
      data.push({ x: -2 - Math.random() * 1.5, y: -2 - Math.random() * 1.5, label: 0 }); // Blue
      data.push({ x: 2 + Math.random() * 1.5, y: 2 + Math.random() * 1.5, label: 1 }); // Red
    }
  } else if (type === 'xor') {
    // XOR clusters
    for (let i = 0; i < 8; i++) {
      data.push({ x: -1.8 - Math.random() * 1.0, y: -1.8 - Math.random() * 1.0, label: 0 }); // Blue
      data.push({ x: 1.8 + Math.random() * 1.0, y: 1.8 + Math.random() * 1.0, label: 0 }); // Blue
      data.push({ x: -1.8 - Math.random() * 1.0, y: 1.8 + Math.random() * 1.0, label: 1 }); // Red
      data.push({ x: 1.8 + Math.random() * 1.0, y: -1.8 - Math.random() * 1.0, label: 1 }); // Red
    }
  } else {
    // Rings dataset (concentric circles)
    for (let i = 0; i < 20; i++) {
      // Inner circle (Blue)
      const r1 = 0.5 + Math.random() * 1.2;
      const theta1 = Math.random() * 2 * Math.PI;
      data.push({ x: r1 * Math.cos(theta1), y: r1 * Math.sin(theta1), label: 0 });

      // Outer circle (Red)
      const r2 = 2.8 + Math.random() * 1.0;
      const theta2 = Math.random() * 2 * Math.PI;
      data.push({ x: r2 * Math.cos(theta2), y: r2 * Math.sin(theta2), label: 1 });
    }
  }
  return data;
};

export default function Sandbox() {
  const [datasetType, setDatasetType] = useState('clusters');
  const [dataset, setDataset] = useState(() => generateData('clusters'));
  const [activation, setActivation] = useState('tanh'); // 'tanh', 'sigmoid', 'relu'
  const [learningRate, setLearningRate] = useState(0.1);
  const [epochs, setEpochs] = useState(0);
  const [loss, setLoss] = useState(0.5);
  const [isTraining, setIsTraining] = useState(false);

  const canvasRef = useRef(null);
  
  // Neural Network Weights & Biases (2 inputs -> 4 hidden nodes -> 1 output)
  const networkRef = useRef({
    // Layer 1 weights (4x2) and biases (4)
    w1: [[0.5, -0.5], [0.3, 0.8], [-0.7, 0.4], [0.1, -0.9]],
    b1: [0.1, -0.1, 0.0, 0.2],
    // Layer 2 weights (1x4) and bias (1)
    w2: [0.4, -0.6, 0.8, -0.3],
    b2: -0.1
  });

  const resetNetwork = () => {
    networkRef.current = {
      w1: Array.from({ length: 4 }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1]),
      b1: Array.from({ length: 4 }, () => Math.random() * 0.2 - 0.1),
      w2: Array.from({ length: 4 }, () => Math.random() * 2 - 1),
      b2: Math.random() * 0.2 - 0.1
    };
    setEpochs(0);
    setLoss(0.5);
    setIsTraining(false);
  };

  // Helper activations
  const actFn = (x) => {
    if (activation === 'sigmoid') return 1 / (1 + Math.exp(-x));
    if (activation === 'relu') return Math.max(0, x);
    return Math.tanh(x); // tanh default
  };

  const actDeriv = (a) => {
    if (activation === 'sigmoid') return a * (1 - a);
    if (activation === 'relu') return a > 0 ? 1 : 0;
    return 1 - a * a; // tanh derivative
  };

  const sigmoid = (x) => 1 / (1 + Math.exp(-x));

  // Forward Propagation
  const forward = (x1, x2) => {
    const net = networkRef.current;
    
    // Hidden activations
    const h = [];
    for (let i = 0; i < 4; i++) {
      const z = net.w1[i][0] * x1 + net.w1[i][1] * x2 + net.b1[i];
      h.push(actFn(z));
    }
    
    // Output activation
    const outZ = net.w2[0] * h[0] + net.w2[1] * h[1] + net.w2[2] * h[2] + net.w2[3] * h[3] + net.b2;
    const yHat = sigmoid(outZ);

    return { h, yHat };
  };

  // Run 1 Epoch of training (stochastic gradient descent)
  const trainEpoch = () => {
    const net = networkRef.current;
    let totalError = 0;

    // Shuffle dataset
    const shuffled = [...dataset].sort(() => Math.random() - 0.5);

    shuffled.forEach(pt => {
      // 1. Forward
      const { h, yHat } = forward(pt.x, pt.y);
      const target = pt.label;
      const error = yHat - target;
      totalError += 0.5 * error * error;

      // 2. Backward (output layer)
      // dL/dOutZ = (yHat - y) * sigmoid'(outZ) = error * yHat * (1 - yHat)
      const dOutZ = error * yHat * (1 - yHat);
      
      const dw2 = h.map(val => dOutZ * val);
      const db2 = dOutZ;

      // 3. Backward (hidden layer)
      const dh = net.w2.map(w => dOutZ * w);
      const dw1 = [];
      const db1 = [];

      for (let i = 0; i < 4; i++) {
        // dL/dz1 = dL/dh * dh/dz = dh * actDeriv(h)
        const dz1 = dh[i] * actDeriv(h[i]);
        dw1.push([dz1 * pt.x, dz1 * pt.y]);
        db1.push(dz1);
      }

      // 4. Update Weights
      for (let i = 0; i < 4; i++) {
        net.w1[i][0] -= learningRate * dw1[i][0];
        net.w1[i][1] -= learningRate * dw1[i][1];
        net.b1[i] -= learningRate * db1[i];
        
        net.w2[i] -= learningRate * dw2[i];
      }
      net.b2 -= learningRate * db2;
    });

    setEpochs(prev => prev + 1);
    setLoss(totalError / dataset.length);
  };

  // Continuous training loop
  useEffect(() => {
    let frameId;
    if (isTraining) {
      const loop = () => {
        trainEpoch();
        frameId = requestAnimationFrame(loop);
      };
      frameId = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(frameId);
  }, [isTraining, dataset, activation, learningRate]);

  // Handle dataset change
  const handleDatasetChange = (type) => {
    setDatasetType(type);
    setDataset(generateData(type));
    resetNetwork();
  };

  // Draw decision boundary map on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Draw background boundary contour by evaluating grid points
    const stepSize = 8; // grid density
    for (let py = 0; py < height; py += stepSize) {
      for (let px = 0; px < width; px += stepSize) {
        // Convert screen pixel coordinates to math coordinates
        const mx = (px - width / 2) / (width / 10);
        const my = -(py - height / 2) / (height / 10);

        const { yHat } = forward(mx, my);

        // Interpolate colors: output > 0.5 is red, output <= 0.5 is blue
        ctx.fillStyle = yHat > 0.5 
          ? `rgba(244, 63, 94, ${0.15 + (yHat - 0.5) * 0.4})` 
          : `rgba(6, 182, 212, ${0.15 + (0.5 - yHat) * 0.4})`;

        ctx.fillRect(px, py, stepSize, stepSize);
      }
    }

    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    const scale = width / 10;
    const center = width / 2;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(center + i * scale, 0);
      ctx.lineTo(center + i * scale, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, center - i * scale);
      ctx.lineTo(width, center - i * scale);
      ctx.stroke();
    }

    // Draw Dataset Points
    dataset.forEach(pt => {
      const pxX = center + pt.x * scale;
      const pxY = center - pt.y * scale;

      ctx.fillStyle = pt.label === 1 ? '#f43f5e' : '#06b6d4';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pxX, pxY, 6, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    });
  }, [dataset, epochs, activation]);

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Sandbox Workspace</h1>
        <p>
          Configure, build, and train your own custom neural network in real-time. Watch the decision boundary contour adjust as weights optimize.
        </p>

        <div style={styles.controls} className="glass-card">
          <div style={styles.controlRow}>
            <span>Dataset Distribution:</span>
            <div style={styles.presetGroup}>
              <button onClick={() => handleDatasetChange('clusters')} style={{...styles.presetBtn, ...(datasetType === 'clusters' ? styles.presetBtnActive : {})}}>Clusters</button>
              <button onClick={() => handleDatasetChange('xor')} style={{...styles.presetBtn, ...(datasetType === 'xor' ? styles.presetBtnActive : {})}}>XOR Gate</button>
              <button onClick={() => handleDatasetChange('rings')} style={{...styles.presetBtn, ...(datasetType === 'rings' ? styles.presetBtnActive : {})}}>Rings</button>
            </div>
          </div>

          <div style={styles.controlRow}>
            <span>Hidden Activation:</span>
            <div style={styles.presetGroup}>
              <button onClick={() => setActivation('tanh')} style={{...styles.presetBtn, ...(activation === 'tanh' ? styles.presetBtnActive : {})}}>Tanh</button>
              <button onClick={() => setActivation('sigmoid')} style={{...styles.presetBtn, ...(activation === 'sigmoid' ? styles.presetBtnActive : {})}}>Sigmoid</button>
              <button onClick={() => setActivation('relu')} style={{...styles.presetBtn, ...(activation === 'relu' ? styles.presetBtnActive : {})}}>ReLU</button>
            </div>
          </div>

          <div className="slider-group">
            <div className="slider-header">
              <span>Learning Rate \(\alpha\):</span>
              <span className="slider-value">{learningRate.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.01"
              max="0.5"
              step="0.01"
              value={learningRate}
              onChange={(e) => setLearningRate(parseFloat(e.target.value))}
              className="custom-slider"
            />
          </div>
        </div>

        <div style={styles.statsCard} className="glass-card">
          <div style={styles.statLine}>
            <span>Epoch Count:</span>
            <span style={styles.mono}>{epochs}</span>
          </div>
          <div style={styles.statLine}>
            <span>Training Loss:</span>
            <span style={styles.mono}>{loss.toFixed(6)}</span>
          </div>
        </div>

        <div style={styles.actionRow}>
          <button style={styles.trainBtn} onClick={() => setIsTraining(!isTraining)}>
            {isTraining ? <Pause size={14} /> : <Play size={14} />}
            <span>{isTraining ? 'Pause Training' : 'Train Continuous'}</span>
          </button>
          <button style={styles.resetBtn} onClick={resetNetwork}>
            <RefreshCw size={14} /> Reset Network
          </button>
        </div>
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Layers size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>LIVE CLASSIFICATION BOUNDARY</span>
          </div>

          <div style={styles.canvasWrapper}>
            <canvas ref={canvasRef} width="320" height="320" style={styles.canvas} />
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  controls: {
    padding: '1rem',
    marginTop: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  controlRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    fontSize: '0.85rem',
    fontWeight: 500
  },
  presetGroup: {
    display: 'flex',
    gap: '0.4rem'
  },
  presetBtn: {
    flex: 1,
    padding: '0.45rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    color: '#a1a1aa',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  presetBtnActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    borderColor: '#6366f1',
    color: '#fff',
    fontWeight: 600
  },
  statsCard: {
    padding: '1rem',
    marginTop: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  statLine: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem'
  },
  mono: {
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#fff'
  },
  actionRow: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '0.5rem'
  },
  trainBtn: {
    flex: 1.5,
    padding: '0.65rem',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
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
    maxWidth: '360px',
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
