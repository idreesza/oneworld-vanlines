import type { ComponentType } from "react";

export interface NavigationLayersProps {
  variant?: string;
  menuName?: string;
  showMenu1?: boolean;
  showMenu2?: boolean;
  showMenu3?: boolean;
  title1?: string;
  description1?: string;
  link1?: any;
  image1?: any;
  title2?: string;
  description2?: string;
  link2?: any;
  image2?: any;
  title3?: string;
  description3?: string;
  link3?: any;
  image3?: any;
  style?: React.CSSProperties;
  className?: string;
  layoutId?: string;
  [key: string]: any;
}

declare const NavigationLayers: ComponentType<NavigationLayersProps>;
export default NavigationLayers;
