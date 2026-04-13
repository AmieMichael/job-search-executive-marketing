const axios = require('axios');

class AdzunaAPI {
  constructor() {
    this.baseURL = 'https://api.adzuna.com/v1/api';
    this.appId = process.env.ADZUNA_API_ID;
    this.appKey = process.env.ADZUNA_API_KEY;
    this.country = 'us'; // Default to US
  }

  async searchJobs(params = {}) {
    if (!this.appId || !this.appKey) {
      throw new Error('Adzuna API credentials not configured');
    }

    const {
      keywords = '',
      location = '',
      salaryMin = null,
      salaryMax = null,
      fullTime = true,
      partTime = false,
      contract = false,
      page = 1,
      resultsPerPage = 20
    } = params;

    try {
      const searchParams = new URLSearchParams({
        app_id: this.appId,
        app_key: this.appKey,
        results_per_page: resultsPerPage
      });

      if (keywords) searchParams.append('what', keywords);
      // Skip location filter for Adzuna - will be filtered in job evaluator instead
      // if (location) searchParams.append('where', location);
      if (salaryMin) searchParams.append('salary_min', salaryMin);
      if (salaryMax) searchParams.append('salary_max', salaryMax);

      if (fullTime) searchParams.append('full_time', '1');
      if (partTime) searchParams.append('part_time', '1');
      if (contract) searchParams.append('contract', '1');

      const url = `${this.baseURL}/jobs/${this.country}/search/${page}?${searchParams}`;
      console.log('Adzuna API URL:', url);
      const response = await axios.get(url);
      console.log('Adzuna API Response count:', response.data.count);

      return {
        jobs: response.data.results.map(job => ({
          id: job.id,
          title: job.title,
          company: job.company.display_name,
          location: job.location.display_name,
          description: job.description,
          salary_min: job.salary_min,
          salary_max: job.salary_max,
          url: job.redirect_url,
          source: 'adzuna',
          external_id: `adzuna_${job.id}`,
          date_posted: job.created
        })),
        totalResults: response.data.count,
        page: page
      };
    } catch (error) {
      console.error('Adzuna API Error:', error.message);
      throw new Error(`Failed to search Adzuna jobs: ${error.message}`);
    }
  }

  async getJobCategories() {
    if (!this.appId || !this.appKey) {
      throw new Error('Adzuna API credentials not configured');
    }

    try {
      const url = `${this.baseURL}/jobs/${this.country}/categories?app_id=${this.appId}&app_key=${this.appKey}`;
      const response = await axios.get(url);
      return response.data.results;
    } catch (error) {
      console.error('Adzuna Categories Error:', error.message);
      throw new Error(`Failed to get categories: ${error.message}`);
    }
  }
}

module.exports = AdzunaAPI;