import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Monitor, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

const Login = () => {
  const { loginWithRedirect } = useAuth0();

  const features = [
    {
      icon: Monitor,
      title: '24/7 Monitoring',
      description: 'Continuous monitoring of your websites every 15 minutes'
    },
    {
      icon: AlertCircle,
      title: 'Instant Alerts',
      description: 'Get notified immediately when your site goes down'
    },
    {
      icon: RefreshCw,
      title: 'Content Change Detection',
      description: 'Detect when important content on your site changes'
    },
    {
      icon: CheckCircle,
      title: 'Simple Dashboard',
      description: 'Easy-to-use interface to manage all your monitors'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center">
              <Monitor className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4">
            Website Uptime Monitor
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Monitor your websites 24/7 and get instant alerts when they go down or content changes. 
            Peace of mind for your online presence.
          </p>
          <button
            onClick={loginWithRedirect}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg text-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
          >
            Start Monitoring Free
          </button>
          <p className="mt-4 text-sm text-gray-500">
            No credit card required • Free plan available
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 font-bold">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Add Your Website</h3>
              <p className="text-gray-600 text-sm">
                Enter your website URL and optionally specify text to watch for changes
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-blue-600 font-bold">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">We Monitor 24/7</h3>
              <p className="text-gray-600 text-sm">
                Our system checks your site every 15 minutes for uptime and content changes
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-purple-600 font-bold">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Get Instant Alerts</h3>
              <p className="text-gray-600 text-sm">
                Receive email or WhatsApp notifications immediately when issues are detected
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to Monitor Your Websites?
          </h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Join thousands of users who trust us to monitor their online presence
          </p>
          <button
            onClick={loginWithRedirect}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg text-lg transition-colors duration-200"
          >
            Get Started Free
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;