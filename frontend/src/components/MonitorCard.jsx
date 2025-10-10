import React, { useState } from 'react';
import { 
  Trash2, 
  ExternalLink, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle,
  Eye
} from 'lucide-react';

const MonitorCard = ({ monitor, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete monitor "${monitor.name}"?`)) {
      setIsDeleting(true);
      try {
        await onDelete(monitor.id);
      } catch (error) {
        console.error('Error deleting monitor:', error);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'up':
        return {
          icon: CheckCircle,
          color: 'text-green-500',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          label: 'Online'
        };
      case 'down':
        return {
          icon: XCircle,
          color: 'text-red-500',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          label: 'Offline'
        };
      case 'unknown':
      default:
        return {
          icon: Clock,
          color: 'text-gray-500',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          label: 'Unknown'
        };
    }
  };

  const statusConfig = getStatusConfig(monitor.status);
  const StatusIcon = statusConfig.icon;

  const formatLastChecked = (timestamp) => {
    if (!timestamp) return 'Never';
    
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${statusConfig.borderColor} hover:shadow-md transition-shadow`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {monitor.name}
            </h3>
            <div className="flex items-center mt-1">
              <a
                href={monitor.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 truncate flex items-center"
              >
                {monitor.url}
                <ExternalLink className="w-3 h-3 ml-1" />
              </a>
            </div>
          </div>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="ml-3 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
            title="Delete monitor"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Status */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700">Status</span>
          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.color}`}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {statusConfig.label}
          </div>
        </div>

        {/* Last Checked */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Last checked</span>
          <span className="text-gray-900 font-medium">
            {formatLastChecked(monitor.last_checked)}
          </span>
        </div>

        {/* Content Watch */}
        {monitor.watch_text && (
          <div className="mt-3 p-3 bg-amber-50 rounded-md border border-amber-200">
            <div className="flex items-start">
              <Eye className="w-4 h-4 text-amber-600 mt-0.5 mr-2 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-amber-800 mb-1">
                  Watching for content changes
                </p>
                <p className="text-xs text-amber-700 truncate" title={monitor.watch_text}>
                  "{monitor.watch_text}"
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Additional Info */}
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-gray-500">Created</span>
              <p className="text-gray-900 font-medium">
                {monitor.created_at ? new Date(monitor.created_at * 1000).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <span className="text-gray-500">Monitor ID</span>
              <p className="text-gray-900 font-medium font-mono">
                #{monitor.id}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 py-3 bg-gray-50 rounded-b-lg border-t border-gray-100">
        <div className="flex space-x-2">
          <a
            href={monitor.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex justify-center items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Visit Site
          </a>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex justify-center items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MonitorCard;