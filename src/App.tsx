import React, { useState } from 'react';
import { Upload, Settings, Play, Download, History, Ruler as Molecule, AlertCircle } from 'lucide-react';
import FileUpload from './components/FileUpload';
import ParameterPanel from './components/ParameterPanel';
import JobQueue from './components/JobQueue';
import ResultsViewer from './components/ResultsViewer';
import Header from './components/Header';
import Navigation from './components/Navigation';

export interface DockingJob {
  id: string;
  ligandFile: File | null;
  receptorFile: File | null;
  ligandPath?: string;
  receptorPath?: string;
  uploadedFiles?: any;
  parameters: DockingParameters;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  results?: DockingResult;
  error?: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface DockingParameters {
  centerX: number;
  centerY: number;
  centerZ: number;
  sizeX: number;
  sizeY: number;
  sizeZ: number;
  exhaustiveness: number;
  numModes: number;
  energyRange: number;
}

export interface DockingResult {
  score: number;
  poses: Array<{
    model: number;
    affinity: number;
    rmsdLb: number;
    rmsdUb: number;
  }>;
  outputFile: string;
  logFile: string;
}

function App() {
  const [activeTab, setActiveTab] = useState<'upload' | 'parameters' | 'queue' | 'results'>('upload');
  const [jobs, setJobs] = useState<DockingJob[]>([]);
  const [currentJob, setCurrentJob] = useState<DockingJob>({
    id: '',
    ligandFile: null,
    receptorFile: null,
    parameters: {
      centerX: 0,
      centerY: 0,
      centerZ: 0,
      sizeX: 20,
      sizeY: 20,
      sizeZ: 20,
      exhaustiveness: 8,
      numModes: 9,
      energyRange: 3,
    },
    status: 'pending',
    progress: 0,
    createdAt: new Date(),
  });
  const [selectedResult, setSelectedResult] = useState<DockingJob | null>(null);

  const updateCurrentJob = (updates: Partial<DockingJob>) => {
    setCurrentJob(prev => ({ ...prev, ...updates }));
  };

  const handleJobSubmission = (jobId: string) => {
    // Reset current job
    setCurrentJob({
      id: '',
      ligandFile: null,
      receptorFile: null,
      parameters: currentJob.parameters,
      status: 'pending',
      progress: 0,
      createdAt: new Date(),
    });
    
    setActiveTab('queue');
  };

  const updateJobs = (updatedJobs: DockingJob[]) => {
    setJobs(updatedJobs);
  };

  const completedJobs = jobs.filter(job => job.status === 'completed');

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Virtual AutoDock Vina
          </h1>
          <p className="text-gray-600">
            Perform molecular docking simulations with automated parameter optimization
          </p>
        </div>

        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="mt-8">
          {activeTab === 'upload' && (
            <FileUpload 
              currentJob={currentJob}
              onJobUpdate={updateCurrentJob}
            />
          )}
          
          {activeTab === 'parameters' && (
            <ParameterPanel 
              parameters={currentJob.parameters}
              onParametersChange={(parameters) => updateCurrentJob({ parameters })}
              onSubmit={handleJobSubmission}
              canSubmit={!!currentJob.ligandPath && !!currentJob.receptorPath}
              currentJob={currentJob}
            />
          )}
          
          {activeTab === 'queue' && (
            <JobQueue 
              jobs={jobs}
              onViewResults={setSelectedResult}
              onJobsUpdate={updateJobs}
            />
          )}
          
          {activeTab === 'results' && (
            <div>
              {completedJobs.length === 0 ? (
                <div className="text-center py-12">
                  <Molecule className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No results yet</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Complete a docking job to see results here.
                  </p>
                </div>
              ) : (
                <div className="grid gap-6">
                  {completedJobs.map(job => (
                    <ResultsViewer 
                      key={job.id}
                      job={job}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results Modal */}
      {selectedResult && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Docking Results - {selectedResult.id}
              </h3>
              <button
                onClick={() => setSelectedResult(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
            <ResultsViewer job={selectedResult} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;