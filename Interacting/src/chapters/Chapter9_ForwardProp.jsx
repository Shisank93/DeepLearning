import React, { useState, useEffect } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

// Constant values for simulation
const INPUTS = [1.0, 0.5];
const HIDDEN_NODES = [
  { weights: [0.8, -0.5], bias: 0.2 }, // h1
  { weights: [-0.4, 1.2], bias: -0.1 }, // h2
  { weights: [0.6, 0.4], bias: 0.0 }   // h3
];
const OUTPUT_NODE = { weights: [1.2, -0.8, 0.5], bias: -0.3 }; // y1

// Helper activations
const relu = (val) => Math.max(0, val);
const sigmoid = (val) => 1 / (1 + Math.exp(-val));

export default function Chapter9_ForwardProp({ onComplete }) {
  // Step 0: Idle, 1: inputs, 2: h1, 3: h2, 4: h3, 5: y1, 6: completed
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Computations
  const h1_z = INPUTS[0] * HIDDEN_NODES[0].weights[0] + INPUTS[1] * HIDDEN_NODES[0].weights[1] + HIDDEN_NODES[0].bias;
  const h1_a = relu(h1_z);

  const h2_z = INPUTS[0] * HIDDEN_NODES[1].weights[0] + INPUTS[1] * HIDDEN_NODES[1].weights[1] + HIDDEN_NODES[1].bias;
  const h2_a = relu(h2_z);

  const h3_z = INPUTS[0] * HIDDEN_NODES[2].weights[0] + INPUTS[1] * HIDDEN_NODES[2].weights[1] + HIDDEN_NODES[2].bias;
  const h3_a = relu(h3_z);

  const y_z = h1_a * OUTPUT_NODE.weights[0] + h2_a * OUTPUT_NODE.weights[1] + h3_a * OUTPUT_NODE.weights[2] + OUTPUT_NODE.bias;
  const y_a = sigmoid(y_z);

  useEffect(() => {
    let timer;
    if (isPlaying) {
      timer = setInterval(() => {
        setStep(prev => {
          if (prev >= 6) {
            setIsPlaying(false);
            return 6;
          }
          return prev + 1;
        });
      }, 2500);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleNext = () => {
    if (step < 6) setStep(step + 1);
  };

  const handlePrev = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleReset = () => {
    setStep(0);
    setIsPlaying(false);
  };

  // Get explanation math text for current step
  const getStepDescription = () => {
    switch (step) {
      case 0:
        return {
          title: 'Ready for Forward Propagation',
          desc: 'Press Play or Step Forward to compute nodes sequentially.',
          math: 'a^{[l]} = g(W^{[l]} a^{[l-1]} + b^{[l]})'
        };
      case 1:
        return {
          title: 'Step 1: Set Input Values',
          desc: 'Inputs are set from data. Output values equal inputs.',
          math: `a^{[0]}_1 = x_1 = ${INPUTS[0].toFixed(1)}, \\quad a^{[0]}_2 = x_2 = ${INPUTS[1].toFixed(1)}`
        };
      case 2:
        return {
          title: 'Step 2: Compute Hidden Node 1',
          desc: 'Multiply inputs by weights, add bias, and apply ReLU.',
          math: `z^{[1]}_1 = (${HIDDEN_NODES[0].weights[0].toFixed(1)})(${INPUTS[0].toFixed(1)}) + (${HIDDEN_NODES[0].weights[1].toFixed(1)})(${INPUTS[1].toFixed(1)}) + ${HIDDEN_NODES[0].bias.toFixed(1)} = ${h1_z.toFixed(2)} \\\\ a^{[1]}_1 = \\text{ReLU}(${h1_z.toFixed(2)}) = ${h1_a.toFixed(2)}`
        };
      case 3:
        return {
          title: 'Step 3: Compute Hidden Node 2',
          desc: 'Repeat weighting, summation, and ReLU activation.',
          math: `z^{[1]}_2 = (${HIDDEN_NODES[1].weights[0].toFixed(1)})(${INPUTS[0].toFixed(1)}) + (${HIDDEN_NODES[1].weights[1].toFixed(1)})(${INPUTS[1].toFixed(1)}) + (${HIDDEN_NODES[1].bias.toFixed(1)}) = ${h2_z.toFixed(2)} \\\\ a^{[1]}_2 = \\text{ReLU}(${h2_z.toFixed(2)}) = ${h2_a.toFixed(2)}`
        };
      case 4:
        return {
          title: 'Step 4: Compute Hidden Node 3',
          desc: 'Repeat weighting, summation, and ReLU activation.',
          math: `z^{[1]}_3 = (${HIDDEN_NODES[2].weights[0].toFixed(1)})(${INPUTS[0].toFixed(1)}) + (${HIDDEN_NODES[2].weights[1].toFixed(1)})(${INPUTS[1].toFixed(1)}) + ${HIDDEN_NODES[2].bias.toFixed(1)} = ${h3_z.toFixed(2)} \\\\ a^{[1]}_3 = \\text{ReLU}(${h3_z.toFixed(2)}) = ${h3_a.toFixed(2)}`
        };
      case 5:
        return {
          title: 'Step 5: Compute Output Node',
          desc: 'Feed hidden layer activations as inputs, weight them, add bias, and apply Sigmoid (for probability outputs).',
          math: `z^{[2]}_1 = (${OUTPUT_NODE.weights[0].toFixed(1)})(${h1_a.toFixed(2)}) + (${OUTPUT_NODE.weights[1].toFixed(1)})(${h2_a.toFixed(2)}) + (${OUTPUT_NODE.weights[2].toFixed(1)})(${h3_a.toFixed(2)}) + (${OUTPUT_NODE.bias.toFixed(1)}) = ${y_z.toFixed(2)} \\\\ a^{[2]}_1 = \\sigma(${y_z.toFixed(2)}) = ${y_a.toFixed(4)}`
        };
      case 6:
        return {
          title: 'Forward Propagation Completed!',
          desc: 'All neuron activations computed. The prediction is ready.',
          math: `\\text{Prediction } \\hat{y} = a^{[2]}_1 = ${y_a.toFixed(4)}`
        };
      default:
        return { title: '', desc: '', math: '' };
    }
  };

  const desc = getStepDescription();

  // Position getters for network drawing
  const xInputs = 80;
  const xHidden = 220;
  const xOutput = 360;

  const yIn1 = 110;
  const yIn2 = 230;

  const yHid1 = 70;
  const yHid2 = 170;
  const yHid3 = 270;

  const yOut = 170;

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Forward Propagation</h1>
        <p>
          Forward Propagation is the sequential flow of computation through a network to transform input variables into predictions.
        </p>

        <div style={styles.flowControls}>
          <button style={styles.flowBtn} onClick={handlePrev} disabled={step === 0}><ChevronLeft size={16} /></button>
          <button style={styles.playBtn} onClick={() => setIsPlaying(!isPlaying)}>
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            <span>{isPlaying ? 'Pause' : 'Play Slow-Mo'}</span>
          </button>
          <button style={styles.flowBtn} onClick={handleNext} disabled={step === 6}><ChevronRight size={16} /></button>
          <button style={styles.flowBtn} onClick={handleReset}><RotateCcw size={16} /></button>
        </div>

        <div style={styles.stepCard} className="glass-card">
          <div style={styles.stepNum}>STEP {step} / 6</div>
          <h3 style={{ margin: '0.25rem 0' }}>{desc.title}</h3>
          <p style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>{desc.desc}</p>
          <div style={styles.mathWrapper}>
            <MathEngine math={desc.math} block={true} />
          </div>
        </div>

        <QuizCard
          question="Which mathematical operation represents the pre-activation state $z$ of any neuron?"
          options={[
            "An element-wise division of inputs by weights",
            "A vector dot product of weights and inputs plus bias ($z = \mathbf{w}^T \mathbf{a}^{[l-1]} + b$)",
            "Applying the non-linear activation function directly to inputs"
          ]}
          correctAnswer={1}
          explanation="Pre-activation $z$ is the linear weighted sum of the inputs: $z = w_1 x_1 + \dots + w_n x_n + b$, which corresponds to the dot product of the weights vector and input activations vector plus bias."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Play size={16} color="#10b981" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>PROPAGATION SIMULATOR</span>
          </div>

          <div style={styles.svgWrapper}>
            <svg width="420" height="340" style={styles.svg}>
              
              {/* Inputs to Hidden synapses */}
              <line x1={xInputs} y1={yIn1} x2={xHidden} y2={yHid1} stroke={step === 2 ? '#06b6d4' : 'rgba(255,255,255,0.05)'} strokeWidth={step === 2 ? 3.5 : 1} style={styles.transition} />
              <line x1={xInputs} y1={yIn2} x2={xHidden} y2={yHid1} stroke={step === 2 ? '#06b6d4' : 'rgba(255,255,255,0.05)'} strokeWidth={step === 2 ? 3.5 : 1} style={styles.transition} />

              <line x1={xInputs} y1={yIn1} x2={xHidden} y2={yHid2} stroke={step === 3 ? '#06b6d4' : 'rgba(255,255,255,0.05)'} strokeWidth={step === 3 ? 3.5 : 1} style={styles.transition} />
              <line x1={xInputs} y1={yIn2} x2={xHidden} y2={yHid2} stroke={step === 3 ? '#06b6d4' : 'rgba(255,255,255,0.05)'} strokeWidth={step === 3 ? 3.5 : 1} style={styles.transition} />

              <line x1={xInputs} y1={yIn1} x2={xHidden} y2={yHid3} stroke={step === 4 ? '#06b6d4' : 'rgba(255,255,255,0.05)'} strokeWidth={step === 4 ? 3.5 : 1} style={styles.transition} />
              <line x1={xInputs} y1={yIn2} x2={xHidden} y2={yHid3} stroke={step === 4 ? '#06b6d4' : 'rgba(255,255,255,0.05)'} strokeWidth={step === 4 ? 3.5 : 1} style={styles.transition} />

              {/* Hidden to Output synapses */}
              <line x1={xHidden} y1={yHid1} x2={xOutput} y2={yOut} stroke={step === 5 ? '#6366f1' : 'rgba(255,255,255,0.05)'} strokeWidth={step === 5 ? 3.5 : 1} style={styles.transition} />
              <line x1={xHidden} y1={yHid2} x2={xOutput} y2={yOut} stroke={step === 5 ? '#6366f1' : 'rgba(255,255,255,0.05)'} strokeWidth={step === 5 ? 3.5 : 1} style={styles.transition} />
              <line x1={xHidden} y1={yHid3} x2={xOutput} y2={yOut} stroke={step === 5 ? '#6366f1' : 'rgba(255,255,255,0.05)'} strokeWidth={step === 5 ? 3.5 : 1} style={styles.transition} />

              {/* Input Nodes */}
              <circle cx={xInputs} cy={yIn1} r="16" fill={step >= 1 ? 'rgba(6,182,212,0.2)' : '#18181b'} stroke={step >= 1 ? '#06b6d4' : 'rgba(255,255,255,0.2)'} strokeWidth="2" style={styles.transition} />
              <text x={xInputs} y={yIn1 + 4} textAnchor="middle" fill="#fff" fontSize="9" fontFamily="monospace">x1:1.0</text>

              <circle cx={xInputs} cy={yIn2} r="16" fill={step >= 1 ? 'rgba(6,182,212,0.2)' : '#18181b'} stroke={step >= 1 ? '#06b6d4' : 'rgba(255,255,255,0.2)'} strokeWidth="2" style={styles.transition} />
              <text x={xInputs} y={yIn2 + 4} textAnchor="middle" fill="#fff" fontSize="9" fontFamily="monospace">x2:0.5</text>

              {/* Hidden Nodes */}
              <circle cx={xHidden} cy={yHid1} r="16" fill={step === 2 ? 'rgba(6,182,212,0.2)' : step > 2 ? 'rgba(99,102,241,0.1)' : '#18181b'} stroke={step === 2 ? '#06b6d4' : step > 2 ? '#6366f1' : 'rgba(255,255,255,0.2)'} strokeWidth="2" className={step === 2 ? 'glow-node-cyan' : ''} style={styles.transition} />
              <text x={xHidden} y={yHid1 + 4} textAnchor="middle" fill="#fff" fontSize="9" fontFamily="monospace">h1</text>
              {step >= 2 && (
                <text x={xHidden} y={yHid1 - 22} textAnchor="middle" fill="#06b6d4" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                  a:{h1_a.toFixed(2)}
                </text>
              )}

              <circle cx={xHidden} cy={yHid2} r="16" fill={step === 3 ? 'rgba(6,182,212,0.2)' : step > 3 ? 'rgba(99,102,241,0.1)' : '#18181b'} stroke={step === 3 ? '#06b6d4' : step > 3 ? '#6366f1' : 'rgba(255,255,255,0.2)'} strokeWidth="2" className={step === 3 ? 'glow-node-cyan' : ''} style={styles.transition} />
              <text x={xHidden} y={yHid2 + 4} textAnchor="middle" fill="#fff" fontSize="9" fontFamily="monospace">h2</text>
              {step >= 3 && (
                <text x={xHidden} y={yHid2 - 22} textAnchor="middle" fill="#06b6d4" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                  a:{h2_a.toFixed(2)}
                </text>
              )}

              <circle cx={xHidden} cy={yHid3} r="16" fill={step === 4 ? 'rgba(6,182,212,0.2)' : step > 4 ? 'rgba(99,102,241,0.1)' : '#18181b'} stroke={step === 4 ? '#06b6d4' : step > 4 ? '#6366f1' : 'rgba(255,255,255,0.2)'} strokeWidth="2" className={step === 4 ? 'glow-node-cyan' : ''} style={styles.transition} />
              <text x={xHidden} y={yHid3 + 4} textAnchor="middle" fill="#fff" fontSize="9" fontFamily="monospace">h3</text>
              {step >= 4 && (
                <text x={xHidden} y={yHid3 - 22} textAnchor="middle" fill="#06b6d4" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                  a:{h3_a.toFixed(2)}
                </text>
              )}

              {/* Output Node */}
              <circle cx={xOutput} cy={yOut} r="16" fill={step === 5 ? 'rgba(99,102,241,0.2)' : step > 5 ? 'rgba(16,185,129,0.2)' : '#18181b'} stroke={step === 5 ? '#6366f1' : step > 5 ? '#10b981' : 'rgba(255,255,255,0.2)'} strokeWidth="2" className={step === 5 ? 'glow-node-indigo' : step > 5 ? 'glow-node-cyan' : ''} style={styles.transition} />
              <text x={xOutput} y={yOut + 4} textAnchor="middle" fill="#fff" fontSize="9" fontFamily="monospace">out</text>
              {step >= 5 && (
                <text x={xOutput} y={yOut - 22} textAnchor="middle" fill="#10b981" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                  ŷ:{y_a.toFixed(4)}
                </text>
              )}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  flowControls: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '0.5rem'
  },
  flowBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.06)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  playBtn: {
    flex: 1,
    height: '36px',
    borderRadius: '8px',
    background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
    border: 'none',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.85rem'
  },
  stepCard: {
    padding: '1.25rem',
    marginTop: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  stepNum: {
    fontFamily: 'monospace',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#06b6d4'
  },
  mathWrapper: {
    marginTop: '0.25rem'
  },
  visualContainer: {
    width: '90%',
    maxWidth: '440px',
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
    border: '1px solid rgba(255,255,255,0.04)'
  },
  transition: {
    transition: 'all 0.4s ease'
  }
};
