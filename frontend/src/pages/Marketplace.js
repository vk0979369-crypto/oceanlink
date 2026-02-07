import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  Fish, 
  Plus, 
  ShoppingCart, 
  Star, 
  MapPin, 
  DollarSign,
  User,
  Package,
  MessageSquare
} from 'lucide-react';

const Marketplace = () => {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedListing, setSelectedListing] = useState(null);
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [newListing, setNewListing] = useState({
    fishType: '',
    quantity: '',
    price: '',
    location: '',
    description: ''
  });
  const [purchaseQuantity, setPurchaseQuantity] = useState('');
  const [rating, setRating] = useState({
    rating: 5,
    review: ''
  });

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const response = await axios.get('/api/marketplace/listings');
      setListings(response.data.listings);
    } catch (error) {
      toast.error('Failed to fetch listings');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/marketplace/listings', newListing);
      toast.success('Listing created successfully!');
      setListings([response.data.listing, ...listings]);
      setNewListing({
        fishType: '',
        quantity: '',
        price: '',
        location: '',
        description: ''
      });
      setShowCreateForm(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create listing');
    }
  };

  const handlePurchase = async (listingId) => {
    try {
      const quantity = purchaseQuantity || selectedListing.quantity;
      const response = await axios.post(`/api/marketplace/purchase/${listingId}`, {
        quantity: parseFloat(quantity)
      });
      
      toast.success('Purchase completed successfully!');
      fetchListings(); // Refresh listings
      setSelectedListing(null);
      setPurchaseQuantity('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Purchase failed');
    }
  };

  const handleRating = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/marketplace/rate/${selectedListing.id}`, rating);
      toast.success('Rating submitted successfully!');
      fetchListings(); // Refresh to show new rating
      setShowRatingForm(false);
      setRating({ rating: 5, review: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit rating');
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        fill={i < rating ? '#fbbf24' : 'none'}
        color={i < rating ? '#fbbf24' : '#d1d5db'}
      />
    ));
  };

  if (loading) {
    return (
      <div style={{ paddingTop: '100px' }}>
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: '100px', minHeight: '100vh' }}>
      <div className="container">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '2rem' 
        }}>
          <h1 style={{ color: '#1f2937' }}>Fish Marketplace</h1>
          {user.role === 'fisher' && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn btn-primary"
            >
              <Plus size={20} style={{ marginRight: '0.5rem' }} />
              List Fish
            </button>
          )}
        </div>

        {/* Create Listing Form */}
        {showCreateForm && (
          <div className="card mb-4">
            <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Create New Listing</h3>
            <form onSubmit={handleCreateListing}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label>Fish Type</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newListing.fishType}
                    onChange={(e) => setNewListing({...newListing, fishType: e.target.value})}
                    required
                    placeholder="e.g., Salmon, Tuna, Cod"
                  />
                </div>
                <div className="form-group">
                  <label>Quantity (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-control"
                    value={newListing.quantity}
                    onChange={(e) => setNewListing({...newListing, quantity: e.target.value})}
                    required
                    placeholder="0.0"
                  />
                </div>
                <div className="form-group">
                  <label>Price per kg ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={newListing.price}
                    onChange={(e) => setNewListing({...newListing, price: e.target.value})}
                    required
                    placeholder="0.00"
                  />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newListing.location}
                    onChange={(e) => setNewListing({...newListing, location: e.target.value})}
                    required
                    placeholder="Fishing location"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Description (optional)</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={newListing.description}
                  onChange={(e) => setNewListing({...newListing, description: e.target.value})}
                  placeholder="Additional details about the fish..."
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btn-primary">
                  Create Listing
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Listings Grid */}
        {listings.length > 0 ? (
          <div className="grid grid-3">
            {listings.map((listing) => (
              <div key={listing.id} className="card">
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'flex-start',
                  marginBottom: '1rem' 
                }}>
                  <h3 style={{ color: '#1f2937', margin: 0 }}>{listing.fishType}</h3>
                  <span style={{
                    background: listing.status === 'available' ? '#dcfce7' : '#fef3c7',
                    color: listing.status === 'available' ? '#166534' : '#92400e',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    {listing.status}
                  </span>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <Package size={16} style={{ marginRight: '0.5rem', color: '#6b7280' }} />
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      {listing.quantity} kg available
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <DollarSign size={16} style={{ marginRight: '0.5rem', color: '#6b7280' }} />
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      ${listing.price}/kg
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <MapPin size={16} style={{ marginRight: '0.5rem', color: '#6b7280' }} />
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      {listing.location}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <User size={16} style={{ marginRight: '0.5rem', color: '#6b7280' }} />
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      {listing.sellerName}
                    </span>
                  </div>
                </div>

                {listing.description && (
                  <p style={{ 
                    fontSize: '0.875rem', 
                    color: '#6b7280', 
                    marginBottom: '1rem',
                    lineHeight: '1.4'
                  }}>
                    {listing.description}
                  </p>
                )}

                {/* Rating */}
                {listing.ratings && listing.ratings.length > 0 && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', marginRight: '0.5rem' }}>
                        {renderStars(Math.round(listing.averageRating))}
                      </div>
                      <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                        ({listing.ratings.length} review{listing.ratings.length !== 1 ? 's' : ''})
                      </span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                {listing.status === 'available' && listing.sellerId !== user.id && (
                  <button
                    onClick={() => setSelectedListing(listing)}
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                  >
                    <ShoppingCart size={16} style={{ marginRight: '0.5rem' }} />
                    Buy Now
                  </button>
                )}

                {listing.sellerId === user.id && (
                  <div style={{ 
                    background: '#f3f4f6', 
                    padding: '0.75rem', 
                    borderRadius: '8px',
                    textAlign: 'center',
                    fontSize: '0.875rem',
                    color: '#6b7280'
                  }}>
                    Your listing
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center">
            <Fish size={48} style={{ color: '#6b7280', margin: '0 auto 1rem' }} />
            <h3 style={{ color: '#1f2937', marginBottom: '0.5rem' }}>No listings available</h3>
            <p style={{ color: '#6b7280' }}>
              {user.role === 'fisher' 
                ? 'Be the first to list your catch!' 
                : 'Check back later for new fish listings.'}
            </p>
          </div>
        )}

        {/* Purchase Modal */}
        {selectedListing && !showRatingForm && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div className="card" style={{ maxWidth: '400px', margin: '1rem' }}>
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>
                Purchase {selectedListing.fishType}
              </h3>
              
              <div style={{ marginBottom: '1rem' }}>
                <p><strong>Seller:</strong> {selectedListing.sellerName}</p>
                <p><strong>Available:</strong> {selectedListing.quantity} kg</p>
                <p><strong>Price:</strong> ${selectedListing.price}/kg</p>
                <p><strong>Location:</strong> {selectedListing.location}</p>
              </div>

              <div className="form-group">
                <label>Quantity to purchase (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  max={selectedListing.quantity}
                  className="form-control"
                  value={purchaseQuantity}
                  onChange={(e) => setPurchaseQuantity(e.target.value)}
                  placeholder={`Max: ${selectedListing.quantity} kg`}
                />
                <small style={{ color: '#6b7280' }}>
                  Leave empty to purchase all available quantity
                </small>
              </div>

              <div style={{ marginBottom: '1rem', padding: '0.75rem', background: '#f3f4f6', borderRadius: '8px' }}>
                <strong>Total: ${((purchaseQuantity || selectedListing.quantity) * selectedListing.price).toFixed(2)}</strong>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  onClick={() => handlePurchase(selectedListing.id)}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  Confirm Purchase
                </button>
                <button
                  onClick={() => {
                    setSelectedListing(null);
                    setPurchaseQuantity('');
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>

              <button
                onClick={() => setShowRatingForm(true)}
                className="btn btn-warning"
                style={{ width: '100%', marginTop: '1rem' }}
              >
                <Star size={16} style={{ marginRight: '0.5rem' }} />
                Rate & Review
              </button>
            </div>
          </div>
        )}

        {/* Rating Modal */}
        {showRatingForm && selectedListing && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div className="card" style={{ maxWidth: '400px', margin: '1rem' }}>
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>
                Rate {selectedListing.fishType}
              </h3>
              
              <form onSubmit={handleRating}>
                <div className="form-group">
                  <label>Rating</label>
                  <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.5rem' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating({...rating, rating: star})}
                        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                        <Star
                          size={24}
                          fill={star <= rating.rating ? '#fbbf24' : 'none'}
                          color={star <= rating.rating ? '#fbbf24' : '#d1d5db'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Review (optional)</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={rating.review}
                    onChange={(e) => setRating({...rating, review: e.target.value})}
                    placeholder="Share your experience..."
                  />
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    Submit Rating
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRatingForm(false);
                      setRating({ rating: 5, review: '' });
                    }}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;