import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <div>
        <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 700 }}>
          {title}
        </h3>
        <p style={{ margin: 0, color: 'var(--ink-secondary)', maxWidth: '42ch' }}>
          {description}
        </p>
      </div>
      {action ? <div style={{ marginTop: 6 }}>{action}</div> : null}
    </div>
  );
};
