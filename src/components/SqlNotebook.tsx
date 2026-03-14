import { useState, useCallback, useEffect } from "react";
import { Play, MoreHorizontal, Plus, Code, Type, Trash2, ChevronDown } from "lucide-react";

interface QueryResult {
  columns: string[];
  rows: (string | number)[][];
  rowCount: number;
  executionTime: string;
}

interface SqlCell {
  id: number;
  sql: string;
  result: QueryResult | null;
  isRunning: boolean;
  isActive: boolean;
}

const mockResults: Record<string, QueryResult> = {
  "SELECT * FROM customers LIMIT 10;": {
    columns: ["id", "name", "city", "email"],
    rows: [
      [1, "Tan", "Nagpur", "tan@example.com"],
      [2, "Raj", "Pune", "raj@example.com"],
      [3, "Priya", "Mumbai", "priya@example.com"],
    ],
    rowCount: 3,
    executionTime: "0.15s",
  },
  default: {
    columns: ["city", "total_sales"],
    rows: [
      ["Nagpur", 80000],
      ["Pune", 65000],
      ["Mumbai", 54000],
      ["Bangalore", 42000],
    ],
    rowCount: 4,
    executionTime: "0.25s",
  },
};

const getResult = (sql: string): QueryResult => {
  return mockResults[sql] || mockResults["default"];
};

interface SqlNotebookProps {
  pendingQuery?: string | null;
  onQueryConsumed?: () => void;
}

const SqlNotebook = ({ pendingQuery, onQueryConsumed }: SqlNotebookProps) => {
  const [cells, setCells] = useState<SqlCell[]>([
    {
      id: 1,
      sql: "SELECT * FROM customers LIMIT 10;",
      result: {
        columns: ["id", "name", "city", "email"],
        rows: [
          [1, "Tan", "Nagpur", "tan@example.com"],
          [2, "Raj", "Pune", "raj@example.com"],
          [3, "Priya", "Mumbai", "priya@example.com"],
        ],
        rowCount: 3,
        executionTime: "0.15s",
      },
      isRunning: false,
      isActive: true,
    },
    {
      id: 2,
      sql: "SELECT city, SUM(amount) AS total_sales\nFROM sales\nGROUP BY city\nORDER BY total_sales DESC;",
      result: {
        columns: ["city", "total_sales"],
        rows: [
          ["Nagpur", 80000],
          ["Pune", 65000],
          ["Mumbai", 54000],
          ["Bangalore", 42000],
        ],
        rowCount: 4,
        executionTime: "0.25s",
      },
      isRunning: false,
      isActive: false,
    },
  ]);

  const [activeCell, setActiveCell] = useState<number>(1);
  const nextId = cells.length > 0 ? Math.max(...cells.map((c) => c.id)) + 1 : 1;

  const addCell = (type: "code" | "text") => {
    setCells((prev) => [
      ...prev,
      { id: nextId, sql: "", result: null, isRunning: false, isActive: false },
    ]);
    setActiveCell(nextId);
  };

  const runCell = (id: number) => {
    setCells((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isRunning: true } : c))
    );
    setTimeout(() => {
      setCells((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, isRunning: false, result: getResult(c.sql) } : c
        )
      );
    }, 600);
  };

  const updateSql = (id: number, sql: string) => {
    setCells((prev) => prev.map((c) => (c.id === id ? { ...c, sql } : c)));
  };

  const deleteCell = (id: number) => {
    setCells((prev) => prev.filter((c) => c.id !== id));
  };

  // Handle external query insertion
  useEffect(() => {
    if (pendingQuery) {
      const newId = (cells.length > 0 ? Math.max(...cells.map((c) => c.id)) : 0) + 1;
      setCells((prev) => [
        ...prev,
        { id: newId, sql: pendingQuery, result: null, isRunning: false, isActive: false },
      ]);
      setActiveCell(newId);
      onQueryConsumed?.();
    }
  }, [pendingQuery]);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin">
      <div className="max-w-[1200px] mx-auto p-6 space-y-4">
        {/* Notebook controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => addCell("code")}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-border bg-surface text-foreground hover:bg-surface-hover transition-colors"
          >
            <Code className="h-3.5 w-3.5" />
            Code
          </button>
          <button
            onClick={() => addCell("text")}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-border bg-surface text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors"
          >
            <Type className="h-3.5 w-3.5" />
            Text
          </button>
        </div>

        {/* Cells */}
        {cells.map((cell, index) => (
          <div
            key={cell.id}
            onClick={() => setActiveCell(cell.id)}
            className={`rounded-lg border bg-card transition-all ${
              activeCell === cell.id
                ? "border-l-[3px] border-l-primary border-t-border border-r-border border-b-border"
                : "border-border hover:border-muted-foreground/30"
            }`}
          >
            {/* Cell header */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-border">
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-muted-foreground">
                  [{index + 1}]
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">SQL</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    runCell(cell.id);
                  }}
                  disabled={cell.isRunning}
                  className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  <Play className="h-3 w-3" />
                  {cell.isRunning ? "Running…" : "Run"}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteCell(cell.id);
                  }}
                  className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-accent transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* SQL Editor */}
            <div className="p-4">
              <textarea
                value={cell.sql}
                onChange={(e) => updateSql(cell.id, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    runCell(cell.id);
                  }
                }}
                rows={Math.max(cell.sql.split("\n").length, 2)}
                spellCheck={false}
                className="w-full font-mono text-sm text-secondary bg-transparent resize-none focus:outline-none placeholder:text-muted-foreground/50"
                placeholder="Write your SQL query here…"
              />
            </div>

            {/* Results */}
            {cell.result && (
              <div className="border-t border-border fade-in-up">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border">
                        {cell.result.columns.map((col) => (
                          <th
                            key={col}
                            className="px-4 py-2 text-left font-semibold text-muted-foreground uppercase tracking-wider text-[10px]"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {cell.result.rows.map((row, ri) => (
                        <tr
                          key={ri}
                          className={`border-b border-border last:border-0 ${
                            ri % 2 === 1 ? "bg-muted/30" : ""
                          }`}
                        >
                          {row.map((val, ci) => (
                            <td key={ci} className="px-4 py-2 font-mono text-foreground">
                              {typeof val === "number" ? val.toLocaleString() : val}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-2 border-t border-border flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span>{cell.result.rowCount} rows</span>
                  <span>·</span>
                  <span>Query executed in {cell.result.executionTime}</span>
                </div>
              </div>
            )}

            {/* Running indicator */}
            {cell.isRunning && (
              <div className="px-4 py-3 border-t border-border">
                <div className="h-1 rounded-full bg-muted overflow-hidden">
                  <div className="h-full w-1/3 rounded-full bg-primary animate-pulse" />
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Add cell button */}
        <button
          onClick={() => addCell("code")}
          className="w-full py-3 rounded-lg border border-dashed border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground/50 transition-colors flex items-center justify-center gap-2 text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Cell
        </button>
      </div>
    </div>
  );
};

export default SqlNotebook;
