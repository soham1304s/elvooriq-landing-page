import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const Breadcrumbs = ({ items = [] }) => {
  if (!items.length) return null;
  return (
    <nav aria-label="Breadcrumb" style={{ marginBottom: 16 }}>
      <ol
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 6,
          listStyle: 'none',
          padding: 0,
          margin: 0,
          fontSize: '0.84rem',
          color: 'var(--color-text-dim)'
        }}
      >
        <li>
          <Link to="/" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>
            Home
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ChevronRight size={14} />
            {item.to ? (
              <Link to={item.to} style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
