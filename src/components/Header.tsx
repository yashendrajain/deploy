import React from 'react';
import { Ruler as Molecule, Github, ExternalLink } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-lg">
              <Molecule className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">AutoDock Vina</h1>
              <p className="text-sm text-gray-500">Virtual Docking Platform</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <a
              href="https://vina.scripps.edu/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1 text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
              <span>AutoDock Vina Docs</span>
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1 text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Github className="h-4 w-4" />
              <span>Source Code</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;