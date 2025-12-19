// components/UploadView.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

const UploadView: React.FC = () => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const router = useRouter();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    // Check if it's an Excel file
    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      alert('Please upload a valid Excel file (.xlsx or .xls)');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate file upload and processing
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          
          // Show success message and redirect to dashboard after a brief delay
          setTimeout(() => {
            alert('File uploaded successfully! Redirecting to dashboard...');
            router.push('/dashboard');
          }, 500);
          
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleNavigateToDashboard = () => {
    router.push('/dashboard');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Upload Project Data</h1>
        <p className="text-gray-600">Upload an Excel file to populate the dashboard with your project data.</p>
      </div>

      <div
        className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all duration-200 mb-6 ${
          isDragOver 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-blue-400 hover:bg-blue-25'
        } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isUploading && document.getElementById('file-input')?.click()}
      >
        {isUploading ? (
          <div className="space-y-4">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
            <div>
              <p className="font-medium text-gray-700">Processing your file...</p>
              <p className="text-sm text-gray-500 mt-1">This may take a few moments</p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-500">{uploadProgress}% complete</p>
          </div>
        ) : (
          <>
            <i className="fas fa-cloud-upload-alt text-5xl text-gray-400 mb-4"></i>
            <p className="text-gray-700 font-medium text-lg mb-2">
              Drag & drop your Excel file here
            </p>
            <p className="text-gray-500 mb-4">
              or click to browse files
            </p>
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Choose File
            </button>
            <p className="text-sm text-gray-400 mt-3">
              Supports .xlsx and .xls files
            </p>
          </>
        )}
      </div>

      <input
        id="file-input"
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileSelect}
        className="hidden"
        disabled={isUploading}
      />


      <div className="bg-blue-50 rounded-lg border border-blue-200 p-4 mt-6">
        <h3 className="font-medium text-blue-700 mb-2 flex items-center gap-2">
          <i className="fas fa-info-circle"></i>
          Getting Started
        </h3>
        <p className="text-blue-600 text-sm">
          After uploading your Excel file, you'll be automatically redirected to the dashboard to see your project data with charts and metrics.
        </p>
      </div>
    </div>
  );
};

export default UploadView;