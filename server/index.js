import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import fs from 'fs/promises';
import { spawn } from 'child_process';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create necessary directories
const createDirectories = async () => {
  const dirs = ['uploads', 'results', 'temp'];
  for (const dir of dirs) {
    try {
      await fs.mkdir(dir, { recursive: true });
      console.log(`Created directory: ${dir}`);
    } catch (error) {
      if (error.code !== 'EEXIST') {
        console.log(`Error creating directory ${dir}:`, error.message);
      }
    }
  }
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.pdb', '.pdbqt', '.sdf', '.mol2', '.mol'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file format. Allowed: ${allowedExtensions.join(', ')}`), false);
    }
  }
});

// Store active jobs
const jobs = new Map();

// Utility function to run shell commands
const runCommand = (command, args, options = {}) => {
  return new Promise((resolve, reject) => {
    console.log(`Running command: ${command} ${args.join(' ')}`);
    const process = spawn(command, args, options);
    let stdout = '';
    let stderr = '';

    process.stdout?.on('data', (data) => {
      stdout += data.toString();
    });

    process.stderr?.on('data', (data) => {
      stderr += data.toString();
    });

    process.on('close', (code) => {
      console.log(`Command finished with code: ${code}`);
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        reject(new Error(`Command failed with code ${code}: ${stderr || stdout}`));
      }
    });

    process.on('error', (error) => {
      console.error(`Command error: ${error.message}`);
      reject(error);
    });
  });
};

// Simulate AutoDock Vina (since it's not available in WebContainer)
const simulateAutoDockVina = async (jobId, ligandFile, receptorFile, parameters) => {
  const job = jobs.get(jobId);
  if (!job) throw new Error('Job not found');

  try {
    console.log(`Starting simulated docking for job ${jobId}`);
    
    // Update job status
    job.status = 'running';
    job.progress = 10;

    // Simulate file processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    job.progress = 30;

    // Simulate conversion
    await new Promise(resolve => setTimeout(resolve, 1000));
    job.progress = 50;

    // Simulate docking calculation
    await new Promise(resolve => setTimeout(resolve, 3000));
    job.progress = 80;

    // Generate mock results
    const poses = [];
    const numPoses = Math.min(parameters.numModes, 9);
    
    for (let i = 1; i <= numPoses; i++) {
      poses.push({
        model: i,
        affinity: -8.5 + (i - 1) * 0.3 + (Math.random() - 0.5) * 0.4,
        rmsdLb: Math.random() * 2,
        rmsdUb: Math.random() * 3 + 2
      });
    }

    // Sort by affinity (best first)
    poses.sort((a, b) => a.affinity - b.affinity);

    // Create mock output files
    const outputFile = `results/${jobId}_out.pdbqt`;
    const logFile = `results/${jobId}_log.txt`;

    const mockPDBQT = `MODEL 1
REMARK VINA RESULT:    ${poses[0].affinity.toFixed(1)}      0.000      0.000
REMARK  Name = ligand
REMARK  1 active torsions:
REMARK  status: ('A' for Active; 'I' for Inactive)
ATOM      1  C   LIG A   1      20.154  15.123  25.456  1.00  0.00     0.000 C 
ATOM      2  O   LIG A   1      19.234  14.567  24.789  1.00  0.00     0.000 O 
ENDMDL
`;

    const mockLog = `#################################################################
# If you used AutoDock Vina in your work, please cite:          #
#                                                                 #
# O. Trott, A. J. Olson,                                          #
# AutoDock Vina: improving the speed and accuracy of docking      #
# with a new scoring function, efficient optimization and         #
# multithreading, Journal of Computational Chemistry 31 (2010)   #
# 455-461                                                         #
#                                                                 #
# DOI 10.1002/jcc.21334                                          #
#                                                                 #
# Please see http://vina.scripps.edu for more information.       #
#################################################################

Reading input ... done.
Setting up the scoring function ... done.
Analyzing the binding site ... done.
Using random seed: 42
Performing search ... done.
Refining results ... done.

mode |   affinity | dist from best mode
     | (kcal/mol) | rmsd l.b.| rmsd u.b.
-----+------------+----------+----------
${poses.map((pose, i) => 
  `   ${pose.model} |   ${pose.affinity.toFixed(1)}      |    ${pose.rmsdLb.toFixed(3)}  |    ${pose.rmsdUb.toFixed(3)}`
).join('\n')}
`;

    await fs.writeFile(outputFile, mockPDBQT);
    await fs.writeFile(logFile, mockLog);

    job.progress = 100;
    job.status = 'completed';
    job.completedAt = new Date();
    job.results = {
      score: poses[0].affinity,
      poses: poses,
      outputFile: outputFile,
      logFile: logFile
    };

    console.log(`Job ${jobId} completed successfully`);
    return job;

  } catch (error) {
    console.error(`Job ${jobId} failed:`, error);
    job.status = 'failed';
    job.error = error.message;
    throw error;
  }
};

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    message: 'AutoDock Vina Server is running'
  });
});

// File upload endpoint
app.post('/api/upload', upload.fields([
  { name: 'ligand', maxCount: 1 },
  { name: 'receptor', maxCount: 1 }
]), async (req, res) => {
  try {
    console.log('File upload request received');
    const files = req.files;
    
    if (!files || (!files.ligand && !files.receptor)) {
      return res.status(400).json({ 
        success: false, 
        error: 'No files uploaded' 
      });
    }

    const response = { success: true, files: {} };

    if (files.ligand && files.ligand[0]) {
      const ligandFile = files.ligand[0];
      response.files.ligand = {
        filename: ligandFile.filename,
        originalName: ligandFile.originalname,
        size: ligandFile.size,
        path: ligandFile.path
      };
      console.log('Ligand file uploaded:', ligandFile.originalname);
    }

    if (files.receptor && files.receptor[0]) {
      const receptorFile = files.receptor[0];
      response.files.receptor = {
        filename: receptorFile.filename,
        originalName: receptorFile.originalname,
        size: receptorFile.size,
        path: receptorFile.path
      };
      console.log('Receptor file uploaded:', receptorFile.originalname);
    }

    res.json(response);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Submit docking job
app.post('/api/dock', async (req, res) => {
  try {
    console.log('Docking job submission received');
    const { ligandFile, receptorFile, parameters } = req.body;
    
    if (!ligandFile || !receptorFile) {
      return res.status(400).json({ 
        success: false,
        error: 'Both ligand and receptor files are required' 
      });
    }

    const jobId = uuidv4();
    const job = {
      id: jobId,
      ligandFile: ligandFile,
      receptorFile: receptorFile,
      parameters: parameters,
      status: 'pending',
      progress: 0,
      createdAt: new Date(),
      completedAt: null,
      results: null,
      error: null
    };

    jobs.set(jobId, job);
    console.log(`Created job ${jobId}`);

    // Start docking process asynchronously
    simulateAutoDockVina(jobId, ligandFile, receptorFile, parameters)
      .catch(error => {
        console.error(`Job ${jobId} failed:`, error);
      });

    res.json({ 
      success: true, 
      jobId: jobId, 
      job: job 
    });
  } catch (error) {
    console.error('Docking submission error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Get job status
app.get('/api/jobs/:jobId', (req, res) => {
  try {
    const job = jobs.get(req.params.jobId);
    if (!job) {
      return res.status(404).json({ 
        success: false,
        error: 'Job not found' 
      });
    }
    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Get all jobs
app.get('/api/jobs', (req, res) => {
  try {
    const allJobs = Array.from(jobs.values()).sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
    res.json(allJobs);
  } catch (error) {
    console.error('Get all jobs error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Download result files
app.get('/api/download/:jobId/:fileType', async (req, res) => {
  try {
    const { jobId, fileType } = req.params;
    const job = jobs.get(jobId);
    
    if (!job || !job.results) {
      return res.status(404).json({ 
        success: false,
        error: 'Job or results not found' 
      });
    }

    let filePath, fileName, contentType;
    
    if (fileType === 'output') {
      filePath = job.results.outputFile;
      fileName = `${jobId}_docking_result.pdbqt`;
      contentType = 'chemical/x-pdbqt';
    } else if (fileType === 'log') {
      filePath = job.results.logFile;
      fileName = `${jobId}_docking_log.txt`;
      contentType = 'text/plain';
    } else {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid file type' 
      });
    }

    const fileContent = await fs.readFile(filePath, 'utf8');
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send(fileContent);
    
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Generate PyMOL visualization script
app.get('/api/pymol/:jobId', async (req, res) => {
  try {
    const job = jobs.get(req.params.jobId);
    
    if (!job || !job.results) {
      return res.status(404).json({ 
        success: false,
        error: 'Job or results not found' 
      });
    }

    const pymolScript = `# PyMOL script for visualizing docking results
# Job ID: ${job.id}
# Generated: ${new Date().toISOString()}

# Clear any existing objects
delete all

# Load receptor structure
# Note: Replace with actual receptor file path
# load ${job.receptorFile}, receptor
print "Load your receptor file: ${job.receptorFile}"

# Load docking results
# Note: Replace with actual output file path  
# load ${job.results.outputFile}, ligand_poses
print "Load docking results: ${job.results.outputFile}"

# Basic visualization setup
# show cartoon, receptor
# color cyan, receptor
# show sticks, ligand_poses
# color yellow, ligand_poses

# Show binding site
# select binding_site, receptor within 5 of ligand_poses
# show surface, binding_site
# set transparency, 0.3, binding_site

# Color poses by binding affinity
${job.results.poses.map((pose, i) => {
  const color = i === 0 ? 'green' : i < 3 ? 'orange' : 'red';
  return `# color ${color}, ligand_poses and model ${pose.model}  # ${pose.affinity.toFixed(2)} kcal/mol`;
}).join('\n')}

# Set optimal view
# zoom ligand_poses
# orient ligand_poses

# Add labels for best pose
# label ligand_poses and model 1, "Best: ${job.results.score.toFixed(2)} kcal/mol"

# Print results summary
print "=== Docking Results Summary ==="
print "Job ID: ${job.id}"
print "Best binding affinity: ${job.results.score.toFixed(2)} kcal/mol"
print "Number of poses: ${job.results.poses.length}"
print "=== Top 3 Poses ==="
${job.results.poses.slice(0, 3).map((pose, i) => 
  `print "Pose ${pose.model}: ${pose.affinity.toFixed(2)} kcal/mol"`
).join('\n')}

# Save session
# save ${job.id}_docking_session.pse

print "PyMOL script loaded successfully!"
print "Remember to load your actual structure files!"
`;

    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="${job.id}_pymol_script.py"`);
    res.send(pymolScript);
    
  } catch (error) {
    console.error('PyMOL script generation error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({ 
    success: false,
    error: 'Internal server error' 
  });
});

// Initialize server
const startServer = async () => {
  try {
    await createDirectories();
    
    app.listen(PORT, () => {
      console.log(`🚀 AutoDock Vina Server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
      console.log('📁 Upload directory: uploads/');
      console.log('📁 Results directory: results/');
      console.log('📁 Temp directory: temp/');
      console.log('');
      console.log('⚠️  Note: This is a simulated version for WebContainer');
      console.log('   For real AutoDock Vina integration, install:');
      console.log('   - AutoDock Vina (vina command)');
      console.log('   - OpenBabel (obabel command)');
      console.log('   - PyMOL (for visualization)');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();