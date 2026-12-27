import type { ReachLiteNode } from "./index.js";

export const Fragment: unique symbol;
export function jsx(type: string | symbol | Function, props: Record<string, unknown>, key?: string | number): ReachLiteNode;
export function jsxs(type: string | symbol | Function, props: Record<string, unknown>, key?: string | number): ReachLiteNode;

declare global {
  namespace JSX {
    type Element = ReachLiteNode;
    interface IntrinsicElements {
      [elementName: string]: Record<string, unknown>;
    }
  }
}
