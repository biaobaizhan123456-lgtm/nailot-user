/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Camera, Image, AlertCircle, RefreshCw, Hand, Info } from 'lucide-react';

interface CameraUploaderProps {
  onImageReady: (base64Data: string) => void;
  onCancel?: () => void;
}

export default function CameraUploader({ onImageReady, onCancel }: CameraUploaderProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isInitializing, setIsInitializing] = useState<boolean>(false);

  // Stop camera media streams when unmounting
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
  };

  const startCamera = async (currentFacingMode: 'user' | 'environment') => {
    setIsInitializing(true);
    setErrorMsg('');
    stopCamera();

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: currentFacingMode,
          width: { ideal: 720 },
          height: { ideal: 1280 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      setHasPermission(true);
      setIsActive(true);
    } catch (err: any) {
      console.error('Camera capture error:', err);
      setHasPermission(false);
      let localizedError = '无法访问摄像头，请检查浏览器权限设置。';
      if (err.name === 'NotAllowedError') {
        localizedError = '摄像头使用权限已被拒绝，请在浏览器或系统设置中允许本应用访问麦克风与摄像头。';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        localizedError = '未检测到可用的摄像头硬件。';
      }
      setErrorMsg(localizedError);
    } finally {
      setIsInitializing(false);
    }
  };

  // Bind video stream once the video element is mounted and active
  useEffect(() => {
    if (isActive && videoRef.current && streamRef.current) {
      const video = videoRef.current;
      video.srcObject = streamRef.current;
      video.play().catch(err => {
        console.error('播放摄像头流失败:', err);
      });
    }
  }, [isActive, facingMode]);

  const capturePhoto = () => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    const video = videoRef.current;
    
    // Maintain native video dimensions
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 1280;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Mirror the canvas if we are using front-facing camera
      if (facingMode === 'user') {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL('image/jpeg', 0.9);
      
      stopCamera();
      onImageReady(base64);
    }
  };

  const toggleFacingMode = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    if (isActive) {
      startCamera(nextMode);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onImageReady(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div id="camera_uploader_module" className="flex flex-col flex-1 items-center justify-center p-4">
      {/* Invisible file input selector */}
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {isActive ? (
        // Active Live Viewport Overlay
        <div className="relative w-full aspect-[3/4] rounded-2xl bg-black border-2 border-slate-700 shadow-lg overflow-hidden flex flex-col justify-between">
          
          {/* Snap overlay layout box guiding the hand position */}
          <div className="absolute inset-0 pointer-events-none z-10 flex flex-col items-center justify-center">
            {/* Soft vector layout guidelines for fingernail position */}
            <div className="border border-white/30 rounded-full w-[240px] h-[340px] flex items-center justify-center relative">
              <Hand className="w-24 h-24 text-white/25 stroke-[1]" />
              <div className="absolute bottom-6 text-[10px] text-white/50 tracking-widest font-mono uppercase bg-black/40 px-2 py-0.5 rounded-full">
                请将手背放入框中
              </div>
            </div>
          </div>

          <video 
            ref={videoRef}
            playsInline
            autoPlay
            muted
            className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
          />

          {/* Controller tools */}
          <div className="absolute bottom-4 inset-x-4 flex justify-between items-center z-25 bg-black/25 backdrop-blur-md p-3 rounded-xl pointer-events-auto">
            <button
              onClick={toggleFacingMode}
              className="p-2.5 rounded-full bg-slate-800/80 hover:bg-slate-700/80 text-white transition-colors"
              title="切换前后镜"
            >
              <RefreshCw className="w-5 h-5" />
            </button>

            <button
              onClick={capturePhoto}
              className="w-16 h-16 rounded-full border-4 border-white bg-organic-primary hover:bg-[#FFCC00] transition-all flex items-center justify-center p-1"
            >
              <div className="w-full h-full rounded-full bg-white transition-transform active:scale-90" />
            </button>

            <button
              onClick={stopCamera}
              className="text-xs text-white/90 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800/80"
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        // Closed state - Selection Hub
        <div className="w-full flex flex-col gap-4 py-4 h-full justify-center">
          <div className="mx-4 bg-white rounded-[24px] border border-[#EEEEEE] shadow-[0_4px_12px_rgba(0,0,0,0.06)] p-5 flex flex-col items-center gap-4">
            <div className="w-full aspect-[4/3] bg-[#FFF4BF] rounded-[20px] border border-[#FFE879] flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute inset-x-5 top-5 h-12 rounded-full bg-white/55" />
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm relative">
                <Hand className="w-10 h-10 text-[#1A1A1A] rotate-12 stroke-[1.8]" />
              </div>
              <span className="mt-3 text-[11px] font-black text-[#1A1A1A] bg-white px-3 py-1 rounded-full">手背入镜 · 指甲完整露出</span>
            </div>

            <div className="text-center max-w-sm">
              <h3 className="text-[20px] font-black text-[#1A1A1A] font-sans">上传手部照片</h3>
              <p className="text-[13px] text-[#666666] mt-2 leading-relaxed">
                请在光线充足处拍摄，手指自然张开，指甲尽量完整露出。
              </p>
            </div>

            <div className="w-full flex flex-col gap-3">
              <button
                onClick={() => startCamera(facingMode)}
                disabled={isInitializing}
                className="w-full py-4 bg-[#FFD100] hover:bg-[#FFCC00] text-[#1A1A1A] rounded-full font-black shadow-[0_8px_20px_rgba(255,209,0,0.35)] select-none text-[15px] transition-all flex items-center justify-center gap-2"
              >
                <Camera className="w-5 h-5" />
                {isInitializing ? '启动镜头中...' : '打开摄像头拍摄'}
              </button>

              <button
                onClick={triggerUploadClick}
                className="w-full py-4 bg-white hover:bg-[#F7F7F7] text-[#1A1A1A] rounded-full font-black border border-[#EEEEEE] text-[15px] transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <Image className="w-5 h-5 text-[#1A1A1A]" />
                从相册上传
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="mx-4 p-3.5 bg-white rounded-[18px] border border-[#EEEEEE] flex items-start gap-2.5 text-xs text-[#222222] shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
              <AlertCircle className="w-4 h-4 text-[#FF4D4F] shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-semibold block mb-0.5 text-[#1A1A1A]">访问受限</span>
                {errorMsg}
                <button 
                  onClick={triggerUploadClick}
                  className="mt-2 text-[#FF7A1A] font-bold hover:underline block"
                >
                  从本地相册上传一张试试 →
                </button>
              </div>
            </div>
          )}

          <div className="mx-4 bg-[#FFF4BF] rounded-[18px] border border-[#FFE879] p-3.5">
            <div className="flex items-start gap-2 text-[12px] text-[#1A1A1A] font-semibold leading-relaxed">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>请在光线充足处拍摄，手指自然张开，指甲尽量完整露出。</span>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-3 text-center">
              {['光线充足', '手指展开', '避免遮挡'].map((tip) => (
                <span key={tip} className="bg-white/80 rounded-full py-1 text-[11px] font-black text-[#1A1A1A]">{tip}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
