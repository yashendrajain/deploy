# AutoDock Vina Virtual Docking Web Application

A comprehensive web application for performing molecular docking simulations using AutoDock Vina with real-time job management and PyMOL visualization.

## Features

- **File Upload**: Support for PDB, PDBQT, SDF, and MOL2 molecular structure files
- **Real AutoDock Vina Integration**: Actual docking calculations using AutoDock Vina
- **Parameter Configuration**: Complete control over docking parameters
- **Job Queue Management**: Real-time status tracking and progress monitoring
- **PyMOL Visualization**: Generate PyMOL scripts for 3D molecular visualization
- **Results Analysis**: Detailed binding affinity analysis and pose comparison
- **File Downloads**: Download docking results, logs, and visualization scripts

## Prerequisites

Before running this application, ensure you have the following installed:

### Required Software
1. **Node.js** (v16 or higher)
2. **AutoDock Vina** - Install from [AutoDock Vina website](https://vina.scripps.edu/)
3. **OpenBabel** - For molecular file format conversion
4. **PyMOL** (optional) - For 3D molecular visualization

### Installation Commands

#### Ubuntu/Debian:
```bash
# Install AutoDock Vina
sudo apt-get update
sudo apt-get install autodock-vina

# Install OpenBabel
sudo apt-get install openbabel

# Install PyMOL (optional)
sudo apt-get install pymol
```

#### macOS (using Homebrew):
```bash
# Install AutoDock Vina
brew install autodock-vina

# Install OpenBabel
brew install open-babel

# Install PyMOL (optional)
brew install pymol
```

#### Windows:
- Download AutoDock Vina from the official website
- Install OpenBabel from [OpenBabel website](http://openbabel.org/)
- Install PyMOL from [PyMOL website](https://pymol.org/)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd autodock-vina-webapp
```

2. Install dependencies:
```bash
npm install
```

3. Verify AutoDock Vina installation:
```bash
vina --help
```

4. Verify OpenBabel installation:
```bash
obabel --help
```

## Usage

### Development Mode

Run both the frontend and backend simultaneously:
```bash
npm run dev:full
```

This will start:
- Backend server on `http://localhost:3001`
- Frontend development server on `http://localhost:5173`

### Production Mode

1. Build the frontend:
```bash
npm run build
```

2. Start the backend server:
```bash
npm run server
```

3. Serve the built frontend files through the backend server.

## How to Use

1. **Upload Files**: 
   - Navigate to the "Upload Files" tab
   - Upload your ligand file (small molecule) in PDB, PDBQT, SDF, or MOL2 format
   - Upload your receptor file (protein) in PDB or PDBQT format

2. **Configure Parameters**:
   - Go to the "Parameters" tab
   - Set the search space center coordinates (X, Y, Z)
   - Define the search space size
   - Adjust algorithm parameters (exhaustiveness, number of modes, energy range)

3. **Submit Job**:
   - Click "Start Docking Simulation" to submit the job
   - The job will be added to the queue and processed automatically

4. **Monitor Progress**:
   - Check the "Job Queue" tab to monitor job status and progress
   - Jobs will show real-time progress updates

5. **View Results**:
   - Once completed, view results in the "Results" tab
   - Download PDBQT output files, log files, and PyMOL scripts
   - Analyze binding affinities and poses

## PyMOL Visualization

1. Download the PyMOL script from the results page
2. Open PyMOL on your computer
3. Run the script: `run job_id_pymol_script.py`
4. The visualization will automatically load:
   - Receptor structure (cyan cartoon)
   - Ligand poses (colored by binding affinity)
   - Binding site surface
   - Hydrogen bond interactions

## File Structure

```
├── server/
│   └── index.js          # Backend server with AutoDock Vina integration
├── src/
│   ├── components/       # React components
│   ├── services/         # API service layer
│   └── App.tsx          # Main application component
├── uploads/             # Uploaded molecular files
├── results/             # Docking results and output files
└── temp/               # Temporary processing files
```

## API Endpoints

- `POST /api/upload` - Upload molecular files
- `POST /api/dock` - Submit docking job
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/:jobId` - Get specific job status
- `GET /api/download/:jobId/:fileType` - Download result files
- `GET /api/pymol/:jobId` - Download PyMOL visualization script

## Troubleshooting

### Common Issues

1. **"vina command not found"**
   - Ensure AutoDock Vina is installed and in your PATH
   - Try running `which vina` to verify installation

2. **"obabel command not found"**
   - Install OpenBabel using your system's package manager
   - Verify with `which obabel`

3. **File upload fails**
   - Check file format (must be PDB, PDBQT, SDF, or MOL2)
   - Ensure file size is under 50MB
   - Verify file is not corrupted

4. **Job fails with conversion error**
   - Ensure OpenBabel is properly installed
   - Check that input files are valid molecular structures

### Performance Tips

- Use PDBQT files when possible to skip conversion steps
- Adjust exhaustiveness based on your computational resources
- Smaller search spaces will complete faster
- Consider running multiple smaller jobs instead of one large job

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License. See LICENSE file for details.

## Citation

If you use this application in your research, please cite:

- AutoDock Vina: Trott, O., & Olson, A. J. (2010). AutoDock Vina: improving the speed and accuracy of docking with a new scoring function, efficient optimization, and multithreading. Journal of computational chemistry, 31(2), 455-461.

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Review AutoDock Vina documentation
3. Open an issue on the project repository