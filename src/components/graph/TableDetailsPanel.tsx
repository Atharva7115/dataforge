import { X } from "lucide-react";
import type { TableNode, Relationship } from "@/data/mockSchema";

interface TableDetailsPanelProps {
  table: TableNode;
  relationships: Relationship[];
  onClose: () => void;
}

const TableDetailsPanel = ({ table, relationships, onClose }: TableDetailsPanelProps) => {
  const tableRels = relationships.filter(
    (r) => r.from.table === table.id || r.to.table === table.id
  );

  return (
    <div className="absolute right-4 top-16 bottom-4 w-80 z-10 rounded-lg border border-border bg-card/95 backdrop-blur-md shadow-2xl overflow-hidden flex flex-col">
      <div className="px-4 py-4 border-b border-border space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-foreground font-mono tracking-tight">{table.name}</h3>
          <button onClick={onClose} className="p-1 rounded text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {table.tableType === "fact" ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-500/20 text-orange-500 border border-orange-500/30">
              FACT TABLE
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-500 border border-blue-500/30">
              DIMENSION TABLE
            </span>
          )}
          {table.isDerived && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary/20 text-primary border border-primary/30">
              DERIVED
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-6">
        {/* Metadata Summary */}
        {table.metadata && (
          <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-muted/20 border border-border/50">
            <div>
              <div className="text-[9px] uppercase text-muted-foreground mb-0.5">Estimated Rows</div>
              <div className="text-sm font-semibold text-foreground">{table.metadata.rows.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-[9px] uppercase text-muted-foreground mb-0.5">Last Updated</div>
              <div className="text-sm font-semibold text-foreground">{table.metadata.lastUpdated}</div>
            </div>
            <div className="col-span-2 pt-1 border-t border-border/30">
              <div className="text-[9px] uppercase text-muted-foreground mb-0.5">Source System</div>
              <div className="text-xs font-medium text-foreground">{table.metadata.source}</div>
            </div>
          </div>
        )}

        {/* Columns */}
        <div>
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
            <span>Columns</span>
            <span className="h-px flex-1 bg-border/50" />
          </h4>
          <div className="space-y-1">
            {table.columns.map((col) => (
              <div key={col.name} className="flex items-center justify-between py-1.5 px-2 rounded text-xs hover:bg-muted/50 transition-colors group">
                <div className="flex items-center gap-2">
                  <span className={`font-mono font-medium ${col.isPK ? "text-amber-400" : col.isFK ? "text-purple-400" : "text-foreground"}`}>
                    {col.name}
                  </span>
                  {col.isPK && <div className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]" />}
                  {col.isFK && <div className="h-1.5 w-1.5 rounded-full bg-purple-500 shadow-[0_0_5px_rgba(168,85,247,0.5)]" />}
                </div>
                <span className="text-muted-foreground/70 group-hover:text-muted-foreground tracking-tight">{col.type}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Relationships */}
        {tableRels.length > 0 && (
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
              <span>Join Relationships</span>
              <span className="h-px flex-1 bg-border/50" />
            </h4>
            <div className="space-y-2">
              {tableRels.map((rel) => (
                <div key={rel.id} className="p-3 rounded-lg border border-border/50 bg-muted/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-muted-foreground">{rel.joinType}</span>
                    <span className="px-1.5 py-0.5 rounded bg-background border border-border text-[9px] text-foreground font-mono">{rel.cardinality}</span>
                  </div>
                  <div className="text-[11px] font-mono leading-relaxed">
                    <span className="text-blue-400">{rel.from.table.split('_')[1] || rel.from.table}</span>
                    <span className="text-muted-foreground">.{rel.from.column}</span>
                    <div className="text-center py-0.5 text-muted-foreground/50">||</div>
                    <span className="text-blue-400">{rel.to.table.split('_')[1] || rel.to.table}</span>
                    <span className="text-muted-foreground">.{rel.to.column}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Derived SQL */}
        {table.isDerived && table.derivedSQL && (
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Source SQL</h4>
            <pre className="p-3 rounded bg-background text-[11px] font-mono text-foreground whitespace-pre-wrap border border-border">
              {table.derivedSQL}
            </pre>
          </div>
        )}

        {table.isDerived && table.derivedFrom && (
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Derived From</h4>
            <div className="flex flex-wrap gap-1.5">
              {table.derivedFrom.map((t) => (
                <span key={t} className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-medium">
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TableDetailsPanel;
