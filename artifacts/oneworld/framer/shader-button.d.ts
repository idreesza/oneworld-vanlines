import type { ComponentType, CSSProperties, MouseEventHandler } from "react";

export interface ShaderButtonProps {
  label?: string;
  variant?: string;
  style?: CSSProperties;
  className?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  [key: string]: unknown;
}

type ShaderButtonComponent = ComponentType<ShaderButtonProps> & {
  Responsive: ComponentType<ShaderButtonProps & { locale?: string }>;
};

declare const ShaderButton: ShaderButtonComponent;
export default ShaderButton;
