"use client";

import { useEffect } from "react";

import { useSearchParams, useRouter } from "next/navigation";

export const dynamic = "force-dynamic";

const CallbackPage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const code = searchParams.get("code");

    if (code) {
      console.log("Authorization code:", code);

      fetch("/api/ghl/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
        .then((res) => res.json())
        .then((data) => {
          console.log("Token response:", data);
          router.push("/dashboard");
        })
        .catch((err) => {
          console.error("Error exchanging code:", err);
        });
    }
  }, [searchParams, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
      <div className="bg-opacity-10 flex flex-col items-center rounded-xl bg-white p-8 shadow-lg">
        <h1 className="mb-4 text-3xl font-bold">Connecting your GHL account...</h1>
        <p className="mb-6 text-center text-white/80">
          Please wait while we securely connect your GoHighLevel subaccount.
        </p>

        {/* Spinner */}
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white border-t-transparent"></div>

        {/* Optional Cancel Link */}
        <button
          onClick={() => router.push("/integration")}
          className="mt-6 rounded-full bg-white/20 px-6 py-2 font-semibold transition-colors hover:bg-white/40"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default CallbackPage;
