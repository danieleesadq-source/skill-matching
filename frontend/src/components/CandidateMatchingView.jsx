import React, { useState, useEffect, Suspense, lazy } from 'react';
import { api } from '../services/api';
import { SkillBadge, LoadingSkeleton, EmptyState, ErrorBanner } from './CommonUI';
import { User, Search, Briefcase, MapPin, GraduationCap, Sparkles, Building2, CheckCircle, List, Share2 } from 'lucide-react';

const MatchGraphView = lazy(() => import('./MatchGraphView').then((m) => ({ default: m.MatchGraphView })));

export function CandidateMatchingView({ preselectedCandidateId, refreshTrigger }) {
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateDetail, setCandidateDetail] = useState(null);
  const [matches, setMatches] = useState([]);
  const [viewMode, setViewMode] = useState('list');

  const [searchQuery, setSearchQuery] = useState('');
  const [loadingCandidates, setLoadingCandidates] = useState(true);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [error, setError] = useState(null);

  // Fetch candidates list
  useEffect(() => {
    let isMounted = true;

    async function loadCandidates() {
      try {
        setLoadingCandidates(true);
        setError(null);
        // Fetch up to 200 candidates to include newly created ones
        const data = await api.getCandidates(searchQuery, '', 200);
        let list = data.candidates || [];

        if (!isMounted) return;

        // If a preselected candidate ID was provided (e.g. from registration)
        if (preselectedCandidateId) {
          const found = list.find((c) => c.id === preselectedCandidateId);
          if (found) {
            // Move found item to the top if not already at top
            list = [found, ...list.filter((c) => c.id !== preselectedCandidateId)];
            setSelectedCandidate(found);
          } else {
            // If not found in current search list, fetch single candidate directly and prepend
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
            } catch (fetchErr) {
              console.warn('Could not fetch preselected candidate:', fetchErr);
              if (list.length > 0) setSelectedCandidate(list[0]);
            }
          }
        } else if (list.length > 0 && (!selectedCandidate || !list.some((c) => c.id === selectedCandidate.id))) {
          setSelectedCandidate(list[0]);
        }

        setCandidates(list);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load candidates.');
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

  // Fetch detailed info and matched jobs when selectedCandidate changes
  useEffect(() => {
    if (!selectedCandidate) return;

    let isMounted = true;

    async function loadCandidateMatches() {
      try {
        setLoadingMatches(true);
        setError(null);

        const [detailData, matchesData] = await Promise.all([
          api.getCandidate(selectedCandidate.id),
          api.getCandidateJobMatches(selectedCandidate.id, 10),
        ]);

        if (!isMounted) return;
        setCandidateDetail(detailData);
        setMatches(matchesData.matches || []);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to fetch job matches for candidate.');
      } finally {
        if (isMounted) setLoadingMatches(false);
      }
    }

    loadCandidateMatches();
    return () => {
      isMounted = false;
    };
  }, [selectedCandidate]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', alignItems: 'start' }}>
      {/* Sidebar Candidate Picker */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: 'calc(100vh - 200px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} className="text-indigo-400" /> Select Candidate
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {candidates.length} candidates
          </span>
        </div>

        {/* Instant Search Bar */}
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search candidate name or university..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Candidate List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto', flex: 1 }}>
          {loadingCandidates ? (
            <LoadingSkeleton count={5} type="list" />
          ) : candidates.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
              No candidates found matching filter.
            </p>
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
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 700, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      {cand.name}
                    </h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      {cand.university}
                    </p>
                  </div>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      padding: '0.2rem 0.5rem',
                      borderRadius: 'var(--radius-full)',
                      background: isSelected ? 'var(--accent-primary)' : '#f1f5f9',
                      color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                      flexShrink: 0,
                    }}
                  >
                    {cand.location.split(',')[0]}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Matched Jobs Display */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {error && <ErrorBanner message={error} />}

        {candidateDetail && (
          <div className="glass-card" style={{ background: '#eef2ff', borderColor: '#c7d2fe' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{candidateDetail.name}</h2>
                  <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', background: '#e0e7ff', color: '#4338ca', border: '1px solid #c7d2fe' }}>
                    ID: {candidateDetail.id}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.88rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <GraduationCap size={16} /> {candidateDetail.degree} ({candidateDetail.university})
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={16} /> {candidateDetail.location}
                  </span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Graph Skill Nodes</span>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-secondary)' }}>
                  {candidateDetail.skills?.length || 0} Skills
                </p>
              </div>
            </div>

            {/* Candidate Skill Set */}
            <div style={{ marginTop: '1.2rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
                Candidate Skill Set & Proficiency Levels:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {candidateDetail.skills && candidateDetail.skills.length > 0 ? (
                  candidateDetail.skills.map((s, idx) => (
                    <SkillBadge key={idx} name={s.name} proficiency={s.proficiency} years={s.years_experience} />
                  ))
                ) : (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No skills listed.</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Ranked Jobs Section Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={20} style={{ color: '#7e22ce' }} /> Query 2: Ranked Skill-Overlap Job Matches
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Traverses the graph from candidate to job through shared skills, sorted by overlap count.
            </p>
          </div>

          {/* List / Graph View Toggle */}
          <div style={{ display: 'inline-flex', background: '#f1f5f9', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0.2rem' }}>
            <button
              onClick={() => setViewMode('list')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-sm)', border: 'none',
                background: viewMode === 'list' ? '#ffffff' : 'transparent',
                color: viewMode === 'list' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer',
                boxShadow: viewMode === 'list' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              <List size={14} /> List View
            </button>
            <button
              onClick={() => setViewMode('graph')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-sm)', border: 'none',
                background: viewMode === 'graph' ? '#ffffff' : 'transparent',
                color: viewMode === 'graph' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer',
                boxShadow: viewMode === 'graph' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              <Share2 size={14} /> Graph View
            </button>
          </div>
        </div>

        {/* Cypher Traversal Pipeline Visual */}
        <div className="graph-path-flow">
          <div className="node-chip candidate">
            <User size={16} /> Candidate
          </div>
          <div className="arrow-connector">
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>-[:HAS_SKILL]-&gt;</span>
          </div>
          <div className="node-chip skill">Shared Skills</div>
          <div className="arrow-connector">
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>&lt;-[:REQUIRES_SKILL]-</span>
          </div>
          <div className="node-chip job">
            <Briefcase size={16} /> Ranked Job
          </div>
        </div>

        {/* Matches: List or Graph View */}
        {viewMode === 'graph' ? (
          <Suspense fallback={<LoadingSkeleton count={1} type="card" />}>
            <MatchGraphView
              loading={loadingMatches}
              itemType="job"
              centerNode={
                candidateDetail
                  ? {
                      id: candidateDetail.id,
                      label: candidateDetail.name,
                      details: {
                        name: candidateDetail.name,
                        university: candidateDetail.university,
                        degree: candidateDetail.degree,
                        location: candidateDetail.location,
                      },
                    }
                  : null
              }
              items={matches.map((jobMatch, idx) => ({
                id: jobMatch.job_id || idx,
                label: jobMatch.job,
                sublabel: jobMatch.company,
                sharedSkills: jobMatch.sharedSkills,
                matchedSkills: jobMatch.matchedSkills,
                details: {
                  title: jobMatch.job,
                  company: jobMatch.company,
                  location: jobMatch.location,
                  sharedSkills: jobMatch.sharedSkills,
                },
              }))}
              emptyTitle="No Skill Overlap Matches Found"
              emptyMessage="This candidate does not currently share required skills with any active job listings."
            />
          </Suspense>
        ) : loadingMatches ? (
          <LoadingSkeleton count={3} type="card" />
        ) : matches.length === 0 ? (
          <EmptyState
            title="No Skill Overlap Matches Found"
            message="This candidate does not currently share required skills with any active job listings."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {matches.map((jobMatch, idx) => (
              <div key={jobMatch.job_id || idx} className="glass-card glass-card-interactive">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
                      <span
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: idx === 0 ? '#dcfce7' : '#eef2ff',
                          color: idx === 0 ? '#15803d' : '#4338ca',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          fontWeight: 800,
                        }}
                      >
                        #{idx + 1}
                      </span>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{jobMatch.job}</h4>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--accent-secondary)', fontWeight: 600 }}>
                        <Building2 size={15} /> {jobMatch.company || 'Company'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <MapPin size={15} /> {jobMatch.location}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.4', marginBottom: '1rem' }}>
                      {jobMatch.description}
                    </p>
                  </div>

                  {/* Shared Skills Meter */}
                  <div style={{ textAlign: 'right', flexShrink: 0, minWidth: '130px' }}>
                    <div
                      style={{
                        padding: '0.6rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        background: '#dcfce7',
                        border: '1px solid #bbf7d0',
                        display: 'inline-block',
                      }}
                    >
                      <span style={{ fontSize: '0.7rem', color: '#15803d', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
                        Overlap Score
                      </span>
                      <p style={{ fontSize: '1.4rem', fontWeight: 800, color: '#15803d', lineHeight: 1 }}>
                        {jobMatch.sharedSkills} <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>Skills</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Matched Skills List */}
                <div style={{ paddingTop: '0.8rem', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <CheckCircle size={14} className="text-emerald-400" /> Matched Graph Skills:
                  </span>
                  {jobMatch.matchedSkills && jobMatch.matchedSkills.map((skillName, sIdx) => (
                    <SkillBadge key={sIdx} name={skillName} matched={true} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
