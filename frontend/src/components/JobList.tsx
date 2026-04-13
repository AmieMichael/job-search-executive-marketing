import React from 'react';
import JobCard from './JobCard.tsx';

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

type SortOption = 'rating' | 'date' | 'salary' | 'score' | 'company';

interface JobListProps {
  jobs: Job[];
  loading: boolean;
  totalResults: number;
  onJobAction: (jobId: string, action: 'apply' | 'save' | 'feedback') => void;
  showSavedOnly?: boolean;
}

const JobList: React.FC<JobListProps> = ({
  jobs,
  loading,
  totalResults,
  onJobAction,
  showSavedOnly = false
}) => {
  const [sortBy, setSortBy] = React.useState<SortOption>('rating');
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc');

  const sortJobs = (jobsToSort: Job[]) => {
    return [...jobsToSort].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortBy) {
        case 'rating':
          // Poor ratings (1) go to bottom, unrated jobs in middle, good ratings (4-5) at top
          aValue = a.user_rating === 1 ? 10 : (a.user_rating || 5);
          bValue = b.user_rating === 1 ? 10 : (b.user_rating || 5);
          break;
        case 'date':
          aValue = new Date(a.date_posted).getTime();
          bValue = new Date(b.date_posted).getTime();
          break;
        case 'salary':
          aValue = Math.max(a.salary_min || 0, a.salary_max || 0);
          bValue = Math.max(b.salary_min || 0, b.salary_max || 0);
          break;
        case 'score':
          aValue = a.fitScore || 0;
          bValue = b.fitScore || 0;
          break;
        case 'company':
          aValue = a.company.toLowerCase();
          bValue = b.company.toLowerCase();
          break;
        default:
          return 0;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      } else {
        return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
      }
    });
  };

  const sortedJobs = React.useMemo(() => sortJobs(jobs), [jobs, sortBy, sortOrder]);
  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Searching for jobs...</p>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="no-results">
        <h3>{showSavedOnly ? 'No saved jobs yet' : 'No jobs found'}</h3>
        <p>
          {showSavedOnly
            ? 'Start searching and save jobs you\'re interested in!'
            : 'Try adjusting your search criteria to find more opportunities.'}
        </p>
      </div>
    );
  }

  return (
    <div className="job-list">
      <div className="results-header">
        <div className="results-title-section">
          <h2>
            {showSavedOnly ? 'Saved Jobs' : 'Job Results'}
            <span className="results-count">({totalResults} jobs)</span>
          </h2>
        </div>

        <div className="sort-controls">
          <label className="sort-label">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="sort-select"
          >
            <option value="rating">Rating (Poor Last)</option>
            <option value="date">Date Posted</option>
            <option value="salary">Salary</option>
            <option value="score">Fit Score</option>
            <option value="company">Company</option>
          </select>
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="sort-order-btn"
            title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      <div className="jobs-container">
        {sortedJobs.map(job => (
          <JobCard
            key={job.id}
            job={job}
            onJobAction={onJobAction}
            showSavedOnly={showSavedOnly}
          />
        ))}
      </div>
    </div>
  );
};

export default JobList;