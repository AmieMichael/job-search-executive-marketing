const express = require('express');
const JobService = require('../services/jobService');

const router = express.Router();
const jobService = new JobService();

router.get('/search', async (req, res) => {
  try {
    const {
      keywords,
      location,
      salaryMin,
      fullTime = 'true',
      partTime = 'false',
      contract = 'false',
      page = '1',
      resultsPerPage = '20'
    } = req.query;

    const searchParams = {
      keywords,
      location,
      salaryMin: salaryMin ? parseInt(salaryMin) : null,
      fullTime: fullTime === 'true',
      partTime: partTime === 'true',
      contract: contract === 'true',
      page: parseInt(page),
      resultsPerPage: parseInt(resultsPerPage)
    };

    const results = await jobService.searchAllSources(searchParams);
    res.json(results);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search jobs' });
  }
});

router.get('/saved', async (req, res) => {
  try {
    const jobs = await jobService.getSavedJobs();
    res.json({ jobs });
  } catch (error) {
    console.error('Get saved jobs error:', error);
    res.status(500).json({ error: 'Failed to get saved jobs' });
  }
});

router.post('/:id/apply', async (req, res) => {
  try {
    await jobService.markJobAsApplied(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Mark applied error:', error);
    res.status(500).json({ error: 'Failed to mark job as applied' });
  }
});

router.post('/:id/save', async (req, res) => {
  try {
    await jobService.saveJob(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Save job error:', error);
    res.status(500).json({ error: 'Failed to save job' });
  }
});

router.delete('/cleanup-inappropriate', async (req, res) => {
  try {
    const result = await jobService.cleanupInappropriateJobs();
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    console.error('Cleanup error:', error);
    res.status(500).json({ error: 'Failed to cleanup jobs' });
  }
});

router.post('/:id/feedback', async (req, res) => {
  try {
    const { rating, feedback } = req.body;
    await jobService.setJobFeedback(req.params.id, rating, feedback);
    res.json({ success: true });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({ error: 'Failed to save feedback' });
  }
});

// New endpoint for independent career page scraping
router.post('/scrape-careers', async (req, res) => {
  try {
    const results = await jobService.scrapeCareerPagesOnly();
    res.json(results);
  } catch (error) {
    console.error('Career scraping error:', error);
    res.status(500).json({ error: 'Failed to scrape career pages' });
  }
});

module.exports = router;