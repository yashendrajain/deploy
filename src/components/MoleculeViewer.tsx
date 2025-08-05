import React, { useEffect, useRef } from 'react';
import { Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

const MoleculeViewer: React.FC = () => {
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewerRef.current) {
      // Initialize 3D viewer with sample molecular visualization
      // In a real implementation, this would use libraries like 3Dmol.js or NGL
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 600;
      canvas.style.width = '100%';
      canvas.style.height = '400px';
      canvas.style.border = '1px solid #e5e7eb';
      canvas.style.borderRadius = '8px';
      canvas.style.backgroundColor = '#f9fafb';
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw a simple molecular representation
        ctx.fillStyle = '#6366f1';
        ctx.fillRect(350, 250, 100, 100);
        
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(400, 300, 30, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(320, 280, 20, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(480, 320, 25, 0, 2 * Math.PI);
        ctx.fill();
        
        // Add labels
        ctx.fillStyle = '#374151';
        ctx.font = '14px sans-serif';
        ctx.fillText('Receptor Binding Site', 300, 200);
        ctx.fillText('Ligand (Best Pose)', 300, 380);
        ctx.fillText('H-Bond Interactions', 500, 280);
        
        // Draw connecting lines
        ctx.strokeStyle = '#6b7280';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(400, 270);
        ctx.lineTo(340, 300);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(430, 300);
        ctx.lineTo(460, 320);
        ctx.stroke();
      }
      
      viewerRef.current.appendChild(canvas);
    }
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-600">
          Interactive 3D visualization of docking results
        </p>
        <div className="flex space-x-2">
          <button className="p-2 text-gray-400 hover:text-gray-600 border border-gray-300 rounded">
            <ZoomIn className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 border border-gray-300 rounded">
            <ZoomOut className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 border border-gray-300 rounded">
            <RotateCcw className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 border border-gray-300 rounded">
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      <div ref={viewerRef} className="relative">
        {/* 3D viewer will be mounted here */}
      </div>
      
      <div className="text-xs text-gray-500 space-y-1">
        <p><strong>Controls:</strong> Mouse drag to rotate, scroll to zoom, right-click to pan</p>
        <p><strong>Display:</strong> Receptor (blue), Ligand (red), H-bonds (dashed lines)</p>
      </div>
    </div>
  );
};

export default MoleculeViewer;