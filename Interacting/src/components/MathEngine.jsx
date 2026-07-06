import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * Universal math typesetting engine component.
 * Renders mathematical expressions in LaTeX using KaTeX.
 * Supports both inline and block modes.
 */
export default function MathEngine({ math, block = false, className = '' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      try {
        katex.render(math, containerRef.current, {
          displayMode: block,
          throwOnError: false,
          trust: true
        });
      } catch (error) {
        console.error("KaTeX error:", error);
      }
    }
  }, [math, block]);

  return (
    <span 
      ref={containerRef} 
      className={`${block ? 'math-block' : 'math-inline'} ${className}`}
      style={{ display: block ? 'block' : 'inline-block' }}
    />
  );
}
