import React from 'react';
import { DemoService } from '../../services/demoService';
import { DEMO_CREDENTIALS, ENABLE_DEMO } from '../../constants';

/**
 * Demo Indicator Component
 * Shows a banner when the application is running in demo mode
 */
export const DemoIndicator: React.FC = () => {
  const isDemoMode = DemoService.isDemoMode();

  // Don't show demo indicator if demo is disabled via environment variable
  if (!isDemoMode || !ENABLE_DEMO) {
    return null;
  }

  return (
    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4">
      <div className="flex">
        <div className="flex-shrink-0">
          <svg
            className="h-5 w-5 text-blue-400"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="ml-3">
          <p className="text-sm text-blue-700">
            <strong>Demo Mode Active</strong> - You're using the demo version with sample data.
            <br />
            <span className="text-xs text-blue-600">
              Demo credentials: {DEMO_CREDENTIALS.USERNAME} / {DEMO_CREDENTIALS.PASSWORD}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default DemoIndicator;