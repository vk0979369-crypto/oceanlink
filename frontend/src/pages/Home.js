import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Fish, Users, MessageCircle, MapPin, BookOpen, Waves } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  return (
    <div style={{ paddingTop: '80px', minHeight: '100vh' }}>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
        color: 'white',
        padding: '4rem 0',
        textAlign: 'center'
      }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
            <Waves size={80} />
          </div>
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 'bold' }}>
            SDG 14: Life Below Water
          </h1>
          <p style={{ fontSize: '1.25rem', marginBottom: '2rem', opacity: 0.9 }}>
            Conserve and sustainably use the oceans, seas and marine resources for sustainable development
          </p>
          {!user ? (
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary" style={{
                background: 'white',
                color: '#0284c7',
                fontSize: '1.1rem',
                padding: '1rem 2rem'
              }}>
                Get Started
              </Link>
              <Link to="/guidelines" className="btn btn-secondary" style={{
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontSize: '1.1rem',
                padding: '1rem 2rem'
              }}>
                Learn More
              </Link>
            </div>
          ) : (
            <Link to="/dashboard" className="btn btn-primary" style={{
              background: 'white',
              color: '#0284c7',
              fontSize: '1.1rem',
              padding: '1rem 2rem'
            }}>
              Go to Dashboard
            </Link>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '4rem 0', background: 'white' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '2.5rem', color: '#1f2937' }}>
            Platform Features
          </h2>
          <div className="grid grid-3">
            <div className="card text-center">
              <Fish size={48} style={{ color: '#3b82f6', margin: '0 auto 1rem' }} />
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Fish Marketplace</h3>
              <p style={{ color: '#6b7280' }}>
                Connect fishers with buyers in a sustainable marketplace with ratings and reviews.
              </p>
            </div>
            <div className="card text-center">
              <MessageCircle size={48} style={{ color: '#10b981', margin: '0 auto 1rem' }} />
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>AI Fish Assistant</h3>
              <p style={{ color: '#6b7280' }}>
                Get real-time information about fish demand, prices, sustainable methods, and regulations.
              </p>
            </div>
            <div className="card text-center">
              <MapPin size={48} style={{ color: '#f59e0b', margin: '0 auto 1rem' }} />
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Cleanup Reporting</h3>
              <p style={{ color: '#6b7280' }}>
                Report ocean garbage locations and earn points for contributing to cleanup efforts.
              </p>
            </div>
            <div className="card text-center">
              <Users size={48} style={{ color: '#8b5cf6', margin: '0 auto 1rem' }} />
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Multi-Role Access</h3>
              <p style={{ color: '#6b7280' }}>
                Tailored dashboards for fishers, buyers, and government/NGO officials.
              </p>
            </div>
            <div className="card text-center">
              <BookOpen size={48} style={{ color: '#ef4444', margin: '0 auto 1rem' }} />
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>SDG Guidelines</h3>
              <p style={{ color: '#6b7280' }}>
                Access comprehensive information about sustainable ocean practices and solutions.
              </p>
            </div>
            <div className="card text-center">
              <Waves size={48} style={{ color: '#06b6d4', margin: '0 auto 1rem' }} />
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Ocean Conservation</h3>
              <p style={{ color: '#6b7280' }}>
                Contribute to ocean conservation efforts through community-driven initiatives.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section style={{
        background: 'linear-gradient(135deg, #1f2937 0%, #374151 100%)',
        color: 'white',
        padding: '4rem 0'
      }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '2.5rem' }}>
            Ocean Crisis by Numbers
          </h2>
          <div className="grid grid-3">
            <div className="text-center">
              <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#ef4444', marginBottom: '0.5rem' }}>
                8M
              </div>
              <p>Tons of plastic enter oceans annually</p>
            </div>
            <div className="text-center">
              <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '0.5rem' }}>
                35%
              </div>
              <p>Of global fish stocks are overfished</p>
            </div>
            <div className="text-center">
              <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#10b981', marginBottom: '0.5rem' }}>
                71%
              </div>
              <p>Of Earth's surface is covered by oceans</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section style={{ padding: '4rem 0', background: 'white', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ marginBottom: '1rem', fontSize: '2.5rem', color: '#1f2937' }}>
            Join the Ocean Conservation Movement
          </h2>
          <p style={{ fontSize: '1.25rem', marginBottom: '2rem', color: '#6b7280' }}>
            Every action counts in protecting our oceans for future generations
          </p>
          {!user && (
            <Link to="/register" className="btn btn-primary" style={{
              fontSize: '1.1rem',
              padding: '1rem 2rem'
            }}>
              Start Making a Difference
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;