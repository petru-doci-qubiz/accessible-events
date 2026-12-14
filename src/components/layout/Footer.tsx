import { useNavigate } from "react-router-dom";
import { resetSeedData } from "@/lib/seed";

export function Footer() {
  const navigate = useNavigate();

  // Hidden facilitator convenience: wipes localStorage and reseeds demo data.
  const handleReset = () => {
    resetSeedData();
    navigate("/login");
    window.location.reload();
  };

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-xs text-slate-600">
        <span>© 2026 Eventer — a demo app for the accessibility workshop.</span>
        <button
          type="button"
          onClick={handleReset}
          className="rounded text-slate-600 hover:text-slate-800"
          title="Reset demo data"
          aria-label="Reset demo data"
        >
          reset
        </button>
      </div>
    </footer>
  );
}
