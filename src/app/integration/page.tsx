("use client");

export const dynamic = "force-dynamic";

import { useState } from "react";

export default function IntegrationPage() {
  const [loading, setLoading] = useState(false);

  const handleConnect = () => {
    setLoading(true);
    // 👉 Replace this with your actual n8n or backend OAuth start URL
    window.location.href = "https://n8n.srv931089.hstgr.cloud/webhook/oauth-callback";
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      {/* Card Container */}
      <div className="w-full max-w-md rounded-2xl bg-white p-10 text-center shadow-2xl">
        <h1 className="mb-4 text-4xl font-extrabold text-indigo-700">Integrations</h1>
        <p className="mb-8 text-gray-600">
          Connect your account with <span className="font-semibold">GoHighLevel</span>
          to start syncing your projects and automations.
        </p>

        {/* Button */}
        <button
          onClick={handleConnect}
          disabled={loading}
          className="w-full rounded-xl bg-indigo-600 px-6 py-4 font-semibold text-white shadow-lg transition-all duration-200 hover:bg-indigo-700 hover:shadow-xl active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Connecting..." : "🔗 Connect to GHL"}
        </button>
      </div>
    </div>
  );
}
