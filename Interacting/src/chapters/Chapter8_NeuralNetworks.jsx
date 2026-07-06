import React, { useState, useEffect } from 'react';
import { Network, Plus, Minus, Move } from 'lucide-react';
import QuizCard from '../components/QuizCard';

export default function Chapter8_NeuralNetworks({ onComplete }) {
  const [numInputs, setNumInputs] = useState(3);
  const [numHiddenLayers, setNumHiddenLayers] = useState(2);
  const [neuronsPerHidden, setNeuronsPerHidden] = useState(4);
  const [numOutputs, setNumOutputs] = useState(2);

  // Custom node positions to allow dragging (stored as vertical offset percentages)
  // key format: "layerIndex-nodeIndex"
  const [customPositions, setCustomPositions] = useState({});
  const [draggingNode, setDraggingNode] = useState(null); // { layer, idx }

  // Reset custom positioning when layer structures change to prevent index mismatches
  useEffect(() => {
    setCustomPositions({});
  }, [numInputs, numHiddenLayers, neuronsPerHidden, numOutputs]);

  // Dimension helpers
  const width = 450;
  const height = 350;
  
  const getLayersStructure = () => {
    const structure = [numInputs];
    for (let i = 0; i < numHiddenLayers; i++) {
      structure.push(neuronsPerHidden);
    }
    structure.push(numOutputs);
    return structure;
  };

  const layers = getLayersStructure();
  const numLayersTotal = layers.length;
  const colSpacing = width / (numLayersTotal + 0.5);

  // Compute (x, y) coordinates of a node
  const getNodeCoords = (layerIdx, nodeIdx, count) => {
    const x = colSpacing * (layerIdx + 0.75);
    
    // Default evenly spaced spacing
    const spacing = height / (count + 1);
    let defaultY = spacing * (nodeIdx + 1);

    // Apply custom drag offset if present
    const key = `${layerIdx}-${nodeIdx}`;
    const offset = customPositions[key] || 0;
    
    // Clamp inside bounds
    const y = Math.max(30, Math.min(height - 30, defaultY + offset));

    return { x, y };
  };

  const handleMouseDown = (layerIdx, nodeIdx, e) => {
    e.preventDefault();
    setDraggingNode({ layer: layerIdx, idx: nodeIdx, startY: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (!draggingNode) return;
    const { layer, idx, startY } = draggingNode;
    const deltaY = e.clientY - startY;

    const key = `${layer}-${idx}`;
    const currentOffset = customPositions[key] || 0;
    
    setCustomPositions(prev => ({
      ...prev,
      [key]: currentOffset + deltaY
    }));
    
    setDraggingNode(prev => ({
      ...prev,
      startY: e.clientY
    }));
  };

  const handleMouseUp = () => {
    setDraggingNode(null);
  };

  useEffect(() => {
    if (draggingNode) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingNode]);

  return (
    <div className="split-pane">
      {/* Left panel */}
      <div className="text-pane">
        <h1>Neural Networks</h1>
        <p>
          By connecting multiple perceptrons (neurons) together, we create a **Multi-Layer Perceptron (MLP)** or neural network. 
          Neurons are organized into:
        </p>
        <ul style={{ paddingLeft: '1.25rem', fontSize: '0.9rem', color: '#a1a1aa', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <li>**Input Layer**: Accepts raw inputs.</li>
          <li>**Hidden Layers**: Extract intermediate representations.</li>
          <li>**Output Layer**: Produces final predictions.</li>
        </ul>

        <div style={styles.controls} className="glass-card">
          <div style={styles.controlRow}>
            <span>Inputs:</span>
            <div style={styles.counter}>
              <button disabled={numInputs <= 1} onClick={() => setNumInputs(numInputs - 1)} style={styles.counterBtn}><Minus size={12} /></button>
              <span style={styles.counterVal}>{numInputs}</span>
              <button disabled={numInputs >= 4} onClick={() => setNumInputs(numInputs + 1)} style={styles.counterBtn}><Plus size={12} /></button>
            </div>
          </div>

          <div style={styles.controlRow}>
            <span>Hidden Layers:</span>
            <div style={styles.counter}>
              <button disabled={numHiddenLayers <= 1} onClick={() => setNumHiddenLayers(numHiddenLayers - 1)} style={styles.counterBtn}><Minus size={12} /></button>
              <span style={styles.counterVal}>{numHiddenLayers}</span>
              <button disabled={numHiddenLayers >= 4} onClick={() => setNumHiddenLayers(numHiddenLayers + 1)} style={styles.counterBtn}><Plus size={12} /></button>
            </div>
          </div>

          <div style={styles.controlRow}>
            <span>Neurons per Layer:</span>
            <div style={styles.counter}>
              <button disabled={neuronsPerHidden <= 1} onClick={() => setNeuronsPerHidden(neuronsPerHidden - 1)} style={styles.counterBtn}><Minus size={12} /></button>
              <span style={styles.counterVal}>{neuronsPerHidden}</span>
              <button disabled={neuronsPerHidden >= 8} onClick={() => setNeuronsPerHidden(neuronsPerHidden + 1)} style={styles.counterBtn}><Plus size={12} /></button>
            </div>
          </div>

          <div style={styles.controlRow}>
            <span>Outputs:</span>
            <div style={styles.counter}>
              <button disabled={numOutputs <= 1} onClick={() => setNumOutputs(numOutputs - 1)} style={styles.counterBtn}><Minus size={12} /></button>
              <span style={styles.counterVal}>{numOutputs}</span>
              <button disabled={numOutputs >= 3} onClick={() => setNumOutputs(numOutputs + 1)} style={styles.counterBtn}><Plus size={12} /></button>
            </div>
          </div>
        </div>

        <QuizCard
          question="What is the total number of weight connections in a network with 3 inputs, 1 hidden layer with 4 neurons, and 2 outputs?"
          options={[
            "9 weights",
            "12 weights",
            "20 weights",
            "24 weights"
          ]}
          correctAnswer={2}
          explanation="Weights are fully-connected between layers. Connection Count = (Inputs * Hidden) + (Hidden * Outputs) = (3 * 4) + (4 * 2) = 12 + 8 = 20 weight connections total (ignoring biases)."
          onComplete={onComplete}
        />
      </div>

      {/* Right panel */}
      <div className="visual-pane">
        <div style={styles.visualContainer} className="glass-card">
          <div style={styles.cardHeader}>
            <Network size={16} color="#6366f1" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>NETWORK ARCHITECTURE BUILDER</span>
            <span style={styles.hintText}><Move size={10} /> Drag nodes vertically</span>
          </div>

          <div style={styles.svgWrapper}>
            <svg width={width} height={height} style={styles.svg}>
              {/* Draw Connection Lines first (so they sit underneath nodes) */}
              {layers.map((count, layerIdx) => {
                if (layerIdx === numLayersTotal - 1) return null;
                const nextCount = layers[layerIdx + 1];

                return Array.from({ length: count }).map((_, nodeIdx) => {
                  const from = getNodeCoords(layerIdx, nodeIdx, count);

                  return Array.from({ length: nextCount }).map((_, nextNodeIdx) => {
                    const to = getNodeCoords(layerIdx + 1, nextNodeIdx, nextCount);

                    return (
                      <line
                        key={`line-${layerIdx}-${nodeIdx}-${nextNodeIdx}`}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke="rgba(255,255,255,0.06)"
                        strokeWidth="1.2"
                      />
                    );
                  });
                });
              })}

              {/* Draw Nodes */}
              {layers.map((count, layerIdx) => {
                let nodeColor = '#6366f1'; // hidden = indigo
                if (layerIdx === 0) nodeColor = '#06b6d4'; // input = cyan
                if (layerIdx === numLayersTotal - 1) nodeColor = '#10b981'; // output = green

                return Array.from({ length: count }).map((_, nodeIdx) => {
                  const { x, y } = getNodeCoords(layerIdx, nodeIdx, count);
                  const isDragging = draggingNode && draggingNode.layer === layerIdx && draggingNode.idx === nodeIdx;

                  return (
                    <g key={`node-${layerIdx}-${nodeIdx}`}>
                      <circle
                        cx={x}
                        cy={y}
                        r="14"
                        fill={isDragging ? 'rgba(255,255,255,0.1)' : 'rgba(18,18,24,0.9)'}
                        stroke={nodeColor}
                        strokeWidth="2.5"
                        cursor="grab"
                        onMouseDown={(e) => handleMouseDown(layerIdx, nodeIdx, e)}
                        style={{
                          transition: isDragging ? 'none' : 'stroke 0.2s',
                          filter: `drop-shadow(0 0 6px ${nodeColor}40)`
                        }}
                      />
                      {/* Subscript layer-node index */}
                      <text
                        x={x}
                        y={y + 4}
                        textAnchor="middle"
                        fill="#fff"
                        fontSize="8.5"
                        fontFamily="monospace"
                        pointerEvents="none"
                      >
                        {layerIdx === 0 ? `x${nodeIdx + 1}` : layerIdx === numLayersTotal - 1 ? `y${nodeIdx + 1}` : `h${nodeIdx + 1}`}
                      </text>
                    </g>
                  );
                });
              })}
            </svg>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.85rem',
    fontWeight: 500
  },
  counter: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    backgroundColor: 'rgba(0,0,0,0.2)',
    padding: '0.2rem 0.5rem',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  counterBtn: {
    background: 'transparent',
    border: 'none',
    color: '#a1a1aa',
    cursor: 'pointer',
    width: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '4px',
    transition: 'background-color 0.2s'
  },
  counterVal: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: '0.85rem',
    color: '#fff',
    width: '16px',
    textAlign: 'center'
  },
  visualContainer: {
    width: '95%',
    maxWidth: '480px',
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
  hintText: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.2rem',
    fontSize: '0.7rem',
    color: '#71717a'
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
  }
};
