import React, { useState, useEffect } from 'react';
import SearchForm from './components/SearchForm.tsx';
import JobList from './components/JobList.tsx';
import PreferencesForm from './components/PreferencesForm.tsx';
import { jobService } from './services/api.ts';
import './App.css';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salary_min: number | null;
  salary_max: number | null;
  url: string;
  source: string;
  date_posted: string;
  applied?: boolean;
  saved?: boolean;
  user_rating?: number | null;
  fitScore?: number;
}

interface SearchParams {
  keywords: string;
  location: string;
  salaryMin: string;
  fullTime: boolean;
  partTime: boolean;
  contract: boolean;
}

function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState<'search' | 'saved' | 'preferences'>('saved');
  const [totalResults, setTotalResults] = useState(0);
  const [errors, setErrors] = useState<any[]>([]);

  const handleSearch = async (params: SearchParams) => {
    setLoading(true);
    setErrors([]);

    try {
      const response = await jobService.searchJobs(params);
      setJobs(response.jobs);
      setTotalResults(response.totalResults);
      if (response.errors && response.errors.length > 0) {
        setErrors(response.errors);
      }
    } catch (error) {
      console.error('Search failed:', error);
      setErrors([{ source: 'general', error: 'Search failed. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleCareerScrape = async () => {
    setLoading(true);
    setErrors([]);

    try {
      const response = await jobService.scrapeCareerPages();
      setJobs(response.jobs);
      setTotalResults(response.totalResults);
      if (response.errors && response.errors.length > 0) {
        setErrors(response.errors);
      }
    } catch (error) {
      console.error('Career scraping failed:', error);
      setErrors([{ source: 'general', error: 'Career scraping failed. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleJobAction = async (jobId: string, action: 'apply' | 'save' | 'feedback', data?: any) => {
    try {
      if (action === 'apply') {
        await jobService.markJobAsApplied(jobId);
        setJobs(jobs.map(job =>
          job.id === jobId ? { ...job, applied: true } : job
        ));
      } else if (action === 'save') {
        await jobService.saveJob(jobId);
        setJobs(jobs.map(job =>
          job.id === jobId ? { ...job, saved: true } : job
        ));
      } else if (action === 'feedback') {
        await jobService.submitFeedback(jobId, data.rating, data.feedback);
        // Update local state to reflect the rating for immediate UI feedback
        setJobs(jobs.map(job =>
          job.id === jobId ? { ...job, user_rating: data.rating } : job
        ));
      }
    } catch (error) {
      console.error(`Failed to ${action} job:`, error);
    }
  };

  const loadSavedJobs = async () => {
    setLoading(true);
    try {
      const response = await jobService.getSavedJobs();
      setJobs(response.jobs);
      setTotalResults(response.jobs.length);
    } catch (error) {
      console.error('Failed to load saved jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentView === 'saved') {
      loadSavedJobs();
    }
  }, [currentView]);

  return (
    <div className="App">
      <header className="app-header">
        <h1>Job Search App</h1>
        <nav className="nav-tabs">
          <button
            className={currentView === 'saved' ? 'active' : ''}
            onClick={() => setCurrentView('saved')}
          >
            Saved Jobs
          </button>
          <button
            className={currentView === 'search' ? 'active' : ''}
            onClick={() => setCurrentView('search')}
          >
            Search Jobs
          </button>
          <button
            className={currentView === 'preferences' ? 'active' : ''}
            onClick={() => setCurrentView('preferences')}
          >
            Preferences
          </button>
        </nav>
      </header>

      <main className="main-content">
        {currentView === 'search' && (
          <>
            <SearchForm onSearch={handleSearch} onCareerScrape={handleCareerScrape} loading={loading} />
            {errors.length > 0 && (
              <div className="error-messages">
                {errors.map((error, index) => (
                  <div key={index} className="error-message">
                    <strong>{error.source}:</strong> {error.error}
                  </div>
                ))}
              </div>
            )}
            <JobList
              jobs={jobs}
              loading={loading}
              totalResults={totalResults}
              onJobAction={handleJobAction}
            />
          </>
        )}

        {currentView === 'saved' && (
          <JobList
            jobs={jobs}
            loading={loading}
            totalResults={totalResults}
            onJobAction={handleJobAction}
            showSavedOnly={true}
          />
        )}

        {currentView === 'preferences' && (
          <PreferencesForm />
        )}
      </main>
    </div>
  );
}

export default App;