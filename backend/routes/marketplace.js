const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readData, writeData } = require('../utils/fileUtils');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Get all fish listings
router.get('/listings', authenticateToken, async (req, res) => {
  try {
    const listings = await readData('listings.json');
    const users = await readData('users.json');
    
    const listingsWithSeller = listings.map(listing => {
      const seller = users.find(u => u.id === listing.sellerId);
      return {
        ...listing,
        sellerName: seller ? seller.username : 'Unknown'
      };
    });

    res.json({
      success: true,
      listings: listingsWithSeller
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch listings',
      error: error.message
    });
  }
});

// Create new listing (fishers only)
router.post('/listings', authenticateToken, authorizeRole(['fisher']), async (req, res) => {
  try {
    const { fishType, quantity, price, location, description, image } = req.body;

    if (!fishType || !quantity || !price || !location) {
      return res.status(400).json({
        success: false,
        message: 'Fish type, quantity, price, and location are required'
      });
    }

    const listings = await readData('listings.json');
    const newListing = {
      id: uuidv4(),
      sellerId: req.user.id,
      fishType,
      quantity: parseFloat(quantity),
      price: parseFloat(price),
      location,
      description: description || '',
      image: image || '',
      status: 'available',
      createdAt: new Date().toISOString(),
      ratings: [],
      averageRating: 0
    };

    listings.push(newListing);
    await writeData('listings.json', listings);

    res.status(201).json({
      success: true,
      message: 'Listing created successfully',
      listing: newListing
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create listing',
      error: error.message
    });
  }
});

// Purchase fish
router.post('/purchase/:listingId', authenticateToken, authorizeRole(['buyer', 'fisher']), async (req, res) => {
  try {
    const { listingId } = req.params;
    const { quantity } = req.body;

    const listings = await readData('listings.json');
    const purchases = await readData('purchases.json');
    
    const listing = listings.find(l => l.id === listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    if (listing.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'Listing not available'
      });
    }

    const purchaseQuantity = parseFloat(quantity) || listing.quantity;
    if (purchaseQuantity > listing.quantity) {
      return res.status(400).json({
        success: false,
        message: 'Not enough quantity available'
      });
    }

    const purchase = {
      id: uuidv4(),
      listingId,
      buyerId: req.user.id,
      sellerId: listing.sellerId,
      fishType: listing.fishType,
      quantity: purchaseQuantity,
      price: listing.price,
      totalAmount: purchaseQuantity * listing.price,
      status: 'completed',
      createdAt: new Date().toISOString()
    };

    purchases.push(purchase);
    
    // Update listing quantity
    listing.quantity -= purchaseQuantity;
    if (listing.quantity <= 0) {
      listing.status = 'sold';
    }

    await writeData('purchases.json', purchases);
    await writeData('listings.json', listings);

    res.json({
      success: true,
      message: 'Purchase completed successfully',
      purchase
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Purchase failed',
      error: error.message
    });
  }
});

// Rate and review
router.post('/rate/:listingId', authenticateToken, async (req, res) => {
  try {
    const { listingId } = req.params;
    const { rating, review } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const listings = await readData('listings.json');
    const purchases = await readData('purchases.json');
    
    const listing = listings.find(l => l.id === listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user has purchased from this listing
    const hasPurchased = purchases.some(p => 
      p.listingId === listingId && p.buyerId === req.user.id
    );

    if (!hasPurchased) {
      return res.status(403).json({
        success: false,
        message: 'You can only rate listings you have purchased from'
      });
    }

    // Check if already rated
    const existingRating = listing.ratings.find(r => r.userId === req.user.id);
    if (existingRating) {
      return res.status(400).json({
        success: false,
        message: 'You have already rated this listing'
      });
    }

    const newRating = {
      userId: req.user.id,
      username: req.user.username,
      rating: parseInt(rating),
      review: review || '',
      createdAt: new Date().toISOString()
    };

    listing.ratings.push(newRating);
    
    // Calculate average rating
    const totalRating = listing.ratings.reduce((sum, r) => sum + r.rating, 0);
    listing.averageRating = totalRating / listing.ratings.length;

    await writeData('listings.json', listings);

    res.json({
      success: true,
      message: 'Rating submitted successfully',
      rating: newRating,
      averageRating: listing.averageRating
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to submit rating',
      error: error.message
    });
  }
});

// Get user's listings
router.get('/my-listings', authenticateToken, authorizeRole(['fisher']), async (req, res) => {
  try {
    const listings = await readData('listings.json');
    const userListings = listings.filter(l => l.sellerId === req.user.id);

    res.json({
      success: true,
      listings: userListings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your listings',
      error: error.message
    });
  }
});

// Get user's purchases
router.get('/my-purchases', authenticateToken, async (req, res) => {
  try {
    const purchases = await readData('purchases.json');
    const userPurchases = purchases.filter(p => p.buyerId === req.user.id);

    res.json({
      success: true,
      purchases: userPurchases
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your purchases',
      error: error.message
    });
  }
});

module.exports = router;