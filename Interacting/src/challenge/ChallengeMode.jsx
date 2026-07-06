import React, { useState, useEffect } from 'react';
import { Award, Zap, CheckCircle2, XCircle, Timer } from 'lucide-react';
import MathEngine from '../components/MathEngine';

export default function ChallengeMode() {
  const [activeTab, setActiveTab] = useState('guess_output'); // 'guess_output', 'guess_gradient', 'fit_boundary'
  const [score, setScore] = useState(0);

  // Challenge 1: Guess the Output
  const [c1Inputs] = useState(() => [1.0, -2.0]);
  const [c1Weights] = useState(() => [0.8, 0.5]);
  const [c1Bias] = useState(() => 0.4);
  const [c1Guess, setC1Guess] = useState(null);
  const [c1Submitted, setC1Submitted] = useState(false);
  const [c1IsCorrect, setC1IsCorrect] = useState(false);

  const c1CorrectOutput = (c1Inputs[0] * c1Weights[0] + c1Inputs[1] * c1Weights[1] + c1Bias) >= 0 ? 1 : 0;

  const handleC1Submit = (guess) => {
    setC1Guess(guess);
    const correct = guess === c1CorrectOutput;
    setC1IsCorrect(correct);
    setC1Submitted(true);
    if (correct) {
      setScore(prev => prev + 1);
    }
  };

  // Challenge 2: Guess the Gradient
  // Random spot: weights are positive or negative
  const [c2Weight] = useState(() => Math.random() > 0.5 ? -1.5 : 1.8);
  const [c2Guess, setC2Guess] = useState(null);
  const [c2Submitted, setC2Submitted] = useState(false);
  const [c2IsCorrect, setC2IsCorrect] = useState(false);

  // Curve J(w) = w^2 => Gradient dJ/dw = 2*w
  const c2CorrectGrad = c2Weight > 0 ? 'positive' : c2Weight < 0 ? 'negative' : 'zero';

  const handleC2Submit = (guess) => {
    setC2Guess(guess);
    const correct = guess === c2CorrectGrad;
    setC2IsCorrect(correct);
    setC2Submitted(true);
    if (correct) {
      setScore(prev => prev + 1);
    }
  };

  // Challenge 3: Fit the boundary line (timed)
  const [c3Bias, setC3Bias] = useState(-2.0);
  const [c3Timer, setC3Timer] = useState(10);
  const [c3Completed, setC3Completed] = useState(false);
  const [c3Status, setC3Status] = useState('idle'); // 'idle', 'running', 'success', 'failed'

  // Points that can be separated by y = x + bias
  // if bias is between 0.5 and 1.5
  const redPoints = [{ x: 1, y: 3 }, { x: 0, y: 2.5 }];
  const bluePoints = [{ x: 2, y: 1 }, { x: 3, y: 2 }];

  // Correct separation conditions:
  // For red: y >= x + bias => bias <= y - x => bias <= 2.0 (for (1,3): 2.0, for (0,2.5): 2.5)
  // For blue: y < x + bias => bias > y - x => bias > -1.0 (for (2,1): -1.0, for (3,2): -1.0)
  // Let's say target bias range is 0.5 to 1.8.
  const isC3Separated = c3Bias >= 0.5 && c3Bias <= 1.8;

  useEffect(() => {
    let interval;
    if (c3Status === 'running' && c3Timer > 0) {
      interval = setInterval(() => {
        setC3Timer(t => {
          if (t <= 1) {
            setC3Status('failed');
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [c3Status, c3Timer]);

  useEffect(() => {
    if (c3Status === 'running' && isC3Separated) {
      setC3Status('success');
      setScore(prev => prev + 1);
    }
  }, [c3Bias, c3Status]);

  const startC3 = () => {
    setC3Bias(-2.0);
    setC3Timer(10);
    setC3Status('running');
  };

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Challenge Mode</h1>
        <p>
          Test your intuitive understanding of Deep Learning equations, weights, and gradients. Complete the exercises to increase your score!
        </p>

        <div style={styles.scoreBanner} className="glass-card glow-node-cyan">
          <Award size={18} color="#06b6d4" />
          <span>Completed Challenges Score: <strong>{score}</strong></span>
        </div>

        <div style={styles.tabContainer}>
          <button onClick={() => setActiveTab('guess_output')} style={{...styles.tab, ...(activeTab === 'guess_output' ? styles.tabActive : {})}}>1. Guess Output</button>
          <button onClick={() => setActiveTab('guess_gradient')} style={{...styles.tab, ...(activeTab === 'guess_gradient' ? styles.tabActive : {})}}>2. Guess Slope</button>
          <button onClick={() => setActiveTab('fit_boundary')} style={{...styles.tab, ...(activeTab === 'fit_boundary' ? styles.tabActive : {})}}>3. Fit Separator</button>
        </div>

        {/* Tab 1: Guess Output */}
        {activeTab === 'guess_output' && (
          <div style={styles.challengeBox}>
            <h3>Guess the Perceptron Output</h3>
            <p style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>
              Given inputs \(x = [{c1Inputs[0]}, {c1Inputs[1]}]\), weights \(w = [{c1Weights[0]}, {c1Weights[1]}]\), and bias \(b = {c1Bias}\), what is the final step-activation output \(a\)?
            </p>
            <MathEngine math="z = w_1 x_1 + w_2 x_2 + b" block={true} />

            {!c1Submitted ? (
              <div style={styles.btnRow}>
                <button style={styles.actionBtn} onClick={() => handleC1Submit(1)}>Output: 1 (z ≥ 0)</button>
                <button style={styles.actionBtn} onClick={() => handleC1Submit(0)}>Output: 0 (z &lt; 0)</button>
              </div>
            ) : (
              <div style={styles.feedback}>
                {c1IsCorrect ? (
                  <div style={styles.success}><CheckCircle2 size={16} /> Correct! \(z = 0.8(1) + 0.5(-2) + 0.4 = 0.2 \ge 0 \implies a = 1\).</div>
                ) : (
                  <div style={styles.error}><XCircle size={16} /> Incorrect. \(z = 0.8(1) + 0.5(-2) + 0.4 = 0.2 \ge 0 \implies a = 1\).</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Guess Gradient */}
        {activeTab === 'guess_gradient' && (
          <div style={styles.challengeBox}>
            <h3>Guess the Gradient Slope</h3>
            <p style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>
              Consider the loss parabola \(J(w) = w^2\). At parameter weight \(w = {c2Weight.toFixed(2)}\), is the gradient slope positive, negative, or zero?
            </p>

            {!c2Submitted ? (
              <div style={styles.btnRow}>
                <button style={styles.actionBtn} onClick={() => handleC2Submit('positive')}>Positive (&gt; 0)</button>
                <button style={styles.actionBtn} onClick={() => handleC2Submit('negative')}>Negative (&lt; 0)</button>
                <button style={styles.actionBtn} onClick={() => handleC2Submit('zero')}>Zero (= 0)</button>
              </div>
            ) : (
              <div style={styles.feedback}>
                {c2IsCorrect ? (
                  <div style={styles.success}><CheckCircle2 size={16} /> Correct! At \(w = {c2Weight.toFixed(1)}\), derivative is \(2w = {(2*c2Weight).toFixed(1)}\) which matches your guess.</div>
                ) : (
                  <div style={styles.error}><XCircle size={16} /> Incorrect. Derivative at \(w = {c2Weight.toFixed(1)}\) is \(2w = {(2*c2Weight).toFixed(1)}\).</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Fit Boundary */}
        {activeTab === 'fit_boundary' && (
          <div style={styles.challengeBox}>
            <h3>Separation Speed Challenge</h3>
            <p style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>
              Adjust the bias slider to shift the separator line so that it separates the red dots from the blue dots before the timer expires!
            </p>

            {c3Status === 'idle' && (
              <button style={styles.startBtn} onClick={startC3}>Start 10s Timer</button>
            )}

            {c3Status === 'running' && (
              <div style={styles.gameGroup}>
                <div style={styles.timerRow}>
                  <Timer size={16} color="#f59e0b" />
                  <span>Time Remaining: <strong>{c3Timer} seconds</strong></span>
                </div>
                <div className="slider-group" style={{ marginTop: '0.5rem' }}>
                  <div className="slider-header">
                    <span>Adjust Bias \(b\)</span>
                    <span className="slider-value">{c3Bias.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="-2.5"
                    max="2.5"
                    step="0.1"
                    value={c3Bias}
                    onChange={(e) => setC3Bias(parseFloat(e.target.value))}
                    className="custom-slider"
                  />
                </div>
              </div>
            )}

            {c3Status === 'success' && (
              <div style={styles.success}><CheckCircle2 size={16} /> Successful separation! You solved it!</div>
            )}

            {c3Status === 'failed' && (
              <div style={styles.error}>
                <XCircle size={16} /> Time ran out!
                <button style={styles.retryBtn} onClick={startC3}>Retry</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Zap size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>CHALLENGE VIEWPORT</span>
          </div>

          {activeTab === 'guess_output' && (
            <svg width="250" height="200" style={styles.svg}>
              <circle cx="125" cy="100" r="24" fill="rgba(6, 182, 212, 0.1)" stroke="#06b6d4" strokeWidth="2.5" />
              <text x="125" y="104" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="bold">Σ</text>
              <line x1="30" y1="50" x2="101" y2="100" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
              <text x="40" y="40" fill="#a1a1aa" fontSize="10.5" fontFamily="monospace">x1:{c1Inputs[0].toFixed(1)}</text>
              <text x="50" y="80" fill="#6366f1" fontSize="9.5" fontFamily="monospace">w1:{c1Weights[0].toFixed(1)}</text>

              <line x1="30" y1="150" x2="101" y2="100" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
              <text x="40" y="165" fill="#a1a1aa" fontSize="10.5" fontFamily="monospace">x2:{c1Inputs[1].toFixed(1)}</text>
              <text x="50" y="130" fill="#6366f1" fontSize="9.5" fontFamily="monospace">w2:{c1Weights[1].toFixed(1)}</text>
            </svg>
          )}

          {activeTab === 'guess_gradient' && (
            <svg width="250" height="200" style={styles.svg}>
              {/* Curve J(w) = w^2 */}
              <path d="M 30,170 Q 125,50 220,170" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2.5" />
              {/* Highlight target dot */}
              <circle 
                cx={c2Weight > 0 ? 170 : 80} 
                cy={c2Weight > 0 ? 100 : 100} 
                r="6.5" 
                fill="#06b6d4" 
                style={{ filter: 'drop-shadow(0 0 4px rgba(6,182,212,0.6))' }} 
              />
            </svg>
          )}

          {activeTab === 'fit_boundary' && (
            <svg width="250" height="200" style={styles.svg}>
              {/* Grid axes */}
              <line x1="125" y1="0" x2="125" y2="200" stroke="rgba(255,255,255,0.06)" />
              <line x1="0" y1="100" x2="250" y2="100" stroke="rgba(255,255,255,0.06)" />
              
              {/* Target boundary line y = x + bias */}
              {/* SVG coordinates: center is (125, 100), scale is 20 px/unit */}
              {/* Line: y_px = 100 - ( (x_px - 125)/20 + bias ) * 20 */}
              <line
                x1="0"
                y1={100 - (-125/20 + c3Bias) * 20}
                x2="250"
                y2={100 - ((250 - 125)/20 + c3Bias) * 20}
                stroke="#6366f1"
                strokeWidth="3.5"
              />

              {/* Red points */}
              {redPoints.map((pt, i) => (
                <circle key={`r-${i}`} cx={125 + pt.x * 20} cy={100 - pt.y * 20} r="6" fill="#f43f5e" />
              ))}
              {/* Blue points */}
              {bluePoints.map((pt, i) => (
                <circle key={`b-${i}`} cx={125 + pt.x * 20} cy={100 - pt.y * 20} r="6" fill="#06b6d4" />
              ))}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  scoreBanner: {
    padding: '0.75rem 1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    fontSize: '0.9rem',
    marginTop: '0.5rem',
    border: '1px solid rgba(6, 182, 212, 0.2)'
  },
  tabContainer: {
    display: 'flex',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: '10px',
    padding: '0.25rem',
    gap: '0.25rem',
    marginTop: '0.5rem'
  },
  tab: {
    flex: 1,
    padding: '0.6rem 0.25rem',
    borderRadius: '8px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#71717a',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  tabActive: {
    color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.06)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
  },
  challengeBox: {
    padding: '1.25rem',
    marginTop: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
    backgroundColor: 'rgba(255,255,255,0.01)'
  },
  btnRow: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '0.5rem'
  },
  actionBtn: {
    flex: 1,
    padding: '0.6rem',
    borderRadius: '8px',
    backgroundColor: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '0.8rem',
    fontWeight: 500,
    transition: 'all 0.2s'
  },
  feedback: {
    marginTop: '0.5rem'
  },
  success: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#10b981',
    fontWeight: 600,
    fontSize: '0.85rem',
    padding: '0.75rem',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    borderLeft: '2px solid #10b981',
    borderRadius: '4px'
  },
  error: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#f43f5e',
    fontWeight: 600,
    fontSize: '0.85rem',
    padding: '0.75rem',
    backgroundColor: 'rgba(244, 63, 94, 0.05)',
    borderLeft: '2px solid #f43f5e',
    borderRadius: '4px',
    width: '100%'
  },
  startBtn: {
    padding: '0.65rem',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
    border: 'none',
    color: '#fff',
    fontWeight: 600,
    cursor: 'pointer',
    textAlign: 'center'
  },
  gameGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  timerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.85rem'
  },
  retryBtn: {
    marginLeft: 'auto',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#6366f1',
    fontWeight: 600,
    cursor: 'pointer'
  },
  visualContainer: {
    width: '90%',
    maxWidth: '300px',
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
  svg: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.05)'
  }
};
