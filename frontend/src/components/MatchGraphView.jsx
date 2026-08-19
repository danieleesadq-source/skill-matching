import React, { useEffect, useRef, useState } from 'react';
import { Network } from 'vis-network';
import { Maximize2, X, Move, ZoomIn, MousePointerClick } from 'lucide-react';
import { LoadingSkeleton, EmptyState } from './CommonUI';

const COLORS = {
  center: { background: '#2563eb', border: '#1d4ed8', font: '#ffffff' },
  job: { background: '#eff6ff', border: '#93c5fd', font: '#1d4ed8' },
  candidate: { background: '#f3e8ff', border: '#e9d5ff', font: '#7e22ce' },
  skill: { background: '#e0f2fe', border: '#bae6fd', font: '#0369a1' },
};

const FONT_FAMILY = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

// Mirrors the real Cypher relationship direction for each page:
// Candidate Job Finder: (Candidate)-[:HAS_SKILL]->(Skill)<-[:REQUIRES_SKILL]-(Job)
// Job Recruiter Portal: (Job)-[:REQUIRES_SKILL]->(Skill)<-[:HAS_SKILL]-(Candidate)
const RELATIONSHIP_LABELS = {
  job: { centerToSkill: 'HAS_SKILL', skillToItem: 'REQUIRES_SKILL' },
  candidate: { centerToSkill: 'REQUIRES_SKILL', skillToItem: 'HAS_SKILL' },
};

const EDGE_LABEL_FONT = { size: 10, color: '#64748b', face: FONT_FAMILY, align: 'top', background: '#ffffff' };

const NODE_SHADOW = { enabled: true, size: 10, x: 0, y: 3, color: 'rgba(15, 23, 42, 0.14)' };

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Builds vis-network nodes/edges from a center entity and its ranked matches.
 * itemType is the node "type" of the matched entities ('job' or 'candidate');
 * skill nodes are deduped by name so shared skills converge, mirroring the
 * underlying Candidate-Skill-Job graph traversal.
 */
function buildGraphData(centerNode, items, itemType) {
  const nodes = [];
  const edges = [];
  const skillNodeIds = new Set();

  nodes.push({
    id: 'center',
    label: centerNode.label,
    shape: 'box',
    margin: 14,
    borderWidth: 3,
    color: { background: COLORS.center.background, border: COLORS.center.border },
    font: { color: COLORS.center.font, size: 17, face: FONT_FAMILY, bold: { color: COLORS.center.font } },
    shapeProperties: { borderRadius: 12 },
    shadow: { enabled: true, size: 14, x: 0, y: 4, color: 'rgba(37, 99, 235, 0.35)' },
    __meta: { kind: 'center', data: centerNode.details },
  });

  const typeColor = COLORS[itemType];
  const relLabels = RELATIONSHIP_LABELS[itemType];

  items.forEach((item) => {
    const itemNodeId = `item-${item.id}`;
    const sharedSkills = item.sharedSkills || 0;
    const edgeWidth = clamp(1.2 + sharedSkills * 0.7, 1.2, 6);

    nodes.push({
      id: itemNodeId,
      label: item.sublabel ? `${item.label}\n${item.sublabel}` : item.label,
      shape: 'box',
      margin: 12,
      borderWidth: 1.75,
      color: {
        background: typeColor.background,
        border: typeColor.border,
        highlight: { background: typeColor.background, border: COLORS.center.background },
      },
      font: { color: typeColor.font, size: 13.5, face: FONT_FAMILY, multi: false },
      shapeProperties: { borderRadius: 9 },
      __meta: { kind: itemType, data: item.details },
    });

    const skills = item.matchedSkills && item.matchedSkills.length > 0 ? item.matchedSkills : null;

    if (skills) {
      skills.forEach((skillName) => {
        const skillNodeId = `skill-${skillName}`;
        if (!skillNodeIds.has(skillNodeId)) {
          skillNodeIds.add(skillNodeId);
          nodes.push({
            id: skillNodeId,
            label: skillName,
            shape: 'dot',
            size: 10,
            borderWidth: 2,
            color: { background: COLORS.skill.background, border: COLORS.skill.border },
            font: { color: COLORS.skill.font, size: 12, face: FONT_FAMILY, vadjust: -18 },
            __meta: { kind: 'skill', data: { name: skillName } },
          });
          edges.push({
            id: `center-${skillNodeId}`,
            from: 'center',
            to: skillNodeId,
            label: relLabels.centerToSkill,
            font: EDGE_LABEL_FONT,
            arrows: 'to',
            color: { color: '#cbd5e1', highlight: '#2563eb' },
            width: 1,
            smooth: { type: 'continuous' },
          });
        }
        edges.push({
          id: `${skillNodeId}-${itemNodeId}`,
          from: skillNodeId,
          to: itemNodeId,
          label: relLabels.skillToItem,
          font: EDGE_LABEL_FONT,
          // both HAS_SKILL and REQUIRES_SKILL originate at the real entity and
          // point to the Skill node, opposite of this edge's from/to anchors
          arrows: 'from',
          color: { color: '#cbd5e1', highlight: '#2563eb' },
          width: edgeWidth,
          smooth: { type: 'continuous' },
        });
      });
    } else {
      edges.push({
        id: `center-${itemNodeId}`,
        from: 'center',
        to: itemNodeId,
        label: 'MATCH',
        font: EDGE_LABEL_FONT,
        color: { color: '#cbd5e1', highlight: '#2563eb' },
        width: edgeWidth,
        smooth: { type: 'continuous' },
      });
    }
  });

  return { nodes, edges };
}

function renderPopoverBody(meta) {
  if (!meta) return null;
  const { kind, data } = meta;

  if (kind === 'skill') {
    return (
      <>
        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: COLORS.skill.font, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Connecting Skill
        </div>
        <div style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '0.15rem' }}>{data?.name}</div>
      </>
    );
  }

  if (kind === 'job') {
    return (
      <>
        <div style={{ fontSize: '0.95rem', fontWeight: 800 }}>{data?.title || data?.job}</div>
        {data?.company && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{data.company}</div>}
        {data?.location && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{data.location}</div>}
        {typeof data?.sharedSkills === 'number' && (
          <div style={{ fontSize: '0.78rem', color: '#15803d', fontWeight: 700, marginTop: '0.3rem' }}>
            {data.sharedSkills} shared skill{data.sharedSkills === 1 ? '' : 's'}
          </div>
        )}
      </>
    );
  }

  if (kind === 'candidate' || kind === 'center') {
    return (
      <>
        <div style={{ fontSize: '0.95rem', fontWeight: 800 }}>{data?.name}</div>
        {data?.university && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{data.university}</div>}
        {data?.degree && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{data.degree}</div>}
        {data?.location && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{data.location}</div>}
        {typeof data?.sharedSkills === 'number' && (
          <div style={{ fontSize: '0.78rem', color: '#15803d', fontWeight: 700, marginTop: '0.3rem' }}>
            {data.sharedSkills} shared skill{data.sharedSkills === 1 ? '' : 's'}
          </div>
        )}
      </>
    );
  }

  return null;
}

/**
 * Reusable interactive graph visualization for ranked match data.
 * centerNode: { id, label, details }
 * items: [{ id, label, sublabel, sharedSkills, matchedSkills, details }]
 * itemType: 'job' | 'candidate' — determines matched-node color/legend
 */
export function MatchGraphView({ centerNode, items, itemType, loading, emptyTitle, emptyMessage }) {
  const containerRef = useRef(null);
  const networkRef = useRef(null);
  const [popover, setPopover] = useState(null);

  useEffect(() => {
    if (!containerRef.current || !centerNode || !items) return;

    const { nodes, edges } = buildGraphData(centerNode, items, itemType);
    const nodeMetaById = new Map(nodes.map((n) => [n.id, n.__meta]));

    const network = new Network(
      containerRef.current,
      { nodes, edges },
      {
        autoResize: true,
        height: '100%',
        width: '100%',
        interaction: {
          dragNodes: true,
          dragView: true,
          zoomView: true,
          hover: true,
          tooltipDelay: 150,
        },
        physics: {
          enabled: true,
          solver: 'forceAtlas2Based',
          forceAtlas2Based: {
            gravitationalConstant: -85,
            springLength: 150,
            springConstant: 0.08,
            damping: 0.42,
            avoidOverlap: 0.8,
          },
          stabilization: { enabled: true, iterations: 220, fit: true },
        },
        nodes: {
          shadow: NODE_SHADOW,
        },
        edges: {
          shadow: false,
          smooth: { type: 'continuous', roundness: 0.35 },
        },
      }
    );

    networkRef.current = network;

    // Physics stays enabled (not disabled after initial stabilization) so
    // dragging one node continues to pull connected neighbors via springs;
    // vis-network auto-pauses the simulation once velocities settle and
    // auto-resumes on the next drag, so this doesn't spin the CPU at rest.
    network.on('click', (params) => {
      if (params.nodes && params.nodes.length > 0) {
        const meta = nodeMetaById.get(params.nodes[0]);
        setPopover({
          x: params.pointer.DOM.x,
          y: params.pointer.DOM.y,
          meta,
        });
      } else {
        setPopover(null);
      }
    });

    network.on('dragStart', () => setPopover(null));
    network.on('zoom', () => setPopover(null));

    return () => {
      network.off('click');
      network.destroy();
      networkRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centerNode?.id, items, itemType]);

  if (loading) {
    return <LoadingSkeleton count={1} type="card" />;
  }

  if (!items || items.length === 0) {
    return <EmptyState title={emptyTitle || 'No matches to visualize'} message={emptyMessage || 'There is no match data available to render as a graph.'} />;
  }

  return (
    <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
      {/* Legend & controls */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          padding: '1rem 1.25rem',
          borderBottom: '1px solid var(--border-color)',
          background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <LegendItem color={COLORS.center.background} label={itemType === 'job' ? 'Candidate' : 'Job'} shape="box" />
          <LegendItem color={COLORS[itemType].background} border={COLORS[itemType].border} label={itemType === 'job' ? 'Matched Job' : 'Matched Candidate'} shape="box" />
          <LegendItem color={COLORS.skill.background} border={COLORS.skill.border} label="Connecting Skill" shape="dot" />
        </div>
        <button
          onClick={() => networkRef.current?.fit({ animation: { duration: 500, easingFunction: 'easeInOutQuad' } })}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: '#ffffff',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            borderRadius: 'var(--radius-md)',
            padding: '0.45rem 0.85rem',
            fontSize: '0.8rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06)',
          }}
        >
          <Maximize2 size={14} /> Fit View
        </button>
      </div>

      {/* Graph canvas */}
      <div
        style={{
          position: 'relative',
          height: 'clamp(560px, 72vh, 780px)',
          background: '#fbfcfe',
          backgroundImage: 'radial-gradient(circle, #e2e8f0 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

        {popover && (
          <div
            style={{
              position: 'absolute',
              left: clamp(popover.x, 10, 10000),
              top: clamp(popover.y, 10, 10000),
              transform: 'translate(-50%, calc(-100% - 14px))',
              background: '#ffffff',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 10px 25px rgba(15, 23, 42, 0.15)',
              padding: '0.75rem 0.9rem',
              minWidth: '180px',
              maxWidth: '260px',
              zIndex: 20,
              pointerEvents: 'auto',
            }}
          >
            <button
              onClick={() => setPopover(null)}
              style={{
                position: 'absolute',
                top: '0.4rem',
                right: '0.4rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                padding: '0.1rem',
              }}
            >
              <X size={13} />
            </button>
            {renderPopoverBody(popover.meta)}
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          flexWrap: 'wrap',
          padding: '0.65rem 1.25rem',
          fontSize: '0.78rem',
          color: 'var(--text-muted)',
          borderTop: '1px solid var(--border-color)',
          background: 'linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%)',
          fontWeight: 500,
        }}
      >
        <HintItem icon={Move} label="Drag nodes to rearrange" />
        <HintItem icon={ZoomIn} label="Scroll or pinch to zoom" />
        <HintItem icon={MousePointerClick} label="Click a node for details" />
      </div>
    </div>
  );
}

function HintItem({ icon: Icon, label }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
      <Icon size={13} />
      {label}
    </span>
  );
}

function LegendItem({ color, border, label, shape }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
      <span
        style={{
          display: 'inline-block',
          width: shape === 'dot' ? '10px' : '14px',
          height: shape === 'dot' ? '10px' : '10px',
          borderRadius: shape === 'dot' ? '50%' : '3px',
          background: color,
          border: `1px solid ${border || color}`,
        }}
      />
      {label}
    </div>
  );
}
