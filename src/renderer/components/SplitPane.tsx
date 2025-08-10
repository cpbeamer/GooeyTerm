import React, { useRef, useState, useEffect, ReactNode } from 'react';
import { motion } from 'framer-motion';

interface SplitPaneProps {
  split: 'horizontal' | 'vertical';
  minSize?: number;
  defaultSize?: number;
  primary?: 'first' | 'second';
  children: [ReactNode, ReactNode];
  onResize?: (size: number) => void;
}

const SplitPane: React.FC<SplitPaneProps> = ({
  split,
  minSize = 100,
  defaultSize = 50,
  primary = 'first',
  children,
  onResize
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(defaultSize);
  const [isDragging, setIsDragging] = useState(false);
  const [containerSize, setContainerSize] = useState(0);

  useEffect(() => {
    const updateContainerSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize(split === 'horizontal' ? rect.width : rect.height);
      }
    };

    updateContainerSize();
    window.addEventListener('resize', updateContainerSize);
    return () => window.removeEventListener('resize', updateContainerSize);
  }, [split]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const pos = split === 'horizontal' ? e.clientX - rect.left : e.clientY - rect.top;
      const totalSize = split === 'horizontal' ? rect.width : rect.height;
      
      let newSize = (pos / totalSize) * 100;
      newSize = Math.max(minSize / totalSize * 100, Math.min(newSize, 100 - (minSize / totalSize * 100)));
      
      setSize(newSize);
      onResize?.(newSize);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, split, minSize, onResize]);

  const firstPaneStyle = split === 'horizontal'
    ? { width: `${size}%` }
    : { height: `${size}%` };

  const secondPaneStyle = split === 'horizontal'
    ? { width: `${100 - size}%` }
    : { height: `${100 - size}%` };

  const splitterStyle = split === 'horizontal'
    ? {
        width: '4px',
        cursor: 'col-resize',
        height: '100%'
      }
    : {
        height: '4px',
        cursor: 'row-resize',
        width: '100%'
      };

  return (
    <div
      ref={containerRef}
      className={`flex ${split === 'horizontal' ? 'flex-row' : 'flex-col'} h-full w-full`}
    >
      <div style={firstPaneStyle} className="overflow-hidden">
        {children[0]}
      </div>
      
      <div
        style={splitterStyle}
        onMouseDown={handleMouseDown}
        className={`
          relative bg-gray-800 hover:bg-blue-500 transition-colors
          ${isDragging ? 'bg-blue-500' : ''}
          ${split === 'horizontal' ? 'mx-1' : 'my-1'}
        `}
      >
        <div className={`
          absolute inset-0 flex items-center justify-center
          ${split === 'horizontal' ? 'cursor-col-resize' : 'cursor-row-resize'}
        `}>
          <div className={`
            ${split === 'horizontal' ? 'w-0.5 h-8' : 'w-8 h-0.5'}
            bg-gray-600 rounded-full
          `} />
        </div>
      </div>
      
      <div style={secondPaneStyle} className="overflow-hidden">
        {children[1]}
      </div>
    </div>
  );
};

export default SplitPane;