const express = require('express');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Fish database for chatbot responses
const fishDatabase = {
  salmon: {
    demand: 'High',
    averagePrice: '$15-25/kg',
    locations: ['North Atlantic', 'Pacific Northwest', 'Norwegian Sea'],
    sustainable: true,
    legal: true,
    methods: ['Line fishing', 'Sustainable net fishing'],
    season: 'May-September'
  },
  tuna: {
    demand: 'Very High',
    averagePrice: '$30-50/kg',
    locations: ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean'],
    sustainable: false,
    legal: true,
    methods: ['Pole and line fishing only'],
    season: 'Year-round',
    warning: 'Overfished species - use sustainable methods only'
  },
  bluefin_tuna: {
    demand: 'Extremely High',
    averagePrice: '$100-200/kg',
    locations: ['Atlantic Ocean', 'Pacific Ocean'],
    sustainable: false,
    legal: false,
    methods: [],
    season: 'Restricted',
    warning: 'ENDANGERED SPECIES - FISHING PROHIBITED'
  },
  cod: {
    demand: 'Medium',
    averagePrice: '$12-18/kg',
    locations: ['North Atlantic', 'Barents Sea'],
    sustainable: true,
    legal: true,
    methods: ['Hook and line', 'Small nets'],
    season: 'October-March'
  },
  mackerel: {
    demand: 'Medium',
    averagePrice: '$8-12/kg',
    locations: ['Atlantic Ocean', 'Pacific Ocean'],
    sustainable: true,
    legal: true,
    methods: ['Purse seine', 'Line fishing'],
    season: 'April-October'
  }
};

// Chatbot endpoint
router.post('/ask', authenticateToken, authorizeRole(['fisher']), async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({
        success: false,
        message: 'Question is required'
      });
    }

    const lowerQuestion = question.toLowerCase();
    let response = '';

    // Check if asking about specific fish
    const fishName = Object.keys(fishDatabase).find(fish => 
      lowerQuestion.includes(fish.replace('_', ' '))
    );

    if (fishName) {
      const fish = fishDatabase[fishName];
      response = `**${fishName.replace('_', ' ').toUpperCase()} Information:**\n\n`;
      response += `🎯 **Demand:** ${fish.demand}\n`;
      response += `💰 **Average Price:** ${fish.averagePrice}\n`;
      response += `📍 **Rich Locations:** ${fish.locations.join(', ')}\n`;
      response += `🌱 **Sustainable:** ${fish.sustainable ? 'Yes' : 'No'}\n`;
      response += `⚖️ **Legal Status:** ${fish.legal ? 'Legal' : 'ILLEGAL'}\n`;
      
      if (fish.methods.length > 0) {
        response += `🎣 **Sustainable Methods:** ${fish.methods.join(', ')}\n`;
      }
      
      response += `📅 **Best Season:** ${fish.season}\n`;
      
      if (fish.warning) {
        response += `\n⚠️ **WARNING:** ${fish.warning}`;
      }
    } else if (lowerQuestion.includes('price') || lowerQuestion.includes('demand')) {
      response = `**Current Market Trends:**\n\n`;
      response += `🔥 **High Demand:** Salmon, Tuna\n`;
      response += `📈 **Rising Prices:** Sustainable caught fish\n`;
      response += `💡 **Tip:** Focus on sustainable fishing methods for better prices!`;
    } else if (lowerQuestion.includes('location') || lowerQuestion.includes('where')) {
      response = `**Fish-Rich Locations:**\n\n`;
      response += `🌊 **North Atlantic:** Salmon, Cod\n`;
      response += `🌊 **Pacific Ocean:** Tuna, Mackerel\n`;
      response += `🌊 **Norwegian Sea:** Salmon, Herring\n`;
      response += `💡 **Tip:** Check local regulations before fishing!`;
    } else if (lowerQuestion.includes('sustainable') || lowerQuestion.includes('method')) {
      response = `**Sustainable Fishing Methods:**\n\n`;
      response += `🎣 **Line Fishing:** Low environmental impact\n`;
      response += `🕸️ **Selective Nets:** Avoid bycatch\n`;
      response += `⏰ **Seasonal Fishing:** Respect breeding seasons\n`;
      response += `📏 **Size Limits:** Follow minimum size regulations\n`;
      response += `💡 **Remember:** Sustainable fishing ensures future catches!`;
    } else if (lowerQuestion.includes('illegal') || lowerQuestion.includes('endangered')) {
      response = `**Protected & Illegal Species:**\n\n`;
      response += `🚫 **Bluefin Tuna:** Endangered - Fishing prohibited\n`;
      response += `⚠️ **Shark Species:** Many protected - Check regulations\n`;
      response += `🐢 **Sea Turtles:** Fully protected\n`;
      response += `💡 **Always verify:** Check local fishing regulations before catching!`;
    } else {
      response = `**How can I help you today?**\n\n`;
      response += `I can provide information about:\n`;
      response += `🐟 **Fish species** (demand, prices, locations)\n`;
      response += `🎣 **Sustainable fishing methods**\n`;
      response += `📍 **Fish-rich locations**\n`;
      response += `⚖️ **Legal status and regulations**\n`;
      response += `💰 **Market prices and demand**\n\n`;
      response += `Try asking: "Tell me about salmon" or "What are sustainable fishing methods?"`;
    }

    res.json({
      success: true,
      response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Chatbot error',
      error: error.message
    });
  }
});

module.exports = router;