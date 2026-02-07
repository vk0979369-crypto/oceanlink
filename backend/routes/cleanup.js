const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readData, writeData } = require('../utils/fileUtils');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Report garbage location
router.post('/report', authenticateToken, async (req, res) => {
  try {
    const { latitude, longitude, description, severity, image } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const reports = await readData('cleanup_reports.json');
    const newReport = {
      id: uuidv4(),
      reporterId: req.user.id,
      reporterName: req.user.username,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      description: description || '',
      severity: severity || 'medium',
      image: image || '',
      status: 'reported',
      createdAt: new Date().toISOString(),
      cleanedAt: null,
      cleanedBy: null
    };

    reports.push(newReport);
    await writeData('cleanup_reports.json', reports);

    // Award points for reporting
    const users = await readData('users.json');
    const userIndex = users.findIndex(u => u.id === req.user.id);
    if (userIndex !== -1) {
      users[userIndex].points += 10;
      await writeData('users.json', users);
    }

    res.status(201).json({
      success: true,
      message: 'Garbage location reported successfully! +10 points awarded',
      report: newReport,
      pointsAwarded: 10
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to report garbage location',
      error: error.message
    });
  }
});

// Get all reports
router.get('/reports', authenticateToken, async (req, res) => {
  try {
    const reports = await readData('cleanup_reports.json');
    
    res.json({
      success: true,
      reports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reports',
      error: error.message
    });
  }
});

// Mark as cleaned (officials only)
router.post('/mark-cleaned/:reportId', authenticateToken, authorizeRole(['official']), async (req, res) => {
  try {
    const { reportId } = req.params;
    const { notes } = req.body;

    const reports = await readData('cleanup_reports.json');
    const users = await readData('users.json');
    
    const reportIndex = reports.findIndex(r => r.id === reportId);
    if (reportIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    const report = reports[reportIndex];
    if (report.status === 'cleaned') {
      return res.status(400).json({
        success: false,
        message: 'Report already marked as cleaned'
      });
    }

    // Update report
    reports[reportIndex] = {
      ...report,
      status: 'cleaned',
      cleanedAt: new Date().toISOString(),
      cleanedBy: req.user.id,
      cleanedByName: req.user.username,
      cleanupNotes: notes || ''
    };

    // Award bonus points to reporter
    const reporterIndex = users.findIndex(u => u.id === report.reporterId);
    if (reporterIndex !== -1) {
      users[reporterIndex].points += 25;
      await writeData('users.json', users);
    }

    await writeData('cleanup_reports.json', reports);

    res.json({
      success: true,
      message: 'Report marked as cleaned successfully! Reporter awarded +25 bonus points',
      report: reports[reportIndex]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to mark report as cleaned',
      error: error.message
    });
  }
});

// Get leaderboard
router.get('/leaderboard', authenticateToken, async (req, res) => {
  try {
    const users = await readData('users.json');
    
    const leaderboard = users
      .filter(u => u.points > 0)
      .sort((a, b) => b.points - a.points)
      .slice(0, 10)
      .map((user, index) => ({
        rank: index + 1,
        username: user.username,
        points: user.points,
        role: user.role
      }));

    res.json({
      success: true,
      leaderboard
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: error.message
    });
  }
});

// Get user's reports
router.get('/my-reports', authenticateToken, async (req, res) => {
  try {
    const reports = await readData('cleanup_reports.json');
    const userReports = reports.filter(r => r.reporterId === req.user.id);

    res.json({
      success: true,
      reports: userReports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your reports',
      error: error.message
    });
  }
});

module.exports = router;