import React, { useState } from 'react';

interface SearchFormProps {
  onSearch: (params: SearchParams) => void;
  onCareerScrape?: () => void;
  loading: boolean;
}

interface SearchParams {
  keywords: string;
  location: string;
  salaryMin: string;
  fullTime: boolean;
  partTime: boolean;
  contract: boolean;
}

const SearchForm: React.FC<SearchFormProps> = ({ onSearch, onCareerScrape, loading }) => {
  const [formData, setFormData] = useState<SearchParams>({
    keywords: '',
    location: '',
    salaryMin: '',
    fullTime: true,
    partTime: false,
    contract: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(formData);
  };

  const handleCareerScrape = () => {
    if (onCareerScrape) {
      onCareerScrape();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="keywords">Keywords</label>
          <input
            type="text"
            id="keywords"
            name="keywords"
            value={formData.keywords}
            onChange={handleInputChange}
            placeholder="e.g., VP Marketing, CMO, Chief Marketing Officer"
          />
        </div>

        <div className="form-group">
          <label htmlFor="location">Location</label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            placeholder="Remote, Denver, Colorado"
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
            value={formData.salaryMin}
            onChange={handleInputChange}
            placeholder="220000"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="checkbox-group">
          <label>
            <input
              type="checkbox"
              name="fullTime"
              checked={formData.fullTime}
              onChange={handleInputChange}
            />
            Full Time
          </label>
          <label>
            <input
              type="checkbox"
              name="partTime"
              checked={formData.partTime}
              onChange={handleInputChange}
            />
            Part Time
          </label>
          <label>
            <input
              type="checkbox"
              name="contract"
              checked={formData.contract}
              onChange={handleInputChange}
            />
            Contract
          </label>
        </div>
      </div>

      <div className="button-group">
        <button type="submit" disabled={loading} className="search-button">
          {loading ? 'Searching...' : 'Search Jobs'}
        </button>

        <button
          type="button"
          onClick={handleCareerScrape}
          disabled={loading}
          className="search-button career-scrape-btn"
        >
          {loading ? 'Scraping...' : 'Scrape Career Pages'}
        </button>
      </div>
    </form>
  );
};

export default SearchForm;