import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import { LogIn, Mail, Lock } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        toast.success('Login successful!');
        navigate('/dashboard');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ paddingTop: '100px', minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <div className="container">
        <div style={{ maxWidth: '400px', margin: '0 auto' }}>
          <div className="card">
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <LogIn size={48} style={{ color: '#3b82f6', marginBottom: '1rem' }} />
              <h2 style={{ marginBottom: '0.5rem', color: '#1f2937' }}>Welcome Back</h2>
              <p style={{ color: '#6b7280' }}>Sign in to your account</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="email">
                  <Mail size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter your email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">
                  <Lock size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className="form-control"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter your password"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: '100%', marginBottom: '1rem' }}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div style={{ textAlign: 'center' }}>
              <p style={{ color: '#6b7280' }}>
                Don't have an account?{' '}
                <Link to="/register" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                  Sign up here
                </Link>
              </p>
            </div>

            {/* Demo Accounts */}
            <div style={{ 
              marginTop: '2rem', 
              padding: '1rem', 
              background: '#f9fafb', 
              borderRadius: '8px',
              fontSize: '0.875rem'
            }}>
              <h4 style={{ marginBottom: '0.5rem', color: '#374151' }}>Demo Accounts:</h4>
              <div style={{ color: '#6b7280' }}>
                <p><strong>Fisher:</strong> fisher@demo.com / password</p>
                <p><strong>Buyer:</strong> buyer@demo.com / password</p>
                <p><strong>Official:</strong> official@demo.com / password</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;