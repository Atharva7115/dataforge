import React, { useState, useEffect, useRef } from "react";
import { X, Maximize2, Minimize2, Search, Info, Share2, Layers, Database } from "lucide-react";
import { mockTables, mockRelationships, TableNode, Relationship } from "@/data/mockSchema";
import TableDetailsPanel from "./TableDetailsPanel";

interface SchemaExplorer2DProps {
  onClose: () => void;
}

interface NodeState {
  id: string;
  x: number;
  y: number;
}

const SchemaExplorer2D = ({ onClose }: SchemaExplorer2DProps) => {
  const [nodes, setNodes] = useState<NodeState[]>(
    mockTables.map((t, i) => ({
      id: t.id,
      x: 100 + (i % 3) * 350,
      y: 100 + Math.floor(i / 3) * 450,
    }))
  );
  
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [hoveredRel, setHoveredRel] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedTable = mockTables.find(t => t.id === selectedTableId);

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    const node = nodes.find(n => n.id === id);
    if (!node) return;
    
    setIsDragging(id);
    setDragOffset({
      x: e.clientX - node.x,
      y: e.clientY - node.y
    });
    setSelectedTableId(id);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    setNodes(prev => prev.map(n => 
      n.id === isDragging 
        ? { ...n, x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y }
        : n
    ));
  };

  const handleMouseUp = () => {
    setIsDragging(null);
  };

  // Helper to find column Y position within a card
  const getColumnY = (tableId: string, columnName: string) => {
    const node = nodes.find(n => n.id === tableId);
    const table = mockTables.find(t => t.id === tableId);
    if (!node || !table) return 0;
    
    const colIndex = table.columns.findIndex(c => c.name === columnName);
    // Header is ~48px, padding 10px, each col ~32px
    return node.y + 64 + (colIndex * 36) + 18;
  };

  const getTableColor = (type: string) => {
    return type === "fact" ? "border-orange-500/50 bg-orange-500/5" : "border-blue-500/50 bg-blue-500/5";
  };

  const getBadgeColor = (type: string) => {
    return type === "fact" ? "bg-orange-500 text-white" : "bg-blue-500 text-white";
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-slate-950 overflow-hidden cursor-grab active:cursor-grabbing select-none"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

      {/* Sidebar Tool */}
      <div className="absolute left-6 top-6 z-20 flex flex-col gap-3">
        <div className="flex items-center gap-3 px-4 py-2 bg-slate-900/80 backdrop-blur border border-white/10 rounded-lg">
          <Layers className="h-4 w-4 text-amber-500" />
          <span className="text-sm font-bold text-white tracking-tight">Schema Explorer <span className="text-slate-500 font-normal">2D</span></span>
        </div>
        
        <div className="flex items-center gap-2 p-1 bg-slate-900/80 backdrop-blur border border-white/10 rounded-md">
          <div className="flex items-center gap-1.5 px-2 py-1 bg-orange-500/10 text-orange-500 rounded text-[10px] font-bold border border-orange-500/20">FACT</div>
          <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-500/10 text-blue-500 rounded text-[10px] font-bold border border-blue-500/20">DIM</div>
        </div>
      </div>

      <button 
        onClick={onClose}
        className="absolute right-6 top-6 z-20 p-2 bg-slate-900/80 hover:bg-slate-800 border border-white/10 rounded-full text-white transition-colors"
      >
        <X className="h-5 w-5" />
      </button>

      {/* SVG Connections Layer */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orientation="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#22c55e" fillOpacity="0.5" />
          </marker>
        </defs>
        {mockRelationships.map(rel => {
          const fromNode = nodes.find(n => n.id === rel.from.table);
          const toNode = nodes.find(n => n.id === rel.to.table);
          if (!fromNode || !toNode) return null;

          const startX = fromNode.x + 280; // Card width
          const startY = getColumnY(rel.from.table, rel.from.column);
          const endX = toNode.x;
          const endY = getColumnY(rel.to.table, rel.to.column);

          const isHovered = hoveredRel === rel.id || selectedTableId === rel.from.table || selectedTableId === rel.to.table;

          return (
            <g key={rel.id} onMouseEnter={() => setHoveredRel(rel.id)} onMouseLeave={() => setHoveredRel(null)}>
              <path
                d={`M ${startX} ${startY} C ${startX + 100} ${startY}, ${endX - 100} ${endY}, ${endX} ${endY}`}
                stroke={isHovered ? "#22c55e" : "#22c55e20"}
                strokeWidth={isHovered ? 3 : 1.5}
                fill="none"
                markerEnd="url(#arrowhead)"
                className="transition-all duration-300"
              />
              {isHovered && (
                <text 
                  x={(startX + endX) / 2} 
                  y={(startY + endY) / 2 - 10} 
                  textAnchor="middle" 
                  fill="#4ade80" 
                  className="text-[10px] font-bold font-mono"
                >
                  {rel.cardinality}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Nodes (Tables) */}
      {mockTables.map(table => {
        const node = nodes.find(n => n.id === table.id);
        if (!node) return null;
        
        const isSelected = selectedTableId === table.id;

        return (
          <div
            key={table.id}
            style={{ left: node.x, top: node.y }}
            className={`absolute w-[280px] rounded-xl border-2 shadow-2xl transition-shadow transition-transform duration-200 ${getTableColor(table.tableType)} ${isSelected ? 'ring-2 ring-white/20 scale-[1.02] z-10' : 'z-1'}`}
            onMouseDown={(e) => handleMouseDown(e, table.id)}
          >
            {/* Table Header */}
            <div className={`px-4 py-3 rounded-t-[10px] border-b border-white/5 flex items-center justify-between ${table.tableType === 'fact' ? 'bg-orange-500/20' : 'bg-blue-500/20'}`}>
              <div className="flex items-center gap-2">
                <Database className={`h-4 w-4 ${table.tableType === 'fact' ? 'text-orange-400' : 'text-blue-400'}`} />
                <h3 className="text-sm font-bold text-white font-mono truncate">{table.name}</h3>
              </div>
              <span className={`px-1.5 py-0.5 rounded-[4px] text-[8px] font-black tracking-widest uppercase ${getBadgeColor(table.tableType)}`}>
                {table.tableType}
              </span>
            </div>

            {/* Column List */}
            <div className="bg-slate-900/60 p-2 space-y-1">
              {table.columns.map((col) => (
                <div key={col.name} className="flex items-center justify-between px-2 py-1.5 rounded hover:bg-white/5 group relative">
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-mono ${col.isPK ? 'text-amber-400 font-bold' : col.isFK ? 'text-purple-400 font-bold' : 'text-slate-300'}`}>
                      {col.name}
                    </span>
                    {col.isPK && <div className="w-1 h-1 rounded-full bg-amber-500" />}
                    {col.isFK && <div className="w-1 h-1 rounded-full bg-purple-500" />}
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono group-hover:text-slate-400">{col.type}</span>
                </div>
              ))}
            </div>

            {/* Footer */}
            {table.metadata && (
              <div className="px-4 py-2 bg-slate-900/80 rounded-b-[10px] border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 italic">Rows: {table.metadata.rows.toLocaleString()}</span>
                <Info className="h-3 w-3 text-slate-600 hover:text-slate-400 cursor-help" />
              </div>
            )}
          </div>
        );
      })}

      {/* Details Panel Integration */}
      {selectedTable && (
        <TableDetailsPanel
          table={selectedTable}
          relationships={mockRelationships}
          onClose={() => setSelectedTableId(null)}
        />
      )}
    </div>
  );
};

export default SchemaExplorer2D;
