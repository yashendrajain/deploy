import React from 'react';
import { Download, BarChart3, Ruler as Molecule, FileText, Eye } from 'lucide-react';
import { DockingJob } from '../App';
import { apiService } from '../services/api';

interface ResultsViewerProps {
  job: DockingJob;
}

const ResultsViewer: React.FC<ResultsViewerProps> = ({ job }) => {
  if (!job.results) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No results available for this job.</p>
      </div>
    );
  }

  const { results } = job;

  const downloadFile = async (fileType: 'output' | 'log') => {
    try {
      const blob = await apiService.downloadFile(job.id, fileType);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${job.id}_${fileType}.${fileType === 'output' ? 'pdbqt' : 'txt'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Download failed. Please try again.');
    }
  };

  const downloadPyMOLScript = async () => {
    try {
      const blob = await apiService.getPyMOLScript(job.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${job.id}_pymol_script.py`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('PyMOL script download failed:', error);
      alert('PyMOL script download failed. Please try again.');
    }
  };

  const openPyMOLVisualization = () => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Docking Results Summary
          </h3>
          <div className="flex space-x-2">
            <button
              onClick={() => downloadFile('output')}
              className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
            >
              <Download className="h-4 w-4 mr-1" />
              PDBQT
            </button>
            <button
              onClick={() => downloadFile('log')}
              className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
            >
              <FileText className="h-4 w-4 mr-1" />
              Log
            </button>
            <button
              onClick={downloadPyMOLScript}
              className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
            >
              <Eye className="h-4 w-4 mr-1" />
              PyMOL Script
            </button>
          </div>
        </div>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {results.score?.toFixed(2) || 'N/A'}
            </div>
            <div className="text-sm text-green-700">
              Best Affinity (kcal/mol)
            </div>
          </div>
          
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {results.poses?.length || 0}
            </div>
            <div className="text-sm text-blue-700">
              Binding Modes
            </div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {job.completedAt ? formatDuration(job.createdAt, job.completedAt) : 'N/A'}
            </div>
            <div className="text-sm text-purple-700">
              Computation Time
            </div>
          </div>
        </div>
      </div>

      {/* PyMOL Visualization Instructions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Molecule className="h-5 w-5 mr-2" />
          PyMOL Visualization
        </h3>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-800 mb-2">
            View Results in PyMOL
          </h4>
          <div className="text-sm text-blue-700 space-y-2">
            <p>1. Download the PyMOL script using the button above</p>
            <p>2. Open PyMOL on your computer</p>
            <p>3. Run the script: <code className="bg-blue-100 px-1 rounded">run {job.id}_pymol_script.py</code></p>
            <p>4. The receptor, ligand poses, and binding site will be automatically loaded and visualized</p>
          </div>
          <p className="text-xs text-blue-600 mt-3">
            <strong>Note:</strong> PyMOL must be installed on your system to view the 3D structures.
          </p>
        </div>
      </div>

      {/* Binding Modes Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Binding Modes
        </h3>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mode
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Affinity (kcal/mol)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  RMSD l.b.
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  RMSD u.b.
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {(results.poses || []).map((pose, index) => (
                <tr key={pose.model} className={index === 0 ? 'bg-green-50' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {pose.model}
                    {index === 0 && <span className="ml-2 text-xs text-green-600 font-semibold">BEST</span>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {pose.affinity.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {pose.rmsdLb.toFixed(3)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {pose.rmsdUb.toFixed(3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const formatDuration = (start: Date, end: Date) => {
  const duration = Math.floor((end.getTime() - start.getTime()) / 1000);
  if (duration < 60) return `${duration}s`;
  if (duration < 3600) return `${Math.floor(duration / 60)}m ${duration % 60}s`;
  return `${Math.floor(duration / 3600)}h ${Math.floor((duration % 3600) / 60)}m`;
};

export default ResultsViewer;