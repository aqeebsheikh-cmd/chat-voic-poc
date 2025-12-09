/**
 * MissingParamsError - Display error when tenantId or teamId is missing
 */

import { AlertCircle } from "lucide-react";

export function MissingParamsError() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="flex justify-center mb-4">
            <AlertCircle className="w-16 h-16 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Missing Configuration
          </h1>
          <p className="text-gray-600 mb-6">
            This application requires{" "}
            <code className="bg-gray-100 px-2 py-1 rounded">tenantId</code> and{" "}
            <code className="bg-gray-100 px-2 py-1 rounded">teamId</code>{" "}
            parameters in the URL.
          </p>
          <div className="bg-gray-50 rounded-lg p-4 text-left">
            <p className="text-sm font-semibold text-gray-700 mb-2">
              Expected URL format:
            </p>
            <code className="text-xs text-gray-600 break-all">
              {window.location.origin}
              /?tenantId=YOUR_TENANT_ID&teamId=YOUR_TEAM_ID
            </code>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Please contact your administrator for the correct URL.
          </p>
        </div>
      </div>
    </div>
  );
}
