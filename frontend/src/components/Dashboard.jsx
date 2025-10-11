import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import axios from 'axios';
import MonitorCard from './MonitorCard';
import AddMonitorForm from './AddMonitorForm';
import NotificationSettings from './NotificationSettings';
import { Plus, RefreshCw, AlertCircle, Settings } from 'lucide-react';

const Dashboard = () => {
  const { user, getAccessTokenSilently } = useAuth0();
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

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
                onClick={() => setShowSettings(true)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Settings className="w-4 h-4 mr-2" />
                Notifications
              </button>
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

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Monitors Section - 3/4 width */}
          <div className="lg:col-span-3">
            {/* Add Monitor Form */}
            {showAddForm && (
              <AddMonitorForm
                onSave={handleAddMonitor}
                onCancel={() => setShowAddForm(false)}
              />
            )}

            {/* Monitors Grid */}
            {monitors.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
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

          {/* Sidebar - 1/4 width */}
          <div className="space-y-6">
            {/* WhatsApp Settings Panel */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Notifications</h3>
              <p className="text-sm text-gray-600 mb-4">
                Set up WhatsApp alerts to get notified when your websites go down or come back up.
              </p>
              <button
                onClick={() => setShowSettings(true)}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Settings className="w-4 h-4 mr-2" />
                Configure Alerts
              </button>
            </div>

            {/* Quick Stats Card */}
            {monitors.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Overview</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total Sites</span>
                    <span className="text-sm font-medium text-gray-900">{monitors.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Healthy</span>
                    <span className="text-sm font-medium text-green-600">
                      {monitors.filter(m => m.status === 'up').length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Issues</span>
                    <span className="text-sm font-medium text-red-600">
                      {monitors.filter(m => m.status === 'down').length}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Help Card */}
            <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Need Help?</h3>
              <p className="text-sm text-blue-700 mb-4">
                Set up WhatsApp notifications to get instant alerts when your websites have issues.
              </p>
              <button
                onClick={() => setShowSettings(true)}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Settings className="w-4 h-4 mr-2" />
                Setup Guide
              </button>
            </div>
          </div>
        </div>

        {/* Notification Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Notification Settings</h2>
                  <button
                    onClick={() => setShowSettings(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <NotificationSettings />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;