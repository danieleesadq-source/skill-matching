import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { SkillBadge, LoadingSkeleton, EmptyState, ErrorBanner } from './CommonUI';
import { User, Search, Network, ArrowRight, Building2, Briefcase, ChevronRight } from 'lucide-react';

export function CompanyTraversalView({ preselectedCandidateId, refreshTrigger }) {
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingCandidates, setLoadingCandidates] = useState(true);
  const [loadingTraversal, setLoadingTraversal] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadCandidates() {
      try {
        setLoadingCandidates(true);
        const data = await api.getCandidates(searchQuery, '', 200);
        let list = data.candidates || [];

        if (!isMounted) return;

        if (preselectedCandidateId) {
          const found = list.find((c) => c.id === preselectedCandidateId);
          if (found) {
            list = [found, ...list.filter((c) => c.id !== preselectedCandidateId)];
            setSelectedCandidate(found);
          } else {
            try {
              const fetchedCand = await api.getCandidate(preselectedCandidateId);
              if (fetchedCand && fetchedCand.id) {
                const formatted = {
                  id: fetchedCand.id,
                  name: fetchedCand.name,
                  university: fetchedCand.university,
                  degree: fetchedCand.degree,
                  location: fetchedCand.location,
                  skills: fetchedCand.skills || [],
                };
                list = [formatted, ...list];
                setSelectedCandidate(formatted);
              }
            } catch (e) {
              if (list.length > 0) setSelectedCandidate(list[0]);
            }
          }
        } else if (list.length > 0 && (!selectedCandidate || !list.some((c) => c.id === selectedCandidate.id))) {
          setSelectedCandidate(list[0]);
        }

        setCandidates(list);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to fetch candidate list.');
      } finally {
        if (isMounted) setLoadingCandidates(false);
      }
    }

    const timer = setTimeout(loadCandidates, 300);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [searchQuery, preselectedCandidateId, refreshTrigger]);

  useEffect(() => {
    if (!selectedCandidate) return;

    let isMounted = true;

    async function loadCompanyTraversal() {
      try {
        setLoadingTraversal(true);
        setError(null);
        const data = await api.getCandidateCompanyMatches(selectedCandidate.id);
        if (!isMounted) return;
        setCompanies(data.companies || []);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to execute multi-hop graph traversal.');
      } finally {
        if (isMounted) setLoadingTraversal(false);
      }
    }

    loadCompanyTraversal();
    return () => {
      isMounted = false;
    };
  }, [selectedCandidate]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', alignItems: 'start' }}>
      {/* Sidebar Candidate Selection */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: 'calc(100vh - 200px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} style={{ color: '#7e22ce' }} /> Candidate Picker
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{candidates.length} candidates</span>
        </div>

        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search candidate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto', flex: 1 }}>
          {loadingCandidates ? (
            <LoadingSkeleton count={5} type="list" />
          ) : (
            candidates.map((cand) => {
              const isSelected = selectedCandidate?.id === cand.id;
              return (
                <div
                  key={cand.id}
                  className={`select-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedCandidate(cand)}
                >
                  <div style={{ overflow: 'hidden' }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 700 }}>{cand.name}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{cand.university}</p>
                  </div>
                  <ChevronRight size={16} style={{ color: isSelected ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Multi-hop Graph Traversal View */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {error && <ErrorBanner message={error} />}

        {/* Section Header & Cypher Info */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', background: '#f3e8ff', color: '#7e22ce' }}>
              <Network size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Query 1: Multi-Hop Traversal (2+ Hops)</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Find target companies reachable from <strong style={{ color: 'var(--text-primary)' }}>{selectedCandidate?.name || 'Candidate'}</strong> by traversing candidate skills to job requirements to posting companies.
              </p>
            </div>
          </div>

          {/* Graph Path Visual Schema */}
          <div className="graph-path-flow" style={{ marginTop: '1rem' }}>
            <div className="node-chip candidate">
              <User size={16} /> Candidate ({selectedCandidate?.name || 'Candidate'})
            </div>
            <div className="arrow-connector">
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>-[:HAS_SKILL]-&gt;</span>
            </div>
            <div className="node-chip skill">
              Connecting Skills
            </div>
            <div className="arrow-connector">
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>-[:REQUIRES_SKILL]-</span>
            </div>
            <div className="node-chip job">
              <Briefcase size={16} /> Matching Job
            </div>
            <div className="arrow-connector">
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>-[:POSTED_BY]-&gt;</span>
            </div>
            <div className="node-chip company">
              <Building2 size={16} /> Target Company
            </div>
          </div>
        </div>

        {/* Traversal Results Grid */}
        {loadingTraversal ? (
          <LoadingSkeleton count={3} type="card" />
        ) : companies.length === 0 ? (
          <EmptyState
            title="No Companies Found via Traversal"
            message="No active job postings from companies match this candidate's skills."
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.25rem' }}>
            {companies.map((comp, idx) => (
              <div key={idx} className="glass-card glass-card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div style={{ width: '38px', height: '38px', borderRadius: 'var(--radius-md)', background: '#dcfce7', color: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Building2 size={20} />
                      </div>
                      <div>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{comp.company}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{comp.industry || 'Tech Industry'}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Posting Job Title:</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1d4ed8', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Briefcase size={15} /> {comp.job}
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    Connecting Graph Skills:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {comp.matchedSkills && comp.matchedSkills.map((skillName, sIdx) => (
                      <SkillBadge key={sIdx} name={skillName} matched={true} />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
