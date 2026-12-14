import { Link } from "react-router-dom";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <div className="text-5xl font-bold text-slate-600">404</div>
      <h1 className="text-lg font-semibold text-slate-700">
        This page could not be found
      </h1>
      <div className="text-sm text-slate-600">
        The page you are looking for might have been moved or never existed.
      </div>
      <Link
        to="/dashboard"
        className="mt-2 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
