import React, { useState } from 'react';
import { api } from '../services/api';
import { Briefcase, Plus, CheckCircle2, AlertCircle, ArrowRight, X } from 'lucide-react';
import { SkillBadge } from './CommonUI';

export function PostJobModal({ onClose, onSuccessViewCandidates }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    company_name: '',
  });

  // Running required skills list
  const [requiredSkills, setRequiredSkills] = useState([
    { name: 'Python', min_proficiency: 'intermediate' },
  ]);

  // Skill adder form state
  const [newSkillName, setNewSkillName] = useState('');
  const [newMinProficiency, setNewMinProficiency] = useState('intermediate');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [createdJob, setCreatedJob] = useState(null);

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    if (requiredSkills.some((s) => s.name.toLowerCase() === newSkillName.trim().toLowerCase())) {
      setError(`Required skill "${newSkillName.trim()}" is already added.`);
      return;
    }

    setError(null);
    setRequiredSkills([
      ...requiredSkills,
      {
        name: newSkillName.trim(),
        min_proficiency: newMinProficiency,
      },
    ]);

    setNewSkillName('');
  };

  const handleRemoveSkill = (indexToRemove) => {
    setRequiredSkills(requiredSkills.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim()) return setError('Job Title is required.');
    if (!formData.company_name.trim()) return setError('Company Name is required.');
    if (!formData.location.trim()) return setError('Location is required.');
    if (!formData.description.trim()) return setError('Job Description is required.');
    if (requiredSkills.length === 0) return setError('At least one required skill must be added.');

    try {
      setLoading(true);
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        location: formData.location.trim(),
        company_name: formData.company_name.trim(),
        required_skills: requiredSkills.map((s) => ({
          name: s.name,
          min_proficiency: s.min_proficiency,
        })),
      };

      const result = await api.createJob(payload);
      setCreatedJob(result);
    } catch (err) {
      setError(err.message || 'Failed to post job.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        overflowY: 'auto',
      }}
    >
      <div
        className="glass-card"
        style={{
          width: '100%',
          maxWidth: '650px',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
          border: '1px solid var(--border-color)',
          boxShadow: '0 20px 40px rgba(15, 23, 42, 0.18)',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: '#f1f5f9',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ padding: '0.6rem', borderRadius: 'var(--radius-md)', background: '#e0f2fe', color: '#0369a1' }}>
            <Briefcase size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Post New Job Opening</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Create Job & Company nodes connected via POSTED_BY & REQUIRES_SKILL edges
            </p>
          </div>
        </div>

        {/* Error Callout */}
        {error && (
          <div className="error-banner" style={{ marginBottom: '1.25rem' }}>
            <AlertCircle size={18} />
            <div style={{ fontSize: '0.85rem' }}>{error}</div>
          </div>
        )}

        {/* Success View */}
        {createdJob ? (
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: 'var(--radius-md)', padding: '1.75rem', textAlign: 'center' }}>
            <CheckCircle2 size={48} style={{ color: '#15803d', margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#15803d', marginBottom: '0.4rem' }}>
              Job Opening Successfully Posted!
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Job ID generated: <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{createdJob.id}</strong>
            </p>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button
                onClick={onClose}
                style={{
                  padding: '0.65rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  background: '#f1f5f9',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>

              <button
                onClick={() => {
                  onClose();
                  onSuccessViewCandidates(createdJob.id);
                }}
                style={{
                  padding: '0.65rem 1.5rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 15px rgba(6, 182, 212, 0.4)',
                }}
              >
                View Matching Candidates Immediately <ArrowRight size={18} />
              </button>
            </div>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Job Title *
                </label>
                <input
                  type="text"
                  className="search-input"
                  style={{ paddingLeft: '1rem' }}
                  placeholder="e.g. Senior Graph Engineer"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Company Name *
                </label>
                <input
                  type="text"
                  className="search-input"
                  style={{ paddingLeft: '1rem' }}
                  placeholder="e.g. Apex AI"
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                Job Location *
              </label>
              <input
                type="text"
                className="search-input"
                style={{ paddingLeft: '1rem' }}
                placeholder="e.g. San Francisco, CA"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                Job Description *
              </label>
              <textarea
                className="search-input"
                style={{ paddingLeft: '1rem', minHeight: '80px', fontFamily: 'inherit', resize: 'vertical' }}
                placeholder="Describe role responsibilities and graph-driven features..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            {/* Dynamic Required Skill Adder */}
            <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
                Required Skills & Minimum Proficiency *
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr auto', gap: '0.6rem', alignItems: 'center', marginBottom: '1rem' }}>
                <input
                  type="text"
                  className="search-input"
                  style={{ paddingLeft: '0.8rem', fontSize: '0.85rem' }}
                  placeholder="Skill Name (e.g. Neo4j)"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                />

                <select
                  className="search-input"
                  style={{ paddingLeft: '0.6rem', fontSize: '0.85rem' }}
                  value={newMinProficiency}
                  onChange={(e) => setNewMinProficiency(e.target.value)}
                >
                  <option value="beginner">beginner</option>
                  <option value="intermediate">intermediate</option>
                  <option value="advanced">advanced</option>
                </select>

                <button
                  type="button"
                  onClick={handleAddSkill}
                  style={{
                    background: '#e0f2fe',
                    border: '1px solid #bae6fd',
                    color: '#0369a1',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Plus size={16} /> Add
                </button>
              </div>

              {/* Required Skill Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', minHeight: '40px' }}>
                {requiredSkills.map((sk, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      background: '#f1f5f9',
                      border: '1px solid var(--border-color)',
                      padding: '0.35rem 0.6rem 0.35rem 0.8rem',
                      borderRadius: 'var(--radius-full)',
                    }}
                  >
                    <SkillBadge name={sk.name} proficiency={sk.min_proficiency} />
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(idx)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0.1rem',
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.color = '#ef4444')}
                      onMouseOut={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Form Actions */}
            <div style={{ display: 'flex', justifySelf: 'end', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '0.75rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  background: '#f1f5f9',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '0.75rem 1.75rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: loading ? 'wait' : 'pointer',
                  boxShadow: '0 4px 15px rgba(6, 182, 212, 0.4)',
                }}
              >
                {loading ? 'Posting...' : 'Post Job Opening'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
