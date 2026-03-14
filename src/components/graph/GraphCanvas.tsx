import { useEffect, useRef, useMemo, useState } from "react";
import ForceGraph3D from "react-force-graph-3d";
import * as THREE from "three";
import SpriteText from "three-spritetext";
import { graphData, type TableNode, type Relationship } from "@/data/mockSchema";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

interface GraphCanvasProps {
  tables: TableNode[];
  relationships: Relationship[];
  selectedTable: string | null;
  hoveredRel: any | null;
  mode: string;
  onSelectTable: (id: string | null) => void;
  onHoverRel: (rel: any | null) => void;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}

export default function GraphCanvas({
  tables,
  selectedTable,
  hoveredRel,
  mode,
  onSelectTable,
  onHoverRel,
  controlsRef,
}: GraphCanvasProps) {
  const fgRef = useRef<any>();
  const containerRef = useRef<HTMLDivElement>(null);
  const [dim, setDim] = useState({ width: 800, height: 600 });

  useEffect(() => {
    if (!containerRef.current) return;
    const obj = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDim({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    obj.observe(containerRef.current);
    setDim({
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight
    });
    return () => obj.disconnect();
  }, []);

  useEffect(() => {
    if (controlsRef) {
      // @ts-ignore
      controlsRef.current = {
        reset: () => {
          fgRef.current?.cameraPosition({ x: 0, y: 0, z: 300 }, { x: 0, y: 0, z: 0 }, 1000);
        }
      };
    }
  }, [controlsRef]);

  useEffect(() => {
    if (fgRef.current) {
      fgRef.current.cameraPosition({ x: 0, y: 0, z: 300 });
    }
  }, []);

  const gData = useMemo(() => {
    let links = graphData.links.map(l => ({ ...l, id: l.join || l.label + Math.random() }));
    if (mode === "schema") links = links.filter(l => l.label !== "lineage");
    if (mode === "lineage") links = links.filter(l => l.label === "lineage");
    return {
      nodes: graphData.nodes.map(n => {
        const tableDef = tables.find(t => t.id === n.id);
        return { ...n, columns: tableDef?.columns || [] };
      }),
      links
    };
  }, [mode, tables]);

  const getNodeColor = (type: string) => {
    switch (type) {
      case "table": return "#3b82f6";
      case "derived": return "#f97316";
      default: return "#94a3b8";
    }
  };

  const getLinkColor = (label: string) => {
    if (label === "lineage") return "#f97316";
    return "#22c55e";
  };

  return (
    <div ref={containerRef} className="w-full h-full relative" style={{ cursor: 'move' }}>
      <ForceGraph3D
        ref={fgRef}
        width={dim.width}
        height={dim.height}
        graphData={gData}
        backgroundColor="#0a0f18"
        nodeLabel=""
        nodeColor={(node: any) => getNodeColor(node.type)}
        onNodeClick={(node: any) => onSelectTable(node.id === selectedTable ? null : node.id)}
        onLinkHover={(link: any) => onHoverRel(link ? link : null)}
        nodeThreeObject={(node: any) => {
          // Create canvas for the card
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          if (!ctx) return new THREE.Object3D();

          canvas.width = 1024;
          const headerHeight = 140;
          const rowHeight = 90;
          const columns = node.columns || [];
          canvas.height = headerHeight + (columns.length * rowHeight) + 60;

          const isSelected = node.id === selectedTable;
          const cornerRadius = 40;

          // Helper for rounded rect
          const roundedRect = (x: number, y: number, w: number, h: number, r: number) => {
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.lineTo(x + w - r, y);
            ctx.quadraticCurveTo(x + w, y, x + w, y + r);
            ctx.lineTo(x + w, y + h - r);
            ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
            ctx.lineTo(x + r, y + h);
            ctx.quadraticCurveTo(x, y + h, x, y + h - r);
            ctx.lineTo(x, y + r);
            ctx.quadraticCurveTo(x, y, x + r, y);
            ctx.closePath();
          };

          // Draw Glow/Shadow if selected
          if (isSelected) {
            ctx.shadowColor = "#fde047";
            ctx.shadowBlur = 40;
          }

          // Background
          ctx.fillStyle = isSelected ? "#1e293b" : "#0f172a";
          roundedRect(0, 0, canvas.width, canvas.height, cornerRadius);
          ctx.fill();

          // Reset shadow for inner drawing
          ctx.shadowBlur = 0;

          // Border
          ctx.strokeStyle = isSelected ? "#fde047" : (getNodeColor(node.type) || "#3b82f6");
          ctx.lineWidth = isSelected ? 24 : 12;
          roundedRect(isSelected ? 12 : 6, isSelected ? 12 : 6, canvas.width - (isSelected ? 24 : 12), canvas.height - (isSelected ? 24 : 12), cornerRadius);
          ctx.stroke();

          // Header
          ctx.fillStyle = getNodeColor(node.type) || "#3b82f6";
          // Clipping for rounded header
          ctx.save();
          roundedRect(0, 0, canvas.width, headerHeight + 20, cornerRadius);
          ctx.clip();
          ctx.fillRect(0, 0, canvas.width, headerHeight);
          ctx.restore();

          // Table Name
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 72px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(node.name || node.id, canvas.width / 2, headerHeight / 2);

          // Columns
          ctx.textAlign = "left";
          columns.forEach((col: any, i: number) => {
            const y = headerHeight + 40 + (i * rowHeight) + (rowHeight / 2);
            
            let color = "#e2e8f0";
            let prefix = "";
            if (col.isPK) { color = "#f59e0b"; prefix = "PK"; }
            else if (col.isFK) { color = "#a855f7"; prefix = "FK"; }

            if (prefix) {
              ctx.fillStyle = color;
              ctx.font = "bold 36px monospace";
              ctx.fillText(prefix, 50, y);
            }

            ctx.fillStyle = "#ffffff";
            ctx.font = "48px monospace";
            ctx.fillText(col.name, 140, y);
            
            ctx.textAlign = "right";
            ctx.fillStyle = "#94a3b8";
            ctx.font = "italic 40px monospace";
            ctx.fillText(col.type, canvas.width - 50, y);
            ctx.textAlign = "left";
          });

          const texture = new THREE.CanvasTexture(canvas);
          texture.colorSpace = THREE.SRGBColorSpace;
          
          const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
          const sprite = new THREE.Sprite(material);
          
          // Massive scale to ensure visibility
          const heightScale = 0.15;
          const widthScale = (canvas.width / canvas.height) * heightScale;
          sprite.scale.set(canvas.width * heightScale * 0.1, canvas.height * heightScale * 0.1, 1);

          // Meta for linking
          node.__height = canvas.height * heightScale * 0.1;
          node.__width = canvas.width * heightScale * 0.1;
          node.__columnOffsets = columns.reduce((acc: any, col: any, i: number) => {
            const topY = node.__height / 2;
            const yInUnitSpace = (headerHeight + 40 + (i * rowHeight) + (rowHeight / 2)) * (node.__height / canvas.height);
            acc[col.name] = topY - yInUnitSpace;
            return acc;
          }, {});

          return sprite;
        }}
        nodeThreeObjectExtend={false}
        linkThreeObjectExtend={true}
        linkPositionUpdate={(line, { start, end }, link: any) => {
          if (!line) return false;
          
          const sourceOffset = link.source.__columnOffsets?.[link.from?.column] || 0;
          const targetOffset = link.target.__columnOffsets?.[link.to?.column] || 0;

          const startPos = new THREE.Vector3(start.x, start.y + sourceOffset, start.z);
          const endPos = new THREE.Vector3(end.x, end.y + targetOffset, end.z);

          const lineMesh = line.children[0] as THREE.Line;
          if (lineMesh && lineMesh.geometry) {
            const geometry = lineMesh.geometry as THREE.BufferGeometry;
            const positions = new Float32Array([startPos.x, startPos.y, startPos.z, endPos.x, endPos.y, endPos.z]);
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geometry.attributes.position.needsUpdate = true;
          }

          const labelMesh = line.children[1];
          if (labelMesh) {
            labelMesh.position.set(
              startPos.x + (endPos.x - startPos.x) / 2,
              startPos.y + (endPos.y - startPos.y) / 2,
              startPos.z + (endPos.z - startPos.z) / 2
            );
          }
          return true;
        }}
        linkThreeObject={(link: any) => {
          const group = new THREE.Group();
          const isLineage = link.label === "lineage";

          // Use LineDashedMaterial for lineage
          const material = isLineage 
            ? new THREE.LineDashedMaterial({ color: "#f97316", dashSize: 3, gapSize: 2, linewidth: 2 })
            : new THREE.LineBasicMaterial({ color: "#22c55e", linewidth: 2 });
          
          const geometry = new THREE.BufferGeometry();
          geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
          
          const line = new THREE.Line(geometry, material);
          if (isLineage) line.computeLineDistances();
          group.add(line);

          // Label
          const labelCanvas = document.createElement('canvas');
          const lCtx = labelCanvas.getContext('2d');
          if (lCtx) {
            labelCanvas.width = 400;
            labelCanvas.height = 100;
            lCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            lCtx.fillRect(0, 0, 400, 100);
            lCtx.strokeStyle = isLineage ? "#f97316" : "#22c55e";
            lCtx.lineWidth = 6;
            lCtx.strokeRect(0, 0, 400, 100);
            
            lCtx.fillStyle = '#ffffff';
            lCtx.font = 'bold 44px monospace';
            lCtx.textAlign = 'center';
            lCtx.textBaseline = 'middle';
            lCtx.fillText(link.label, 200, 50);
            
            const lTex = new THREE.CanvasTexture(labelCanvas);
            const lMat = new THREE.SpriteMaterial({ map: lTex, transparent: true });
            const lSprite = new THREE.Sprite(lMat);
            lSprite.scale.set(30, 7.5, 1);
            group.add(lSprite);
          }
          
          return group;
        }}
      />
    </div>
  );
}
