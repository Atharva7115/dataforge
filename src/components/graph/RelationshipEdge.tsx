import { useMemo, useState } from "react";
import { Line, Text, Billboard } from "@react-three/drei";
import * as THREE from "three";
import type { Relationship, TableNode } from "@/data/mockSchema";

interface RelationshipEdgeProps {
  relationship: Relationship;
  tables: TableNode[];
  isHighlighted: boolean;
  isDimmed: boolean;
  mode: string;
  onHover: (rel: Relationship | null) => void;
}

const RelationshipEdge = ({ relationship, tables, isHighlighted, isDimmed, mode, onHover }: RelationshipEdgeProps) => {
  const fromTable = tables.find((t) => t.id === relationship.from.table);
  const toTable = tables.find((t) => t.id === relationship.to.table);

  if (!fromTable || !toTable) return null;
  if (mode === "lineage" && relationship.type !== "lineage") return null;
  if (mode === "schema" && relationship.type !== "fk") return null;

  const from = new THREE.Vector3(...fromTable.position);
  const to = new THREE.Vector3(...toTable.position);
  const mid = from.clone().add(to).multiplyScalar(0.5);
  mid.y += 0.5;

  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  const points = curve.getPoints(32);

  const color = relationship.type === "lineage" ? "#f97316" : "#22c55e";
  const opacity = isDimmed ? 0.08 : isHighlighted ? 1 : 0.4;
  const lineWidth = isHighlighted ? 3 : 1.5;

  const labelPos = mid.toArray() as [number, number, number];

  return (
    <group
      onPointerOver={(e) => { e.stopPropagation(); onHover(relationship); }}
      onPointerOut={() => onHover(null)}
    >
      <Line
        points={points}
        color={color}
        lineWidth={lineWidth}
        transparent
        opacity={opacity}
      />

      {!isDimmed && (
        <Billboard position={labelPos}>
          <Text fontSize={0.12} color={color} anchorX="center" anchorY="middle">
            {relationship.type === "lineage" ? "Derived" : relationship.cardinality}
          </Text>
          {isHighlighted && (
            <group position={[0, -0.2, 0]}>
              <Text fontSize={0.09} color="#94a3b8" anchorX="center" anchorY="middle">
                {relationship.type === "lineage"
                  ? `${relationship.from.table} → ${relationship.to.table}`
                  : `${relationship.from.table}.${relationship.from.column} = ${relationship.to.table}.${relationship.to.column}`}
              </Text>
              <Text fontSize={0.08} color="#64748b" anchorX="center" anchorY="middle" position={[0, -0.16, 0]}>
                {relationship.joinType}
              </Text>
            </group>
          )}
        </Billboard>
      )}
    </group>
  );
};

export default RelationshipEdge;
