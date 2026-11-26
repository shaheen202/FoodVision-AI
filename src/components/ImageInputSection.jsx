import React, { useState, useRef, useEffect } from 'react';
import { Upload, Camera, Sparkles, RefreshCw, X, Image as ImageIcon, Video, CheckCircle } from 'lucide-react';
import { SAMPLE_FOODS } from '../data/sampleFoods';

export const ImageInputSection  = ({
  onAnalyze,
  isLoading,
  selectedImage,
  setSelectedImage,
}) => {
  const [activeMode, setActiveMode] = useState('upload');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [facingMode, setFacingMode] = useState('environment');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // Start Camera Stream
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err) {
      console.error('Camera access error:', err);
      setCameraError(
        'Unable to access camera. Please check permissions or upload an image file instead.'
      );
      setIsCameraActive(false);
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    if (activeMode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [activeMode, facingMode]);

  // Capture Snapshot from Camera
  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setSelectedImage(dataUrl);
      stopCamera();
      setActiveMode('upload');
    }
  };

  // Handle File Drag & Drop or Input
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPEG, PNG, WEBP, etc.).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (result) {
        setSelectedImage(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result;
        if (result) {
          setSelectedImage(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden p-5 sm:p-6 space-y-6">
      {/* Title & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <span>Analyze Food Image</span>
            <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
              st.file_uploader & camera
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Upload or capture food image to identify items, check freshness, and generate nutrition & recipes.
          </p>
        </div>

        {/* Input Mode Pills */}
        <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <button
            id="mode-upload-btn"
            onClick={() => setActiveMode('upload')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeMode === 'upload'
                ? 'bg-rose-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
          </button>

          <button
            id="mode-camera-btn"
            onClick={() => setActiveMode('camera')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeMode === 'camera'
                ? 'bg-rose-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Live Camera</span>
          </button>

          <button
            id="mode-samples-btn"
            onClick={() => setActiveMode('samples')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeMode === 'samples'
                ? 'bg-rose-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Presets (20+)</span>
          </button>
        </div>
      </div>

      {/* Main Container based on active mode or preview */}
      {selectedImage ? (
        /* Image Preview State */
        <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 group max-h-[420px] flex items-center justify-center">
          <img
            src={selectedImage}
            alt="Food to analyze"
            className="w-full h-auto max-h-[400px] object-contain rounded-xl"
          />

          <div className="absolute top-3 right-3 flex items-center space-x-2">
            <button
              onClick={() => setSelectedImage(null)}
              className="p-2 bg-slate-900/80 hover:bg-rose-600 text-white rounded-full backdrop-blur-md transition-colors shadow-lg"
              title="Remove image"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="absolute bottom-3 left-3 right-3 bg-slate-950/90 backdrop-blur-md p-3 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-2 text-xs text-slate-300">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-medium">Image Ready for FoodVision AI Analysis</span>
            </div>

            <button
              id="start-analyze-btn"
              onClick={() => onAnalyze(selectedImage)}
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-rose-900/30 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Analyzing Food & Freshness...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Analyze Food Now</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : activeMode === 'upload' ? (
        /* File Upload Mode */
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="border-2 border-dashed border-slate-700 hover:border-rose-500/80 bg-slate-950/60 hover:bg-slate-950/90 rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all group"
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            id="food-image-input"
          />
          <label htmlFor="food-image-input" className="cursor-pointer space-y-4 block">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-800 group-hover:bg-rose-500/10 text-rose-400 flex items-center justify-center transition-colors">
              <Upload className="w-8 h-8 group-hover:scale-110 transition-transform" />
            </div>
            <div>
              <p className="text-base font-bold text-white">
                Drop your food image here, or <span className="text-rose-400 underline">browse</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Supports Indian dishes, desserts, home meals, fruits, veggies, street food & spoiled produce.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <span className="px-2.5 py-1 rounded-md bg-slate-800 text-[11px] font-medium text-slate-300">JPG</span>
              <span className="px-2.5 py-1 rounded-md bg-slate-800 text-[11px] font-medium text-slate-300">PNG</span>
              <span className="px-2.5 py-1 rounded-md bg-slate-800 text-[11px] font-medium text-slate-300">WEBP</span>
              <span className="px-2.5 py-1 rounded-md bg-slate-800 text-[11px] font-medium text-slate-300">HEIC</span>
            </div>
          </label>
        </div>
      ) : activeMode === 'camera' ? (
        /* Live Camera Mode */
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video flex items-center justify-center">
            {cameraError ? (
              <div className="p-6 text-center space-y-3">
                <Video className="w-10 h-10 mx-auto text-rose-500" />
                <p className="text-sm text-slate-300">{cameraError}</p>
                <button
                  onClick={startCamera}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white rounded-lg"
                >
                  Retry Camera
                </button>
              </div>
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />

                {/* Grid Overlay for framing food */}
                <div className="absolute inset-0 border-2 border-rose-500/30 rounded-2xl pointer-events-none flex items-center justify-center">
                  <div className="w-3/4 h-3/4 border border-dashed border-rose-400/50 rounded-xl flex items-center justify-center">
                    <span className="text-[11px] text-rose-300/80 bg-slate-950/80 px-3 py-1 rounded-full font-mono">
                      Center Food Item in Frame
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {!cameraError && isCameraActive && (
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() =>
                  setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'))
                }
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-semibold rounded-xl flex items-center space-x-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Switch Camera</span>
              </button>

              <button
                id="capture-photo-btn"
                onClick={captureSnapshot}
                className="px-8 py-3 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-rose-900/30 flex items-center space-x-2"
              >
                <Camera className="w-5 h-5" />
                <span>Take Food Photo</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Preset Samples Mode */
        <div className="space-y-4">
          <p className="text-xs text-slate-300 font-medium">
            Select a sample food image to test instantly:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SAMPLE_FOODS.map((sample) => (
              <button
                key={sample.id}
                onClick={() => setSelectedImage(sample.imageUrl)}
                className="group relative rounded-xl overflow-hidden border border-slate-800 hover:border-rose-500 bg-slate-950 text-left transition-all hover:scale-[1.02] shadow-md"
              >
                <img
                  src={sample.imageUrl}
                  alt={sample.name}
                  className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="p-2.5 bg-slate-900/90 backdrop-blur-sm">
                  <span className="inline-block px-1.5 py-0.5 text-[9px] font-bold rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 mb-1">
                    {sample.badge}
                  </span>
                  <p className="text-xs font-bold text-white truncate">{sample.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{sample.category}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
