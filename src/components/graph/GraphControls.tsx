import { ChevronDown, RotateCcw, X } from "lucide-react";
import { useState } from "react";

interface GraphControlsProps {
  mode: string;
  onModeChange: (mode: string) => void;
  onResetView: () => void;
  onClose: () => void;
}

const GraphControls = ({ mode, onModeChange, onResetView, onClose }: GraphControlsProps) => {
  const [modeOpen, setModeOpen] = useState(false);

  const modes = [
    { id: "all", label: "All Relationships" },
    { id: "schema", label: "Schema Relationships" },
    { id: "lineage", label: "Table Lineage" },
  ];

  return (
    <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
      <div className="flex items-center gap-2 pointer-events-auto">
        <div className="relative">
          <button
            onClick={() => setModeOpen(!modeOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-border bg-card/90 backdrop-blur-md text-foreground hover:bg-surface-hover transition-colors"
          >
            <span className="text-muted-foreground">Mode</span>
            <span className="font-medium">{modes.find((m) => m.id === mode)?.label}</span>
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          </button>
          {modeOpen && (
            <div className="absolute top-full mt-1 left-0 min-w-[180px] rounded-md border border-border bg-card/95 backdrop-blur-md shadow-lg py-1">
              {modes.map((m) => (
                <button
                  key={m.id}
                  onClick={() => { onModeChange(m.id); setModeOpen(false); }}
                  className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${
                    mode === m.id ? "text-primary bg-muted" : "text-foreground hover:bg-surface-hover"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={onResetView}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-border bg-card/90 backdrop-blur-md text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          Reset View
        </button>
      </div>

      <div className="flex items-center gap-3 pointer-events-auto">
        <div className="flex items-center gap-3 px-3 py-1.5 rounded-md bg-card/90 backdrop-blur-md border border-border">
          <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-blue-500" /> Tables
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> PK
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-purple-500" /> FK
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-green-500" /> Joins
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-orange-500" /> Lineage
          </span>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-md border border-border bg-card/90 backdrop-blur-md text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default GraphControls;
