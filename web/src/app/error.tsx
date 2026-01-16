'use client'; // Error components must be Client Components

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#050510] text-[#E0E0E0] p-4">
      <h2 className="text-2xl font-bold text-[#FF2A6D] mb-4">Something went wrong!</h2>
      <div className="bg-[#0A0A15] p-6 rounded-xl border border-[#1F1F30] max-w-2xl w-full mb-6 overflow-auto">
        <p className="font-mono text-sm text-red-400 whitespace-pre-wrap">
          {error.message}
        </p>
        {error.stack && (
            <details className="mt-4">
                <summary className="cursor-pointer text-gray-500 hover:text-white">Stack Trace</summary>
                <pre className="mt-2 text-xs text-gray-500 whitespace-pre-wrap">
                    {error.stack}
                </pre>
            </details>
        )}
      </div>
      <button
        onClick={
          // Attempt to recover by trying to re-render the segment
          () => reset()
        }
        className="px-4 py-2 bg-[#00F3FF]/20 text-[#00F3FF] border border-[#00F3FF]/50 rounded-lg hover:bg-[#00F3FF]/30 transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
