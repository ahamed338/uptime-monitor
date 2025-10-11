import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

export default function NotificationSettings() {
  const { user } = useAuth0();
  const [enableWhatsAppAlerts, setEnableWhatsAppAlerts] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const phoneNumberValid = !phoneNumber || /^\+[1-9]\d{1,14}$/.test(phoneNumber);

  // Load settings on component mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const userId = getUserId();
      const response = await fetch('https://uptime-monitor-backend.ahamed338.workers.dev/api/user/settings', {
        headers: { 'Authorization': `Bearer ${userId}` }
      });
      
      if (response.ok) {
        const settings = await response.json();
        setEnableWhatsAppAlerts(settings.whatsapp_alerts || false);
        setPhoneNumber(settings.phone_number || '');
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
      showMessage('Failed to load settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async () => {
    if (!phoneNumberValid) return;
    
    try {
      const userId = getUserId();
      const response = await fetch('https://uptime-monitor-backend.ahamed338.workers.dev/api/user/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userId}`
        },
        body: JSON.stringify({ 
          phoneNumber, 
          enableWhatsAppAlerts 
        })
      });
      
      if (response.ok) {
        showMessage('Settings updated successfully!', 'success');
      } else {
        throw new Error('Failed to update settings');
      }
    } catch (error) {
      console.error('Failed to update settings:', error);
      showMessage('Failed to update settings', 'error');
    }
  };

  const testNotification = async () => {
    if (!phoneNumberValid) return;
    
    try {
      setTesting(true);
      setMessage(null);
      
      const userId = getUserId();
      const response = await fetch('https://uptime-monitor-backend.ahamed338.workers.dev/api/test-notification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userId}`
        },
        body: JSON.stringify({ phoneNumber })
      });
      
      const result = await response.json();
      if (result.success) {
        showMessage('Test notification sent! Check your WhatsApp.', 'success');
      } else {
        showMessage('Failed to send test: ' + result.error, 'error');
      }
    } catch (error) {
      console.error('Failed to send test notification:', error);
      showMessage('Failed to send test notification', 'error');
    } finally {
      setTesting(false);
    }
  };

  const toggleWhatsAppAlerts = () => {
    const newValue = !enableWhatsAppAlerts;
    setEnableWhatsAppAlerts(newValue);
    if (newValue && phoneNumberValid) {
      updateSettings();
    }
  };

  const getUserId = () => {
    return user?.sub || 'user123';
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  // Update settings when phone number changes (with debounce)
  useEffect(() => {
    if (phoneNumberValid && enableWhatsAppAlerts) {
      const timeoutId = setTimeout(() => {
        updateSettings();
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [phoneNumber, enableWhatsAppAlerts]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 max-w-md">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="notification-settings bg-white rounded-lg shadow-md p-6 max-w-md">
      <h2 className="text-xl font-semibold mb-4">WhatsApp Notifications</h2>
      
      <div className="space-y-4">
        {/* Enable/Disable Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium">Enable WhatsApp Alerts</h3>
            <p className="text-sm text-gray-600">Receive instant alerts when your websites go down or come back up</p>
          </div>
          <button
            onClick={toggleWhatsAppAlerts}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
              enableWhatsAppAlerts ? 'bg-blue-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                enableWhatsAppAlerts ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Phone Number Input */}
        {enableWhatsAppAlerts && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              WhatsApp Number
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1234567890"
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${
                phoneNumberValid 
                  ? 'border-gray-300 focus:ring-blue-500 focus:border-blue-500' 
                  : 'border-red-300 focus:ring-red-500 focus:border-red-500'
              }`}
            />
            <p className="text-xs text-gray-500">
              Include country code. We'll send alerts when your websites go down/up.
            </p>
            {!phoneNumberValid && phoneNumber && (
              <p className="text-xs text-red-500">
                Please use international format: +1234567890
              </p>
            )}
          </div>
        )}

        {/* Test Button */}
        {enableWhatsAppAlerts && phoneNumberValid && (
          <div className="pt-2">
            <button
              onClick={testNotification}
              disabled={testing}
              className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors w-full"
            >
              {testing ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending Test...
                </>
              ) : (
                'Send Test Notification'
              )}
            </button>
          </div>
        )}

        {/* Status Messages */}
        {message && (
          <div className={`p-3 rounded-md text-sm ${
            message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {message.text}
          </div>
        )}

        {/* Sandbox Info */}
        {enableWhatsAppAlerts && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">WhatsApp Sandbox</h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>You're using Twilio's WhatsApp sandbox. To receive messages:</p>
                  <ol className="list-decimal list-inside mt-1 space-y-1">
                    <li>Send "join [code]" to +14155238886 on WhatsApp</li>
                    <li>Use the same phone number you joined with above</li>
                    <li>This is for testing - upgrade for production use</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}