import { useState } from "react";
import TopNav from "@/components/TopNav";
import IconSidebar from "@/components/IconSidebar";
import SqlNotebook from "@/components/SqlNotebook";
import DataGraphExplorer from "@/components/DataGraphExplorer";
import SchemaExplorer2D from "@/components/graph/SchemaExplorer2D";

const Index = () => {
  const [pendingQuery, setPendingQuery] = useState<string | null>(null);
  const [showSchemaExplorer, setShowSchemaExplorer] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden text-foreground">
      <TopNav 
        onOpenSchemaExplorer={() => setShowSchemaExplorer(true)}
      />
      <div className="flex flex-1 overflow-hidden">
        <IconSidebar onInsertQuery={(sql) => setPendingQuery(sql)} />
        <SqlNotebook pendingQuery={pendingQuery} onQueryConsumed={() => setPendingQuery(null)} />
      </div>
      
      {showSchemaExplorer && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-8">
          <div className="w-full h-full bg-card border border-border rounded-xl shadow-2xl relative overflow-hidden flex flex-col">
            <SchemaExplorer2D onClose={() => setShowSchemaExplorer(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
