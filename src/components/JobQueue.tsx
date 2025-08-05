import React from 'react';
import { Clock, Play, CheckCircle, XCircle, Eye, Download, RefreshCw } from 'lucide-react';
import { DockingJob } from '../App';
import { apiService } from '../services/api';

interface JobQueueProps {
  jobs: DockingJob[];
  onViewResults: (job: DockingJob) => void;
  onJobsUpdate: (jobs: DockingJob[]) => void;
}

const JobQueue: React.FC<JobQueueProps> = ({ jobs, onViewResults, onJobsUpdate }) => {
  const [refreshing, setRefreshing] = React.useState(false);

  // Auto-refresh jobs every 5 seconds
  React.useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const updatedJobs = await apiService.getAllJobs();
        onJobsUpdate(updatedJobs);
      } catch (error) {
        console.error('Failed to refresh jobs:', error);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [onJobsUpdate]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const updatedJobs = await apiService.getAllJobs();
      onJobsUpdate(updatedJobs);
    } catch (error) {
      console.error('Failed to refresh jobs:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusIcon = (status: DockingJob['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'running':
        return <Play className="h-5 w-5 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
    }
  };

  const getStatusColor = (status: DockingJob['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
    }
  };

  const formatDuration = (start: Date, end?: Date) => {
    const endTime = end || new Date();
    const duration = Math.floor((endTime.getTime() - start.getTime()) / 1000);
    
    if (duration < 60) return `${duration}s`;
    if (duration < 3600) return `${Math.floor(duration / 60)}m ${duration % 60}s`;
    return `${Math.floor(duration / 3600)}h ${Math.floor((duration % 3600) / 60)}m`;
  };

  if (jobs.length === 0) {
    return (
      <div className="text-center py-12">
        <Clock className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No jobs in queue</h3>
        <p className="mt-1 text-sm text-gray-500">
          Upload files and configure parameters to start a docking simulation.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">
              Job Queue ({jobs.length})
            </h2>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center space-x-2 px-3 py-1 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
        
        <div className="divide-y divide-gray-200">
          {jobs.map((job) => (
            <div key={job.id} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(job.status)}
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm font-medium text-gray-900">
                        {job.id}
                      </h3>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(job.status)}`}>
                        {job.status}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span>Ligand: {job.ligandFile?.name || job.uploadedFiles?.ligand?.originalName || 'N/A'}</span>
                      <span>Receptor: {job.receptorFile?.name || job.uploadedFiles?.receptor?.originalName || 'N/A'}</span>
                      <span>Started: {job.createdAt.toLocaleTimeString()}</span>
                      <span>Duration: {formatDuration(job.createdAt, job.completedAt)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {job.status === 'running' && (
                    <div className="flex items-center space-x-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600">{Math.round(job.progress)}%</span>
                    </div>
                  )}
                  
                  {job.status === 'completed' && job.results && (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-green-600 font-medium">
                        Score: {job.results.score?.toFixed(2) || 'N/A'} kcal/mol
                      </span>
                      <button
                        onClick={() => onViewResults(job)}
                        className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View Results
                      </button>
                    </div>
                  )}

                  {job.status === 'failed' && (
                    <div className="text-sm text-red-600">
                      Error: {job.error || 'Unknown error'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default JobQueue;