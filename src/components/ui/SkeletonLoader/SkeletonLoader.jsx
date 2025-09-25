import React from 'react';
import './SkeletonLoader.css';

const SkeletonLoader = ({ 
  type = 'card', 
  count = 1, 
  height = '100px',
  width = '100%',
  className = ''
}) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <div className={`skeleton-card ${className}`} style={{ height, width }}>
            <div className="skeleton-header">
              <div className="skeleton-title"></div>
              <div className="skeleton-icon"></div>
            </div>
            <div className="skeleton-content">
              <div className="skeleton-value"></div>
              <div className="skeleton-subtitle"></div>
            </div>
          </div>
        );
      
      case 'chart':
        return (
          <div className={`skeleton-chart ${className}`} style={{ height, width }}>
            <div className="skeleton-chart-title"></div>
            <div className="skeleton-chart-content">
              <div className="skeleton-chart-bars">
                {[...Array(5)].map((_, i) => (
                  <div 
                    key={i} 
                    className="skeleton-bar" 
                    style={{ height: `${Math.random() * 60 + 20}%` }}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'table':
        return (
          <div className={`skeleton-table ${className}`} style={{ width }}>
            <div className="skeleton-table-header">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton-table-header-cell"></div>
              ))}
            </div>
            <div className="skeleton-table-body">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="skeleton-table-row">
                  {[...Array(4)].map((_, j) => (
                    <div key={j} className="skeleton-table-cell"></div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      
      case 'text':
        return (
          <div className={`skeleton-text ${className}`} style={{ height, width }}>
            <div className="skeleton-line"></div>
            <div className="skeleton-line short"></div>
            <div className="skeleton-line medium"></div>
          </div>
        );
      
      default:
        return (
          <div className={`skeleton-default ${className}`} style={{ height, width }}>
            <div className="skeleton-shimmer"></div>
          </div>
        );
    }
  };

  return (
    <div className="skeleton-container">
      {[...Array(count)].map((_, index) => (
        <div key={index} className="skeleton-item">
          {renderSkeleton()}
        </div>
      ))}
    </div>
  );
};

export default SkeletonLoader;