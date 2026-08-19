import React, { useState, useEffect } from 'react';
import { Header } from './components/CommonUI';
import { RoleSelectionLanding } from './components/RoleSelectionLanding';
import { CandidateMatchingView } from './components/CandidateMatchingView';
import { CompanyTraversalView } from './components/CompanyTraversalView';
import { JobRecruiterView } from './components/JobRecruiterView';
import { GraphExplorerView } from './components/GraphExplorerView';
import { RegisterCandidateModal } from './components/RegisterCandidateModal';
import { PostJobModal } from './components/PostJobModal';
import { api } from './services/api';
import { UserCheck, Network, Briefcase, Database, UserPlus, PlusCircle, Sparkles } from 'lucide-react';

export default function App() {
  // Role state: 'candidate' | 'recruiter' | 'explorer' | null
  const [role, setRole] = useState(null);
  
  // Tab state within role path
  const [activeTab, setActiveTab] = useState('candidate-jobs');
  const [health, setHealth] = useState(null);

  // Modals state
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showPostJobModal, setShowPostJobModal] = useState(false);

  // Selection pre-fill state for newly created items
  const [preselectedCandidateId, setPreselectedCandidateId] = useState(null);
  const [preselectedJobId, setPreselectedJobId] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const checkHealth = async () => {
    try {
      const res = await api.getHealth();
      setHealth(res);
    } catch (err) {
      setHealth({
        status: 'error',
        database: { connected: false, message: err.message },
      });
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectRole = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'candidate') {
      setActiveTab('candidate-jobs');
    } else if (selectedRole === 'recruiter') {
      setActiveTab('job-candidates');
    } else if (selectedRole === 'explorer') {
      setActiveTab('graph-explorer');
    }
  };

  const handleSuccessCandidateMatches = (newCandidateId) => {
    setRefreshTrigger((prev) => prev + 1);
    setPreselectedCandidateId(newCandidateId);
    setActiveTab('candidate-jobs');
  };

  const handleSuccessJobCandidates = (newJobId) => {
    setRefreshTrigger((prev) => prev + 1);
    setPreselectedJobId(newJobId);
    setActiveTab('job-candidates');
  };

  return (
    <div className="app-layout">
      <Header
        health={health}
        onRefreshHealth={checkHealth}
        currentRole={role}
        onSwitchRole={() => setRole(null)}
      />

      <main className="main-content">
        {/* Landing Screen if no role selected */}
        {!role ? (
          <RoleSelectionLanding onSelectRole={handleSelectRole} />
        ) : (
          <>
            {/* Top Navigation Bar tailored to role */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
              <nav className="tabs-header" style={{ marginBottom: 0 }}>
                {role === 'candidate' && (
                  <>
                    <button
                      className={`tab-btn ${activeTab === 'candidate-jobs' ? 'active' : ''}`}
                      onClick={() => setActiveTab('candidate-jobs')}
                    >
                      <UserCheck size={17} /> Candidate Job Finder
                    </button>
                    
                    <button
                      className={`tab-btn ${activeTab === 'company-traversal' ? 'active' : ''}`}
                      onClick={() => setActiveTab('company-traversal')}
                    >
                      <Network size={17} /> Company Discovery
                    </button>
                  </>
                )}

                {role === 'recruiter' && (
                  <button
                    className={`tab-btn ${activeTab === 'job-candidates' ? 'active' : ''}`}
                    onClick={() => setActiveTab('job-candidates')}
                  >
                    <Briefcase size={17} /> Recruiter Portal
                  </button>
                )}

                {/* Technical Overview available as discrete tab */}
                <button
                  className={`tab-btn ${activeTab === 'graph-explorer' ? 'active' : ''}`}
                  onClick={() => setActiveTab('graph-explorer')}
                  style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}
                >
                  <Database size={15} /> Graph Architecture
                </button>
              </nav>

              {/* Primary Action Buttons tailored to role */}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {(role === 'candidate' || role === 'explorer') && (
                  <button
                    onClick={() => setShowRegisterModal(true)}
                    style={{
                      background: 'var(--accent-primary)',
                      color: '#ffffff',
                      padding: '0.65rem 1.15rem',
                      borderRadius: 'var(--radius-md)',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      boxShadow: '0 1px 3px rgba(37, 99, 235, 0.2)',
                    }}
                  >
                    <UserPlus size={17} /> Register Candidate
                  </button>
                )}

                {(role === 'recruiter' || role === 'explorer') && (
                  <button
                    onClick={() => setShowPostJobModal(true)}
                    style={{
                      background: '#0f172a',
                      color: '#ffffff',
                      padding: '0.65rem 1.15rem',
                      borderRadius: 'var(--radius-md)',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
                    }}
                  >
                    <PlusCircle size={17} /> Post Job Opening
                  </button>
                )}
              </div>
            </div>

            {/* Role Tab View Content */}
            {activeTab === 'candidate-jobs' && (
              <CandidateMatchingView
                preselectedCandidateId={preselectedCandidateId}
                refreshTrigger={refreshTrigger}
              />
            )}

            {activeTab === 'company-traversal' && (
              <CompanyTraversalView
                preselectedCandidateId={preselectedCandidateId}
                refreshTrigger={refreshTrigger}
              />
            )}

            {activeTab === 'job-candidates' && (
              <JobRecruiterView
                preselectedJobId={preselectedJobId}
                refreshTrigger={refreshTrigger}
              />
            )}

            {activeTab === 'graph-explorer' && <GraphExplorerView health={health} />}
          </>
        )}

        {/* Modals */}
        {showRegisterModal && (
          <RegisterCandidateModal
            onClose={() => setShowRegisterModal(false)}
            onSuccessViewMatches={handleSuccessCandidateMatches}
          />
        )}

        {showPostJobModal && (
          <PostJobModal
            onClose={() => setShowPostJobModal(false)}
            onSuccessViewCandidates={handleSuccessJobCandidates}
          />
        )}
      </main>
    </div>
  );
}
