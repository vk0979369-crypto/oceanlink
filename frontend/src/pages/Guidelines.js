import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BookOpen, 
  Target, 
  AlertTriangle, 
  Lightbulb, 
  Users, 
  Fish, 
  Building, 
  Shield,
  Waves,
  Recycle,
  Thermometer,
  Home
} from 'lucide-react';

const Guidelines = () => {
  const [guidelines, setGuidelines] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchGuidelines();
  }, []);

  const fetchGuidelines = async () => {
    try {
      const response = await axios.get('/api/fish/sdg-guidelines');
      setGuidelines(response.data.guidelines);
    } catch (error) {
      console.error('Failed to fetch guidelines:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BookOpen },
    { id: 'threats', label: 'Threats & Solutions', icon: AlertTriangle },
    { id: 'actions', label: 'Take Action', icon: Lightbulb }
  ];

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
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <Waves size={64} style={{ color: '#0ea5e9' }} />
          </div>
          <h1 style={{ color: '#1f2937', marginBottom: '1rem', fontSize: '2.5rem' }}>
            SDG 14: Life Below Water
          </h1>
          <p style={{ color: '#6b7280', fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto' }}>
            Conserve and sustainably use the oceans, seas and marine resources for sustainable development
          </p>
        </div>

        {/* Navigation Tabs */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          marginBottom: '2rem',
          borderBottom: '1px solid #e5e7eb'
        }}>
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '1rem 2rem',
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === tab.id ? '3px solid #3b82f6' : '3px solid transparent',
                  color: activeTab === tab.id ? '#3b82f6' : '#6b7280',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
              >
                <IconComponent size={20} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {activeTab === 'overview' && guidelines && (
          <div>
            <div className="card mb-4">
              <h2 style={{ color: '#1f2937', marginBottom: '1rem', display: 'flex', alignItems: 'center' }}>
                <Target size={24} style={{ marginRight: '0.5rem', color: '#3b82f6' }} />
                {guidelines.overview.title}
              </h2>
              <p style={{ color: '#6b7280', fontSize: '1.1rem', marginBottom: '2rem' }}>
                {guidelines.overview.description}
              </p>
              
              <h3 style={{ color: '#1f2937', marginBottom: '1rem' }}>Key Targets by 2030:</h3>
              <div className="grid grid-2">
                {guidelines.overview.targets.map((target, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '1rem',
                    background: '#f0f9ff',
                    borderRadius: '8px',
                    marginBottom: '0.5rem'
                  }}>
                    <div style={{
                      width: '8px',
                      height: '8px',
                      background: '#3b82f6',
                      borderRadius: '50%',
                      marginRight: '1rem',
                      flexShrink: 0
                    }}></div>
                    <span style={{ color: '#1f2937' }}>{target}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ocean Facts */}
            <div className="card">
              <h3 style={{ color: '#1f2937', marginBottom: '1.5rem' }}>Ocean Facts</h3>
              <div className="grid grid-3">
                <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                  <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#0ea5e9', marginBottom: '0.5rem' }}>
                    71%
                  </div>
                  <p style={{ color: '#6b7280' }}>of Earth's surface covered by oceans</p>
                </div>
                <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                  <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#10b981', marginBottom: '0.5rem' }}>
                    3B+
                  </div>
                  <p style={{ color: '#6b7280' }}>people depend on oceans for livelihood</p>
                </div>
                <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                  <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '0.5rem' }}>
                    50%
                  </div>
                  <p style={{ color: '#6b7280' }}>of oxygen comes from oceans</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'threats' && guidelines && (
          <div>
            {guidelines.threats.map((threat, index) => (
              <div key={index} className="card mb-4">
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                  <AlertTriangle size={24} style={{ marginRight: '0.5rem', color: '#ef4444' }} />
                  <h3 style={{ color: '#1f2937', margin: 0 }}>{threat.name}</h3>
                </div>
                
                <p style={{ color: '#6b7280', marginBottom: '1.5rem', fontSize: '1.1rem' }}>
                  {threat.description}
                </p>

                <h4 style={{ color: '#1f2937', marginBottom: '1rem', display: 'flex', alignItems: 'center' }}>
                  <Lightbulb size={20} style={{ marginRight: '0.5rem', color: '#10b981' }} />
                  Solutions:
                </h4>
                
                <div className="grid grid-2">
                  {threat.solutions.map((solution, sIndex) => (
                    <div key={sIndex} style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.75rem',
                      background: '#f0fdf4',
                      borderRadius: '8px',
                      marginBottom: '0.5rem'
                    }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        background: '#10b981',
                        borderRadius: '50%',
                        marginRight: '0.75rem',
                        flexShrink: 0
                      }}></div>
                      <span style={{ color: '#1f2937', fontSize: '0.9rem' }}>{solution}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'actions' && guidelines && (
          <div>
            <div className="grid grid-2">
              {/* Individuals */}
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                  <Users size={24} style={{ marginRight: '0.5rem', color: '#3b82f6' }} />
                  <h3 style={{ color: '#1f2937', margin: 0 }}>Individuals</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {guidelines.actions.individuals.map((action, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.75rem',
                      background: '#eff6ff',
                      borderRadius: '8px'
                    }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        background: '#3b82f6',
                        borderRadius: '50%',
                        marginRight: '0.75rem',
                        flexShrink: 0
                      }}></div>
                      <span style={{ color: '#1f2937', fontSize: '0.9rem' }}>{action}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fishers */}
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                  <Fish size={24} style={{ marginRight: '0.5rem', color: '#10b981' }} />
                  <h3 style={{ color: '#1f2937', margin: 0 }}>Fishers</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {guidelines.actions.fishers.map((action, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.75rem',
                      background: '#f0fdf4',
                      borderRadius: '8px'
                    }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        background: '#10b981',
                        borderRadius: '50%',
                        marginRight: '0.75rem',
                        flexShrink: 0
                      }}></div>
                      <span style={{ color: '#1f2937', fontSize: '0.9rem' }}>{action}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Businesses */}
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                  <Building size={24} style={{ marginRight: '0.5rem', color: '#f59e0b' }} />
                  <h3 style={{ color: '#1f2937', margin: 0 }}>Businesses</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {guidelines.actions.businesses.map((action, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.75rem',
                      background: '#fffbeb',
                      borderRadius: '8px'
                    }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        background: '#f59e0b',
                        borderRadius: '50%',
                        marginRight: '0.75rem',
                        flexShrink: 0
                      }}></div>
                      <span style={{ color: '#1f2937', fontSize: '0.9rem' }}>{action}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Governments */}
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                  <Shield size={24} style={{ marginRight: '0.5rem', color: '#8b5cf6' }} />
                  <h3 style={{ color: '#1f2937', margin: 0 }}>Governments</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {guidelines.actions.governments.map((action, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.75rem',
                      background: '#faf5ff',
                      borderRadius: '8px'
                    }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        background: '#8b5cf6',
                        borderRadius: '50%',
                        marginRight: '0.75rem',
                        flexShrink: 0
                      }}></div>
                      <span style={{ color: '#1f2937', fontSize: '0.9rem' }}>{action}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Call to Action */}
            <div className="card" style={{
              background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
              color: 'white',
              textAlign: 'center',
              marginTop: '2rem'
            }}>
              <h3 style={{ color: 'white', marginBottom: '1rem' }}>Ready to Make a Difference?</h3>
              <p style={{ marginBottom: '2rem', opacity: 0.9 }}>
                Join our platform to contribute to ocean conservation through sustainable fishing practices, 
                cleanup reporting, and community engagement.
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <a href="/register" className="btn" style={{
                  background: 'white',
                  color: '#0284c7',
                  textDecoration: 'none',
                  padding: '0.75rem 1.5rem'
                }}>
                  Join the Community
                </a>
                <a href="/marketplace" className="btn" style={{
                  background: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  textDecoration: 'none',
                  padding: '0.75rem 1.5rem'
                }}>
                  Explore Marketplace
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Guidelines;