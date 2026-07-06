import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, Sliders } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

export default function Chapter3_Perceptron({ onComplete }) {
  const [numInputs, setNumInputs] = useState(3);
  const [inputs, setInputs] = useState([1.0, -0.5, 0.8, 0, 0, 0, 0, 0, 0, 0]);
  const [weights, setWeights] = useState([0.6, -0.8, 1.2, 0, 0, 0, 0, 0, 0, 0]);
  const [bias, setBias] = useState(-0.3);
  
  // Animation state for sequential highlights: 
  // 0: idle, 1: inputs, 2: products, 3: summation, 4: activation/output
  const [animStep, setAnimStep] = useState(0);

  const triggerSweep = () => {
    setAnimStep(1);
  };

  useEffect(() => {
    if (animStep > 0 && animStep < 4) {
      const timer = setTimeout(() => {
        setAnimStep(prev => prev + 1);
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [animStep]);

  const handleInputChange = (idx, val) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const handleWeightChange = (idx, val) => {
    const next = [...weights];
    next[idx] = val;
    setWeights(next);
  };

  // Calculations
  const activeInputs = inputs.slice(0, numInputs);
  const activeWeights = weights.slice(0, numInputs);
  
  const products = activeInputs.map((x, i) => x * activeWeights[i]);
  const sumProduct = products.reduce((acc, p) => acc + p, 0);
  const z = sumProduct + bias;
  const output = z >= 0 ? 1 : 0;

  // Generate dynamic KaTeX string
  const getEquationString = () => {
    let eq = 'z = ';
    for (let i = 0; i < numInputs; i++) {
      const isHighlighted = animStep === 2;
      const term = `(${activeWeights[i].toFixed(1)})(${activeInputs[i].toFixed(1)})`;
      eq += isHighlighted ? `\\color{#06b6d4}{${term}}` : term;
      if (i < numInputs - 1) eq += ' + ';
    }
    const biasHighlight = animStep === 3;
    const biasTerm = bias >= 0 ? ` + ${bias.toFixed(1)}` : ` - ${Math.abs(bias).toFixed(1)}`;
    eq += biasHighlight ? `\\color{#6366f1}{${biasTerm}}` : biasTerm;
    
    // final z value
    eq += ` = ${z.toFixed(2)}`;
    return eq;
  };

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>What is a Perceptron?</h1>
        <p>
          A **Perceptron** is the fundamental building block of neural networks. It is a mathematical model that takes multiple inputs, multiplies each by a corresponding weight, adds a bias, and runs it through an activation function to generate an output.
        </p>
        
        <div style={styles.inputConfig}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Number of Inputs:</span>
          {[2, 3, 5].map(n => (
            <button
              key={n}
              onClick={() => {
                setNumInputs(n);
                setAnimStep(0);
              }}
              style={{
                ...styles.configBtn,
                ...(numInputs === n ? styles.configBtnActive : {})
              }}
            >
              {n} Inputs
            </button>
          ))}
        </div>

        {/* Draggable weight and input panels */}
        <div style={styles.slidersScroll}>
          <h4>Perceptron Parameters</h4>
          {activeInputs.map((val, idx) => (
            <div key={idx} style={styles.parameterRow}>
              <div style={styles.paramColumn}>
                <span style={styles.paramLabel}>Input \(x_{idx + 1}\)</span>
                <input 
                  type="range"
                  min="-2"
                  max="2"
                  step="0.1"
                  value={val}
                  onChange={(e) => handleInputChange(idx, parseFloat(e.target.value))}
                  className="custom-slider"
                />
                <span style={styles.paramValue}>{val.toFixed(1)}</span>
              </div>
              <div style={styles.paramColumn}>
                <span style={styles.paramLabel}>Weight \(w_{idx + 1}\)</span>
                <input 
                  type="range"
                  min="-2"
                  max="2"
                  step="0.1"
                  value={activeWeights[idx]}
                  onChange={(e) => handleWeightChange(idx, parseFloat(e.target.value))}
                  className="custom-slider"
                />
                <span style={styles.paramValue}>{activeWeights[idx].toFixed(1)}</span>
              </div>
            </div>
          ))}

          {/* Bias Slider */}
          <div style={styles.biasRow}>
            <span style={styles.paramLabel}>Bias \(b\) (Shift offset)</span>
            <input 
              type="range"
              min="-2"
              max="2"
              step="0.1"
              value={bias}
              onChange={(e) => setBias(parseFloat(e.target.value))}
              className="custom-slider"
            />
            <span style={styles.paramValue}>{bias.toFixed(1)}</span>
          </div>
        </div>

        <MathEngine math={getEquationString()} block={true} />

        <div style={styles.activationMath}>
          <MathEngine math={`a = f(z) = \\begin{cases} 1 & \\text{if } z \\ge 0 \\\\ 0 & \\text{if } z < 0 \\end{cases} \\implies f(${z.toFixed(2)}) = ${output}`} block={true} />
        </div>

        <QuizCard
          question="If we have two inputs $x_1 = 1$, $x_2 = 2$ with weights $w_1 = 0.5$, $w_2 = -1.0$ and a bias $b = 1.0$, what is the pre-activation sum $z$ and output $a$?"
          options={[
            "$z = -0.5, a = 0$",
            "$z = -1.5, a = 0$",
            "$z = -0.5, a = 1$",
            "$z = 0.5, a = 1$"
          ]}
          correctAnswer={0}
          explanation="Calculating $z = w_1 x_1 + w_2 x_2 + b = (0.5)(1) + (-1.0)(2) + 1.0 = 0.5 - 2.0 + 1.0 = -0.5$. Since $z < 0$, passing it through the step threshold gives $a = 0$."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Sliders size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>PERCEPTRON DIAGRAM</span>
            <button style={styles.runBtn} onClick={triggerSweep}>
              <Play size={14} /> Run Sweep
            </button>
          </div>

          <svg width="450" height="380" style={styles.svg}>
            {/* Summation Node */}
            <circle 
              cx="250" 
              cy="180" 
              r="30" 
              fill={animStep === 3 ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.02)'} 
              stroke={animStep === 3 ? '#6366f1' : 'rgba(255,255,255,0.2)'} 
              strokeWidth="2" 
              className={animStep === 3 ? 'glow-node-indigo' : ''}
              style={{ transition: 'all 0.3s' }}
            />
            <text x="250" y="185" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="bold">Σ</text>

            {/* Activation Node */}
            <circle 
              cx="350" 
              cy="180" 
              r="24" 
              fill={animStep === 4 ? 'rgba(6, 182, 212, 0.2)' : 'rgba(255,255,255,0.02)'} 
              stroke={animStep === 4 ? '#06b6d4' : 'rgba(255,255,255,0.2)'} 
              strokeWidth="2"
              className={animStep === 4 ? 'glow-node-cyan' : ''}
              style={{ transition: 'all 0.3s' }}
            />
            <path d="M 338,190 L 350,190 L 350,170 L 362,170" fill="none" stroke="#fff" strokeWidth="2" />

            {/* Inputs and connections */}
            {activeInputs.map((val, idx) => {
              // Y positions distributed
              const startY = 60 + idx * (240 / (numInputs - 1 || 1));
              const isInputActive = animStep === 1 || animStep === 2;

              return (
                <g key={idx}>
                  {/* Connection Line */}
                  <line 
                    x1="90" 
                    y1={startY} 
                    x2="220" 
                    y2="180" 
                    stroke={animStep === 2 ? '#06b6d4' : 'rgba(255,255,255,0.06)'} 
                    strokeWidth={animStep === 2 ? 3 : 1.5}
                    style={{ transition: 'all 0.3s' }}
                  />

                  {/* Input circle */}
                  <circle 
                    cx="80" 
                    y={startY} 
                    r="20" 
                    fill={isInputActive ? 'rgba(6, 182, 212, 0.2)' : 'rgba(255,255,255,0.02)'} 
                    stroke={isInputActive ? '#06b6d4' : 'rgba(255,255,255,0.2)'} 
                    strokeWidth="1.5"
                    style={{ transition: 'all 0.3s' }}
                  />
                  <text x="80" y={startY + 5} textAnchor="middle" fill="#fff" fontSize="11" fontFamily="monospace">
                    x{idx + 1}: {val.toFixed(1)}
                  </text>

                  {/* Weight label along the connection line */}
                  <rect 
                    x="140" 
                    y={startY + (180 - startY) * 0.4 - 10} 
                    width="42" 
                    height="18" 
                    rx="4" 
                    fill="#18181b" 
                    stroke="rgba(255,255,255,0.08)"
                  />
                  <text 
                    x="161" 
                    y={startY + (180 - startY) * 0.4 + 3} 
                    textAnchor="middle" 
                    fill="#a1a1aa" 
                    fontSize="9.5" 
                    fontFamily="monospace"
                  >
                    w{idx + 1}:{activeWeights[idx].toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Summation connection to Activation */}
            <line 
              x1="280" 
              y1="180" 
              x2="326" 
              y2="180" 
              stroke={animStep >= 3 ? '#6366f1' : 'rgba(255,255,255,0.08)'} 
              strokeWidth={animStep >= 3 ? 3 : 1.5}
              style={{ transition: 'all 0.3s' }}
            />

            {/* Output arrow */}
            <line 
              x1="374" 
              y1="180" 
              x2="415" 
              y2="180" 
              stroke={animStep === 4 ? '#10b981' : 'rgba(255,255,255,0.08)'} 
              strokeWidth={animStep === 4 ? 3 : 1.5}
              style={{ transition: 'all 0.3s' }}
            />
            <polygon points="415,177 423,180 415,183" fill={animStep === 4 ? '#10b981' : 'rgba(255,255,255,0.2)'} />

            {/* Output label */}
            <text 
              x="400" 
              y="160" 
              textAnchor="middle" 
              fill={animStep === 4 ? '#10b981' : '#71717a'} 
              fontSize="12" 
              fontWeight="bold"
            >
              Output a: {output}
            </text>

            {/* Bias Indicator */}
            <g>
              <line x1="250" y1="110" x2="250" y2="150" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <rect x="220" y="80" width="60" height="24" rx="6" fill="#1f1f2e" border="1px solid rgba(255,255,255,0.2)" />
              <text x="250" y="96" textAnchor="middle" fill="#6366f1" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
                b: {bias.toFixed(1)}
              </text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

const styles = {
  inputConfig: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1rem',
    marginTop: '0.5rem'
  },
  configBtn: {
    padding: '0.4rem 0.8rem',
    borderRadius: '8px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.06)',
    color: '#a1a1aa',
    cursor: 'pointer',
    fontSize: '0.75rem',
    transition: 'all 0.2s'
  },
  configBtnActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderColor: '#6366f1',
    color: '#fff',
    fontWeight: 600
  },
  slidersScroll: {
    maxHeight: '260px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    paddingRight: '0.5rem',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    paddingBottom: '1rem'
  },
  parameterRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: '0.75rem',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.04)'
  },
  paramColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  },
  paramLabel: {
    fontSize: '0.75rem',
    color: '#a1a1aa'
  },
  paramValue: {
    fontSize: '0.75rem',
    fontFamily: 'monospace',
    textAlign: 'right',
    color: '#fff'
  },
  biasRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    backgroundColor: 'rgba(99, 102, 241, 0.03)',
    padding: '0.75rem',
    borderRadius: '10px',
    border: '1px solid rgba(99, 102, 241, 0.1)'
  },
  activationMath: {
    marginTop: '0.5rem'
  },
  visualContainer: {
    width: '95%',
    maxWidth: '520px',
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
  runBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    background: 'rgba(99, 102, 241, 0.1)',
    border: '1px solid rgba(99, 102, 241, 0.2)',
    color: '#6366f1',
    padding: '0.3rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer'
  },
  svg: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.04)'
  }
};
