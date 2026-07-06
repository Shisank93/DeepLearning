import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';
import MathEngine from './MathEngine';

/**
 * Interactive check-in quiz card.
 * Triggers interactive validation and displays rich feedback.
 */
export default function QuizCard({ 
  question, 
  options, 
  correctAnswer, 
  explanation, 
  onComplete,
  hint 
}) {
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = () => {
    if (selected === null) return;
    const correct = selected === correctAnswer;
    setIsCorrect(correct);
    setSubmitted(true);
    if (correct && onComplete) {
      onComplete();
    }
  };

  const handleReset = () => {
    setSelected(null);
    setSubmitted(false);
    setIsCorrect(false);
  };

  return (
    <div style={styles.card} className="glass-card">
      <div style={styles.header}>
        <span style={styles.tag}>Checkpoint Quiz</span>
        {hint && (
          <button style={styles.hintBtn} onClick={() => setShowHint(!showHint)}>
            <HelpCircle size={14} />
            <span>Hint</span>
          </button>
        )}
      </div>

      <h3 style={styles.question}>
        {/* Simple parser to support inline latex like $w^T x + b$ inside questions */}
        {question.split('$').map((str, idx) => {
          if (idx % 2 === 1) {
            return <MathEngine key={idx} math={str} />;
          }
          return str;
        })}
      </h3>

      {showHint && hint && (
        <div style={styles.hintBox}>
          <strong>Hint:</strong> {hint}
        </div>
      )}

      <div style={styles.optionsList}>
        {options.map((opt, idx) => {
          const isSelected = selected === idx;
          const isCurrentCorrect = idx === correctAnswer;
          let optionStyle = { ...styles.option };
          
          if (isSelected) {
            optionStyle = { ...optionStyle, ...styles.optionSelected };
          }
          if (submitted) {
            if (isCurrentCorrect) {
              optionStyle = { ...optionStyle, ...styles.optionCorrect };
            } else if (isSelected) {
              optionStyle = { ...optionStyle, ...styles.optionIncorrect };
            }
            optionStyle.cursor = 'default';
          }

          return (
            <button
              key={idx}
              disabled={submitted}
              onClick={() => setSelected(idx)}
              style={optionStyle}
            >
              <div style={styles.radioDot}>
                {isSelected && <div style={styles.radioInnerDot} />}
              </div>
              <span style={{ flex: 1, textAlign: 'left' }}>
                {opt.split('$').map((str, i) => {
                  if (i % 2 === 1) {
                    return <MathEngine key={i} math={str} />;
                  }
                  return str;
                })}
              </span>
            </button>
          );
        })}
      </div>

      <div style={styles.actionRow}>
        {!submitted ? (
          <button
            disabled={selected === null}
            onClick={handleSubmit}
            style={{
              ...styles.submitBtn,
              opacity: selected === null ? 0.5 : 1,
              cursor: selected === null ? 'not-allowed' : 'pointer'
            }}
          >
            Submit Answer
          </button>
        ) : (
          <div style={styles.feedbackContainer}>
            {isCorrect ? (
              <div style={styles.successFeedback}>
                <CheckCircle2 size={16} color="#10b981" />
                <span>Correct!</span>
              </div>
            ) : (
              <div style={styles.errorFeedback}>
                <AlertCircle size={16} color="#f43f5e" />
                <span>Incorrect.</span>
                <button style={styles.retryBtn} onClick={handleReset}>Try Again</button>
              </div>
            )}
          </div>
        )}
      </div>

      {submitted && (
        <div style={styles.explanationBox}>
          <strong>Explanation:</strong> {explanation}
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    marginTop: '1rem',
    border: '1px solid rgba(255,255,255,0.06)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  tag: {
    fontSize: '0.75rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    color: '#6366f1',
    letterSpacing: '0.05em'
  },
  hintBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    background: 'transparent',
    border: 'none',
    color: '#71717a',
    cursor: 'pointer',
    fontSize: '0.75rem',
    fontWeight: 500,
    transition: 'color 0.2s'
  },
  question: {
    fontSize: '1rem',
    fontWeight: 500,
    lineHeight: '1.5',
    color: '#f4f4f5'
  },
  hintBox: {
    padding: '0.75rem 1rem',
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
    borderLeft: '2px solid #f59e0b',
    borderRadius: '4px',
    fontSize: '0.85rem',
    color: '#e2e8f0',
    lineHeight: '1.4'
  },
  optionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  option: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    padding: '0.75rem 1rem',
    borderRadius: '10px',
    cursor: 'pointer',
    color: '#a1a1aa',
    transition: 'all 0.2s'
  },
  optionSelected: {
    background: 'rgba(99, 102, 241, 0.05)',
    borderColor: '#6366f1',
    color: '#fff'
  },
  optionCorrect: {
    background: 'rgba(16, 185, 129, 0.08)',
    borderColor: '#10b981',
    color: '#fff'
  },
  optionIncorrect: {
    background: 'rgba(244, 63, 94, 0.08)',
    borderColor: '#f43f5e',
    color: '#fff'
  },
  radioDot: {
    width: '14px',
    height: '14px',
    borderRadius: '50%',
    border: '1px solid rgba(255,255,255,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifycontent: 'center',
    alignSelf: 'center',
    justifyContent: 'center'
  },
  radioInnerDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#6366f1'
  },
  actionRow: {
    display: 'flex',
    marginTop: '0.5rem'
  },
  submitBtn: {
    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
    border: 'none',
    color: '#fff',
    padding: '0.6rem 1.2rem',
    borderRadius: '8px',
    fontWeight: 600,
    fontSize: '0.85rem'
  },
  feedbackContainer: {
    display: 'flex',
    alignItems: 'center',
    width: '100%'
  },
  successFeedback: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#10b981',
    fontWeight: 600,
    fontSize: '0.9rem'
  },
  errorFeedback: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#f43f5e',
    fontWeight: 600,
    fontSize: '0.9rem',
    width: '100%'
  },
  retryBtn: {
    marginLeft: 'auto',
    background: 'transparent',
    border: 'none',
    color: '#6366f1',
    fontWeight: 600,
    cursor: 'pointer',
    fontSize: '0.85rem'
  },
  explanationBox: {
    padding: '0.75rem 1rem',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderLeft: '2px solid rgba(255,255,255,0.2)',
    borderRadius: '4px',
    fontSize: '0.85rem',
    color: '#a1a1aa',
    lineHeight: '1.4'
  }
};
