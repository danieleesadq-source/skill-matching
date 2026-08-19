import React, { useState, useEffect, Suspense, lazy } from 'react';
import { api } from '../services/api';
import { SkillBadge, LoadingSkeleton, EmptyState, ErrorBanner } from './CommonUI';
import { Briefcase, Search, MapPin, Building2, User, Award, Filter, GraduationCap, List, Share2 } from 'lucide-react';

const MatchGraphView = lazy(() => import('./MatchGraphView').then((m) => ({ default: m.MatchGraphView })));

export function JobRecruiterView({ preselectedJobId, refreshTrigger }) {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobDetail, setJobDetail] = useState(null);
  const [candidateMatches, setCandidateMatches] = useState([]);
  const [viewMode, setViewMode] = useState('list');

  const [searchQuery, setSearchQuery] = useState('');
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadJobs() {
      try {
        setLoadingJobs(true);
        setError(null);
        // Fetch up to 200 jobs to include newly posted ones
        const data = await api.getJobs(searchQuery, '', 200);
        let list = data.jobs || [];

        if (!isMounted) return;

        // If a preselected job ID was provided (e.g. from job posting)
        if (preselectedJobId) {
          const found = list.find((j) => j.id === preselectedJobId);
          if (found) {
            // Prepend found job to top of list if not already first
            list = [found, ...list.filter((j) => j.id !== preselectedJobId)];
            setSelectedJob(found);
          } else {
            // Fetch single job directly if not in initial list and prepend
            try {
              const fetchedJob = await api.getJob(preselectedJobId);
              if (fetchedJob && fetchedJob.id) {
                const formatted = {
                  id: fetchedJob.id,
                  title: fetchedJob.title,
                  description: fetchedJob.description,
                  location: fetchedJob.location,
                  company_id: fetchedJob.company_id,
                  company_name: fetchedJob.company_name,
                  company_industry: fetchedJob.company_industry,
                  required_skills: fetchedJob.required_skills || [],
                };
                list = [formatted, ...list];
                setSelectedJob(formatted);
              }
            } catch (fetchErr) {
              console.warn('Could not fetch preselected job:', fetchErr);
              if (list.length > 0) setSelectedJob(list[0]);
            }
          }
        } else if (list.length > 0 && (!selectedJob || !list.some((j) => j.id === selectedJob.id))) {
          setSelectedJob(list[0]);
        }

        setJobs(list);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load jobs list.');
      } finally {
        if (isMounted) setLoadingJobs(false);
      }
    }

    const timer = setTimeout(loadJobs, 300);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [searchQuery, preselectedJobId, refreshTrigger]);

  useEffect(() => {
    if (!selectedJob) return;

    let isMounted = true;

    async function loadJobAndCandidates() {
      try {
        setLoadingMatches(true);
        setError(null);

        const [jobData, matchesData] = await Promise.all([
          api.getJob(selectedJob.id),
          api.getJobCandidateMatches(selectedJob.id, 10),
        ]);

        if (!isMounted) return;
        setJobDetail(jobData);
        setCandidateMatches(matchesData.matches || []);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to fetch candidate matches for job.');
      } finally {
        if (isMounted) setLoadingMatches(false);
      }
    }

    loadJobAndCandidates();
    return () => {
      isMounted = false;
    };
  }, [selectedJob]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '1.5rem', alignItems: 'start' }}>
      {/* Sidebar Job Picker */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: 'calc(100vh - 200px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Briefcase size={18} className="text-cyan-400" /> Select Job Opening
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{jobs.length} jobs</span>
        </div>

        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search job title, location, or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto', flex: 1 }}>
          {loadingJobs ? (
            <LoadingSkeleton count={5} type="list" />
          ) : jobs.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
              No jobs found matching search criteria.
            </p>
          ) : (
            jobs.map((job) => {
              const isSelected = selectedJob?.id === job.id;
              return (
                <div
                  key={job.id}
                  className={`select-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedJob(job)}
                >
                  <div style={{ overflow: 'hidden' }}>
                    <h4 style={{ fontSize: '0.88rem', fontWeight: 700, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      {job.title}
                    </h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      {job.company_name} • {job.location}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Recruiter Matching Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {error && <ErrorBanner message={error} />}

        {jobDetail && (
          <div className="glass-card" style={{ borderLeft: '4px solid var(--accent-secondary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{jobDetail.title}</h2>
                  <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', background: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd' }}>
                    ID: {jobDetail.id}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#0369a1', fontWeight: 600 }}>
                    <Building2 size={16} /> {jobDetail.company_name} ({jobDetail.company_industry})
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={16} /> {jobDetail.location}
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                  {jobDetail.description}
                </p>
              </div>
            </div>

            {/* Required Skills */}
            <div style={{ marginTop: '1.2rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
                Required Skills & Min Proficiency Thresholds:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {jobDetail.required_skills && jobDetail.required_skills.length > 0 ? (
                  jobDetail.required_skills.map((s, idx) => (
                    <SkillBadge key={idx} name={s.name} proficiency={s.min_proficiency} />
                  ))
                ) : (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No required skills specified.</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Query 3 Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Filter size={20} className="text-emerald-400" /> Query 3: Location + Proficiency Filtered Candidates
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Traverses the graph from job to candidate through shared skills, filtered by location and proficiency.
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
        <div className="graph-path-flow" style={{ flexWrap: 'wrap' }}>
          <div className="node-chip job">
            <Briefcase size={16} /> Job
          </div>
          <div className="arrow-connector">
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>-[:REQUIRES_SKILL]-&gt;</span>
          </div>
          <div className="node-chip skill">Shared Skills</div>
          <div className="arrow-connector">
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>&lt;-[:HAS_SKILL]-</span>
          </div>
          <div className="node-chip candidate">
            <User size={16} /> Candidate
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto', flexWrap: 'wrap' }}>
            <div className="skill-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <MapPin size={12} /> Same Location
            </div>
            <div className="skill-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <Award size={12} /> Non-Beginner Proficiency
            </div>
          </div>
        </div>

        {/* Matched Candidates: List or Graph View */}
        {viewMode === 'graph' ? (
          <Suspense fallback={<LoadingSkeleton count={1} type="card" />}>
            <MatchGraphView
              loading={loadingMatches}
              itemType="candidate"
              centerNode={
                jobDetail
                  ? {
                      id: jobDetail.id,
                      label: jobDetail.title,
                      details: {
                        title: jobDetail.title,
                        company: jobDetail.company_name,
                        location: jobDetail.location,
                      },
                    }
                  : null
              }
              items={candidateMatches.map((cand, idx) => ({
                id: cand.candidate_id || idx,
                label: cand.candidate,
                sublabel: cand.university,
                sharedSkills: cand.sharedSkills,
                matchedSkills: cand.matchedSkills,
                details: {
                  name: cand.candidate,
                  university: cand.university,
                  degree: cand.degree,
                  location: cand.location,
                  sharedSkills: cand.sharedSkills,
                },
              }))}
              emptyTitle="No Matching Local Candidates Found"
              emptyMessage={`No candidates located in ${jobDetail?.location || 'this location'} with intermediate/advanced proficiency match this job.`}
            />
          </Suspense>
        ) : loadingMatches ? (
          <LoadingSkeleton count={3} type="card" />
        ) : candidateMatches.length === 0 ? (
          <EmptyState
            title="No Matching Local Candidates Found"
            message={`No candidates located in ${jobDetail?.location || 'this location'} with intermediate/advanced proficiency match this job.`}
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.25rem' }}>
            {candidateMatches.map((cand, idx) => (
              <div key={cand.candidate_id || idx} className="glass-card glass-card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#eef2ff', color: '#4338ca', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                        #{idx + 1}
                      </div>
                      <div>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{cand.candidate}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <GraduationCap size={14} /> {cand.degree}
                        </span>
                      </div>
                    </div>

                    <div style={{ padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-md)', background: '#dcfce7', border: '1px solid #bbf7d0', textAlign: 'right' }}>
                      <span style={{ fontSize: '0.68rem', color: '#15803d', textTransform: 'uppercase', fontWeight: 700 }}>Shared</span>
                      <p style={{ fontSize: '1.1rem', fontWeight: 800, color: '#15803d', lineHeight: 1 }}>{cand.sharedSkills}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Building2 size={14} /> {cand.university}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#059669' }}>
                      <MapPin size={14} /> {cand.location}
                    </span>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    Matched Experienced Skills:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {cand.matchedSkills && cand.matchedSkills.map((skillName, sIdx) => (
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
