import React from 'react';
import { Play, Settings, Info } from 'lucide-react';
import { DockingParameters } from '../App';
import { apiService } from '../services/api';

interface ParameterPanelProps {
  parameters: DockingParameters;
  onParametersChange: (parameters: DockingParameters) => void;
  onSubmit: (jobId: string) => void;
  canSubmit: boolean;
  currentJob: any;
}

const ParameterPanel: React.FC<ParameterPanelProps> = ({
  parameters,
  onParametersChange,
  onSubmit,
  canSubmit,
  currentJob,
}) => {
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const updateParameter = (key: keyof DockingParameters, value: number) => {
    onParametersChange({ ...parameters, [key]: value });
  };

  const handleSubmit = async () => {
    if (!canSubmit || !currentJob.ligandPath || !currentJob.receptorPath) {
      alert('Please upload both ligand and receptor files first');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await apiService.submitDockingJob(
        currentJob.ligandPath,
        currentJob.receptorPath,
        parameters
      );

      if (response.success && response.jobId) {
        onSubmit(response.jobId);
      } else {
        throw new Error(response.error || 'Job submission failed');
      }
    } catch (error) {
      console.error('Job submission error:', error);
      setSubmitError(error instanceof Error ? error.message : 'Job submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const ParameterInput: React.FC<{
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    description?: string;
  }> = ({ label, value, onChange, min, max, step = 1, unit, description }) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {label}
        {unit && <span className="text-gray-500 ml-1">({unit})</span>}
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        min={min}
        max={max}
        step={step}
        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
      />
      {description && (
        <p className="text-xs text-gray-500">{description}</p>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Settings className="h-5 w-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900">
            AutoDock Vina Parameters
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <h3 className="text-sm font-medium text-gray-900 uppercase tracking-wide">
              Search Space Center
            </h3>
            
            <div className="grid grid-cols-3 gap-4">
              <ParameterInput
                label="Center X"
                value={parameters.centerX}
                onChange={(value) => updateParameter('centerX', value)}
                step={0.1}
                unit="Å"
                description="X coordinate of search space center"
              />
              <ParameterInput
                label="Center Y"
                value={parameters.centerY}
                onChange={(value) => updateParameter('centerY', value)}
                step={0.1}
                unit="Å"
                description="Y coordinate of search space center"
              />
              <ParameterInput
                label="Center Z"
                value={parameters.centerZ}
                onChange={(value) => updateParameter('centerZ', value)}
                step={0.1}
                unit="Å"
                description="Z coordinate of search space center"
              />
            </div>

            <h3 className="text-sm font-medium text-gray-900 uppercase tracking-wide pt-4">
              Search Space Size
            </h3>
            
            <div className="grid grid-cols-3 gap-4">
              <ParameterInput
                label="Size X"
                value={parameters.sizeX}
                onChange={(value) => updateParameter('sizeX', value)}
                min={1}
                max={50}
                unit="Å"
                description="Search space size in X direction"
              />
              <ParameterInput
                label="Size Y"
                value={parameters.sizeY}
                onChange={(value) => updateParameter('sizeY', value)}
                min={1}
                max={50}
                unit="Å"
                description="Search space size in Y direction"
              />
              <ParameterInput
                label="Size Z"
                value={parameters.sizeZ}
                onChange={(value) => updateParameter('sizeZ', value)}
                min={1}
                max={50}
                unit="Å"
                description="Search space size in Z direction"
              />
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-sm font-medium text-gray-900 uppercase tracking-wide">
              Algorithm Parameters
            </h3>
            
            <ParameterInput
              label="Exhaustiveness"
              value={parameters.exhaustiveness}
              onChange={(value) => updateParameter('exhaustiveness', value)}
              min={1}
              max={32}
              description="Thoroughness of search (default: 8)"
            />
            
            <ParameterInput
              label="Number of Modes"
              value={parameters.numModes}
              onChange={(value) => updateParameter('numModes', value)}
              min={1}
              max={20}
              description="Maximum number of binding modes to generate"
            />
            
            <ParameterInput
              label="Energy Range"
              value={parameters.energyRange}
              onChange={(value) => updateParameter('energyRange', value)}
              min={1}
              max={10}
              unit="kcal/mol"
              description="Maximum energy difference between best and worst binding mode"
            />
          </div>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex">
          <Info className="h-5 w-5 text-yellow-400 mt-0.5" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              Parameter Guidelines
            </h3>
            <div className="mt-2 text-sm text-yellow-700">
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Search Space:</strong> Should encompass the expected binding site</li>
                <li><strong>Exhaustiveness:</strong> Higher values increase accuracy but computation time</li>
                <li><strong>Binding Modes:</strong> Typical range is 9-20 modes for comprehensive analysis</li>
                <li><strong>Energy Range:</strong> 3 kcal/mol is standard for drug-like molecules</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {submitError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <Info className="h-5 w-5 text-red-400 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Submission Error</h3>
              <p className="text-sm text-red-700 mt-1">{submitError}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={handleSubmit}
          disabled={!canSubmit || submitting}
          className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors ${
            canSubmit && !submitting
              ? 'bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {submitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Submitting Job...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              <span>Start Docking Simulation</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ParameterPanel;