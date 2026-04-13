const express = require('express');
const db = require('../models/database');

const router = express.Router();

router.get('/', (req, res) => {
  db.get('SELECT * FROM preferences ORDER BY updated_at DESC LIMIT 1', (err, row) => {
    if (err) {
      console.error('Get preferences error:', err);
      res.status(500).json({ error: 'Failed to get preferences' });
    } else {
      res.json({ preferences: row || {} });
    }
  });
});

router.post('/', (req, res) => {
  const {
    keywords,
    location,
    salaryMin,
    salaryMax,
    remoteOk,
    fullTime,
    partTime,
    contract
  } = req.body;

  db.run(`
    INSERT INTO preferences
    (keywords, location, salary_min, salary_max, remote_ok, full_time, part_time, contract, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `, [
    keywords,
    location,
    salaryMin,
    salaryMax,
    remoteOk ? 1 : 0,
    fullTime ? 1 : 0,
    partTime ? 1 : 0,
    contract ? 1 : 0
  ], function(err) {
    if (err) {
      console.error('Save preferences error:', err);
      res.status(500).json({ error: 'Failed to save preferences' });
    } else {
      res.json({ success: true, id: this.lastID });
    }
  });
});

module.exports = router;