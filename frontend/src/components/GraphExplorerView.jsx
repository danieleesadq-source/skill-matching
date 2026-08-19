import React from 'react';
import { Database, Network, Users, Briefcase, Building2, Code2, Cpu, ArrowUpRight, Zap } from 'lucide-react';
import { CypherQueryBlock } from './CypherQueryBlock';

export function GraphExplorerView({ health }) {
  const stats = [
    { label: 'Candidate Nodes', count: '120+', icon: Users, color: '#7e22ce', desc: 'University graduates & software engineers' },
    { label: 'Job Opening Nodes', count: '80+', icon: Briefcase, color: '#4338ca', desc: 'Tech positions with min skill proficiencies' },
    { label: 'Company Nodes', count: '12', icon: Building2, color: '#15803d', desc: 'AI, FinTech, Robotics & Enterprise SaaS' },
    { label: 'Skill Nodes', count: '35', icon: Code2, color: '#0369a1', desc: 'FastAPI, Neo4j, React, Cypher, Docker, etc.' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Info Banner */}
      <div className="glass-card" style={{ background: '#eff6ff', borderColor: '#bfdbfe' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div className="logo-icon-bg" style={{ width: '48px', height: '48px' }}>
            <Cpu size={26} className="text-white" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>CognoDB Cloud Graph Architecture</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Powering instant candidate-to-job matching via openCypher graph traversals over Bolt protocol.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Database Host</span>
            <p style={{ fontSize: '0.9rem', fontWeight: 700, fontFamily: 'monospace', color: '#4338ca' }}>
              {health?.database?.uri || 'db-22160bd3.databases.cognodb.com'}
            </p>
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Protocol / Driver</span>
            <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Bolt Protocol / neo4j Python 5.x
            </p>
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Connectivity Status</span>
            <p style={{ fontSize: '0.9rem', fontWeight: 700, color: health?.database?.connected ? '#15803d' : '#ef4444' }}>
              {health?.database?.connected ? '● Connected & Active' : '○ Disconnected'}
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem' }}>
        {stats.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="glass-card glass-card-interactive" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ padding: '0.6rem', borderRadius: 'var(--radius-md)', background: `${item.color}20`, color: item.color }}>
                  <Icon size={24} />
                </div>
                <span style={{ fontSize: '2rem', fontWeight: 800, color: item.color }}>{item.count}</span>
              </div>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.2rem' }}>{item.label}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cypher Queries Reference Sheet */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Zap size={18} className="text-amber-400" /> Parameterized openCypher Queries Implemented
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <CypherQueryBlock
            label="1. Multi-Hop Traversal (Company Discovery via Candidate Skills)"
            labelColor="#7e22ce"
            query={`MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(s:Skill)<-[:REQUIRES_SKILL]-(j:Job)-[:POSTED_BY]->(co:Company)
RETURN co.name AS company, j.title AS job, collect(s.name) AS matchedSkills`}
          />

          <CypherQueryBlock
            label="2. Ranked Skill-Overlap Job Matching"
            labelColor="#1d4ed8"
            query={`MATCH (c:Candidate {id: $candidateId})-[hs:HAS_SKILL]->(s:Skill)<-[rs:REQUIRES_SKILL]-(j:Job)
WITH j, count(s) AS sharedSkills
RETURN j.title AS job, sharedSkills
ORDER BY sharedSkills DESC LIMIT 10`}
          />

          <CypherQueryBlock
            label="3. Location & Proficiency Filtered Candidates"
            labelColor="#15803d"
            query={`MATCH (j:Job {id: $jobId})-[:REQUIRES_SKILL]->(s:Skill)<-[hs:HAS_SKILL]-(c:Candidate)
WHERE c.location = j.location AND hs.proficiency <> 'beginner'
WITH c, count(s) AS sharedSkills
RETURN c.name AS candidate, sharedSkills
ORDER BY sharedSkills DESC LIMIT 10`}
          />
        </div>
      </div>
    </div>
  );
}
