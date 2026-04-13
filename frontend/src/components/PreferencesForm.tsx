import React, { useState, useEffect } from 'react';
import { preferencesService } from '../services/api.ts';

interface Preferences {
  keywords: string;
  location: string;
  salaryMin: string;
  salaryMax: string;
  remoteOk: boolean;
  fullTime: boolean;
  partTime: boolean;
  contract: boolean;
}

const PreferencesForm: React.FC = () => {
  const [preferences, setPreferences] = useState<Preferences>({
    keywords: '',
    location: '',
    salaryMin: '',
    salaryMax: '',
    remoteOk: false,
    fullTime: true,
    partTime: false,
    contract: false
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const response = await preferencesService.getPreferences();
      if (response.preferences) {
        setPreferences({
          keywords: response.preferences.keywords || '',
          location: response.preferences.location || '',
          salaryMin: response.preferences.salary_min?.toString() || '',
          salaryMax: response.preferences.salary_max?.toString() || '',
          remoteOk: response.preferences.remote_ok || false,
          fullTime: response.preferences.full_time || true,
          partTime: response.preferences.part_time || false,
          contract: response.preferences.contract || false
        });
      }
    } catch (error) {
      console.error('Failed to load preferences:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await preferencesService.savePreferences({
        ...preferences,
        salaryMin: preferences.salaryMin ? parseInt(preferences.salaryMin) : null,
        salaryMax: preferences.salaryMax ? parseInt(preferences.salaryMax) : null
      });
      setMessage('Preferences saved successfully!');
    } catch (error) {
      setMessage('Failed to save preferences. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setPreferences(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="preferences-form">
      <h2>Job Search Preferences</h2>
      <p>Set your default search preferences for automated job searches.</p>

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="keywords">Default Keywords</label>
            <input
              type="text"
              id="keywords"
              name="keywords"
              value={preferences.keywords}
              onChange={handleInputChange}
              placeholder="e.g., Software Engineer, React Developer"
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">Preferred Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={preferences.location}
              onChange={handleInputChange}
              placeholder="e.g., San Francisco, Remote"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="salaryMin">Minimum Salary</label>
            <input
              type="number"
              id="salaryMin"
              name="salaryMin"
              value={preferences.salaryMin}
              onChange={handleInputChange}
              placeholder="50000"
            />
          </div>

          <div className="form-group">
            <label htmlFor="salaryMax">Maximum Salary</label>
            <input
              type="number"
              id="salaryMax"
              name="salaryMax"
              value={preferences.salaryMax}
              onChange={handleInputChange}
              placeholder="150000"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="checkbox-group">
            <label>
              <input
                type="checkbox"
                name="remoteOk"
                checked={preferences.remoteOk}
                onChange={handleInputChange}
              />
              Remote Work OK
            </label>
          </div>
        </div>

        <div className="form-row">
          <div className="checkbox-group">
            <label>
              <input
                type="checkbox"
                name="fullTime"
                checked={preferences.fullTime}
                onChange={handleInputChange}
              />
              Full Time
            </label>
            <label>
              <input
                type="checkbox"
                name="partTime"
                checked={preferences.partTime}
                onChange={handleInputChange}
              />
              Part Time
            </label>
            <label>
              <input
                type="checkbox"
                name="contract"
                checked={preferences.contract}
                onChange={handleInputChange}
              />
              Contract
            </label>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Saving...' : 'Save Preferences'}
        </button>

        {message && (
          <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </form>
    </div>
  );
};

export default PreferencesForm;