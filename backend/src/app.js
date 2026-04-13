const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const jobController = require('./controllers/jobController');
const preferencesController = require('./controllers/preferencesController');
const JobScheduler = require('./scheduler/jobScheduler');

const app = express();
const PORT = process.env.PORT || 3001;
const scheduler = new JobScheduler();

app.use(cors());
app.use(express.json());

app.use('/api/jobs', jobController);
app.use('/api/preferences', preferencesController);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.post('/api/scheduler/start', (req, res) => {
  scheduler.start();
  res.json({ message: 'Scheduler started' });
});

app.post('/api/scheduler/stop', (req, res) => {
  scheduler.stop();
  res.json({ message: 'Scheduler stopped' });
});

app.post('/api/scheduler/run-now', async (req, res) => {
  try {
    const result = await scheduler.runManualSearch();
    res.json({ message: 'Manual search completed', result });
  } catch (error) {
    res.status(500).json({ error: 'Manual search failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Job Search API running on http://localhost:${PORT}`);
  console.log('Starting automatic job scheduler...');
  scheduler.start();
});