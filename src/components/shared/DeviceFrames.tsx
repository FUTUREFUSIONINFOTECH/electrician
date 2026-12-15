import React from 'react';
import { BatteryCharging, Lock, Signal, Wifi } from 'lucide-react';

interface AndroidPhoneFrameProps {
  children: React.ReactNode;
  deviceLabel?: string;
}

export const AndroidPhoneFrame: React.FC<AndroidPhoneFrameProps> = ({
  children,
  deviceLabel = 'Android 15 · Mobile Preview',
}) => {
  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative w-full max-w-[396px] sm:bg-slate-900 sm:rounded-[44px] sm:p-[11px] sm:shadow-2xl sm:ring-1 sm:ring-slate-700/80">
        {/* Android Hardware Side Buttons (Power & Volume) */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -right-[4px] top-28 w-[3px] h-12 bg-slate-700 rounded-r-sm"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -right-[4px] top-44 w-[3px] h-20 bg-slate-700 rounded-r-sm"
        />

        {/* Inner Android Screen */}
        <div className="relative w-full bg-white sm:rounded-[34px] overflow-hidden flex flex-col h-[calc(100vh-48px)] sm:h-[750px] border border-slate-200 sm:border-slate-800">
          {/* Android System Status Bar with Punch-Hole Camera */}
          <div className="hidden sm:flex items-center justify-between px-6 pt-2.5 pb-1.5 bg-white text-slate-900 text-[11px] font-mono font-medium shrink-0 relative border-b border-slate-100">
            <span className="tabular-nums">16:50</span>

            {/* Center Punch-Hole Front Camera */}
            <div
              aria-hidden="true"
              className="w-3 h-3 rounded-full bg-slate-900 ring-2 ring-slate-800/30 absolute left-1/2 -translate-x-1/2 top-2"
            />

            <div className="flex items-center gap-1.5 text-slate-700">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <BatteryCharging className="w-3.5 h-3.5" />
              <span className="tabular-nums">94%</span>
            </div>
          </div>

          {/* App Content Viewport */}
          <div className="flex-1 flex flex-col min-h-0 relative overflow-hidden">
            {children}
          </div>

          {/* Android Gesture Navigation Pill Bar */}
          <div
            aria-hidden="true"
            className="hidden sm:flex items-center justify-center py-2 bg-white border-t border-slate-100 shrink-0"
          >
            <div className="w-28 h-1 bg-slate-800/80 rounded-full" />
          </div>
        </div>
      </div>

      <p className="hidden sm:block text-xs text-slate-500 mt-3 font-medium">
        {deviceLabel}
      </p>
    </div>
  );
};

interface DesktopMonitorFrameProps {
  children: React.ReactNode;
  url?: string;
  rightLabel?: string;
}

export const DesktopMonitorFrame: React.FC<DesktopMonitorFrameProps> = ({
  children,
  url = 'https://ops.servicemanagementsystem.in/admin',
  rightLabel = 'Office Web Application',
}) => {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-2 sm:px-6 py-4 sm:py-6 flex flex-col items-center">
      {/* Monitor Outer Chassis */}
      <div className="w-full bg-slate-900 rounded-t-2xl rounded-b-xl p-2.5 sm:p-3.5 shadow-2xl border border-slate-700/80">
        {/* Top Webcam Housing */}
        <div className="hidden sm:flex justify-center pb-2">
          <div className="w-2 h-2 rounded-full bg-slate-700 ring-1 ring-slate-600" />
        </div>

        {/* Display Panel */}
        <div className="w-full bg-slate-50 rounded-lg overflow-hidden border border-slate-800 flex flex-col">
          {/* Browser Address Chrome */}
          <div className="hidden sm:flex items-center justify-between gap-4 px-4 h-9 bg-slate-100 border-b border-slate-200 text-xs text-slate-600 shrink-0">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
            </div>

            <div className="flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 rounded-md w-full max-w-md text-[11px] font-mono text-slate-700">
              <Lock className="w-3 h-3 text-emerald-700 shrink-0" />
              <span className="truncate">{url}</span>
            </div>

            <span className="text-[11px] text-slate-500 whitespace-nowrap">
              {rightLabel}
            </span>
          </div>

          {/* Scrollable Web App Viewport inside Monitor */}
          <div className="w-full h-[calc(100vh-140px)] min-h-[560px] max-h-[780px] overflow-y-auto bg-slate-50">
            {children}
          </div>
        </div>

        {/* Monitor Bottom Chin */}
        <div className="hidden sm:flex items-center justify-center pt-2.5 pb-0.5">
          <div className="w-8 h-1 bg-slate-700 rounded-full" />
        </div>
      </div>

      {/* Matte Black Monitor Stand Neck & Base */}
      <div aria-hidden="true" className="hidden sm:flex flex-col items-center">
        <div className="w-28 h-10 bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950 border-x border-neutral-800" />
        <div className="w-64 h-2.5 bg-gradient-to-r from-neutral-950 via-neutral-800 to-neutral-950 rounded-t-md border border-neutral-800 shadow-lg" />
      </div>
    </div>
  );
};
