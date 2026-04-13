const AdzunaAPI = require('../api/adzunaApi');
const ReedAPI = require('../api/reedApi');
const LinkedInAPI = require('../api/linkedinApi');
const CareerPageScraper = require('../api/careerPageScraper');
const IndeedAPI = require('../api/indeedApi');
const WellfoundAPI = require('../api/wellfoundApi');
const JobEvaluator = require('./jobEvaluator');
const db = require('../models/database');

class JobService {
  constructor() {
    this.adzunaAPI = new AdzunaAPI();
    this.reedAPI = new ReedAPI();
    this.linkedinAPI = new LinkedInAPI();
    this.careerPageScraper = new CareerPageScraper();
    this.indeedAPI = new IndeedAPI();
    this.wellfoundAPI = new WellfoundAPI();
    this.jobEvaluator = new JobEvaluator();
  }

  async searchAllSources(params = {}) {
    const results = [];
    const errors = [];

    console.log('Searching across all job sources...');

    // Search Adzuna
    try {
      console.log('Searching Adzuna...');
      const adzunaResults = await this.adzunaAPI.searchJobs(params);
      results.push(...adzunaResults.jobs);
      console.log(`Found ${adzunaResults.jobs.length} jobs from Adzuna`);
    } catch (error) {
      errors.push({ source: 'adzuna', error: error.message });
    }

    // Search Reed
    try {
      console.log('Searching Reed...');
      const reedResults = await this.reedAPI.searchJobs(params);
      results.push(...reedResults.jobs);
      console.log(`Found ${reedResults.jobs.length} jobs from Reed`);
    } catch (error) {
      errors.push({ source: 'reed', error: error.message });
    }

    // Search LinkedIn
    try {
      console.log('Searching LinkedIn...');
      const linkedinResults = await this.linkedinAPI.searchJobs(params);
      results.push(...linkedinResults.jobs);
      console.log(`Found ${linkedinResults.jobs.length} jobs from LinkedIn`);
    } catch (error) {
      errors.push({ source: 'linkedin', error: error.message });
    }

    // Search Indeed
    try {
      console.log('Searching Indeed...');
      const indeedResults = await this.indeedAPI.searchJobs(params);
      results.push(...indeedResults.jobs);
      console.log(`Found ${indeedResults.jobs.length} jobs from Indeed`);
    } catch (error) {
      errors.push({ source: 'indeed', error: error.message });
    }

    // Search Wellfound
    try {
      console.log('Searching Wellfound...');
      const wellfoundResults = await this.wellfoundAPI.searchJobs(params);
      results.push(...wellfoundResults.jobs);
      console.log(`Found ${wellfoundResults.jobs.length} jobs from Wellfound`);
    } catch (error) {
      errors.push({ source: 'wellfound', error: error.message });
    }

    // Scrape career pages for executive marketing roles
    try {
      console.log('Scraping B2B tech company career pages...');
      const careerPageResults = await this.careerPageScraper.scrapeAllCompanies();
      results.push(...careerPageResults.jobs);
      console.log(`Found ${careerPageResults.jobs.length} jobs from career pages`);
      if (careerPageResults.errors && careerPageResults.errors.length > 0) {
        errors.push(...careerPageResults.errors);
      }
    } catch (error) {
      console.error('Career page scraping error:', error.message);
      errors.push({ source: 'career_pages', error: error.message });
    }

    const uniqueJobs = this.deduplicateJobs(results);

    // Evaluate and score jobs according to your criteria
    console.log('Evaluating jobs against executive marketing criteria...');
    const evaluatedJobs = this.jobEvaluator.batchEvaluateJobs(uniqueJobs);

    // Filter out disqualified jobs
    const qualifiedJobs = evaluatedJobs.filter(evaluation => !evaluation.isDisqualified);

    await this.saveJobsToDatabase(uniqueJobs);
    await this.logSearchHistory(params, uniqueJobs.length);

    return {
      jobs: qualifiedJobs.map(evaluation => ({
        ...evaluation.job,
        fitScore: evaluation.fitScore,
        compFlag: evaluation.compFlag,
        fitRationale: evaluation.fitRationale
      })),
      totalResults: qualifiedJobs.length,
      disqualifiedCount: evaluatedJobs.length - qualifiedJobs.length,
      errors: errors
    };
  }

  deduplicateJobs(jobs) {
    const seen = new Set();
    return jobs.filter(job => {
      const key = `${job.title.toLowerCase()}_${job.company.toLowerCase()}_${job.location?.toLowerCase() || ''}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  async saveJobsToDatabase(jobs) {
    return new Promise((resolve, reject) => {
      const stmt = db.prepare(`
        INSERT OR IGNORE INTO jobs
        (title, company, location, description, salary_min, salary_max, url, source, external_id, date_posted)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      let completed = 0;
      const total = jobs.length;

      if (total === 0) {
        resolve();
        return;
      }

      jobs.forEach(job => {
        stmt.run([
          job.title,
          job.company,
          job.location,
          job.description,
          job.salary_min,
          job.salary_max,
          job.url,
          job.source,
          job.external_id,
          job.date_posted
        ], (err) => {
          if (err) {
            console.error('Error saving job:', err);
          }
          completed++;
          if (completed === total) {
            stmt.finalize();
            resolve();
          }
        });
      });
    });
  }

  async logSearchHistory(params, resultCount) {
    return new Promise((resolve, reject) => {
      const query = JSON.stringify(params);
      db.run(
        'INSERT INTO search_history (query, results_count) VALUES (?, ?)',
        [query, resultCount],
        (err) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        }
      );
    });
  }

  async getSavedJobs() {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM jobs ORDER BY created_at DESC',
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }

  async markJobAsApplied(jobId) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE jobs SET applied = 1 WHERE id = ?',
        [jobId],
        (err) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        }
      );
    });
  }

  async saveJob(jobId) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE jobs SET saved = 1 WHERE id = ?',
        [jobId],
        (err) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        }
      );
    });
  }

  async cleanupInappropriateJobs() {
    return new Promise((resolve, reject) => {
      // Delete jobs that don't meet our executive marketing criteria
      const inappropriateTerms = [
        'microsoft 365', 'dynamics 365', 'sharepoint', 'azure', 'office 365',
        'chief medical officer', 'medical', 'physician', 'doctor',
        'coordinator', 'specialist', 'associate', 'analyst', 'assistant',
        'engineer', 'administrator', 'developer', 'architect', 'consultant',
        'chief of staff', 'product lead', 'reporting', 'mobile product',
        'service line management', 'cosmetic surgery', 'sono bello',
        'pharma', 'pharmaceutical', 'biotech', 'oncology', 'cancer'
      ];

      const inappropriateCompanies = [
        'olema', 'revolution medicines', '3m'
      ];

      const inappropriateLocations = [
        'san francisco', 'new york', 'seattle', 'maplewood', 'meadows', 'hudson county'
      ];

      const titleClause = inappropriateTerms
        .map(term => `LOWER(title) LIKE '%${term}%'`)
        .join(' OR ');

      const companyClause = inappropriateCompanies
        .map(company => `LOWER(company) LIKE '%${company}%'`)
        .join(' OR ');

      const locationClause = inappropriateLocations
        .map(location => `LOWER(location) NOT LIKE '%remote%' AND LOWER(location) NOT LIKE '%denver%' AND LOWER(location) NOT LIKE '%colorado%' AND LOWER(location) LIKE '%${location}%'`)
        .join(' OR ');

      const query = `DELETE FROM jobs WHERE (${titleClause}) OR (${companyClause}) OR (${locationClause}) OR salary_max < 220000`;

      db.run(query, [], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ deletedCount: this.changes });
        }
      });
    });
  }

  async setJobFeedback(jobId, rating, feedback) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE jobs SET user_rating = ?, user_feedback = ? WHERE id = ?',
        [rating, feedback, jobId],
        (err) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        }
      );
    });
  }

  // New method for independent career page scraping
  async scrapeCareerPagesOnly() {
    const results = [];
    const errors = [];

    console.log('Scraping B2B tech company career pages independently...');

    try {
      const careerPageResults = await this.careerPageScraper.scrapeAllCompanies();
      results.push(...careerPageResults.jobs);
      console.log(`Found ${careerPageResults.jobs.length} jobs from career pages`);

      if (careerPageResults.errors && careerPageResults.errors.length > 0) {
        errors.push(...careerPageResults.errors);
      }
    } catch (error) {
      console.error('Career page scraping error:', error.message);
      errors.push({ source: 'career_pages', error: error.message });
    }

    const uniqueJobs = this.deduplicateJobs(results);

    // Evaluate and score jobs according to your criteria
    console.log('Evaluating jobs against executive marketing criteria...');
    const evaluatedJobs = this.jobEvaluator.batchEvaluateJobs(uniqueJobs);

    // Filter out disqualified jobs
    const qualifiedJobs = evaluatedJobs.filter(evaluation => !evaluation.isDisqualified);

    await this.saveJobsToDatabase(uniqueJobs);
    await this.logSearchHistory({ source: 'career_pages_only' }, uniqueJobs.length);

    return {
      jobs: qualifiedJobs.map(evaluation => ({
        ...evaluation.job,
        fitScore: evaluation.fitScore,
        compFlag: evaluation.compFlag,
        fitRationale: evaluation.fitRationale
      })),
      totalResults: qualifiedJobs.length,
      disqualifiedCount: evaluatedJobs.length - qualifiedJobs.length,
      errors: errors
    };
  }
}

module.exports = JobService;