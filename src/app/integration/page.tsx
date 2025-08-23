"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";

export default function IntegrationPage() {
  const [loading, setLoading] = useState(false);

  const handleConnect = () => {
    setLoading(true);

    const clientId = "67d7ff62d208cdd5721d204b-melhvgg8"; // Your GHL Client ID
    const redirectUri = "http://localhost:3000/integration/callback"; // Your callback page
    const scope = [
      "businesses.readonly",
      "businesses.write",
      "links.readonly",
      "lc-email.readonly",
      "links.write",
      "locations.readonly",
      "locations/customValues.readonly",
      "locations/customValues.write",
      "locations/customFields.readonly",
      "locations/customFields.write",
      "locations/tags.readonly",
      "locations/tags.write",
      "locations/templates.readonly",
      "medias.readonly",
      "medias.write",
      "funnels/redirect.readonly",
      "funnels/page.readonly",
      "funnels/funnel.readonly",
      "funnels/pagecount.readonly",
      "funnels/redirect.write",
      "oauth.write",
      "oauth.readonly",
      "saas/location.read",
      "saas/location.write",
      "socialplanner/oauth.readonly",
      "socialplanner/oauth.write",
      "socialplanner/post.readonly",
      "socialplanner/post.write",
      "socialplanner/account.readonly",
      "socialplanner/account.write",
      "socialplanner/csv.readonly",
      "socialplanner/csv.write",
      "socialplanner/category.readonly",
      "socialplanner/tag.readonly",
      "socialplanner/statistics.readonly",
      "surveys.readonly",
      "users.readonly",
      "emails/builder.write",
      "emails/builder.readonly",
      "emails/schedule.readonly",
      "blogs/post-update.write",
      "blogs/check-slug.readonly",
      "blogs/category.readonly",
      "blogs/author.readonly",
      "socialplanner/category.write",
      "socialplanner/tag.write",
      "blogs/posts.readonly",
      "blogs/list.readonly",
    ].join(" "); // GHL requires scopes as space-separated string

    const oauthUrl = `https://www.gohighlevel.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri,
    )}&response_type=code&scope=${encodeURIComponent(scope)}`;

    window.location.href = oauthUrl; // Redirect to GHL OAuth
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      {/* Card Container */}
      <div className="w-full max-w-md rounded-2xl bg-white p-10 text-center shadow-2xl">
        <h1 className="mb-4 text-4xl font-extrabold text-indigo-700">Integrations</h1>
        <p className="mb-8 text-gray-600">
          Connect your account with <span className="font-semibold">GoHighLevel</span> to start syncing your projects
          and automations.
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
