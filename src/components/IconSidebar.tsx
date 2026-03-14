import { useState } from "react";
import {
  FolderOpen,
  Database,
  FileText,
  Bell,
  Clock,
  Server,
  ChevronDown,
  ChevronRight,
  Table,
  X,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";

type PanelType = "workspace" | "explorer" | "queries" | "alerts" | "history" | "warehouse" | null;

const sidebarItems: { id: PanelType; icon: any; label: string; badge?: number }[] = [
  { id: "workspace", icon: FolderOpen, label: "Workspace" },
  { id: "explorer", icon: Database, label: "Data Explorer" },
  { id: "queries", icon: FileText, label: "Queries" },
  { id: "alerts", icon: Bell, label: "Alerts", badge: 2 },
  { id: "history", icon: Clock, label: "Query History" },
  { id: "warehouse", icon: Server, label: "SQL Warehouse" },
];

const tables = ["customers", "orders", "sales", "products"];

const savedQueries = [
  { name: "Top Customers", sql: "SELECT name, SUM(amount) as total FROM customers c JOIN sales s ON c.id = s.customer_id GROUP BY name ORDER BY total DESC LIMIT 10;" },
  { name: "Daily Sales", sql: "SELECT DATE(created_at) as day, SUM(amount) as revenue FROM sales GROUP BY day ORDER BY day DESC;" },
  { name: "Revenue Report", sql: "SELECT city, SUM(amount) as total_sales FROM sales GROUP BY city ORDER BY total_sales DESC;" },
];

const alerts = [
  {
    name: "High Failed Transactions",
    query: "SELECT COUNT(*) FROM failed_orders",
    condition: "count > 100",
    status: "triggered",
  },
  {
    name: "Low Inventory Alert",
    query: "SELECT COUNT(*) FROM products WHERE stock < 10",
    condition: "count > 5",
    status: "ok",
  },
];

const historyItems = [
  { sql: "SELECT * FROM customers", time: "0.15s", ts: "2 min ago", status: "success" },
  { sql: "SELECT SUM(amount) FROM sales", time: "0.25s", ts: "8 min ago", status: "success" },
  { sql: "SELECT city, COUNT(*) FROM orders", time: "1.2s", ts: "15 min ago", status: "success" },
  { sql: "SELECT * FROM nonexistent_table", time: "0.01s", ts: "22 min ago", status: "error" },
];

interface IconSidebarProps {
  onInsertQuery: (sql: string) => void;
}

const IconSidebar = ({ onInsertQuery }: IconSidebarProps) => {
  const [activePanel, setActivePanel] = useState<PanelType>(null);
  const [expandedTable, setExpandedTable] = useState<string | null>(null);

  const togglePanel = (id: PanelType) => {
    setActivePanel(activePanel === id ? null : id);
  };

  return (
    <div className="flex h-full shrink-0">
      {/* Icon Rail */}
      <div className="w-14 flex flex-col items-center py-3 gap-1 border-r border-border bg-background">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePanel === item.id;
          return (
            <button
              key={item.id}
              onClick={() => togglePanel(item.id)}
              className={`relative w-10 h-10 rounded-lg flex items-center justify-center transition-colors group ${
                isActive ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
              title={item.label}
            >
              <Icon className="h-[18px] w-[18px]" />
              {item.badge && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary text-[9px] font-bold text-primary-foreground flex items-center justify-center">
                  {item.badge}
                </span>
              )}
              {/* Tooltip */}
              <span className="absolute left-full ml-2 px-2 py-1 text-xs rounded bg-card text-foreground border border-border opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity z-50">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Expandable Panel */}
      {activePanel && (
        <div className="w-[280px] border-r border-border bg-card animate-slide-in overflow-y-auto scrollbar-thin">
          <div className="flex items-center justify-between p-3 border-b border-border">
            <span className="text-sm font-semibold text-foreground">
              {sidebarItems.find((i) => i.id === activePanel)?.label}
            </span>
            <button onClick={() => setActivePanel(null)} className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {activePanel === "explorer" && (
            <div className="p-3 space-y-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-md border border-border bg-surface">
                  <Database className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">Database</span>
                  <span className="text-foreground font-medium ml-auto">warehouse_db</span>
                  <ChevronDown className="h-3 w-3 text-muted-foreground" />
                </div>
                <div className="flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-md border border-border bg-surface">
                  <FolderOpen className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">Schema</span>
                  <span className="text-foreground font-medium ml-auto">public</span>
                  <ChevronDown className="h-3 w-3 text-muted-foreground" />
                </div>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1">Tables</span>
                {tables.map((table) => (
                  <button
                    key={table}
                    onClick={() => onInsertQuery(`SELECT * FROM ${table} LIMIT 10;`)}
                    className="w-full flex items-center gap-2 px-2 py-1.5 text-xs rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors group"
                  >
                    <Table className="h-3.5 w-3.5 text-secondary" />
                    <span>{table}</span>
                    <span className="ml-auto text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">+ query</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activePanel === "queries" && (
            <div className="p-3 space-y-1">
              {savedQueries.map((q) => (
                <button
                  key={q.name}
                  onClick={() => onInsertQuery(q.sql)}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-xs rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                >
                  <FileText className="h-3.5 w-3.5 text-secondary" />
                  <span>{q.name}</span>
                </button>
              ))}
            </div>
          )}

          {activePanel === "alerts" && (
            <div className="p-3 space-y-2">
              {alerts.map((a) => (
                <div key={a.name} className="p-2.5 rounded-lg border border-border bg-surface space-y-1.5">
                  <div className="flex items-center gap-2">
                    {a.status === "triggered" ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <CheckCircle className="h-3.5 w-3.5 text-success" />
                    )}
                    <span className="text-xs font-medium text-foreground">{a.name}</span>
                  </div>
                  <code className="block text-[10px] font-mono text-secondary bg-muted px-2 py-1 rounded">{a.query}</code>
                  <span className="text-[10px] text-muted-foreground">Condition: {a.condition}</span>
                </div>
              ))}
            </div>
          )}

          {activePanel === "history" && (
            <div className="p-3 space-y-1">
              {historyItems.map((h, i) => (
                <button
                  key={i}
                  onClick={() => onInsertQuery(h.sql + ";")}
                  className="w-full text-left px-2.5 py-2 rounded-md hover:bg-accent transition-colors space-y-1"
                >
                  <code className="block text-[11px] font-mono text-foreground truncate">{h.sql}</code>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    {h.status === "success" ? (
                      <CheckCircle className="h-3 w-3 text-success" />
                    ) : (
                      <XCircle className="h-3 w-3 text-destructive" />
                    )}
                    <span>{h.time}</span>
                    <span>·</span>
                    <span>{h.ts}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activePanel === "warehouse" && (
            <div className="p-3 space-y-3">
              <div className="p-3 rounded-lg border border-border bg-surface space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">Analytics Cluster</span>
                  <span className="flex items-center gap-1 text-[10px] text-success font-medium">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    Running
                  </span>
                </div>
                <div className="text-[10px] text-muted-foreground space-y-0.5">
                  <div>Size: Medium · 4 workers</div>
                  <div>Uptime: 2h 34m</div>
                </div>
              </div>
              <div className="p-3 rounded-lg border border-border bg-surface space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">ETL Cluster</span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium">
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                    Stopped
                  </span>
                </div>
                <div className="text-[10px] text-muted-foreground">Size: Large · 8 workers</div>
              </div>
            </div>
          )}

          {activePanel === "workspace" && (
            <div className="p-3 space-y-2">
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1">Recent Notebooks</div>
              {["Sales Analysis Q4", "Customer Segmentation", "Revenue Pipeline"].map((n) => (
                <button key={n} className="w-full flex items-center gap-2 px-2.5 py-2 text-xs rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                  <FileText className="h-3.5 w-3.5 text-secondary" />
                  <span>{n}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default IconSidebar;
