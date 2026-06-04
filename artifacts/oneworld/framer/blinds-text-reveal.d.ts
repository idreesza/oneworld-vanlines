import type { ComponentType, CSSProperties } from "react";

export interface BlindsTextRevealFont {
  fontSize?: number | string;
  fontWeight?: number | string;
  fontFamily?: string;
  textAlign?: "left" | "center" | "right";
  lineHeight?: number | string;
  letterSpacing?: number | string;
  [key: string]: unknown;
}

export interface BlindsTextRevealTransition {
  type?: string;
  duration?: number;
  ease?: string | number[];
  delay?: number;
  [key: string]: unknown;
}

export interface BlindsTextRevealProps {
  text?: string;
  color?: string;
  blindsColor?: string;
  font?: BlindsTextRevealFont;
  tag?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div" | "span";
  className?: string;
  style?: CSSProperties;
  staggerAmount?: number;
  transition?: BlindsTextRevealTransition;
  transitionIn?: BlindsTextRevealTransition;
  trigger?: "Appear" | "Scroll";
  reverse?: boolean;
  scrollTriggerPosition?: "top" | "center" | "bottom";
  direction?:
    | "left-to-right"
    | "right-to-left"
    | "top-to-bottom"
    | "bottom-to-top";
  lineOrder?:
    | "first-to-last"
    | "last-to-first"
    | "center-out"
    | "out-to-center";
  alternate?: boolean;
  animationMode?: "out" | "in-out";
}

declare const BlindsTextReveal: ComponentType<BlindsTextRevealProps>;
export default BlindsTextReveal;
