const axios = require('axios');
const cheerio = require('cheerio');

class CareerPageScraper {
  constructor() {
    // List of target fintech/SaaS companies to scrape
    this.targetCompanies = [
      // Major B2B SaaS Companies
      { name: 'Salesforce', url: 'https://salesforce.wd1.myworkdayjobs.com/External_Career_Site', selector: '.job' },
      { name: 'ServiceNow', url: 'https://careers.servicenow.com/jobs', selector: '.job-card' },
      { name: 'Workday', url: 'https://workday.wd5.myworkdayjobs.com/Workday', selector: '.job' },
      { name: 'Snowflake', url: 'https://careers.snowflake.com/', selector: '.job-item' },
      { name: 'Databricks', url: 'https://careers.databricks.com/', selector: '.job-posting' },
      { name: 'Okta', url: 'https://www.okta.com/company/careers/', selector: '.job-listing' },
      { name: 'Splunk', url: 'https://www.splunk.com/en_us/careers.html', selector: '.job-card' },
      { name: 'HubSpot', url: 'https://www.hubspot.com/careers/jobs', selector: '.job-posting' },
      { name: 'Zendesk', url: 'https://jobs.zendesk.com/', selector: '.position' },
      { name: 'Atlassian', url: 'https://www.atlassian.com/company/careers/all-jobs', selector: '.job-listing' },
      { name: 'Twilio', url: 'https://www.twilio.com/company/jobs', selector: '.job-item' },
      { name: 'DataDog', url: 'https://www.datadoghq.com/careers/', selector: '.job-listing' },
      { name: 'MongoDB', url: 'https://www.mongodb.com/careers', selector: '.job-post' },

      // Cybersecurity B2B
      { name: 'CrowdStrike', url: 'https://www.crowdstrike.com/careers/', selector: '.job-item' },
      { name: 'Palo Alto Networks', url: 'https://jobs.paloaltonetworks.com/', selector: '.job-card' },
      { name: 'Zscaler', url: 'https://www.zscaler.com/careers', selector: '.job-listing' },
      { name: 'Fortinet', url: 'https://www.fortinet.com/careers', selector: '.position' },

      // Fintech B2B
      { name: 'Stripe', url: 'https://stripe.com/jobs', selector: '.job-listing' },
      { name: 'Plaid', url: 'https://plaid.com/careers/', selector: '.job-post' },
      { name: 'Adyen', url: 'https://careers.adyen.com/', selector: '.job-item' },

      // MarTech/AdTech B2B
      { name: 'Adobe', url: 'https://adobe.wd5.myworkdayjobs.com/external_experienced', selector: '.job' },
      { name: 'Segment', url: 'https://segment.com/careers/', selector: '.job-posting' },
      { name: 'Mixpanel', url: 'https://mixpanel.com/careers/', selector: '.job-card' },
      { name: 'Amplitude', url: 'https://amplitude.com/careers', selector: '.job-listing' },

      // Infrastructure/Cloud B2B
      { name: 'HashiCorp', url: 'https://www.hashicorp.com/careers', selector: '.job-item' },
      { name: 'Elastic', url: 'https://www.elastic.co/careers', selector: '.job-post' },
      { name: 'Confluent', url: 'https://careers.confluent.io/', selector: '.job-card' },
      { name: 'GitLab', url: 'https://about.gitlab.com/jobs/', selector: '.job-listing' },
      { name: 'Docker', url: 'https://www.docker.com/careers/', selector: '.position' }
    ];
  }

  async scrapeAllCompanies(keywords = '') {
    const allJobs = [];
    const errors = [];

    // Filter for marketing-related keywords
    const marketingKeywords = ['marketing', 'cmo', 'vp marketing', 'head of marketing', 'marketing director'];

    for (const company of this.targetCompanies) {
      try {
        console.log(`Scraping ${company.name} career page...`);
        const jobs = await this.scrapeCompanyJobs(company, marketingKeywords);
        allJobs.push(...jobs);

        // Rate limiting - wait between requests
        await this.delay(2000);
      } catch (error) {
        console.error(`Error scraping ${company.name}:`, error.message);
        errors.push({ source: company.name, error: error.message });
      }
    }

    return { jobs: allJobs, errors: errors };
  }

  async scrapeCompanyJobs(company, keywords) {
    try {
      const response = await axios.get(company.url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      const jobs = [];

      // Generic job extraction - look for common patterns
      const jobElements = this.findJobElements($);

      jobElements.each((i, element) => {
        const $job = $(element);
        const title = this.extractTitle($job);
        const location = this.extractLocation($job);
        const url = this.extractUrl($job, company.url);

        // Filter for marketing roles
        if (this.isMarketingRole(title)) {
          jobs.push({
            id: `${company.name.toLowerCase()}_${i}`,
            title: title,
            company: company.name,
            location: location,
            description: title, // Minimal description for now
            salary_min: null,
            salary_max: null,
            url: url,
            source: 'career_page',
            external_id: `${company.name.toLowerCase()}_${title.replace(/\s+/g, '_').toLowerCase()}`,
            date_posted: new Date().toISOString()
          });
        }
      });

      return jobs;
    } catch (error) {
      console.error(`Error scraping ${company.name}:`, error.message);
      return [];
    }
  }

  findJobElements($) {
    // Try multiple common selectors for job listings
    const selectors = [
      '.job-listing', '.job-post', '.job-item', '.job-card', '.position',
      '[data-testid="job"]', '[data-testid="job-card"]', '.career-item',
      'li[data-automation-id="jobTitle"]', '.jobs-item', '.opening'
    ];

    for (const selector of selectors) {
      const elements = $(selector);
      if (elements.length > 0) {
        return elements;
      }
    }

    // Fallback: look for elements containing job titles
    return $('*:contains("Marketing"):contains("VP"):contains("CMO"):contains("Head")').filter(function() {
      return $(this).children().length < 5; // Avoid parent containers
    });
  }

  extractTitle($job) {
    const titleSelectors = [
      '.title', '.job-title', 'h3', 'h2', 'h4', '.position-title',
      '[data-testid="title"]', '.name', '.job-name'
    ];

    for (const selector of titleSelectors) {
      const title = $job.find(selector).first().text().trim();
      if (title && title.length > 5) {
        return title;
      }
    }

    // Fallback to the element's own text
    return $job.text().trim().split('\n')[0].substring(0, 100);
  }

  extractLocation($job) {
    const locationSelectors = [
      '.location', '.job-location', '.city', '.office',
      '[data-testid="location"]', '.where'
    ];

    for (const selector of locationSelectors) {
      const location = $job.find(selector).first().text().trim();
      if (location) {
        return location;
      }
    }

    return 'Not specified';
  }

  extractUrl($job, baseUrl) {
    const linkSelectors = ['a', 'a[href]'];

    for (const selector of linkSelectors) {
      const $link = $job.find(selector).first();
      if ($link.length) {
        const href = $link.attr('href');
        if (href) {
          return href.startsWith('http') ? href : new URL(href, baseUrl).toString();
        }
      }
    }

    return baseUrl;
  }

  isMarketingRole(title) {
    const titleLower = title.toLowerCase();

    // Executive marketing terms only
    const executiveTerms = [
      'cmo', 'chief marketing', 'vp marketing', 'vp of marketing',
      'head of marketing', 'senior director marketing', 'senior director of marketing',
      'svp marketing', 'senior vice president marketing'
    ];

    // Must contain executive term and not be junior
    const hasExecutiveTitle = executiveTerms.some(term => titleLower.includes(term));
    const isJunior = ['coordinator', 'specialist', 'associate', 'analyst', 'manager', 'intern'].some(term => titleLower.includes(term));

    return hasExecutiveTitle && !isJunior;
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = CareerPageScraper;