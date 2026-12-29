export {};

declare global {
  interface Window {
    /**
     * Optional smooth-scroll helper. Native scrolling is the default in 4.0;
     * components check this hook so they still work if it is registered.
     */
    __scalekitScrollTo?: (
      target: string | number | HTMLElement,
      options?: { offset?: number; duration?: number; immediate?: boolean }
    ) => void;
  }
}
