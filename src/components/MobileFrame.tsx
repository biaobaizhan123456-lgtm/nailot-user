/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Signal, Battery, Wifi } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
  title?: string;
}

export default function MobileFrame({ children, title }: MobileFrameProps) {
  // Current time for the status bar
  const currentTime = new Date().toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  return (
    <div id="nailtry-applet-root" className="w-full h-full flex items-center justify-center p-0 font-sans antialiased text-[#222222]">

      {/* Main Bezel Container */}
      <div 
        id="phone_outer_bezel" 
        className="relative w-full max-w-[393px] h-full sm:h-[852px] sm:rounded-[42px] bg-[#1A1A1A] border-0 sm:border-[10px] border-[#1A1A1A] shadow-none sm:shadow-[0_18px_45px_-18px_rgba(0,0,0,0.35)] flex flex-col overflow-hidden transition-all duration-300"
      >
        {/* Dynamic Island Notch (Only visible on desktop/wrapper size helper) */}
        <div className="hidden sm:block absolute top-[11px] left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-full z-50 flex items-center justify-center">
          <div className="w-2 h-2 bg-zinc-900 rounded-full absolute right-5" />
          <div className="w-3 h-1 bg-zinc-900 rounded-full absolute left-4" />
        </div>

        {/* Mobile Device Status Bar */}
        <div className="px-6 pt-3 pb-2 bg-white flex justify-between items-center text-xs font-semibold text-[#222222] z-40 relative shrink-0 border-b border-[#EEEEEE]">
          <span className="tracking-wide">{currentTime}</span>
          <div className="flex items-center gap-1.5">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-4 h-4" />
          </div>
        </div>

        {/* Inside Main Application Viewport */}
        <div className="flex-1 flex flex-col bg-[#F7F7F7] relative overflow-y-auto overflow-x-hidden">
          {children}
        </div>

        {/* Home Indicator bar on mobile devices */}
        <div className="hidden sm:flex h-5 bg-white justify-center items-center pb-1.5 shrink-0 z-40">
          <div className="w-28 h-1 bg-[#1A1A1A]/20 rounded-full" />
        </div>
      </div>
    </div>
  );
}
