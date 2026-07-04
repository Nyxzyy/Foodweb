import React, { useState, useRef } from 'react';
import { UploadCloud, Camera, Sparkles, Image as ImageIcon } from 'lucide-react';

export default function Dropzone({ onUpload, isLoading, onError }) {
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const processFile = (file) => {
    if (!file.type.startsWith("image/")) {
      if (onError) {
        onError("Please upload an image file (PNG, JPG, JPEG).");
      } else {
        alert("Please upload an image file (PNG, JPG, JPEG).");
      }
      return;
    }
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
    
    onUpload(file);
  };

  // Status messages shown during analysis
  const [statusIndex, setStatusIndex] = useState(0);
  const loadingStatuses = [
    "Uploading photo to backend...",
    "Gemma AI identifying food items...",
    "Estimating portion size & ingredients...",
    "Generating FDA-compliant nutrition schema...",
    "Finalizing chat session setup..."
  ];

  React.useEffect(() => {
    let interval;
    if (isLoading) {
      interval = setInterval(() => {
        setStatusIndex((prev) => (prev + 1) % loadingStatuses.length);
      }, 3500);
    } else {
      setStatusIndex(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  return (
    <div className="w-full max-w-xl mx-auto">
      <div
        className={`relative flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition-all duration-300 ${
          dragActive
            ? 'border-indigo-400 bg-indigo-500/10 scale-[1.02]'
            : 'border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/60'
        } ${isLoading ? 'pointer-events-none opacity-80' : ''}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleChange}
          disabled={isLoading}
        />

        {previewUrl ? (
          <div className="flex flex-col items-center w-full">
            <div className="relative w-48 h-48 mb-6 overflow-hidden rounded-xl border border-slate-700 shadow-md">
              <img
                src={previewUrl}
                alt="Food Preview"
                className="object-cover w-full h-full"
              />
              {isLoading && (
                <div className="absolute inset-0 bg-slate-950/70 flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            
            {isLoading ? (
              <div className="text-center">
                <p className="text-indigo-400 font-medium flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4 animate-spin text-indigo-400" />
                  Analyzing Meal
                </p>
                <p className="text-slate-400 text-xs mt-1 animate-pulse">
                  {loadingStatuses[statusIndex]}
                </p>
              </div>
            ) : (
              <button
                onClick={onButtonClick}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-lg transition-colors border border-slate-700"
              >
                Change Image
              </button>
            )}
          </div>
        ) : (
          <div className="text-center py-4 flex flex-col items-center cursor-pointer" onClick={onButtonClick}>
            <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-400 mb-4 animate-pulse-slow">
              <UploadCloud className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-slate-100 mb-1">
              Analyze your meal
            </h3>
            <p className="text-sm text-slate-400 mb-6">
              Drag and drop an image of your food, or browse your files
            </p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl transition-all shadow-lg hover:shadow-indigo-500/20 active:scale-95"
              >
                Upload Photo
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-6 flex items-center gap-1.5 justify-center">
              <Camera className="w-3.5 h-3.5" /> Supports JPG, PNG, WebP up to 10MB
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
