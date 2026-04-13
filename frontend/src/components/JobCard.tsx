import React from 'react';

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

interface JobCardProps {
  job: Job;
  onJobAction: (jobId: string, action: 'apply' | 'save' | 'feedback') => void;
  showSavedOnly?: boolean;
}

const JobCard: React.FC<JobCardProps> = ({ job, onJobAction, showSavedOnly = false }) => {
  const [showFeedback, setShowFeedback] = React.useState(false);
  const [rating, setRating] = React.useState<number>(5);
  const [feedback, setFeedback] = React.useState<string>('');
  const [userRating, setUserRating] = React.useState<number | null>(null);
  const [hasBeenRated, setHasBeenRated] = React.useState(false);

  const handleFeedbackSubmit = () => {
    if (feedback.trim()) {
      onJobAction(job.id, 'feedback', { rating, feedback });
      setUserRating(rating);
      setHasBeenRated(true);
      setShowFeedback(false);
      setFeedback('');
    }
  };

  const getRatingColorClass = () => {
    // Check if job already has a rating from database first
    const existingRating = job.user_rating;
    if (existingRating) {
      switch (existingRating) {
        case 1: return 'job-card-rated-1'; // Poor match - red
        case 2: return 'job-card-rated-2'; // Below expectations - orange
        case 3: return 'job-card-rated-3'; // Average - yellow
        case 4: return 'job-card-rated-4'; // Good - light green
        case 5: return 'job-card-rated-5'; // Excellent - green
        default: return '';
      }
    }
    // Fall back to local state for newly rated items
    if (!hasBeenRated && !userRating) return '';
    const currentRating = userRating || rating;
    switch (currentRating) {
      case 1: return 'job-card-rated-1'; // Poor match - red
      case 2: return 'job-card-rated-2'; // Below expectations - orange
      case 3: return 'job-card-rated-3'; // Average - yellow
      case 4: return 'job-card-rated-4'; // Good - light green
      case 5: return 'job-card-rated-5'; // Excellent - green
      default: return '';
    }
  };
  const formatSalary = () => {
    if (job.salary_min && job.salary_max) {
      return `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`;
    } else if (job.salary_min) {
      return `$${job.salary_min.toLocaleString()}+`;
    } else if (job.salary_max) {
      return `Up to $${job.salary_max.toLocaleString()}`;
    }
    return 'Salary not specified';
  };

  const truncateDescription = (text: string, maxLength: number = 200) => {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  return (
    <div className={`job-card ${getRatingColorClass()}`}>
      <div className="job-header">
        <h3 className="job-title">{job.title}</h3>
        <span className="job-source">{job.source}</span>
      </div>

      <div className="job-company-location">
        <span className="job-company">{job.company}</span>
        {job.location && <span className="job-location">📍 {job.location}</span>}
      </div>

      <div className="job-salary">
        💰 {formatSalary()}
        {job.fitScore && (
          <span className="fit-score">Score: {job.fitScore}/100</span>
        )}
      </div>

      <div className="job-description">
        {truncateDescription(job.description.replace(/<[^>]*>/g, ''))}
      </div>

      <div className="job-footer">
        <div className="job-meta">
          <span className="job-date">Posted: {formatDate(job.date_posted)}</span>
        </div>

        <div className="job-actions">
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            View Job
          </a>

          {!job.applied && (
            <button
              onClick={() => onJobAction(job.id, 'apply')}
              className="btn btn-secondary"
            >
              Mark Applied
            </button>
          )}

          {!showSavedOnly && !job.saved && (
            <button
              onClick={() => onJobAction(job.id, 'save')}
              className="btn btn-outline"
            >
              Save Job
            </button>
          )}

          <button
            onClick={() => setShowFeedback(!showFeedback)}
            className="btn btn-feedback"
          >
            Rate Job
          </button>

          {job.applied && <span className="status applied">✓ Applied</span>}
          {job.saved && <span className="status saved">⭐ Saved</span>}
        </div>
      </div>

      {showFeedback && (
        <div className="feedback-section">
          <h4>Rate this job quality:</h4>

          <div className="rating-buttons">
            <button
              onClick={() => { setRating(1); setFeedback('Poor match - not relevant to executive marketing'); }}
              className={`rating-btn ${rating === 1 ? 'active' : ''}`}
            >
              1 - Poor Match
            </button>
            <button
              onClick={() => { setRating(2); setFeedback('Below expectations - wrong industry/role level'); }}
              className={`rating-btn ${rating === 2 ? 'active' : ''}`}
            >
              2 - Below Expectations
            </button>
            <button
              onClick={() => { setRating(3); setFeedback('Average - meets some criteria but not ideal'); }}
              className={`rating-btn ${rating === 3 ? 'active' : ''}`}
            >
              3 - Average
            </button>
            <button
              onClick={() => { setRating(4); setFeedback('Good match - interested but have some concerns'); }}
              className={`rating-btn ${rating === 4 ? 'active' : ''}`}
            >
              4 - Good Match
            </button>
            <button
              onClick={() => { setRating(5); setFeedback('Excellent match - perfect for my criteria'); }}
              className={`rating-btn ${rating === 5 ? 'active' : ''}`}
            >
              5 - Excellent Match
            </button>
          </div>

          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Add specific feedback about why this job is or isn't a good fit..."
            rows={3}
            className="feedback-textarea"
          />

          <div className="feedback-actions">
            <button onClick={handleFeedbackSubmit} className="btn btn-primary">
              Submit Feedback
            </button>
            <button onClick={() => setShowFeedback(false)} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobCard;