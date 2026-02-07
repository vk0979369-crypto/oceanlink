const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// SDG 14 guidelines and solutions
const sdgGuidelines = {
  overview: {
    title: "SDG 14: Life Below Water",
    description: "Conserve and sustainably use the oceans, seas and marine resources for sustainable development",
    targets: [
      "Reduce marine pollution",
      "Protect marine ecosystems",
      "Minimize ocean acidification",
      "Regulate fishing and end overfishing",
      "Conserve coastal and marine areas",
      "Prohibit harmful fisheries subsidies",
      "Increase economic benefits from sustainable use of marine resources"
    ]
  },
  threats: [
    {
      name: "Ocean Pollution",
      description: "8 million tons of plastic waste enter oceans annually",
      solutions: [
        "Reduce single-use plastics",
        "Improve waste management systems",
        "Support beach cleanup initiatives",
        "Choose sustainable packaging"
      ]
    },
    {
      name: "Overfishing",
      description: "35% of global fish stocks are overfished",
      solutions: [
        "Support sustainable fishing practices",
        "Choose certified sustainable seafood",
        "Implement fishing quotas",
        "Create marine protected areas"
      ]
    },
    {
      name: "Climate Change",
      description: "Rising temperatures and ocean acidification",
      solutions: [
        "Reduce carbon emissions",
        "Support renewable energy",
        "Protect coastal ecosystems",
        "Adapt fishing practices to climate change"
      ]
    },
    {
      name: "Habitat Destruction",
      description: "Coastal development and destructive fishing practices",
      solutions: [
        "Protect coral reefs and mangroves",
        "Sustainable coastal development",
        "Ban destructive fishing methods",
        "Restore damaged ecosystems"
      ]
    }
  ],
  actions: {
    individuals: [
      "Reduce plastic consumption",
      "Choose sustainable seafood",
      "Participate in beach cleanups",
      "Support ocean conservation organizations",
      "Educate others about marine conservation"
    ],
    fishers: [
      "Use selective fishing gear",
      "Follow fishing quotas and seasons",
      "Avoid fishing in protected areas",
      "Report illegal fishing activities",
      "Adopt sustainable fishing methods"
    ],
    businesses: [
      "Implement sustainable supply chains",
      "Reduce plastic packaging",
      "Support marine conservation projects",
      "Obtain sustainability certifications",
      "Invest in ocean-friendly technologies"
    ],
    governments: [
      "Establish marine protected areas",
      "Enforce fishing regulations",
      "Invest in waste management",
      "Support sustainable fishing communities",
      "Implement plastic reduction policies"
    ]
  }
};

// Get SDG 14 guidelines
router.get('/sdg-guidelines', authenticateToken, async (req, res) => {
  try {
    res.json({
      success: true,
      guidelines: sdgGuidelines
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch SDG guidelines',
      error: error.message
    });
  }
});

// Get fish sustainability info
router.get('/sustainability/:fishType', authenticateToken, async (req, res) => {
  try {
    const { fishType } = req.params;
    
    const sustainabilityData = {
      salmon: {
        status: "Sustainable (when farmed responsibly)",
        recommendations: "Choose wild-caught Alaskan salmon or responsibly farmed",
        certifications: ["ASC", "MSC"],
        concerns: "Some farming practices can harm wild populations"
      },
      tuna: {
        status: "Varies by species and method",
        recommendations: "Choose pole-and-line caught, avoid bluefin",
        certifications: ["MSC", "Dolphin Safe"],
        concerns: "Overfishing of some species, bycatch issues"
      },
      cod: {
        status: "Recovering but still vulnerable",
        recommendations: "Choose MSC certified, avoid North Sea cod",
        certifications: ["MSC"],
        concerns: "Historical overfishing, slow recovery"
      },
      mackerel: {
        status: "Generally sustainable",
        recommendations: "Good choice when locally sourced",
        certifications: ["MSC"],
        concerns: "Some regional stocks under pressure"
      }
    };

    const info = sustainabilityData[fishType.toLowerCase()] || {
      status: "Information not available",
      recommendations: "Check with local fisheries authorities",
      certifications: [],
      concerns: "Unknown sustainability status"
    };

    res.json({
      success: true,
      fishType,
      sustainability: info
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sustainability info',
      error: error.message
    });
  }
});

module.exports = router;