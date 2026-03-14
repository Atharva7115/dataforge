import { useState, useRef, useCallback } from "react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import GraphCanvas from "./graph/GraphCanvas";
import GraphControls from "./graph/GraphControls";
import TableDetailsPanel from "./graph/TableDetailsPanel";
import { mockTables, mockRelationships, type Relationship } from "@/data/mockSchema";

interface DataGraphExplorerProps {
  onClose: () => void;
}

const DataGraphExplorer = ({ onClose }: DataGraphExplorerProps) => {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [hoveredRel, setHoveredRel] = useState<any | null>(null);
  const [mode, setMode] = useState("all");
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const handleResetView = useCallback(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
    setSelectedTable(null);
  }, []);

  const selectedTableData = selectedTable
    ? mockTables.find((t) => t.id === selectedTable)
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      <GraphControls
        mode={mode}
        onModeChange={setMode}
        onResetView={handleResetView}
        onClose={onClose}
      />

      {/* Hover tooltip for relationship */}
      {hoveredRel && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 px-4 py-3 rounded-lg border border-border bg-card/95 backdrop-blur-md shadow-xl min-w-[300px]">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1 flex justify-between">
            <span>Join Relationship</span>
            <span className={hoveredRel.label === 'lineage' ? 'text-orange-400' : 'text-green-400'}>
              {hoveredRel.label}
            </span>
          </div>
          <div className="text-xs font-mono text-foreground space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-blue-400">{hoveredRel.source?.id || hoveredRel.source}</span>
              <span className="text-muted-foreground">→</span>
              <span className="text-blue-400">{hoveredRel.target?.id || hoveredRel.target}</span>
            </div>
            <div className="p-1.5 bg-background/50 rounded text-[11px] border border-border/50">
              {hoveredRel.join || `${hoveredRel.from?.column} → ${hoveredRel.to?.column}`}
            </div>
          </div>
        </div>
      )}

      <div className="flex-1">
        <GraphCanvas
          tables={mockTables}
          relationships={mockRelationships}
          selectedTable={selectedTable}
          hoveredRel={hoveredRel}
          mode={mode}
          onSelectTable={setSelectedTable}
          onHoverRel={setHoveredRel}
          controlsRef={controlsRef}
        />
      </div>

      {selectedTableData && (
        <TableDetailsPanel
          table={selectedTableData}
          relationships={mockRelationships}
          onClose={() => setSelectedTable(null)}
        />
      )}
    </div>
  );
};

export default DataGraphExplorer;
