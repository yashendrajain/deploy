import React from 'react';
import { Upload, Settings, Clock, BarChart3 } from 'lucide-react';

interface NavigationProps {
  activeTab: 'upload' | 'parameters' | 'queue' | 'results';
  onTabChange: (tab: 'upload' | 'parameters' | 'queue' | 'results') => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'upload', label: 'Upload Files', icon: Upload },
    { id: 'parameters', label: 'Parameters', icon: Settings },
    { id: 'queue', label: 'Job Queue', icon: Clock },
    { id: 'results', label: 'Results', icon: BarChart3 },
  ] as const;

  return (
    <div className="border-b border-gray-200">
      <nav className="-mb-px flex space-x-8">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Navigation;