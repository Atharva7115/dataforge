import { useRef, useState, useMemo } from "react";
import { Text, RoundedBox, Billboard } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { TableNode } from "@/data/mockSchema";

interface TableNode3DProps {
  table: TableNode;
  isSelected: boolean;
  isHighlighted: boolean;
  isDimmed: boolean;
  onClick: () => void;
  mode: string;
}

const PK_COLOR = "#f59e0b";
const FK_COLOR = "#a855f7";
const TABLE_COLOR = "#3b82f6";
const DERIVED_COLOR = "#f97316";

const TableNode3D = ({ table, isSelected, isHighlighted, isDimmed, onClick, mode }: TableNode3DProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const headerColor = table.isDerived ? DERIVED_COLOR : TABLE_COLOR;
  const opacity = isDimmed ? 0.15 : 1;
  const scale = isSelected ? 1.1 : hovered ? 1.05 : 1;

  const visibleColumns = useMemo(() => table.columns.slice(0, 6), [table.columns]);
  const cardHeight = 0.6 + visibleColumns.length * 0.28;

  useFrame(() => {
    if (!groupRef.current) return;
    const s = groupRef.current.scale.x;
    groupRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
  });

  return (
    <group ref={groupRef} position={table.position}>
      <Billboard follow lockX={false} lockY={false} lockZ={false}>
        <group
          onClick={(e) => { e.stopPropagation(); onClick(); }}
          onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { setHovered(false); document.body.style.cursor = "auto"; }}
        >
          {/* Card background */}
          <RoundedBox args={[2.8, cardHeight, 0.06]} radius={0.08} smoothness={4} position={[0, 0, 0]}>
            <meshStandardMaterial
              color="#1a1f2e"
              transparent
              opacity={opacity * 0.95}
              roughness={0.5}
              metalness={0.1}
            />
          </RoundedBox>

          {/* Glow border when selected */}
          {(isSelected || isHighlighted) && (
            <RoundedBox args={[2.86, cardHeight + 0.06, 0.02]} radius={0.1} smoothness={4} position={[0, 0, -0.04]}>
              <meshStandardMaterial
                color={headerColor}
                transparent
                opacity={0.4}
                emissive={headerColor}
                emissiveIntensity={0.5}
              />
            </RoundedBox>
          )}

          {/* Header bar */}
          <RoundedBox
            args={[2.8, 0.38, 0.07]}
            radius={0.08}
            smoothness={4}
            position={[0, cardHeight / 2 - 0.22, 0.01]}
          >
            <meshStandardMaterial
              color={headerColor}
              transparent
              opacity={opacity}
              emissive={headerColor}
              emissiveIntensity={hovered ? 0.3 : 0.15}
            />
          </RoundedBox>

          {/* Table name */}
          <Text
            position={[0, cardHeight / 2 - 0.22, 0.06]}
            fontSize={0.18}
            color="white"
            anchorX="center"
            anchorY="middle"
            font="https://fonts.gstatic.com/s/jetbrainsmono/v18/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjPVmUsaaDhw.woff2"
          >
            {table.name}
          </Text>

          {table.isDerived && (
            <Text
              position={[1.1, cardHeight / 2 - 0.22, 0.06]}
              fontSize={0.1}
              color="#fde68a"
              anchorX="center"
              anchorY="middle"
            >
              DERIVED
            </Text>
          )}

          {/* Columns */}
          {visibleColumns.map((col, i) => {
            const y = cardHeight / 2 - 0.55 - i * 0.28;
            const colColor = col.isPK ? PK_COLOR : col.isFK ? FK_COLOR : "#94a3b8";
            const tag = col.isPK ? " (PK)" : col.isFK ? " (FK)" : "";

            return (
              <group key={col.name} position={[0, y, 0.04]}>
                <Text
                  position={[-1.2, 0, 0]}
                  fontSize={0.13}
                  color={colColor}
                  anchorX="left"
                  anchorY="middle"
                  maxWidth={1.4}
                >
                  {col.name}{tag}
                </Text>
                <Text
                  position={[1.2, 0, 0]}
                  fontSize={0.1}
                  color="#64748b"
                  anchorX="right"
                  anchorY="middle"
                >
                  {col.type}
                </Text>
              </group>
            );
          })}
        </group>
      </Billboard>

      {/* Point light glow */}
      <pointLight
        color={headerColor}
        intensity={isSelected ? 2 : hovered ? 1 : 0.3}
        distance={3}
        decay={2}
      />
    </group>
  );
};

export default TableNode3D;
