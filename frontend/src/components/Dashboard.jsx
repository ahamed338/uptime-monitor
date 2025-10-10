import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import axios from 'axios';
import MonitorCard from './MonitorCard';
import AddMonitorForm from './AddMonitorForm';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const { user, getAccessTokenSilently } = useAuth0();
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchMonitors();
  }, []);

  const fetchMonitors = async () => {
    try {
      setLoading(true);
      setError('');
      const token = await getAccessTokenSilently();
      
      const response = await axios.get('https://uptime-monitor-backend.ahamed338.workers.dev/api/monitors', {
        headers: { 
          Authorization: `Bearer ${user.sub}`,
          'Content-Type': 'application/json'
        }
      });
      
      setMonitors(response.data);
    } catch (error) {
      console.error('Error fetching monitors:', error);
      setError('Failed to load monitors. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const refreshMonitors = async () => {
    setRefreshing(true);
    await fetchMonitors();
    setRefreshing(false);
  };

  const handleAddMonitor = async (newMonitor) => {
    try {
      const token = await getAccessTokenSilently();
      
      await axios.post('https://uptime-monitor-backend.ahamed338.workers.dev/api/monitors', {
        ...newMonitor,
        userId: user.sub
      }, {
        headers: { 
          Authorization: `Bearer ${user.sub}`,
          'Content-Type': 'application/json'
        }
      });
      
      setShowAddForm(false);
      await fetchMonitors();
    } catch (error) {
      console.error('Error adding monitor:', error);
      setError('Failed to add monitor. Please try again.');
    }
  };

  const handleDeleteMonitor = async (monitorId) => {
    try {
      const token = await getAccessTokenSilently();
      
      await axios.delete(`https://uptime-monitor-backend.ahamed338.workers.dev/api/monitors/${monitorId}`, {
        headers: { 
          Authorization: `Bearer ${user.sub}`,
          'Content-Type': 'application/json'
        }
      });
      
      await fetchMonitors();
    } catch (error) {
      console.error('Error deleting monitor:', error);
      setError('Failed to delete monitor. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-500" />
          <p className="mt-2 text-gray-600">Loading your monitors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Website Monitors</h1>
              <p className="mt-1 text-sm text-gray-600">
                Monitor your websites for uptime and content changes
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              <button
                onClick={refreshMonitors}
                disabled={refreshing}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                onClick={() => setShowAddForm(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Monitor
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <AlertCircle className="w-5 h-5 text-red-400 mr-3" />
              <div className="text-sm text-red-700">
                {error}
                <button 
                  onClick={() => setError('')}
                  className="ml-2 underline hover:no-underline"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Monitor Form */}
        {showAddForm && (
          <AddMonitorForm
            onSave={handleAddMonitor}
            onCancel={() => setShowAddForm(false)}
          />
        )}

        {/* Monitors Grid */}
        {monitors.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {monitors.map((monitor) => (
              <MonitorCard
                key={monitor.id}
                monitor={monitor}
                onDelete={handleDeleteMonitor}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-12">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No monitors yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Start monitoring your first website to receive alerts when it goes down or content changes.
                </p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Monitor
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        {monitors.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Total Monitors</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">{monitors.length}</dd>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Up</dt>
                <dd className="mt-1 text-3xl font-semibold text-green-600">
                  {monitors.filter(m => m.status === 'up').length}
                </dd>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Down</dt>
                <dd className="mt-1 text-3xl font-semibold text-red-600">
                  {monitors.filter(m => m.status === 'down').length}
                </dd>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;