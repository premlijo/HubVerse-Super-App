import React from 'react';

interface PhoneFrameProps {
  children: React.ReactNode;
}

export function PhoneFrame({ children }: PhoneFrameProps) {
  return (
    <div className="relative mx-auto w-full max-w-[395px] h-[820px] bg-slate-900 rounded-[55px] p-[10px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.4)] border-4 border-slate-800 ring-12 ring-slate-900/50 flex flex-col overflow-hidden">
      {/* Phone Camera Notch/Dynamic Island */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-50 flex items-center justify-between px-3 text-[10px] text-white">
        <div className="w-2.5 h-2.5 bg-[#0d0d0d] border border-slate-900 rounded-full"></div>
        <div className="w-1.5 h-1.5 bg-[#0f172a] rounded-full mr-2"></div>
      </div>

      {/* Internal Viewport Screen */}
      <div className="w-full h-full bg-white rounded-[45px] overflow-hidden flex flex-col relative border border-slate-950/20">
        {/* Status Bar */}
        <div className="h-10 bg-inherit flex justify-between items-center px-6 pt-2 z-40 select-none text-xs text-slate-800 font-medium">
          <span>9:41</span>
          <div className="flex items-center space-x-1.5">
            {/* Cellular Signal Strength Indicators */}
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M2 17h2v4H2zm4-4h2v8H6zm4-4h2v12h-2zm4-4h2v16h-2zm4-4h2v20h-2z" />
            </svg>
            <span className="text-[10px]">5G</span>
            {/* Battery status */}
            <div className="w-5 h-2.5 border border-current rounded-sm p-0.5 flex items-center">
              <div className="h-full w-3 bg-current rounded-2xs"></div>
            </div>
          </div>
        </div>

        {/* Dynamic content */}
        <div className="flex-1 flex flex-col overflow-hidden text-slate-900">
          {children}
        </div>

        {/* Home Screen indicator bar */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-400 rounded-full z-40"></div>
      </div>
    </div>
  );
}
