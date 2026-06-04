import type { ComponentType, CSSProperties } from "react";

export interface KineticGridProps {
  clickInteraction?: boolean;
  clickProps?: { clickForce?: number; motionSpeed?: number };
  cursorTrail?: boolean;
  cursorTrailProps?: {
    trailMode?: "click" | "hover";
    trailLength?: number;
    trailColor?: string;
  };
  backgroundColor?: string;
  gridColor?: string;
  dotColor?: string;
  hoverColor?: string;
  gridSize?: number;
  repulsionStrength?: number;
  radius?: number;
  dotSize?: number;
  gridThickness?: number;
  baseOpacity?: number;
  style?: CSSProperties;
}

declare const KineticGrid: ComponentType<KineticGridProps>;
export default KineticGrid;
