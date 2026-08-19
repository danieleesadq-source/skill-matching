import React from 'react';

const TOKEN_REGEX = /(\bMATCH\b|\bOPTIONAL MATCH\b|\bWHERE\b|\bWITH\b|\bRETURN\b|\bORDER BY\b|\bLIMIT\b|\bAS\b|\bAND\b|\bDISTINCT\b|\bDESC\b|\bASC\b)|(:[A-Z][a-zA-Z_]*)|(\$[a-zA-Z_][a-zA-Z0-9_]*)|('[^']*')|\b(count|collect)(?=\()/g;

const TOKEN_COLORS = {
  keyword: '#7e22ce',
  label: '#15803d',
  param: '#b45309',
  string: '#be123c',
  fn: '#1d4ed8',
};

function highlight(query) {
  const nodes = [];
  let lastIndex = 0;
  let match;
  let key = 0;

  TOKEN_REGEX.lastIndex = 0;
  while ((match = TOKEN_REGEX.exec(query)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(query.slice(lastIndex, match.index));
    }
    const [full, keyword, label, param, string, fn] = match;
    let color = null;
    let weight = 400;
    if (keyword) { color = TOKEN_COLORS.keyword; weight = 700; }
    else if (label) { color = TOKEN_COLORS.label; weight = 600; }
    else if (param) { color = TOKEN_COLORS.param; weight = 600; }
    else if (string) { color = TOKEN_COLORS.string; weight = 500; }
    else if (fn) { color = TOKEN_COLORS.fn; weight = 600; }

    nodes.push(
      <span key={key++} style={{ color, fontWeight: weight }}>
        {full}
      </span>
    );
    lastIndex = match.index + full.length;
  }
  if (lastIndex < query.length) {
    nodes.push(query.slice(lastIndex));
  }
  return nodes;
}

/**
 * Renders a Cypher query with lightweight syntax highlighting:
 * keywords, :Labels, $params, 'strings', and count/collect calls
 * each get a distinct color, matching the app's light palette.
 */
export function CypherQueryBlock({ query, label, labelColor = '#334155' }) {
  return (
    <div
      style={{
        background: '#f8fafc',
        padding: '1rem',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)',
      }}
    >
      {label && (
        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: labelColor, marginBottom: '0.4rem' }}>
          {label}
        </div>
      )}
      <pre
        style={{
          fontSize: '0.8rem',
          fontFamily: "'JetBrains Mono', monospace",
          lineHeight: 1.6,
          color: '#334155',
          background: 'transparent',
          overflowX: 'auto',
          margin: 0,
        }}
      >
        {highlight(query)}
      </pre>
    </div>
  );
}
