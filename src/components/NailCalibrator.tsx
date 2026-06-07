/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { HandNailsCoordinates, NailCoordinate } from '../types';
import { Sliders, RotateCw, Maximize, CheckCircle, Navigation, Info } from 'lucide-react';

interface NailCalibratorProps {
  handImage: string; // Base64
  coordinates: HandNailsCoordinates;
  onUpdateCoordinates: (coords: HandNailsCoordinates) => void;
  onComplete: () => void;
  handType?: string;
  skinTone?: string;
}

type FingerKey = 'thumb' | 'index' | 'middle' | 'ring' | 'pinky';

const CHINESE_FINGER_NAMES: Record<FingerKey, string> = {
  thumb: '大拇指',
  index: '食指',
  middle: '中指',
  ring: '无名指',
  pinky: '小拇指'
};

export default function NailCalibrator({
  handImage,
  coordinates,
  onUpdateCoordinates,
  onComplete,
  handType,
  skinTone
}: NailCalibratorProps) {
  const [selectedFinger, setSelectedFinger] = useState<FingerKey>('index');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const containerRef = React.useRef<HTMLDivElement | null>(null);

  // Update a single coordinate coordinate
  const handleFingerChange = (key: FingerKey, field: keyof NailCoordinate, val: number | boolean) => {
    const updated = {
      ...coordinates,
      [key]: {
        ...coordinates[key],
        [field]: val
      }
    };
    onUpdateCoordinates(updated);
  };

  // Handle click on the photo to quickly place the active finger's center
  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Shift coordinates within normal safety boundaries
    handleFingerChange(selectedFinger, 'x', Math.min(100, Math.max(0, x)));
    handleFingerChange(selectedFinger, 'y', Math.min(100, Math.max(0, y)));
  };

  const currentCoordinate = coordinates[selectedFinger];

  return (
    <div id="nail_calibrator_module" className="flex-1 flex flex-col h-full">
      {/* Visual Header feedback on hand details */}
      <div className="bg-white px-4 py-3 border-b border-organic-border shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs bg-organic-light text-organic-primary px-2.5 py-0.5 rounded-full font-bold">
            {handType || '智能分析中'}
          </span>
          <span className="text-xs bg-[#EEEEEE] text-organic-dark px-2.5 py-0.5 rounded-full font-bold">
            {skinTone || '分析肤色'}
          </span>
        </div>
        <p className="text-[11px] text-organic-muted mt-1 flex items-center gap-1.5 leading-relaxed">
          <Info className="w-3.5 h-3.5 text-organic-primary" />
          <span>点击画面直接定位指缘，拖动滑块微调大小和倾斜度</span>
        </p>
      </div>

      {/* Main interactive photograph background */}
      <div className="flex-1 relative bg-slate-900 border-b border-slate-800 flex items-center justify-center overflow-hidden min-h-[300px]">
        <div 
          ref={containerRef}
          onClick={handleContainerClick}
          className="relative w-full aspect-[3/4] max-h-[460px] bg-slate-950 overflow-hidden cursor-crosshair select-none"
        >
          <img 
            referrerPolicy="no-referrer"
            src={handImage} 
            alt="Hand for try-on calibration" 
            className="w-full h-full object-cover pointer-events-none"
          />

          {/* SVG Overlay representing scan grids and bounding vectors */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-70">
            {/* Draw delicate connections lines representing skeleton */}
            <path 
              d={`M ${(coordinates.thumb.x * 0.01 * 100)}%,${(coordinates.thumb.y * 0.01 * 100)}% 
                 L ${(coordinates.index.x * 0.01 * 100)}%,${(coordinates.index.y * 0.01 * 100)}% 
                 L ${(coordinates.middle.x * 0.01 * 100)}%,${(coordinates.middle.y * 0.01 * 100)}% 
                 L ${(coordinates.ring.x * 0.01 * 100)}%,${(coordinates.ring.y * 0.01 * 100)}% 
                 L ${(coordinates.pinky.x * 0.01 * 100)}%,${(coordinates.pinky.y * 0.01 * 100)}%`}
              fill="none"
              stroke="rgba(90, 90, 64, 0.4)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          </svg>

          {/* Render individual finger node targets */}
          {(Object.keys(coordinates) as FingerKey[]).map((key) => {
            const coord = coordinates[key];
            const isSelected = selectedFinger === key;

            return (
              <button
                key={key}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFinger(key);
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none z-20 group"
                style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
              >
                {/* Simulated fingernail sizing box visualization */}
                <div 
                  className={`absolute -translate-x-1/2 -translate-y-1/2 border-2 rounded-full pointer-events-none transition-all ${
                    isSelected ? 'border-organic-primary scale-105 bg-organic-primary/15' : 'border-slate-300 group-hover:border-organic-primary bg-black/10'
                  }`}
                  style={{
                    width: `${coord.width * 2.8}px`,
                    height: `${coord.height * 2.8}px`,
                    transform: `translate(-50%, -50%) rotate(${coord.angle}deg)`,
                  }}
                />

                {/* Drag Center Node handle button */}
                <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform active:scale-95 shadow-md ${
                  isSelected ? 'bg-organic-primary text-[#1A1A1A] scale-110' : 'bg-white text-organic-dark font-mono'
                }`}>
                  <span className="text-[9px] font-bold tracking-tighter uppercase">{key.substring(0, 1)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Adjuster Sub-panel controller */}
      <div className="bg-white px-5 py-4 flex flex-col shrink-0">
        {/* Finger selection switcher */}
        <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl overflow-x-auto select-none shrink-0">
          {(Object.keys(coordinates) as FingerKey[]).map((key) => {
            const isSelected = selectedFinger === key;
            return (
              <button
                key={key}
                onClick={() => setSelectedFinger(key)}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg text-center whitespace-nowrap transition-colors ${
                  isSelected ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {CHINESE_FINGER_NAMES[key]}
              </button>
            );
          })}
        </div>

        {/* Sliders for Width, Height, and angle */}
        <div className="mt-4 flex flex-col gap-3">
          {/* Angle Rotation Adjustment */}
          <div className="flex items-center gap-3">
            <RotateCw className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-xs text-organic-text font-bold w-12">指甲倾角</span>
            <input 
              type="range"
              min="-40"
              max="40"
              step="1"
              value={currentCoordinate.angle}
              onChange={(e) => handleFingerChange(selectedFinger, 'angle', parseInt(e.target.value))}
              className="flex-1 accent-organic-primary h-1.5 bg-organic-light rounded-lg cursor-pointer"
            />
            <span className="text-xs text-organic-muted font-mono w-8 text-right">{currentCoordinate.angle}°</span>
          </div>

          {/* Width Sizing Adjustment */}
          <div className="flex items-center gap-3">
            <Sliders className="w-4 h-4 text-organic-muted shrink-0" />
            <span className="text-xs text-organic-text font-bold w-12">指甲宽度</span>
            <input 
              type="range"
              min="3"
              max="16"
              step="0.1"
              value={currentCoordinate.width}
              onChange={(e) => handleFingerChange(selectedFinger, 'width', parseFloat(e.target.value))}
              className="flex-1 accent-organic-primary h-1.5 bg-organic-light rounded-lg cursor-pointer"
            />
            <span className="text-xs text-organic-muted font-mono w-8 text-right">{currentCoordinate.width}</span>
          </div>

          {/* Height Sizing Adjustment */}
          <div className="flex items-center gap-3">
            <Maximize className="w-4 h-4 text-organic-muted shrink-0" />
            <span className="text-xs text-organic-text font-bold w-12">指甲高度</span>
            <input 
              type="range"
              min="5"
              max="22"
              step="0.1"
              value={currentCoordinate.height}
              onChange={(e) => handleFingerChange(selectedFinger, 'height', parseFloat(e.target.value))}
              className="flex-1 accent-organic-primary h-1.5 bg-organic-light rounded-lg cursor-pointer"
            />
            <span className="text-xs text-organic-muted font-mono w-8 text-right">{currentCoordinate.height}</span>
          </div>
        </div>

        {/* Complete alignment click trigger */}
        <button
          onClick={onComplete}
          className="mt-5 w-full py-3.5 bg-organic-primary hover:bg-[#FFCC00] text-[#1A1A1A] font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-md shadow-organic-primary/10 active:scale-98 transition-all"
        >
          <CheckCircle className="w-5 h-5" />
          确认标定位置，开始试戴
        </button>
      </div>
    </div>
  );
}
