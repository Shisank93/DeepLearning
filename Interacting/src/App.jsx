import React, { useState, useEffect } from 'react';
import Header, { SECTIONS } from './components/Header';
import Roadmap from './components/Roadmap';
import Sandbox from './sandbox/Sandbox';
import ChallengeMode from './challenge/ChallengeMode';
import Summary from './components/Summary';

// Import Chapter Components
import Chapter1_WhyDL from './chapters/Chapter1_WhyDL';
import Chapter2_History from './chapters/Chapter2_History';
import Chapter3_Perceptron from './chapters/Chapter3_Perceptron';
import Chapter4_Vectors from './chapters/Chapter4_Vectors';
import Chapter5_Bias from './chapters/Chapter5_Bias';
import Chapter6_Activations from './chapters/Chapter6_Activations';
import Chapter7_WhyActivations from './chapters/Chapter7_WhyActivations';
import Chapter8_NeuralNetworks from './chapters/Chapter8_NeuralNetworks';
import Chapter9_ForwardProp from './chapters/Chapter9_ForwardProp';
import Chapter10_Loss from './chapters/Chapter10_Loss';
import Chapter11_Gradient from './chapters/Chapter11_Gradient';
import Chapter12_GradientDescent from './chapters/Chapter12_GradientDescent';
import Chapter13_Backprop from './chapters/Chapter13_Backprop';

import { Sparkles, Brain, Cpu, Play } from 'lucide-react';

export default function App() {
  const [section, setSection] = useState('home');
  
  // Progress tracker: key is section ID, value is boolean completion
  const [progress, setProgress] = useState(() => {
    const saved = localStorage.getItem('agy_dl_progress');
    return saved ? JSON.parse(saved) : {};
  });

  // Save progress to LocalStorage
  const markSectionCompleted = (id) => {
    const nextProgress = { ...progress, [id]: true };
    setProgress(nextProgress);
    localStorage.setItem('agy_dl_progress', JSON.stringify(nextProgress));
  };

  const resetProgress = () => {
    setProgress({});
    localStorage.removeItem('agy_dl_progress');
    setSection('roadmap');
  };

  // Sections navigation sequence
  const sectionIds = SECTIONS.map(s => s.id);

  const handleNextSection = () => {
    const currentIdx = sectionIds.indexOf(section);
    if (currentIdx < sectionIds.length - 1) {
      setSection(sectionIds[currentIdx + 1]);
    }
  };

  const handlePrevSection = () => {
    const currentIdx = sectionIds.indexOf(section);
    if (currentIdx > 0) {
      setSection(sectionIds[currentIdx - 1]);
    }
  };

  // Keyboard Shortcuts Hook
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore key events when user is focusing sliders or inputs
      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
        return;
      }

      const key = e.key.toLowerCase();

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextSection();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevSection();
      } else if (key === 'r') {
        setSection('roadmap');
      } else if (key === 's') {
        setSection('sandbox');
      } else if (key === 'c') {
        setSection('challenge');
      } else if (key === 'h') {
        setSection('home');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [section]);

  // Section Render Router
  const renderContent = () => {
    switch (section) {
      case 'home':
        return renderHomeScreen();
      case 'roadmap':
        return <Roadmap currentSection={section} onNavigate={setSection} progress={progress} />;
      case 1:
        return <Chapter1_WhyDL onComplete={() => markSectionCompleted(1)} />;
      case 2:
        return <Chapter2_History onComplete={() => markSectionCompleted(2)} />;
      case 3:
        return <Chapter3_Perceptron onComplete={() => markSectionCompleted(3)} />;
      case 4:
        return <Chapter4_Vectors onComplete={() => markSectionCompleted(4)} />;
      case 5:
        return <Chapter5_Bias onComplete={() => markSectionCompleted(5)} />;
      case 6:
        return <Chapter6_Activations onComplete={() => markSectionCompleted(6)} />;
      case 7:
        return <Chapter7_WhyActivations onComplete={() => markSectionCompleted(7)} />;
      case 8:
        return <Chapter8_NeuralNetworks onComplete={() => markSectionCompleted(8)} />;
      case 9:
        return <Chapter9_ForwardProp onComplete={() => markSectionCompleted(9)} />;
      case 10:
        return <Chapter10_Loss onComplete={() => markSectionCompleted(10)} />;
      case 11:
        return <Chapter11_Gradient onComplete={() => markSectionCompleted(11)} />;
      case 12:
        return <Chapter12_GradientDescent onComplete={() => markSectionCompleted(12)} />;
      case 13:
        return <Chapter13_Backprop onComplete={() => markSectionCompleted(13)} />;
      case 'sandbox':
        return <Sandbox />;
      case 'challenge':
        return <ChallengeMode />;
      case 'summary':
        return <Summary progress={progress} onNavigate={setSection} onResetProgress={resetProgress} />;
      default:
        return <Roadmap currentSection={section} onNavigate={setSection} progress={progress} />;
    }
  };

  // Welcome Landing Screen
  const renderHomeScreen = () => {
    return (
      <div style={styles.homeContainer}>
        <div style={styles.homeHero} className="glass-card">
          <div style={styles.badgeContainer}>
            <Sparkles size={16} color="#06b6d4" />
            <span style={styles.badgeText}>Deep Learning Interactive Lab</span>
          </div>

          <h1 style={styles.homeTitle}>
            Discover Neural Networks Geometrically.
          </h1>
          
          <p style={styles.homeDesc}>
            Learn deep learning up to backpropagation purely by interacting with mathematical simulations, vector grids, loss contours, and real-time training engines.
          </p>

          <div style={styles.featuresOutline}>
            <div style={styles.featureItem}>
              <Brain size={18} color="#6366f1" />
              <span>Apple-level Fluid Animations</span>
            </div>
            <div style={styles.featureItem}>
              <Cpu size={18} color="#06b6d4" />
              <span>Real-Time Math Solvers</span>
            </div>
          </div>

          <button style={styles.startBtn} onClick={() => setSection('roadmap')}>
            <Play size={16} />
            <span>Launch Roadmap</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="app-container">
      <Header currentSection={section} onNavigate={setSection} progress={progress} />
      <div className="main-content">
        {renderContent()}
      </div>
    </div>
  );
}

const styles = {
  homeContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
    backgroundColor: '#09090b',
    padding: '2rem'
  },
  homeHero: {
    width: '100%',
    maxWidth: '650px',
    padding: '3rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.5rem',
    textAlign: 'center',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  badgeContainer: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
    border: '1px solid rgba(6, 182, 212, 0.2)',
    padding: '0.4rem 1rem',
    borderRadius: '20px'
  },
  badgeText: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#06b6d4',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  homeTitle: {
    fontSize: '2.5rem',
    fontWeight: 800,
    lineHeight: '1.2',
    letterSpacing: '-0.03em',
    background: 'linear-gradient(135deg, #fff 50%, rgba(255, 255, 255, 0.4))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  homeDesc: {
    fontSize: '1rem',
    lineHeight: '1.6',
    color: '#a1a1aa'
  },
  featuresOutline: {
    display: 'flex',
    gap: '2rem',
    marginTop: '0.5rem'
  },
  featureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.85rem',
    color: '#71717a',
    fontWeight: 500
  },
  startBtn: {
    background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
    border: 'none',
    color: 'white',
    padding: '0.9rem 2.25rem',
    borderRadius: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    boxShadow: '0 4px 20px rgba(99, 102, 241, 0.4)',
    transition: 'transform 0.2s',
    marginTop: '0.5rem'
  }
};
