import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { 
  Fish, 
  MessageCircle, 
  MapPin, 
  ShoppingCart, 
  TrendingUp, 
  Users,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    listings: 0,
    purchases: 0,
    reports: 0,
    cleanedReports: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [listingsRes, purchasesRes, reportsRes] = await Promise.all([
        user.role === 'fisher' ? axios.get('/api/marketplace/my-listings') : Promise.resolve({ data: { listings: [] } }),
        axios.get('/api/marketplace/my-purchases'),
        axios.get('/api/cleanup/my-reports')
      ]);

      setStats({
        listings: listingsRes.data.listings?.length || 0,
        purchases: purchasesRes.data.purchases?.length || 0,
        reports: reportsRes.data.reports?.length || 0,
        cleanedReports: reportsRes.data.reports?.filter(r => r.status === 'cleaned').length || 0
      });

      // Combine recent activity
      const activity = [];
      
      if (purchasesRes.data.purchases) {
        purchasesRes.data.purchases.slice(0, 3).forEach(purchase => {
          activity.push({
            type: 'purchase',
            message: `Purchased ${purchase.quantity}kg of ${purchase.fishType}`,
            date: purchase.createdAt,
            icon: ShoppingCart,
            color: '#10b981'
          });
        });
      }

      if (reportsRes.data.reports) {
        reportsRes.data.reports.slice(0, 3).forEach(report => {
          activity.push({
            type: 'report',
            message: `Reported garbage at ${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`,
            date: report.createdAt,
            icon: MapPin,
            color: report.status === 'cleaned' ? '#10b981' : '#f59e0b'
          });
        });
      }

      if (user.role === 'fisher' && listingsRes.data.listings) {
        listingsRes.data.listings.slice(0, 3).forEach(listing => {
          activity.push({
            type: 'listing',
            message: `Listed ${listing.quantity}kg of ${listing.fishType}`,
            date: listing.createdAt,
            icon: Fish,
            color: '#3b82f6'
          });
        });
      }

      activity.sort((a, b) => new Date(b.date) - new Date(a.date));
      setRecentActivity(activity.slice(0, 5));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleSpecificContent = () => {
    switch (user.role) {
      case 'fisher':
        return (
          <>
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Fisher Tools</h3>
              <div className="grid grid-2">
                <Link to="/chatbot" className="btn btn-primary" style={{ textAlign: 'center' }}>
                  <MessageCircle size={20} style={{ marginRight: '0.5rem' }} />
                  Fish Assistant
                </Link>
                <Link to="/marketplace" className="btn btn-success" style={{ textAlign: 'center' }}>
                  <Fish size={20} style={{ marginRight: '0.5rem' }} />
                  Sell Fish
                </Link>
              </div>
            </div>
          </>
        );
      case 'buyer':
        return (
          <>
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Buyer Tools</h3>
              <div className="grid grid-2">
                <Link to="/marketplace" className="btn btn-primary" style={{ textAlign: 'center' }}>
                  <ShoppingCart size={20} style={{ marginRight: '0.5rem' }} />
                  Buy Fish
                </Link>
                <Link to="/cleanup" className="btn btn-warning" style={{ textAlign: 'center' }}>
                  <MapPin size={20} style={{ marginRight: '0.5rem' }} />
                  Report Cleanup
                </Link>
              </div>
            </div>
          </>
        );
      case 'official':
        return (
          <>
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Official Tools</h3>
              <div className="grid grid-2">
                <Link to="/cleanup" className="btn btn-primary" style={{ textAlign: 'center' }}>
                  <MapPin size={20} style={{ marginRight: '0.5rem' }} />
                  Manage Cleanups
                </Link>
                <Link to="/marketplace" className="btn btn-secondary" style={{ textAlign: 'center' }}>
                  <TrendingUp size={20} style={{ marginRight: '0.5rem' }} />
                  Monitor Market
                </Link>
              </div>
            </div>
          </>
        );
      default:
        return null;
    }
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
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ color: '#1f2937', marginBottom: '0.5rem' }}>
            Welcome back, {user.username}!
          </h1>
          <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
            Role: {user.role.charAt(0).toUpperCase() + user.role.slice(1)} | Points: {user.points}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-2 mb-4">
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                  TOTAL POINTS
                </h3>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                  {user.points}
                </p>
              </div>
              <TrendingUp size={40} style={{ color: '#10b981' }} />
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                  CLEANUP REPORTS
                </h3>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                  {stats.reports}
                </p>
                <small style={{ color: '#10b981' }}>
                  {stats.cleanedReports} cleaned
                </small>
              </div>
              <MapPin size={40} style={{ color: '#f59e0b' }} />
            </div>
          </div>

          {user.role === 'fisher' && (
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    FISH LISTINGS
                  </h3>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                    {stats.listings}
                  </p>
                </div>
                <Fish size={40} style={{ color: '#3b82f6' }} />
              </div>
            </div>
          )}

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                  PURCHASES
                </h3>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                  {stats.purchases}
                </p>
              </div>
              <ShoppingCart size={40} style={{ color: '#8b5cf6' }} />
            </div>
          </div>
        </div>

        <div className="grid grid-2">
          {/* Role-specific tools */}
          {getRoleSpecificContent()}

          {/* Recent Activity */}
          <div className="card">
            <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Recent Activity</h3>
            {recentActivity.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {recentActivity.map((activity, index) => {
                  const IconComponent = activity.icon;
                  return (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.75rem',
                      background: '#f9fafb',
                      borderRadius: '8px'
                    }}>
                      <IconComponent size={20} style={{ color: activity.color, marginRight: '0.75rem' }} />
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: '0.875rem', color: '#1f2937' }}>
                          {activity.message}
                        </p>
                        <small style={{ color: '#6b7280' }}>
                          {new Date(activity.date).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>
                No recent activity
              </p>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/cleanup" className="btn btn-warning" style={{ textAlign: 'center' }}>
                <MapPin size={18} style={{ marginRight: '0.5rem' }} />
                Report Ocean Garbage
              </Link>
              <Link to="/marketplace" className="btn btn-primary" style={{ textAlign: 'center' }}>
                <Fish size={18} style={{ marginRight: '0.5rem' }} />
                Browse Marketplace
              </Link>
              <Link to="/guidelines" className="btn btn-secondary" style={{ textAlign: 'center' }}>
                <Users size={18} style={{ marginRight: '0.5rem' }} />
                SDG Guidelines
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;