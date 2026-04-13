const axios = require('axios');

class WellfoundAPI {
  constructor() {
    // Wellfound doesn't have a public API, so we'll scrape their search results
    this.baseURL = 'https://wellfound.com';
  }

  async searchJobs(params = {}) {
    const {
      keywords = '',
      location = '',
      salaryMin = null,
      salaryMax = null
    } = params;

    try {
      // Build search URL for startup marketing roles
      const searchTerms = encodeURIComponent('marketing OR "VP Marketing" OR "CMO" OR "Head of Marketing"');
      const locationParam = location ? `&locations[]=${encodeURIComponent(location)}` : '';
      const remoteParam = '&remote=true';

      const searchUrl = `${this.baseURL}/jobs?role=marketing${locationParam}${remoteParam}`;

      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        },
        timeout: 10000
      });

      // For now, return empty results since we need to implement scraping
      // This would require more complex scraping due to Wellfound's dynamic loading
      console.log('Wellfound scraping not yet implemented - requires JS rendering');

      return {
        jobs: [],
        totalResults: 0,
        page: 1
      };

    } catch (error) {
      console.error('Wellfound API Error:', error.message);
      return { jobs: [], totalResults: 0, page: 1 };
    }
  }
}

module.exports = WellfoundAPI;