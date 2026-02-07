import { useEffect, useState } from "react";

export default function AnalysisHistory() {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    if (!open) return;

    fetch("http://localhost:8080/analysis-history")
      .then(res => res.json())
      .then(setHistory);
  }, [open]);

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed left-4 top-1/2 z-50 bg-primary text-white px-3 py-2 rounded-full shadow"
      >
        History
      </button>

      {/* Sliding panel */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-background border-r border-border z-40 transform transition-transform ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 font-semibold border-b">
          Today’s AI Analyses
        </div>

        <div className="p-4 space-y-3 overflow-y-auto">
          {history.map((item, i) => (
            <div
              key={i}
              className="p-3 rounded-lg bg-card text-sm text-muted-foreground"
            >
              <strong>Session {i + 1}</strong>
              <p className="mt-1 line-clamp-3">{item.explanation}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
