import React, { useState } from 'react';
import { api } from '../services/api';
import { UserPlus, Plus, Trash2, CheckCircle2, AlertCircle, ArrowRight, X } from 'lucide-react';
import { SkillBadge } from './CommonUI';

export function RegisterCandidateModal({ onClose, onSuccessViewMatches }) {
  const [formData, setFormData] = useState({
    name: '',
    university: '',
    degree: '',
    location: '',
  });

  // Running skill list
  const [skills, setSkills] = useState([
    { name: 'Python', proficiency: 'intermediate', years_experience: 2 },
  ]);

  // Skill adder form state
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillProficiency, setNewSkillProficiency] = useState('intermediate');
  const [newSkillYears, setNewSkillYears] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [createdCandidate, setCreatedCandidate] = useState(null);

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    // Check if skill already in list
    if (skills.some((s) => s.name.toLowerCase() === newSkillName.trim().toLowerCase())) {
      setError(`Skill "${newSkillName.trim()}" is already added to the list.`);
      return;
    }

    setError(null);
    setSkills([
      ...skills,
      {
        name: newSkillName.trim(),
        proficiency: newSkillProficiency,
        years_experience: parseFloat(newSkillYears) || 0,
      },
    ]);

    setNewSkillName('');
    setNewSkillYears(1);
  };

  const handleRemoveSkill = (indexToRemove) => {
    setSkills(skills.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Client-side validation checks
    if (!formData.name.trim()) return setError('Full Name is required.');
    if (!formData.university.trim()) return setError('University is required.');
    if (!formData.degree.trim()) return setError('Degree is required.');
    if (!formData.location.trim()) return setError('Location is required.');
    if (skills.length === 0) return setError('At least one skill must be added.');

    try {
      setLoading(true);
      const payload = {
        name: formData.name.trim(),
        university: formData.university.trim(),
        degree: formData.degree.trim(),
        location: formData.location.trim(),
        skills: skills.map((s) => ({
          name: s.name,
          proficiency: s.proficiency,
          years_experience: parseFloat(s.years_experience) || 0,
        })),
      };

      const result = await api.createCandidate(payload);
      setCreatedCandidate(result);
    } catch (err) {
      setError(err.message || 'Failed to register candidate.');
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
          <div style={{ padding: '0.6rem', borderRadius: 'var(--radius-md)', background: '#f3e8ff', color: '#7e22ce' }}>
            <UserPlus size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Register New Candidate</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Add a candidate node & HAS_SKILL graph edges to CognoDB Cloud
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
        {createdCandidate ? (
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: 'var(--radius-md)', padding: '1.75rem', textAlign: 'center' }}>
            <CheckCircle2 size={48} style={{ color: '#15803d', margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#15803d', marginBottom: '0.4rem' }}>
              Candidate Successfully Registered!
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Candidate ID generated: <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{createdCandidate.id}</strong>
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
                  onSuccessViewMatches(createdCandidate.id);
                }}
                style={{
                  padding: '0.65rem 1.5rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-primary)',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)',
                }}
              >
                View Matching Jobs Immediately <ArrowRight size={18} />
              </button>
            </div>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  className="search-input"
                  style={{ paddingLeft: '1rem' }}
                  placeholder="e.g. Maya Lin"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  University *
                </label>
                <input
                  type="text"
                  className="search-input"
                  style={{ paddingLeft: '1rem' }}
                  placeholder="e.g. MIT"
                  value={formData.university}
                  onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Degree Title *
                </label>
                <input
                  type="text"
                  className="search-input"
                  style={{ paddingLeft: '1rem' }}
                  placeholder="e.g. M.S. in Data Science"
                  value={formData.degree}
                  onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Location *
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
            </div>

            {/* Dynamic Skill Adder Section */}
            <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
                Candidate Skills & Experience Level *
              </label>

              {/* Skill Adder Controls */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr auto', gap: '0.6rem', alignItems: 'center', marginBottom: '1rem' }}>
                <input
                  type="text"
                  className="search-input"
                  style={{ paddingLeft: '0.8rem', fontSize: '0.85rem' }}
                  placeholder="Skill Name (e.g. FastAPI)"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                />

                <select
                  className="search-input"
                  style={{ paddingLeft: '0.6rem', fontSize: '0.85rem' }}
                  value={newSkillProficiency}
                  onChange={(e) => setNewSkillProficiency(e.target.value)}
                >
                  <option value="beginner">beginner</option>
                  <option value="intermediate">intermediate</option>
                  <option value="advanced">advanced</option>
                </select>

                <input
                  type="number"
                  step="0.5"
                  min="0"
                  className="search-input"
                  style={{ paddingLeft: '0.6rem', fontSize: '0.85rem' }}
                  placeholder="Years"
                  value={newSkillYears}
                  onChange={(e) => setNewSkillYears(e.target.value)}
                />

                <button
                  type="button"
                  onClick={handleAddSkill}
                  style={{
                    background: '#f3e8ff',
                    border: '1px solid #e9d5ff',
                    color: '#7e22ce',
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

              {/* Skill List Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', minHeight: '40px' }}>
                {skills.map((sk, idx) => (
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
                    <SkillBadge name={sk.name} proficiency={sk.proficiency} years={sk.years_experience} />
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

            {/* Actions */}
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
                  background: 'var(--accent-primary)',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: loading ? 'wait' : 'pointer',
                  boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)',
                }}
              >
                {loading ? 'Registering...' : 'Register Candidate Node'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
