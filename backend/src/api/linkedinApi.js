const axios = require('axios');

class LinkedInAPI {
  constructor() {
    this.baseURL = 'https://linkedin-jobs-search.p.rapidapi.com';
    this.apiKey = process.env.RAPIDAPI_KEY; // Will need to add this to .env
  }

  async searchJobs(params = {}) {
    if (!this.apiKey) {
      console.log('LinkedIn API key not configured, skipping LinkedIn search');
      return { jobs: [], totalResults: 0 };
    }

    const {
      keywords = '',
      location = '',
      salaryMin = null,
      salaryMax = null,
      page = 1,
      resultsPerPage = 20
    } = params;

    try {
      const searchParams = {
        keywords: keywords,
        location: location || 'Remote',
        dateSincePosted: 'week',
        jobType: 'full-time',
        sort: 'recent'
      };

      if (salaryMin) {
        searchParams.salary = `${salaryMin}-${salaryMax || ''}`;
      }

      const response = await axios.get(`${this.baseURL}/search`, {
        params: searchParams,
        headers: {
          'X-RapidAPI-Key': this.apiKey,
          'X-RapidAPI-Host': 'linkedin-jobs-search.p.rapidapi.com'
        }
      });

      const jobs = response.data.data || [];

      return {
        jobs: jobs.slice(0, resultsPerPage).map(job => ({
          id: job.id || job.jobId,
          title: job.title,
          company: job.company?.name || job.companyName,
          location: job.location,
          description: job.description || job.jobDescription,
          salary_min: this.extractSalaryMin(job.salary),
          salary_max: this.extractSalaryMax(job.salary),
          url: job.url || job.jobUrl,
          source: 'linkedin',
          external_id: `linkedin_${job.id || job.jobId}`,
          date_posted: job.postedDate || job.publishedAt
        })),
        totalResults: jobs.length,
        page: page
      };
    } catch (error) {
      console.error('LinkedIn API Error:', error.message);
      return { jobs: [], totalResults: 0 };
    }
  }

  extractSalaryMin(salaryString) {
    if (!salaryString) return null;
    const match = salaryString.match(/\$?([\d,]+)/);
    return match ? parseInt(match[1].replace(/,/g, '')) : null;
  }

  extractSalaryMax(salaryString) {
    if (!salaryString) return null;
    const matches = salaryString.match(/\$?([\d,]+)/g);
    if (matches && matches.length > 1) {
      return parseInt(matches[1].replace(/[$,]/g, ''));
    }
    return null;
  }
}

module.exports = LinkedInAPI;