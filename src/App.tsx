import React, { useState } from 'react';
import {
  Maximize2,
  Monitor,
  Package,
  Palette,
  RotateCcw,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { SystemProvider, useSystem } from './context/SystemContext';
import { APP_LOGO_URL } from './data/seedData';
import { CustomerMobileApp } from './components/mobile/CustomerMobileApp';
import { FieldEmployeeApp } from './components/mobile/FieldEmployeeApp';
import { PurchaseMobileApp } from './components/mobile/PurchaseMobileApp';
import { DesktopMonitorFrame } from './components/shared/DeviceFrames';
import { ImageWithFallback } from './components/shared/ImageWithFallback';
import { WebAdminShell } from './components/web/WebAdminShell';
import { APP_THEMES } from './theme/themes';

const AppWorkspace: React.FC = () => {
  const {
    platformView,
    setPlatformView,
    appTheme,
    setAppTheme,
    resetDemoData,
    toastMessage,
  } = useSystem();
  const [monitorFrameMode, setMonitorFrameMode] = useState(true);
  const isWebView = platformView === 'web_admin';

  return (
    <div className="min-h-screen flex flex-col bg-slate-200/60">
      {/* Compact Global Platform Switcher Bar */}
      <div className="no-print lg:sticky lg:top-0 z-50 bg-slate-900 text-white border-b border-slate-800 px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <ImageWithFallback
            src={APP_LOGO_URL}
            alt="SERVICE MANAGEMENT SYSTEM Logo"
            className="h-11 w-16 rounded-lg object-contain bg-slate-950 border border-amber-400/40 shrink-0"
          />
          <span className="text-xs sm:text-sm font-bold tracking-tight whitespace-nowrap">
            SERVICE MANAGEMENT SYSTEM
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-800 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setPlatformView('web_admin')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              platformView === 'web_admin'
                ? 'bg-white text-slate-900'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Office Web App</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatformView('purchase_mobile')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              platformView === 'purchase_mobile'
                ? 'bg-white text-slate-900'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Purchase Mobile App</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatformView('employee_app')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              platformView === 'employee_app'
                ? 'bg-white text-slate-900'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Employee Mobile App</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatformView('customer_app')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              platformView === 'customer_app'
                ? 'bg-white text-slate-900'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Customer Web & App</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* App Theme Color Swatches */}
          <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-800 rounded-lg">
            <Palette className="w-3.5 h-3.5 text-slate-300 mr-0.5 hidden sm:block" />
            {APP_THEMES.map((preset) => {
              const active = appTheme === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={`Theme: ${preset.label}`}
                  aria-label={`Switch theme to ${preset.label}`}
                  onClick={() => setAppTheme(preset.id)}
                  className={`w-4 h-4 sm:w-5 sm:h-5 rounded-md flex items-center justify-center transition-transform ${
                    active ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${preset.swatchPrimary} 55%, ${preset.swatchAccent} 55%)`,
                  }}
                />
              );
            })}
            <span className="hidden xl:inline text-[11px] font-medium text-slate-300 pl-1 whitespace-nowrap">
              {APP_THEMES.find((t) => t.id === appTheme)?.label}
            </span>
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            title="Reset all demo data back to fresh initial records"
            className="px-2.5 py-1 text-xs font-semibold text-amber-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-amber-400/30 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset Demo Data</span>
            <span className="sm:hidden">Reset</span>
          </button>

          {isWebView && (
            <button
              type="button"
              onClick={() => setMonitorFrameMode((v) => !v)}
              className="hidden md:inline-flex px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md items-center gap-1.5 whitespace-nowrap"
            >
              <Maximize2 className="w-3 h-3" />
              <span>{monitorFrameMode ? 'Full Screen' : 'Monitor Frame'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Application Viewport */}
      <div className="flex-1">
        {platformView === 'web_admin' &&
          (monitorFrameMode ? (
            <DesktopMonitorFrame url="https://ops.servicemanagementsystem.in">
              <WebAdminShell embeddedInMonitor />
            </DesktopMonitorFrame>
          ) : (
            <WebAdminShell />
          ))}
        {platformView === 'purchase_mobile' && <PurchaseMobileApp />}
        {platformView === 'employee_app' && <FieldEmployeeApp />}
        {platformView === 'customer_app' && <CustomerMobileApp />}
      </div>

      {/* Transient Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg border border-slate-700 max-w-sm"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <SystemProvider>
      <AppWorkspace />
    </SystemProvider>
  );
}
