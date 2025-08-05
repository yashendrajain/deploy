const API_BASE_URL = '/api';

export interface UploadResponse {
  success: boolean;
  files?: {
    ligand?: FileInfo;
    receptor?: FileInfo;
  };
  error?: string;
}

export interface FileInfo {
  filename: string;
  originalName: string;
  size: number;
  path: string;
}

export interface DockingJobResponse {
  success: boolean;
  jobId?: string;
  job?: any;
  error?: string;
}

class ApiService {
  async uploadFiles(ligandFile?: File, receptorFile?: File): Promise<UploadResponse> {
    console.log('ApiService: uploadFiles called', { ligandFile: ligandFile?.name, receptorFile: receptorFile?.name });
    
    const formData = new FormData();
    
    if (ligandFile) {
      formData.append('ligand', ligandFile);
      console.log('Added ligand file to FormData:', ligandFile.name);
    }
    
    if (receptorFile) {
      formData.append('receptor', receptorFile);
      console.log('Added receptor file to FormData:', receptorFile.name);
    }

    try {
      console.log('Making fetch request to:', `${API_BASE_URL}/upload`);
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        body: formData,
      });

      console.log('Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        let errorMessage = `Upload failed: ${response.statusText}`;
        try {
          const errorText = await response.text();
          console.error('Upload failed with response:', errorText);
          errorMessage += ` - ${errorText}`;
        } catch (e) {
          console.error('Could not read error response:', e);
        }
        throw new Error(errorMessage);
      }

      let result;
      try {
        const responseText = await response.text();
        console.log('Raw response:', responseText);
        result = JSON.parse(responseText);
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        const responseText = await response.text();
        console.error('Response was:', responseText);
        throw new Error('Server returned invalid JSON response');
      }
      
      console.log('Upload successful:', result);
      return result;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  }

  async submitDockingJob(ligandPath: string, receptorPath: string, parameters: any): Promise<DockingJobResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/dock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ligandFile: ligandPath,
          receptorFile: receptorPath,
          parameters: parameters,
        }),
      });

      if (!response.ok) {
        let errorMessage = `Docking submission failed: ${response.statusText}`;
        try {
          const errorText = await response.text();
          errorMessage += ` - ${errorText}`;
        } catch (e) {
          // Ignore error reading response
        }
        throw new Error(errorMessage);
      }

      const responseText = await response.text();
      try {
        return JSON.parse(responseText);
      } catch (parseError) {
        console.error('JSON parse error in submitDockingJob:', parseError);
        console.error('Response was:', responseText);
        throw new Error('Server returned invalid JSON response');
      }
    } catch (error) {
      console.error('Docking submission error:', error);
      throw error;
    }
  }

  async getJobStatus(jobId: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`);
      
      if (!response.ok) {
        let errorMessage = `Failed to get job status: ${response.statusText}`;
        try {
          const errorText = await response.text();
          errorMessage += ` - ${errorText}`;
        } catch (e) {
          // Ignore error reading response
        }
        throw new Error(errorMessage);
      }

      const responseText = await response.text();
      let job;
      try {
        job = JSON.parse(responseText);
      } catch (parseError) {
        console.error('JSON parse error in getJobStatus:', parseError);
        console.error('Response was:', responseText);
        throw new Error('Server returned invalid JSON response');
      }
      
      // Convert date strings to Date objects
      if (job.createdAt) {
        job.createdAt = new Date(job.createdAt);
      }
      if (job.completedAt) {
        job.completedAt = new Date(job.completedAt);
      }
      
      return job;
    } catch (error) {
      console.error('Job status error:', error);
      throw error;
    }
  }

  async getAllJobs(): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs`);
      
      if (!response.ok) {
        let errorMessage = `Failed to get jobs: ${response.statusText}`;
        try {
          const errorText = await response.text();
          errorMessage += ` - ${errorText}`;
        } catch (e) {
          // Ignore error reading response
        }
        throw new Error(errorMessage);
      }

      const responseText = await response.text();
      let jobs;
      try {
        jobs = JSON.parse(responseText);
      } catch (parseError) {
        console.error('JSON parse error in getAllJobs:', parseError);
        console.error('Response was:', responseText);
        throw new Error('Server returned invalid JSON response');
      }
      
      // Convert date strings to Date objects for each job
      return jobs.map((job: any) => ({
        ...job,
        createdAt: job.createdAt ? new Date(job.createdAt) : undefined,
        completedAt: job.completedAt ? new Date(job.completedAt) : undefined,
      }));
    } catch (error) {
      console.error('Get jobs error:', error);
      throw error;
    }
  }

  async downloadFile(jobId: string, fileType: 'output' | 'log'): Promise<Blob> {
    try {
      const response = await fetch(`${API_BASE_URL}/download/${jobId}/${fileType}`);
      
      if (!response.ok) {
        throw new Error(`Download failed: ${response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('Download error:', error);
      throw error;
    }
  }

  async getPyMOLScript(jobId: string): Promise<Blob> {
    try {
      const response = await fetch(`${API_BASE_URL}/pymol/${jobId}`);
      
      if (!response.ok) {
        throw new Error(`PyMOL script generation failed: ${response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('PyMOL script error:', error);
      throw error;
    }
  }

  getDownloadUrl(jobId: string, fileType: 'output' | 'log'): string {
    return `${API_BASE_URL}/download/${jobId}/${fileType}`;
  }

  getPyMOLUrl(jobId: string): string {
    return `${API_BASE_URL}/pymol/${jobId}`;
  }
}

export const apiService = new ApiService();