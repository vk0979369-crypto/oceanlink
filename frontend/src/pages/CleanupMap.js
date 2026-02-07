import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { MapPin, Plus, CheckCircle, AlertTriangle, Trash2, Award } from 'lucide-react';
import L from 'leaflet';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons for different report statuses
const reportedIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const cleanedIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const MapClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng);
    }
  });
  return null;
};

const CleanupMap = () => {
  const { user, updateUserPoints } = useAuth();
  const [reports, setReports] = useState([]);
  const [showReportForm, setShowReportForm] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [newReport, setNewReport] = useState({
    description: '',
    severity: 'medium'
  });
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get('/api/cleanup/reports');
      setReports(response.data.reports);
    } catch (error) {
      toast.error('Failed to fetch cleanup reports');
    } finally {
      setLoading(false);
    }
  };

  const handleMapClick = (latlng) => {
    setSelectedLocation(latlng);
    setShowReportForm(true);
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    
    if (!selectedLocation) {
      toast.error('Please select a location on the map');
      return;
    }

    try {
      const response = await axios.post('/api/cleanup/report', {
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lng,
        description: newReport.description,
        severity: newReport.severity
      });

      toast.success(response.data.message);
      updateUserPoints(user.points + 10);
      
      setReports([response.data.report, ...reports]);
      setShowReportForm(false);
      setSelectedLocation(null);
      setNewReport({ description: '', severity: 'medium' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit report');
    }
  };

  const handleMarkCleaned = async (reportId) => {
    try {
      const response = await axios.post(`/api/cleanup/mark-cleaned/${reportId}`, {
        notes: 'Marked as cleaned from map interface'
      });

      toast.success(response.data.message);
      fetchReports(); // Refresh reports
      setSelectedReport(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark as cleaned');
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'low': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'high': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getSeverityLabel = (severity) => {
    switch (severity) {
      case 'low': return 'Low';
      case 'medium': return 'Medium';
      case 'high': return 'High';
      default: return 'Unknown';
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
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '1rem' 
        }}>
          <h1 style={{ color: '#1f2937' }}>Ocean Cleanup Map</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={20} style={{ color: '#f59e0b' }} />
              <span style={{ color: '#1f2937', fontWeight: '600' }}>
                {user.points} points
              </span>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '1rem', padding: '1rem', background: '#e0f2fe', borderRadius: '8px' }}>
          <p style={{ margin: 0, color: '#0369a1' }}>
            <MapPin size={16} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
            Click anywhere on the map to report ocean garbage locations. Earn 10 points for each report!
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', height: '600px' }}>
          {/* Map */}
          <div style={{ flex: 2, borderRadius: '12px', overflow: 'hidden' }}>
            <MapContainer
              center={[40.7128, -74.0060]} // New York coordinates as default
              zoom={10}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              
              <MapClickHandler onMapClick={handleMapClick} />
              
              {/* Render report markers */}
              {reports.map((report) => (
                <Marker
                  key={report.id}
                  position={[report.latitude, report.longitude]}
                  icon={report.status === 'cleaned' ? cleanedIcon : reportedIcon}
                >
                  <Popup>
                    <div style={{ minWidth: '200px' }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>
                        Garbage Report
                      </h4>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>
                        <strong>Reporter:</strong> {report.reporterName}
                      </p>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>
                        <strong>Severity:</strong>{' '}
                        <span style={{ 
                          color: getSeverityColor(report.severity),
                          fontWeight: '600'
                        }}>
                          {getSeverityLabel(report.severity)}
                        </span>
                      </p>
                      {report.description && (
                        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>
                          <strong>Description:</strong> {report.description}
                        </p>
                      )}
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>
                        <strong>Status:</strong>{' '}
                        <span style={{
                          color: report.status === 'cleaned' ? '#10b981' : '#f59e0b',
                          fontWeight: '600'
                        }}>
                          {report.status === 'cleaned' ? 'Cleaned' : 'Reported'}
                        </span>
                      </p>
                      <p style={{ margin: '0 0 1rem 0', fontSize: '0.75rem', color: '#6b7280' }}>
                        Reported: {new Date(report.createdAt).toLocaleDateString()}
                      </p>
                      
                      {user.role === 'official' && report.status === 'reported' && (
                        <button
                          onClick={() => handleMarkCleaned(report.id)}
                          style={{
                            background: '#10b981',
                            color: 'white',
                            border: 'none',
                            padding: '0.5rem 1rem',
                            borderRadius: '6px',
                            fontSize: '0.875rem',
                            cursor: 'pointer',
                            width: '100%'
                          }}
                        >
                          <CheckCircle size={16} style={{ marginRight: '0.5rem' }} />
                          Mark as Cleaned
                        </button>
                      )}
                    </div>
                  </Popup>
                </Marker>
              ))}
              
              {/* Show selected location for new report */}
              {selectedLocation && (
                <Marker position={[selectedLocation.lat, selectedLocation.lng]}>
                  <Popup>
                    <div>
                      <h4>New Report Location</h4>
                      <p>Lat: {selectedLocation.lat.toFixed(6)}</p>
                      <p>Lng: {selectedLocation.lng.toFixed(6)}</p>
                    </div>
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>

          {/* Sidebar */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Legend */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Map Legend</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ 
                    width: '12px', 
                    height: '12px', 
                    background: '#ef4444', 
                    borderRadius: '50%' 
                  }}></div>
                  <span style={{ fontSize: '0.875rem' }}>Reported Garbage</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ 
                    width: '12px', 
                    height: '12px', 
                    background: '#10b981', 
                    borderRadius: '50%' 
                  }}></div>
                  <span style={{ fontSize: '0.875rem' }}>Cleaned Up</span>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Cleanup Stats</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Total Reports:</span>
                  <span style={{ fontWeight: '600', color: '#1f2937' }}>{reports.length}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Cleaned:</span>
                  <span style={{ fontWeight: '600', color: '#10b981' }}>
                    {reports.filter(r => r.status === 'cleaned').length}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Pending:</span>
                  <span style={{ fontWeight: '600', color: '#f59e0b' }}>
                    {reports.filter(r => r.status === 'reported').length}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Your Points:</span>
                  <span style={{ fontWeight: '600', color: '#3b82f6' }}>{user.points}</span>
                </div>
              </div>
            </div>

            {/* Recent Reports */}
            <div className="card" style={{ flex: 1, overflow: 'hidden' }}>
              <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Recent Reports</h3>
              <div style={{ 
                maxHeight: '300px', 
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem'
              }}>
                {reports.slice(0, 10).map((report) => (
                  <div key={report.id} style={{
                    padding: '0.75rem',
                    background: '#f9fafb',
                    borderRadius: '8px',
                    fontSize: '0.875rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: '600', color: '#1f2937' }}>
                        {report.reporterName}
                      </span>
                      <span style={{
                        color: report.status === 'cleaned' ? '#10b981' : '#f59e0b',
                        fontSize: '0.75rem'
                      }}>
                        {report.status === 'cleaned' ? 'Cleaned' : 'Pending'}
                      </span>
                    </div>
                    <p style={{ margin: 0, color: '#6b7280', fontSize: '0.75rem' }}>
                      {report.description || 'No description provided'}
                    </p>
                    <p style={{ margin: '0.25rem 0 0 0', color: '#9ca3af', fontSize: '0.75rem' }}>
                      {new Date(report.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Report Form Modal */}
        {showReportForm && selectedLocation && (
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
                <Trash2 size={24} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                Report Garbage Location
              </h3>
              
              <div style={{ marginBottom: '1rem', padding: '0.75rem', background: '#f3f4f6', borderRadius: '8px' }}>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                  <strong>Location:</strong><br />
                  Lat: {selectedLocation.lat.toFixed(6)}<br />
                  Lng: {selectedLocation.lng.toFixed(6)}
                </p>
              </div>

              <form onSubmit={handleSubmitReport}>
                <div className="form-group">
                  <label>Severity Level</label>
                  <select
                    className="form-control"
                    value={newReport.severity}
                    onChange={(e) => setNewReport({...newReport, severity: e.target.value})}
                  >
                    <option value="low">Low - Minor debris</option>
                    <option value="medium">Medium - Moderate pollution</option>
                    <option value="high">High - Severe contamination</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Description (optional)</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={newReport.description}
                    onChange={(e) => setNewReport({...newReport, description: e.target.value})}
                    placeholder="Describe the type and amount of garbage..."
                  />
                </div>

                <div style={{ 
                  marginBottom: '1rem', 
                  padding: '0.75rem', 
                  background: '#dcfce7', 
                  borderRadius: '8px',
                  color: '#166534',
                  fontSize: '0.875rem'
                }}>
                  <Award size={16} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                  You'll earn 10 points for this report!
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    Submit Report
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowReportForm(false);
                      setSelectedLocation(null);
                      setNewReport({ description: '', severity: 'medium' });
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

export default CleanupMap;