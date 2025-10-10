import React, { useState } from 'react';
import { X, Globe, Eye, HelpCircle } from 'lucide-react';

const AddMonitorForm = ({ onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    watchText: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Website name is required';
    }

    if (!formData.url.trim()) {
      newErrors.url = 'Website URL is required';
    } else {
      try {
        const url = new URL(formData.url);
        if (!['http:', 'https:'].includes(url.protocol)) {
          newErrors.url = 'URL must start with http:// or https://';
        }
      } catch {
        newErrors.url = 'Please enter a valid URL';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSave(formData);
      // Form will be closed by parent component after successful save
    } catch (error) {
      console.error('Error saving monitor:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Add New Monitor</h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Website Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Website Name
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="My Awesome Website"
                className={`pl-10 w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                disabled={isSubmitting}
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Website URL */}
          <div>
            <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
              Website URL
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="url"
                id="url"
                value={formData.url}
                onChange={(e) => handleChange('url', e.target.value)}
                placeholder="https://example.com"
                className={`pl-10 w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.url ? 'border-red-300' : 'border-gray-300'
                }`}
                disabled={isSubmitting}
              />
            </div>
            {errors.url && (
              <p className="mt-1 text-sm text-red-600">{errors.url}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Make sure the URL is accessible from the public internet
            </p>
          </div>

          {/* Watch Text */}
          <div>
            <label htmlFor="watchText" className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center">
                Text to Watch
                <HelpCircle className="w-4 h-4 ml-1 text-gray-400" />
              </span>
            </label>
            <div className="relative">
              <Eye className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
              <textarea
                id="watchText"
                value={formData.watchText}
                onChange={(e) => handleChange('watchText', e.target.value)}
                placeholder="Optional: Enter specific text you want to monitor for changes (e.g., 'Welcome to our site', 'Contact us at...')"
                rows={3}
                className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                disabled={isSubmitting}
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">
              We'll alert you if this specific text changes or disappears from the page
            </p>
          </div>

          {/* Simple features list without icons */}
          <div style={{ backgroundColor: '#dbeafe', borderRadius: '8px', padding: '16px', marginTop: '16px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '500', color: '#1e3a8a', marginBottom: '8px' }}>What we'll monitor:</h4>
            <ul style={{ fontSize: '12px', color: '#1e40af', margin: 0, paddingLeft: '16px' }}>
              <li>Uptime & HTTP status every 15 minutes</li>
              <li>Page load time and availability</li>
              {formData.watchText && (
                <li>Content changes for your specified text</li>
              )}
            </ul>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isSubmitting ? 'Adding...' : 'Add Monitor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMonitorForm;