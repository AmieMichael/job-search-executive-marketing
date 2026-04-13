const axios = require('axios');

class ReedAPI {
  constructor() {
    this.baseURL = 'https://www.reed.co.uk/api/1.0';
    this.apiKey = process.env.REED_API_KEY;
  }

  async searchJobs(params = {}) {
    if (!this.apiKey) {
      throw new Error('Reed API key not configured');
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
        resultsToTake: resultsPerPage,
        resultsToSkip: (page - 1) * resultsPerPage
      });

      if (keywords) searchParams.append('keywords', keywords);
      if (location) searchParams.append('locationName', location);
      if (salaryMin) searchParams.append('minimumSalary', salaryMin);
      if (salaryMax) searchParams.append('maximumSalary', salaryMax);

      if (fullTime) searchParams.append('fullTime', 'true');
      if (partTime) searchParams.append('partTime', 'true');
      if (contract) searchParams.append('contract', 'true');

      const url = `${this.baseURL}/search?${searchParams}`;

      const response = await axios.get(url, {
        auth: {
          username: this.apiKey,
          password: ''
        },
        headers: {
          'User-Agent': 'JobSearchApp/1.0'
        }
      });

      return {
        jobs: response.data.results.map(job => ({
          id: job.jobId,
          title: job.jobTitle,
          company: job.employerName,
          location: job.locationName,
          description: job.jobDescription,
          salary_min: job.minimumSalary,
          salary_max: job.maximumSalary,
          url: job.jobUrl,
          source: 'reed',
          external_id: `reed_${job.jobId}`,
          date_posted: job.date
        })),
        totalResults: response.data.totalResults,
        page: page
      };
    } catch (error) {
      console.error('Reed API Error:', error.message);
      throw new Error(`Failed to search Reed jobs: ${error.message}`);
    }
  }
}

module.exports = ReedAPI;