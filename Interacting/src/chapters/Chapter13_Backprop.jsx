import React, { useState, useEffect } from 'react';
import { Share2, RefreshCw } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

export default function Chapter13_Backprop({ onComplete }) {
  // Input values
  const [x, setX] = useState(2.0);
  const [y, setY] = useState(3.0);
  const [z, setZ] = useState(-4.0);

  // Animation step: 0: idle, 1: backward start (df/df), 2: layer 1 gradients (df/dq, df/dz), 3: inputs gradients (df/dx, df/dy)
  const [backStep, setBackStep] = useState(0);
  const [selectedNode, setSelectedNode] = useState(null); // 'x', 'y', 'z', 'q', 'f'

  // Forward calculations
  const q = x + y;
  const f = q * z;

  // Backward calculations (gradients)
  const df_df = 1.0;
  const df_dz = q;
  const df_dq = z;
  const dq_dx = 1.0;
  const dq_dy = 1.0;
  const df_dx = df_dq * dq_dx;
  const df_dy = df_dq * dq_dy;

  // Run backprop step-by-step animation
  const triggerBackprop = () => {
    setBackStep(1);
  };

  useEffect(() => {
    if (backStep > 0 && backStep < 3) {
      const timer = setTimeout(() => {
        setBackStep(prev => prev + 1);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [backStep]);

  const getNodeInfo = () => {
    switch (selectedNode) {
      case 'x':
        return {
          title: 'Input Node x',
          value: x.toFixed(1),
          grad: df_dx.toFixed(1),
          eq: '\\frac{\\partial f}{\\partial x} = \\frac{\\partial f}{\\partial q} \\frac{\\partial q}{\\partial x} = (-4)(1) = -4.0',
          desc: 'By the Chain Rule, we multiply the incoming gradient from the sum node (-4) by the local derivative of the sum with respect to x (1). The gradient passes through unchanged.'
        };
      case 'y':
        return {
          title: 'Input Node y',
          value: y.toFixed(1),
          grad: df_dy.toFixed(1),
          eq: '\\frac{\\partial f}{\\partial y} = \\frac{\\partial f}{\\partial q} \\frac{\\partial q}{\\partial y} = (-4)(1) = -4.0',
          desc: 'Similar to x, the gradient of y is the incoming gradient from the sum node multiplied by 1. The summation gate acts as a distributor of gradients.'
        };
      case 'z':
        return {
          title: 'Input Node z',
          value: z.toFixed(1),
          grad: df_dz.toFixed(1),
          eq: '\\frac{\\partial f}{\\partial z} = q = 5.0',
          desc: 'Since f = q * z, the derivative with respect to z is simply the value of the other input term, which is q = (x + y) = 5.0.'
        };
      case 'q':
        return {
          title: 'Sum Node q (x + y)',
          value: q.toFixed(1),
          grad: df_dq.toFixed(1),
          eq: '\\frac{\\partial f}{\\partial q} = z = -4.0',
          desc: 'Since f = q * z, the derivative of f with respect to q is the other term z = -4.0.'
        };
      case 'f':
        return {
          title: 'Output Node f (q * z)',
          value: f.toFixed(1),
          grad: df_df.toFixed(1),
          eq: '\\frac{\\partial f}{\\partial f} = 1.0',
          desc: 'The starting gradient of any node with respect to itself is always 1.0.'
        };
      default:
        return null;
    }
  };

  const nodeInfo = getNodeInfo();

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Backpropagation</h1>
        <p>
          **Backpropagation** is the engine that trains neural networks. 
          By working backwards from the output loss, it applies the mathematical **Chain Rule** to compute the gradient of the loss with respect to every single parameter in the network.
        </p>

        <div style={styles.controlsRow}>
          <button style={styles.actionBtn} onClick={triggerBackprop}>
            <RefreshCw size={14} /> Animate Backprop
          </button>
        </div>

        <div className="slider-group" style={{ marginTop: '0.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
            <div className="slider-group">
              <span style={styles.sliderLabel}>Set \(x\):</span>
              <input type="range" min="1" max="5" step="0.5" value={x} onChange={(e) => { setX(parseFloat(e.target.value)); setBackStep(0); }} className="custom-slider" />
              <span style={styles.sliderVal}>{x.toFixed(1)}</span>
            </div>
            <div className="slider-group">
              <span style={styles.sliderLabel}>Set \(y\):</span>
              <input type="range" min="1" max="5" step="0.5" value={y} onChange={(e) => { setY(parseFloat(e.target.value)); setBackStep(0); }} className="custom-slider" />
              <span style={styles.sliderVal}>{y.toFixed(1)}</span>
            </div>
            <div className="slider-group">
              <span style={styles.sliderLabel}>Set \(z\):</span>
              <input type="range" min="-5" max="-1" step="0.5" value={z} onChange={(e) => { setZ(parseFloat(e.target.value)); setBackStep(0); }} className="custom-slider" />
              <span style={styles.sliderVal}>{z.toFixed(1)}</span>
            </div>
          </div>
        </div>

        {nodeInfo ? (
          <div style={styles.nodeDetailsCard} className="glass-card glow-node-indigo">
            <h4>{nodeInfo.title}</h4>
            <div style={styles.nodeMeta}>
              <span>Value: <span style={styles.mono}>{nodeInfo.value}</span></span>
              <span style={{ color: '#f43f5e' }}>Gradient: <span style={styles.mono}>{nodeInfo.grad}</span></span>
            </div>
            <MathEngine math={nodeInfo.eq} block={true} />
            <p style={{ fontSize: '0.8rem', color: '#a1a1aa', lineHeight: '1.4' }}>{nodeInfo.desc}</p>
          </div>
        ) : (
          <div style={styles.hintCard} className="glass-card">
            <span>Click any node in the graph on the right to inspect its derivative and chain rule equations.</span>
          </div>
        )}

        <QuizCard
          question="In backpropagation, if $q = x + y$, how is the gradient $\frac{\partial f}{\partial q}$ distributed to $x$ and $y$?"
          options={[
            "It is divided equally between x and y",
            "It flows backward directly to both x and y unchanged (since local derivative is 1)",
            "It multiplies by the input values"
          ]}
          correctAnswer={1}
          explanation="For a sum node, the local partial derivatives are $\frac{\partial q}{\partial x} = 1$ and $\frac{\partial q}{\partial y} = 1$. By chain rule, $\frac{\partial f}{\partial x} = \frac{\partial f}{\partial q} \cdot 1$. Thus, sum gates act as gradient distributors, routing gradients unchanged to all inputs."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Share2 size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>COMPUTATIONAL GRAPH</span>
          </div>

          <svg width="420" height="340" style={styles.svg}>
            
            {/* Connection Edges */}
            {/* Edge X to Q */}
            <line x1="80" y1="90" x2="200" y2="150" stroke={backStep === 3 ? '#f43f5e' : 'rgba(255,255,255,0.08)'} strokeWidth={backStep === 3 ? 3.5 : 1.5} />
            {/* Edge Y to Q */}
            <line x1="80" y1="210" x2="200" y2="150" stroke={backStep === 3 ? '#f43f5e' : 'rgba(255,255,255,0.08)'} strokeWidth={backStep === 3 ? 3.5 : 1.5} />
            {/* Edge Q to F */}
            <line x1="200" y1="150" x2="320" y2="180" stroke={backStep === 2 ? '#f43f5e' : 'rgba(255,255,255,0.08)'} strokeWidth={backStep === 2 ? 3.5 : 1.5} />
            {/* Edge Z to F */}
            <line x1="200" y1="270" x2="320" y2="180" stroke={backStep === 2 ? '#f43f5e' : 'rgba(255,255,255,0.08)'} strokeWidth={backStep === 2 ? 3.5 : 1.5} />

            {/* Inputs x and y */}
            <g onClick={() => setSelectedNode('x')} style={{ cursor: 'pointer' }}>
              <circle cx="80" cy="90" r="22" fill="rgba(18,18,24,0.9)" stroke={selectedNode === 'x' ? '#6366f1' : '#06b6d4'} strokeWidth="2.5" />
              <text x="80" y="93" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">x</text>
              <text x="80" y="70" textAnchor="middle" fill="#06b6d4" fontSize="10.5" fontFamily="monospace">val: {x.toFixed(1)}</text>
              {backStep === 3 && (
                <text x="80" y="125" textAnchor="middle" fill="#f43f5e" fontSize="10" fontFamily="monospace" fontWeight="bold">
                  ∂f/∂x: {df_dx.toFixed(1)}
                </text>
              )}
            </g>

            <g onClick={() => setSelectedNode('y')} style={{ cursor: 'pointer' }}>
              <circle cx="80" cy="210" r="22" fill="rgba(18,18,24,0.9)" stroke={selectedNode === 'y' ? '#6366f1' : '#06b6d4'} strokeWidth="2.5" />
              <text x="80" y="213" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">y</text>
              <text x="80" y="190" textAnchor="middle" fill="#06b6d4" fontSize="10.5" fontFamily="monospace">val: {y.toFixed(1)}</text>
              {backStep === 3 && (
                <text x="80" y="245" textAnchor="middle" fill="#f43f5e" fontSize="10" fontFamily="monospace" fontWeight="bold">
                  ∂f/∂y: {df_dy.toFixed(1)}
                </text>
              )}
            </g>

            {/* Sum gate Q */}
            <g onClick={() => setSelectedNode('q')} style={{ cursor: 'pointer' }}>
              <circle cx="200" cy="150" r="24" fill="rgba(18,18,24,0.9)" stroke={selectedNode === 'q' ? '#6366f1' : 'rgba(255,255,255,0.2)'} strokeWidth="2.5" />
              <text x="200" y="154" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold">+</text>
              <text x="200" y="120" textAnchor="middle" fill="#a1a1aa" fontSize="10.5" fontFamily="monospace">val: {q.toFixed(1)}</text>
              {backStep >= 2 && (
                <text x="200" y="188" textAnchor="middle" fill="#f43f5e" fontSize="10" fontFamily="monospace" fontWeight="bold">
                  ∂f/∂q: {df_dq.toFixed(1)}
                </text>
              )}
            </g>

            {/* Input z */}
            <g onClick={() => setSelectedNode('z')} style={{ cursor: 'pointer' }}>
              <circle cx="200" cy="270" r="22" fill="rgba(18,18,24,0.9)" stroke={selectedNode === 'z' ? '#6366f1' : '#06b6d4'} strokeWidth="2.5" />
              <text x="200" y="273" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">z</text>
              <text x="200" y="248" textAnchor="middle" fill="#06b6d4" fontSize="10.5" fontFamily="monospace">val: {z.toFixed(1)}</text>
              {backStep >= 2 && (
                <text x="200" y="305" textAnchor="middle" fill="#f43f5e" fontSize="10" fontFamily="monospace" fontWeight="bold">
                  ∂f/∂z: {df_dz.toFixed(1)}
                </text>
              )}
            </g>

            {/* Multiplication gate F */}
            <g onClick={() => setSelectedNode('f')} style={{ cursor: 'pointer' }}>
              <circle cx="320" cy="180" r="24" fill="rgba(18,18,24,0.9)" stroke={selectedNode === 'f' ? '#6366f1' : '#10b981'} strokeWidth="2.5" />
              <text x="320" y="184" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold">×</text>
              <text x="320" y="148" textAnchor="middle" fill="#10b981" fontSize="10.5" fontFamily="monospace">val: {f.toFixed(1)}</text>
              {backStep >= 1 && (
                <text x="320" y="218" textAnchor="middle" fill="#f43f5e" fontSize="10" fontFamily="monospace" fontWeight="bold">
                  ∂f/∂f: 1.0
                </text>
              )}
            </g>

          </svg>
        </div>
      </div>
    </div>
  );
}

const styles = {
  controlsRow: {
    display: 'flex',
    marginTop: '0.5rem'
  },
  actionBtn: {
    width: '100%',
    padding: '0.65rem',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #6366f1, #f43f5e)',
    color: '#fff',
    border: 'none',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem'
  },
  sliderLabel: {
    fontSize: '0.75rem',
    color: '#a1a1aa'
  },
  sliderVal: {
    fontSize: '0.75rem',
    fontFamily: 'monospace',
    textAlign: 'right',
    color: '#fff'
  },
  nodeDetailsCard: {
    padding: '1.25rem',
    marginTop: '0.5rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  nodeMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    marginTop: '0.25rem'
  },
  mono: {
    fontFamily: 'monospace',
    fontWeight: 600
  },
  hintCard: {
    padding: '1.25rem',
    marginTop: '0.5rem',
    border: '1px dashed rgba(255,255,255,0.1)',
    borderRadius: '12px',
    fontSize: '0.85rem',
    color: '#71717a',
    textAlign: 'center'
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
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.05)'
  }
};
