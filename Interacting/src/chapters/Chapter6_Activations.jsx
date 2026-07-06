import React, { useState } from 'react';
import { Activity, Move } from 'lucide-react';
import MathEngine from '../components/MathEngine';
import QuizCard from '../components/QuizCard';

const FUNCTIONS = {
  sigmoid: {
    name: 'Sigmoid',
    eq: '\\sigma(x) = \\frac{1}{1 + e^{-x}}',
    derivEq: '\\sigma\'(x) = \\sigma(x)(1 - \\sigma(x))',
    range: '(0, 1)',
    calc: (x) => 1 / (1 + Math.exp(-x)),
    deriv: (x) => {
      const s = 1 / (1 + Math.exp(-x));
      return s * (1 - s);
    },
    sub: (x) => `\\sigma(${x.toFixed(2)}) = \\frac{1}{1 + e^{-${x.toFixed(2)}}} = ${(1 / (1 + Math.exp(-x))).toFixed(4)}`
  },
  tanh: {
    name: 'Tanh',
    eq: '\\tanh(x) = \\frac{e^x - e^{-x}}{e^x + e^{-x}}',
    derivEq: '\\tanh\'(x) = 1 - \\tanh^2(x)',
    range: '(-1, 1)',
    calc: (x) => Math.tanh(x),
    deriv: (x) => 1 - Math.pow(Math.tanh(x), 2),
    sub: (x) => `\\tanh(${x.toFixed(2)}) = ${(Math.tanh(x)).toFixed(4)}`
  },
  relu: {
    name: 'ReLU',
    eq: '\\text{ReLU}(x) = \\max(0, x)',
    derivEq: '\\text{ReLU}\'(x) = \\begin{cases} 1 & \\text{if } x > 0 \\\\ 0 & \\text{if } x < 0 \\end{cases}',
    range: '[0, \\infty)',
    calc: (x) => Math.max(0, x),
    deriv: (x) => x > 0 ? 1 : 0,
    sub: (x) => `\\text{ReLU}(${x.toFixed(2)}) = \\max(0, ${x.toFixed(2)}) = ${Math.max(0, x).toFixed(4)}`
  },
  leaky_relu: {
    name: 'Leaky ReLU',
    eq: '\\text{L-ReLU}(x) = \\max(0.1x, x)',
    derivEq: '\\text{L-ReLU}\'(x) = \\begin{cases} 1 & \\text{if } x > 0 \\\\ 0.1 & \\text{if } x < 0 \\end{cases}',
    range: '(-\\infty, \\infty)',
    calc: (x) => x > 0 ? x : 0.1 * x,
    deriv: (x) => x > 0 ? 1 : 0.1,
    sub: (x) => `\\text{L-ReLU}(${x.toFixed(2)}) = ${Math.max(0.1 * x, x).toFixed(4)}`
  },
  linear: {
    name: 'Linear (Identity)',
    eq: 'f(x) = x',
    derivEq: 'f\'(x) = 1',
    range: '(-\\infty, \\infty)',
    calc: (x) => x,
    deriv: (x) => 1,
    sub: (x) => `f(${x.toFixed(2)}) = ${x.toFixed(4)}`
  },
  softplus: {
    name: 'Softplus',
    eq: 'f(x) = \\ln(1 + e^x)',
    derivEq: 'f\'(x) = \\frac{1}{1 + e^{-x}} \\text{ (Sigmoid)}',
    range: '(0, \\infty)',
    calc: (x) => Math.log(1 + Math.exp(x)),
    deriv: (x) => 1 / (1 + Math.exp(-x)),
    sub: (x) => `\\ln(1 + e^{${x.toFixed(2)}}) = ${Math.log(1 + Math.exp(x)).toFixed(4)}`
  }
};

export default function Chapter6_Activations({ onComplete }) {
  const [activeFn, setActiveFn] = useState('sigmoid');
  const [x, setX] = useState(1.0);

  const fnInfo = FUNCTIONS[activeFn];
  const y = fnInfo.calc(x);
  const dy = fnInfo.deriv(x);

  // SVG parameters
  const width = 320;
  const height = 150;
  const scaleX = width / 8; // -4 to +4
  const scaleY = height / 4; // -2 to +2

  const toSvgX = (mx) => width / 2 + mx * scaleX;
  const toSvgY = (my) => height / 2 - my * scaleY;

  // Generate SVG path for a function
  const getPath = (calculator) => {
    let d = '';
    for (let px = 0; px <= width; px += 2) {
      const mx = (px - width / 2) / scaleX;
      const my = calculator(mx);
      const py = toSvgY(my);
      
      if (px === 0) {
        d += `M ${px} ${py}`;
      } else {
        d += ` L ${px} ${py}`;
      }
    }
    return d;
  };

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Activation Functions</h1>
        <p>
          Perceptrons compute linear sums \(z = \mathbf{w}^T \mathbf{x} + b\). 
          To learn complex patterns, neural networks pass \(z\) through a **non-linear activation function** \(f(z)\).
        </p>

        <div style={styles.btnGrid}>
          {Object.keys(FUNCTIONS).map((key) => (
            <button
              key={key}
              onClick={() => setActiveFn(key)}
              style={{
                ...styles.selectorBtn,
                ...(activeFn === key ? styles.selectorActive : {})
              }}
            >
              {FUNCTIONS[key].name}
            </button>
          ))}
        </div>

        <div style={styles.formulaCard} className="glass-card">
          <div style={styles.statRow}>
            <span>Activation Function:</span>
            <h3>{fnInfo.name}</h3>
          </div>
          
          <div style={styles.equationRow}>
            <div>Equation:</div>
            <MathEngine math={fnInfo.eq} />
          </div>
          
          <div style={styles.equationRow}>
            <div>Derivative:</div>
            <MathEngine math={fnInfo.derivEq} />
          </div>

          <div style={styles.divider} />

          <div style={styles.statRow}>
            <span>Output Range:</span>
            <span style={styles.valueMono}>{fnInfo.range}</span>
          </div>
        </div>

        <div className="slider-group" style={{ marginTop: '0.5rem' }}>
          <div className="slider-header" style={{ color: '#06b6d4' }}>
            <span>Input Variable \(x\) (Drag or use slider)</span>
            <span className="slider-value">{x.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="-4"
            max="4"
            step="0.05"
            value={x}
            onChange={(e) => setX(parseFloat(e.target.value))}
            className="custom-slider"
          />
        </div>

        <div style={styles.calcDetails} className="glass-card">
          <div style={styles.stepTitle}>Step-by-Step Substitution:</div>
          <MathEngine math={fnInfo.sub(x)} block={true} />
          <div style={{ ...styles.statRow, fontSize: '0.85rem' }}>
            <span>Output Value \(f(x)\):</span>
            <span style={{ fontWeight: 'bold', color: '#10b981' }}>{y.toFixed(4)}</span>
          </div>
          <div style={{ ...styles.statRow, fontSize: '0.85rem' }}>
            <span>Derivative Gradient \(f'(x)\):</span>
            <span style={{ fontWeight: 'bold', color: '#6366f1' }}>{dy.toFixed(4)}</span>
          </div>
        </div>

        <QuizCard
          question="What is the derivative $f'(x)$ of the ReLU activation function when $x < 0$?"
          options={[
            "Exactly 1.0",
            "Exactly 0.0",
            "Exactly 0.1",
            "Undefined"
          ]}
          correctAnswer={1}
          explanation="For $x < 0$, ReLU outputs a flat $0.0$. The slope (derivative) of a flat line is exactly $0.0$. This is called the 'dying ReLU' problem since gradients disappear completely."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Activity size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>GRAPHICAL PLAYGROUND</span>
          </div>

          <div style={styles.graphsContainer}>
            {/* Activation Graph */}
            <div style={styles.graphWrapper}>
              <div style={styles.graphLabel}>Function Curve \(f(x)\)</div>
              <svg width={width} height={height} style={styles.svg}>
                {/* Axes */}
                <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="rgba(255,255,255,0.1)" />
                <line x1={width / 2} y1="0" x2={width / 2} y2={height} stroke="rgba(255,255,255,0.1)" />
                
                {/* Function Path */}
                <path d={getPath(fnInfo.calc)} fill="none" stroke="#10b981" strokeWidth="2.5" />
                
                {/* Drag marker line */}
                <line x1={toSvgX(x)} y1="0" x2={toSvgX(x)} y2={height} stroke="#06b6d4" strokeWidth="1" strokeDasharray="3 3" />
                
                {/* Intersect dot */}
                <circle cx={toSvgX(x)} cy={toSvgY(y)} r="6" fill="#10b981" style={{ filter: 'drop-shadow(0 0 4px rgba(16,185,129,0.6))' }} />
              </svg>
            </div>

            {/* Derivative Graph */}
            <div style={styles.graphWrapper}>
              <div style={styles.graphLabel}>Derivative Curve \(f'(x)\)</div>
              <svg width={width} height={height} style={styles.svg}>
                {/* Axes */}
                <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="rgba(255,255,255,0.1)" />
                <line x1={width / 2} y1="0" x2={width / 2} y2={height} stroke="rgba(255,255,255,0.1)" />
                
                {/* Derivative Path */}
                <path d={getPath(fnInfo.deriv)} fill="none" stroke="#6366f1" strokeWidth="2.5" />
                
                {/* Drag marker line */}
                <line x1={toSvgX(x)} y1="0" x2={toSvgX(x)} y2={height} stroke="#06b6d4" strokeWidth="1" strokeDasharray="3 3" />
                
                {/* Intersect dot */}
                <circle cx={toSvgX(x)} cy={toSvgY(dy)} r="6" fill="#6366f1" style={{ filter: 'drop-shadow(0 0 4px rgba(99,102,241,0.6))' }} />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  btnGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.4rem',
    marginTop: '0.5rem'
  },
  selectorBtn: {
    padding: '0.5rem 0.25rem',
    borderRadius: '8px',
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    color: '#a1a1aa',
    cursor: 'pointer',
    fontSize: '0.75rem',
    transition: 'all 0.2s'
  },
  selectorActive: {
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderColor: '#06b6d4',
    color: '#fff',
    fontWeight: 600
  },
  formulaCard: {
    padding: '1rem',
    marginTop: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  statRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.8rem',
    color: '#a1a1aa'
  },
  equationRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.85rem',
    color: '#fff'
  },
  valueMono: {
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#fff'
  },
  divider: {
    height: '1px',
    backgroundColor: 'rgba(255,255,255,0.08)',
    margin: '0.2rem 0'
  },
  calcDetails: {
    padding: '1rem',
    marginTop: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  stepTitle: {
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
  graphsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  graphWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem'
  },
  graphLabel: {
    fontSize: '0.75rem',
    color: '#a1a1aa',
    fontWeight: 500
  },
  svg: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.04)'
  }
};
