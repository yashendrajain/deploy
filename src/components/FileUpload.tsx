import React, { useCallback } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { DockingJob } from '../App';
import { apiService } from '../services/api';

interface FileUploadProps {
  currentJob: DockingJob;
  onJobUpdate: (updates: Partial<DockingJob>) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ currentJob, onJobUpdate }) => {
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  const handleFileUpload = useCallback((file: File, type: 'ligand' | 'receptor') => {
    const validExtensions = ['.pdb', '.pdbqt', '.sdf', '.mol2'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    
    if (!validExtensions.includes(fileExtension)) {
      alert(`Invalid file format. Please upload files with extensions: ${validExtensions.join(', ')}`);
      return;
    }

    // Store file temporarily and upload when both files are ready
    if (type === 'ligand') {
      onJobUpdate({ ligandFile: file });
    } else {
      onJobUpdate({ receptorFile: file });
    }

    // Auto-upload when both files are present
    const otherFile = type === 'ligand' ? currentJob.receptorFile : currentJob.ligandFile;
    if (otherFile) {
      uploadFiles(
        type === 'ligand' ? file : currentJob.ligandFile,
        type === 'receptor' ? file : currentJob.receptorFile
      );
    }
  }, [onJobUpdate, currentJob]);

  const uploadFiles = async (ligandFile?: File | null, receptorFile?: File | null) => {
    if (!ligandFile || !receptorFile) return;

    setUploading(true);
    setUploadError(null);

    try {
      console.log('Starting file upload...');
      const response = await apiService.uploadFiles(ligandFile, receptorFile);
      console.log('Upload response:', response);
      
      if (response.success && response.files) {
        onJobUpdate({
          ligandPath: response.files.ligand?.path,
          receptorPath: response.files.receptor?.path,
          uploadedFiles: response.files
        });
      } else {
        throw new Error(response.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent, type: 'ligand' | 'receptor') => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0], type);
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const FileUploadBox: React.FC<{ 
    type: 'ligand' | 'receptor'; 
    file: File | null; 
    label: string;
    description: string;
  }> = ({ type, file, label, description }) => (
    <div
      onDrop={(e) => handleDrop(e, type)}
      onDragOver={handleDragOver}
      className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
        file 
          ? 'border-green-300 bg-green-50' 
          : 'border-gray-300 hover:border-gray-400 bg-gray-50'
      }`}
    >
      <div className="text-center">
        {file ? (
          <CheckCircle className="mx-auto h-12 w-12 text-green-400" />
        ) : (
          <Upload className="mx-auto h-12 w-12 text-gray-400" />
        )}
        
        <div className="mt-4">
          <label htmlFor={`${type}-upload`} className="cursor-pointer">
            <span className={`text-sm font-medium ${
              file ? 'text-green-600' : 'text-gray-900'
            }`}>
              {file ? file.name : `Upload ${label}`}
            </span>
            <input
              id={`${type}-upload`}
              type="file"
              className="sr-only"
              accept=".pdb,.pdbqt,.sdf,.mol2"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file, type);
              }}
            />
          </label>
          
          <p className="text-xs text-gray-500 mt-1">
            {file ? `File size: ${(file.size / 1024).toFixed(1)} KB` : description}
          </p>
        </div>
        
        {!file && (
          <p className="text-xs text-gray-400 mt-2">
            Drag and drop or click to browse
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {uploadError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-red-400 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Upload Error</h3>
              <p className="text-sm text-red-700 mt-1">{uploadError}</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Molecular File Upload
        </h2>
        
        {uploading && (
          <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-3"></div>
              <span className="text-sm text-blue-700">Uploading files to server...</span>
            </div>
          </div>
        )}
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
              <FileText className="h-4 w-4 mr-2" />
              Ligand Structure
            </h3>
            <FileUploadBox
              type="ligand"
              file={currentJob.ligandFile}
              label="Ligand"
              description="PDB, PDBQT, SDF, or MOL2 format"
            />
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
              <FileText className="h-4 w-4 mr-2" />
              Receptor Structure
            </h3>
            <FileUploadBox
              type="receptor"
              file={currentJob.receptorFile}
              label="Receptor"
              description="PDB or PDBQT format"
            />
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <AlertCircle className="h-5 w-5 text-blue-400 mt-0.5" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              File Format Requirements
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Ligand:</strong> Small molecule in PDB, PDBQT, SDF, or MOL2 format</li>
                <li><strong>Receptor:</strong> Protein structure in PDB or PDBQT format</li>
                <li><strong>Size limit:</strong> 50MB per file</li>
                <li><strong>Preprocessing:</strong> Files will be automatically converted to PDBQT format</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {currentJob.ligandFile && currentJob.receptorFile && (
        <div className={`border rounded-lg p-4 ${
          currentJob.ligandPath && currentJob.receptorPath 
            ? 'bg-green-50 border-green-200' 
            : 'bg-yellow-50 border-yellow-200'
        }`}>
          <div className="flex items-center">
            <CheckCircle className={`h-5 w-5 ${
              currentJob.ligandPath && currentJob.receptorPath 
                ? 'text-green-400' 
                : 'text-yellow-400'
            }`} />
            <div className="ml-3">
              <h3 className={`text-sm font-medium ${
                currentJob.ligandPath && currentJob.receptorPath 
                  ? 'text-green-800' 
                  : 'text-yellow-800'
              }`}>
                {currentJob.ligandPath && currentJob.receptorPath ? 'Files Ready' : 'Files Uploaded'}
              </h3>
              <p className={`text-sm mt-1 ${
                currentJob.ligandPath && currentJob.receptorPath 
                  ? 'text-green-700' 
                  : 'text-yellow-700'
              }`}>
                {currentJob.ligandPath && currentJob.receptorPath 
                  ? 'Both files have been uploaded to the server successfully. Proceed to the Parameters tab to configure docking settings.'
                  : 'Files are being processed on the server. Please wait...'
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;