import React from 'react';

export default function PriorityBadge({ score }) {
  const isHigh = score >= 100;
  const isMedium = score >= 50 && score < 100;
  
  const className = `priority-badge ${isHigh ? 'priority-high' : isMedium ? 'priority-medium' : 'priority-low'}`;

  return (
    <span className={className}>
      Priority {score}
    </span>
  );
}
