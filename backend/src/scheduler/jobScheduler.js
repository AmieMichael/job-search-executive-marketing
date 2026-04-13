const cron = require('node-cron');
const JobService = require('../services/jobService');
const db = require('../models/database');

class JobScheduler {
  constructor() {
    this.jobService = new JobService();
    this.isRunning = false;
  }

  start() {
    if (this.isRunning) {
      console.log('Job scheduler is already running');
      return;
    }

    console.log('Starting automated job search scheduler...');

    cron.schedule('0 */6 * * *', async () => {
      console.log('Running automated job search...');
      await this.runAutomaticSearch();
    });

    this.isRunning = true;
    console.log('Job scheduler started - will run every 6 hours');
  }

  stop() {
    this.isRunning = false;
    console.log('Job scheduler stopped');
  }

  async runAutomaticSearch() {
    try {
      const preferences = await this.getLatestPreferences();

      if (!preferences) {
        console.log('No preferences set - skipping automated search');
        return;
      }

      const searchParams = {
        keywords: preferences.keywords || '',
        location: preferences.location || '',
        salaryMin: preferences.salary_min,
        salaryMax: preferences.salary_max,
        fullTime: preferences.full_time === 1,
        partTime: preferences.part_time === 1,
        contract: preferences.contract === 1,
        page: 1,
        resultsPerPage: 50
      };

      console.log('Searching with preferences:', searchParams);
      console.log('Raw preferences from DB:', preferences);

      const results = await this.jobService.searchAllSources(searchParams);
      const newJobs = await this.getNewJobs(results.jobs);

      if (newJobs.length > 0) {
        console.log(`Found ${newJobs.length} new jobs!`);
        await this.sendNotification(newJobs);
      } else {
        console.log('No new jobs found in this search');
      }

      return {
        totalJobs: results.jobs.length,
        newJobs: newJobs.length,
        errors: results.errors
      };

    } catch (error) {
      console.error('Error in automatic search:', error);
    }
  }

  async getLatestPreferences() {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM preferences ORDER BY updated_at DESC LIMIT 1',
        (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }

  async getNewJobs(jobs) {
    return new Promise((resolve, reject) => {
      if (jobs.length === 0) {
        resolve([]);
        return;
      }

      const externalIds = jobs.map(job => `'${job.external_id}'`).join(',');

      db.all(
        `SELECT external_id FROM jobs WHERE external_id IN (${externalIds})`,
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            const existingIds = new Set(rows.map(row => row.external_id));
            const newJobs = jobs.filter(job => !existingIds.has(job.external_id));
            resolve(newJobs);
          }
        }
      );
    });
  }

  async sendNotification(newJobs) {
    console.log('='.repeat(50));
    console.log('🎉 NEW JOBS FOUND!');
    console.log('='.repeat(50));

    newJobs.slice(0, 5).forEach((job, index) => {
      console.log(`${index + 1}. ${job.title} at ${job.company}`);
      console.log(`   📍 ${job.location}`);
      console.log(`   💰 ${this.formatSalary(job.salary_min, job.salary_max)}`);
      console.log(`   🔗 ${job.url}`);
      console.log('');
    });

    if (newJobs.length > 5) {
      console.log(`... and ${newJobs.length - 5} more jobs!`);
    }

    console.log('='.repeat(50));

    try {
      await this.sendDesktopNotification(newJobs.length);
    } catch (error) {
      console.log('Desktop notification failed:', error.message);
    }
  }

  formatSalary(min, max) {
    if (min && max) {
      return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
    } else if (min) {
      return `$${min.toLocaleString()}+`;
    } else if (max) {
      return `Up to $${max.toLocaleString()}`;
    }
    return 'Salary not specified';
  }

  async sendDesktopNotification(jobCount) {
    const { exec } = require('child_process');

    const title = 'Job Search App';
    const message = `Found ${jobCount} new job${jobCount > 1 ? 's' : ''} matching your preferences!`;

    return new Promise((resolve, reject) => {
      let command;

      if (process.platform === 'darwin') {
        command = `osascript -e 'display notification "${message}" with title "${title}"'`;
      } else if (process.platform === 'linux') {
        command = `notify-send "${title}" "${message}"`;
      } else if (process.platform === 'win32') {
        command = `powershell -Command "& {Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.MessageBox]::Show('${message}', '${title}')}"`;
      } else {
        reject(new Error('Unsupported platform for desktop notifications'));
        return;
      }

      exec(command, (error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });
  }

  async runManualSearch() {
    console.log('Running manual search...');
    return await this.runAutomaticSearch();
  }
}

module.exports = JobScheduler;