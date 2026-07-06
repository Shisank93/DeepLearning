import React, { useState } from 'react';
import { Percent, Award } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

export default function Chapter10_Loss({ onComplete }) {
  const [targetClass, setTargetClass] = useState(0); // 0: Cat, 1: Dog, 2: Bird
  const [lossType, setLossType] = useState('cce'); // 'mse', 'bce', 'cce'
  
  // Raw outputs from the network (before softmax activation)
  const [rawOutputs, setRawOutputs] = useState([1.5, 0.2, -0.8]);

  const handleRawChange = (idx, val) => {
    const next = [...rawOutputs];
    next[idx] = val;
    setRawOutputs(next);
  };

  // Convert raw outputs to probabilities using Softmax: p_i = e^z_i / sum(e^z_j)
  const exps = rawOutputs.map(z => Math.exp(z));
  const sumExps = exps.reduce((a, b) => a + b, 0);
  const probs = exps.map(e => e / sumExps);

  // Ground truth one-hot targets
  const targets = [0, 0, 0];
  targets[targetClass] = 1;

  // Calculate Loss Values
  const getLossDetails = () => {
    let lossVal = 0;
    let mathStr = '';

    if (lossType === 'mse') {
      // MSE = 1/3 * sum((p_i - y_i)^2)
      const terms = probs.map((p, i) => Math.pow(p - targets[i], 2));
      lossVal = terms.reduce((a, b) => a + b, 0) / 3;
      mathStr = `J = \\frac{1}{3} \\sum_{i=1}^3 (p_i - y_i)^2 = \\frac{1}{3} [ (${probs[0].toFixed(2)} - ${targets[0]})^2 + (${probs[1].toFixed(2)} - ${targets[1]})^2 + (${probs[2].toFixed(2)} - ${targets[2]})^2 ] \\\\ J = \\frac{1}{3} [ ${terms[0].toFixed(3)} + ${terms[1].toFixed(3)} + ${terms[2].toFixed(3)} ] = ${lossVal.toFixed(4)}`;
    } else if (lossType === 'bce') {
      // BCE = -1/3 * sum(y_i log(p_i) + (1-y_i) log(1-p_i))
      const terms = probs.map((p, i) => {
        const y = targets[i];
        // clamp p to prevent log(0)
        const cp = Math.max(1e-12, Math.min(1 - 1e-12, p));
        return y * Math.log(cp) + (1 - y) * Math.log(1 - cp);
      });
      lossVal = -terms.reduce((a, b) => a + b, 0) / 3;
      mathStr = `J = -\\frac{1}{3} \\sum_{i=1}^3 [ y_i \\ln(p_i) + (1-y_i) \\ln(1-p_i) ] \\\\ J = -\\frac{1}{3} [ ${terms[0].toFixed(3)} + ${terms[1].toFixed(3)} + ${terms[2].toFixed(3)} ] = ${lossVal.toFixed(4)}`;
    } else {
      // CCE = -sum(y_i log(p_i)) = -log(p_target)
      const cp = Math.max(1e-12, probs[targetClass]);
      lossVal = -Math.log(cp);
      const classNames = ['\\text{cat}', '\\text{dog}', '\\text{bird}'];
      mathStr = `J = -\\sum_{i=1}^3 y_i \\ln(p_i) = -\\ln(p_{${classNames[targetClass]}}) \\\\ J = -\\ln(${probs[targetClass].toFixed(4)}) = ${lossVal.toFixed(4)}`;
    }

    return { lossVal, mathStr };
  };

  const { lossVal, mathStr } = getLossDetails();

  const labels = ['Cat 🐱', 'Dog 🐶', 'Bird 🐦'];

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Loss Functions</h1>
        <p>
          A **Loss Function** measures the error between model predictions and the ground truth. 
          Training is the mathematical process of adjusting weights to minimize this loss.
        </p>

        <div style={styles.lossSelector}>
          <button
            onClick={() => setLossType('cce')}
            style={{...styles.toggleBtn, ...(lossType === 'cce' ? styles.toggleActiveCyan : {})}}
          >
            Cross Entropy (CCE)
          </button>
          <button
            onClick={() => setLossType('mse')}
            style={{...styles.toggleBtn, ...(lossType === 'mse' ? styles.toggleActiveCyan : {})}}
          >
            Mean Squared Error (MSE)
          </button>
          <button
            onClick={() => setLossType('bce')}
            style={{...styles.toggleBtn, ...(lossType === 'bce' ? styles.toggleActiveCyan : {})}}
          >
            Binary CE (BCE)
          </button>
        </div>

        <div style={styles.targetSelector} className="glass-card">
          <div style={styles.boxTitle}>Ground Truth Target Target Class:</div>
          <div style={styles.targetBtns}>
            {labels.map((lbl, idx) => (
              <button
                key={idx}
                onClick={() => setTargetClass(idx)}
                style={{
                  ...styles.classBtn,
                  ...(targetClass === idx ? styles.classBtnActive : {})
                }}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.formulaCard} className="glass-card">
          <div style={styles.boxTitle}>Step-by-step Loss Calculation:</div>
          <MathEngine math={mathStr} block={true} />
        </div>

        <QuizCard
          question="In Categorical Cross Entropy, if the model predicts 90% probability for the correct class (Dog), what is the loss value?"
          options={[
            "$J = -\\ln(0.90) \\approx 0.105$",
            "$J = -\\ln(0.10) \\approx 2.302$",
            "$J = (1 - 0.90)^2 = 0.010$"
          ]}
          correctAnswer={0}
          explanation="Categorical Cross Entropy is computed as $-\\ln(p_{correct})$. If $p_{correct} = 0.90$, then $J = -\\ln(0.90) \\approx 0.1053$."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Percent size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>LOSS MONITORING LAB</span>
          </div>

          <div style={styles.flexSplit}>
            {/* Draggable prediction inputs */}
            <div style={styles.slidersCol}>
              {labels.map((lbl, idx) => (
                <div key={idx} style={styles.classRow} className="glass-card">
                  <div style={styles.classLabelRow}>
                    <span style={styles.className}>{lbl}</span>
                    <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8rem' }}>
                      <span style={{ color: '#71717a' }}>Raw: {rawOutputs[idx].toFixed(1)}</span>
                      <span style={{ color: '#06b6d4', fontWeight: 600 }}>Prob: {(probs[idx] * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                  
                  {/* Slider */}
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.1"
                    value={rawOutputs[idx]}
                    onChange={(e) => handleRawChange(idx, parseFloat(e.target.value))}
                    className="custom-slider"
                  />

                  {/* Ground Truth overlay */}
                  <div style={styles.groundTruthRow}>
                    <span>Target Target:</span>
                    <span style={{ 
                      fontWeight: 600, 
                      color: targets[idx] === 1 ? '#10b981' : '#71717a'
                    }}>
                      {targets[idx] === 1 ? '1.0 (True Class)' : '0.0'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Glowing loss thermometer vertical visualization */}
            <div style={styles.thermometerCol}>
              <div style={styles.thermTitle}>LOSS VALUE</div>
              <div style={styles.thermTrack}>
                <div 
                  style={{
                    ...styles.thermFill,
                    // scale loss range from 0 to 4 into height percent
                    height: `${Math.min(100, (lossVal / 4.0) * 100)}%`,
                    background: lossVal > 1.5 
                      ? 'linear-gradient(to top, #6366f1, #f43f5e)' 
                      : 'linear-gradient(to top, #6366f1, #10b981)'
                  }} 
                />
                <div 
                  style={{
                    ...styles.thermBubble,
                    bottom: `calc(${Math.min(100, (lossVal / 4.0) * 100)}% - 10px)`
                  }}
                  className="glow-node-indigo"
                >
                  {lossVal.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  lossSelector: {
    display: 'flex',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: '10px',
    padding: '0.25rem',
    gap: '0.25rem',
    marginTop: '0.5rem'
  },
  toggleBtn: {
    flex: 1,
    padding: '0.55rem 0.25rem',
    borderRadius: '8px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#71717a',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  toggleActiveCyan: {
    color: '#fff',
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    border: '1px solid rgba(6, 182, 212, 0.2)'
  },
  targetSelector: {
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
  targetBtns: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.5rem'
  },
  classBtn: {
    padding: '0.5rem',
    borderRadius: '8px',
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    color: '#a1a1aa',
    cursor: 'pointer',
    fontSize: '0.8rem',
    fontWeight: 500,
    transition: 'all 0.2s'
  },
  classBtnActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: '#10b981',
    color: '#fff',
    fontWeight: 600
  },
  formulaCard: {
    padding: '1.25rem',
    marginTop: '0.5rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  visualContainer: {
    width: '90%',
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
  flexSplit: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center'
  },
  slidersCol: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  },
  classRow: {
    padding: '0.75rem 1rem',
    border: '1px solid rgba(255,255,255,0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem'
  },
  classLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  className: {
    fontWeight: 600,
    fontSize: '0.85rem'
  },
  groundTruthRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.7rem',
    color: '#a1a1aa'
  },
  thermometerCol: {
    width: '70px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem'
  },
  thermTitle: {
    fontSize: '0.7rem',
    fontWeight: 700,
    color: '#71717a'
  },
  thermTrack: {
    position: 'relative',
    height: '220px',
    width: '10px',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: '5px',
    border: '1px solid rgba(255,255,255,0.08)',
    display: 'flex',
    alignItems: 'flex-end'
  },
  thermFill: {
    width: '100%',
    borderRadius: '4px',
    transition: 'height 0.2s ease, background 0.3s'
  },
  thermBubble: {
    position: 'absolute',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    backgroundColor: '#1f1f2e',
    border: '2.5px solid #6366f1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.75rem',
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#fff',
    transition: 'bottom 0.2s ease, border-color 0.3s',
    boxShadow: '0 0 10px rgba(99,102,241,0.5)'
  }
};
