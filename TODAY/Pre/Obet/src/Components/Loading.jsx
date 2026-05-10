import React from 'react';

export default function Loading({ state }) {
  if (!state) return null; // simply render nothing if false

  return (
    <div className="loading">
      <div className="skeleton-wrapper">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-header" />
            <div className="skeleton-body">
              <div className="skeleton-line short" />
              <div className="skeleton-line" />
              <div className="skeleton-line" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
