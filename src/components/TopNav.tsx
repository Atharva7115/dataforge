import { Bell, ChevronDown, Play, Share2, User, Layout, Settings, History, Bookmark, Command } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const BreadcrumbItem = ({ label, value, isLast = false }: { label: string; value: string; isLast?: boolean }) => (
  <div className="flex items-center group cursor-pointer">
    <div className="flex flex-col px-2 py-1 rounded-md hover:bg-white/5 transition-colors">
      <span className="text-[9px] uppercase tracking-[0.1em] text-muted-foreground/60 font-medium leading-none mb-1">{label}</span>
      <div className="flex items-center gap-1">
        <span className="text-xs font-semibold text-foreground/90 group-hover:text-foreground transition-colors">{value}</span>
        <ChevronDown className="h-3 w-3 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
      </div>
    </div>
    {!isLast && <div className="h-4 w-px bg-border/40 mx-2" />}
  </div>
);

const TopNav = ({ onOpenSchemaExplorer }: { onOpenSchemaExplorer?: () => void }) => {
  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-border/60 bg-background/95 backdrop-blur-md shrink-0 z-50">
      {/* Left: Branding & Breadcrumb Context */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 group cursor-pointer">
          <div className="h-7 w-7 rounded bg-primary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
            <Command className="h-4 w-4 text-primary-foreground stroke-[3px]" />
          </div>
          <span className="font-bold text-sm tracking-tight text-foreground/90">Forge</span>
        </div>

        <div className="h-8 w-px bg-border/40" />

        <nav className="flex items-center">
          <BreadcrumbItem label="Workspace" value="Analytics" />
          <BreadcrumbItem label="Database" value="warehouse_db" />
          <BreadcrumbItem label="Schema" value="public" />
          <div className="flex flex-col px-3 py-1 rounded-md hover:bg-white/5 transition-colors group cursor-pointer">
            <span className="text-[9px] uppercase tracking-[0.1em] text-muted-foreground/60 font-medium leading-none mb-1">Compute</span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground/90 group-hover:text-foreground transition-colors">Analytics Cluster</span>
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
              <ChevronDown className="h-3 w-3 text-muted-foreground/40" />
            </div>
          </div>
        </nav>
      </div>

      {/* Right: Focused Toolbar */}
      <div className="flex items-center gap-4">
        <div className="flex items-center bg-muted/30 p-1 rounded-lg border border-border/50">
          <button
            onClick={onOpenSchemaExplorer}
            className="flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-md text-muted-foreground hover:text-foreground hover:bg-background/50 transition-all"
          >
            <Layout className="h-3.5 w-3.5" />
            Explorer
          </button>
          
          <div className="w-px h-4 bg-border/50 mx-1" />

          <button className="flex items-center h-7 bg-orange-600 hover:bg-orange-500 text-white rounded-md px-3 gap-2 transition-all shadow-lg shadow-orange-600/10 active:scale-95 group">
            <Play className="h-3 w-3 fill-current" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Run All</span>
            <ChevronDown className="h-3 w-3 opacity-50 group-hover:opacity-100" />
          </button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="h-9 w-9 flex items-center justify-center rounded-lg border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all">
              <Settings className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 bg-card/95 backdrop-blur-lg border-border shadow-2xl p-1.5">
            <DropdownMenuItem onClick={onOpenSchemaExplorer} className="gap-3 py-2.5 rounded-md cursor-pointer">
              <Layout className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-medium">Schema Explorer</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-3 py-2.5 rounded-md cursor-pointer">
              <History className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Query History</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-3 py-2.5 rounded-md cursor-pointer">
              <Bookmark className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-medium">Saved Queries</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border/40 mx-1 my-1.5" />
            <DropdownMenuItem className="gap-3 py-2.5 rounded-md cursor-pointer text-muted-foreground">
              <Settings className="h-4 w-4" />
              <span className="text-sm font-medium">User Settings</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-6 w-px bg-border/40 mx-1" />

        <div className="flex items-center gap-1.5">
          <button className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-all">
            <Share2 className="h-4 w-4" />
          </button>
          <button className="h-9 w-9 flex items-center justify-center rounded-lg relative text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-all">
            <Bell className="h-4 w-4" />
            <span className="absolute top-2.5 right-2.5 h-1.5 w-1.5 rounded-full bg-orange-500" />
          </button>
        </div>

        <button className="h-8 w-8 rounded-full border border-border/80 p-0.5 hover:ring-2 ring-primary/20 transition-all">
          <div className="h-full w-full rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-4 w-4 text-primary" />
          </div>
        </button>
      </div>
    </header>
  );
};

export default TopNav;
