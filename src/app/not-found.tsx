import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4">
      <div className="text-center max-w-md">
        <p className="text-6xl font-bold text-[#111827] mb-2">404</p>
        <h1 className="text-xl font-semibold text-gray-900 mb-2">
          Page not found
        </h1>
        <p className="text-sm text-gray-500 mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex px-5 py-2.5 text-sm font-medium text-white bg-[#111827] rounded-lg hover:bg-[#1f2937] transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
