import React from 'react';

export function Panel({ title, loading, children }) {
  return (
    <article className="panel">
      <header>
        <h2>{title}</h2>
        {loading && <span>Loading</span>}
      </header>
      {children}
    </article>
  );
}

export function SectionTitle({ eyebrow, title }) {
  return (
    <header className="section-title">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
    </header>
  );
}

export function StatusBadge({ value }) {
  return <span className={`status status-${String(value).replaceAll('_', '-')}`}>{String(value).replaceAll('_', ' ')}</span>;
}