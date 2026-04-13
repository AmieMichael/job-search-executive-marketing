const axios = require('axios');

class IndeedAPI {
  constructor() {
    // Using Indeed's job search RSS feeds as they don't have a public API
    this.baseURL = 'https://rss.indeed.com/rss';
  }

  async searchJobs(params = {}) {
    const {
      keywords = '',
      location = '',
      salaryMin = null,
      salaryMax = null,
      page = 1,
      resultsPerPage = 20
    } = params;

    try {
      // Build Indeed RSS search URL
      const query = encodeURIComponent(keywords);
      const loc = encodeURIComponent(location || 'Remote');

      const searchUrl = `${this.baseURL}?q=${query}&l=${loc}&limit=${resultsPerPage}&format=rss`;

      const response = await axios.get(searchUrl, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; JobSearchBot/1.0)'
        }
      });

      // Parse RSS feed (simplified - would need proper XML parsing)
      const jobs = this.parseRSSFeed(response.data);

      return {
        jobs: jobs.map(job => ({
          id: job.guid || this.generateId(job),
          title: job.title,
          company: job.company,
          location: job.location,
          description: job.description,
          salary_min: this.extractSalaryMin(job.description),
          salary_max: this.extractSalaryMax(job.description),
          url: job.link,
          source: 'indeed',
          external_id: `indeed_${job.guid || this.generateId(job)}`,
          date_posted: job.pubDate
        })),
        totalResults: jobs.length,
        page: page
      };

    } catch (error) {
      console.error('Indeed API Error:', error.message);
      return { jobs: [], totalResults: 0, page: 1 };
    }
  }

  parseRSSFeed(xmlData) {
    // Simplified RSS parsing - in production would use proper XML parser
    const items = [];

    // Extract job items from RSS (this is a basic regex approach)
    const itemMatches = xmlData.match(/<item>[\s\S]*?<\/item>/g) || [];

    itemMatches.forEach(item => {
      const title = this.extractXMLTag(item, 'title');
      const link = this.extractXMLTag(item, 'link');
      const description = this.extractXMLTag(item, 'description');
      const pubDate = this.extractXMLTag(item, 'pubDate');
      const guid = this.extractXMLTag(item, 'guid');

      if (title && link) {
        // Extract company from title (Indeed format: "Job Title - Company")
        const titleParts = title.split(' - ');
        const jobTitle = titleParts[0];
        const company = titleParts.length > 1 ? titleParts[1] : 'Company not specified';

        // Extract location from description
        const location = this.extractLocation(description);

        items.push({
          title: jobTitle,
          company: company,
          location: location,
          link: link,
          description: description,
          pubDate: pubDate,
          guid: guid
        });
      }
    });

    return items;
  }

  extractXMLTag(xml, tag) {
    const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
    const match = xml.match(regex);
    return match ? match[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : null;
  }

  extractLocation(description) {
    // Try to extract location from Indeed job description
    const locationMatch = description.match(/Location:\s*([^<\n]+)/i);
    return locationMatch ? locationMatch[1].trim() : 'Location not specified';
  }

  extractSalaryMin(description) {
    const salaryMatch = description.match(/\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/);
    return salaryMatch ? parseInt(salaryMatch[1].replace(/,/g, '')) : null;
  }

  extractSalaryMax(description) {
    const salaryMatches = description.match(/\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g);
    if (salaryMatches && salaryMatches.length > 1) {
      return parseInt(salaryMatches[1].replace(/[$,]/g, ''));
    }
    return null;
  }

  generateId(job) {
    return job.title.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 20);
  }
}

module.exports = IndeedAPI;