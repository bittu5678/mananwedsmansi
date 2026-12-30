import * as React from "react";

const MOBILE_BREAKPOINT = 768;

interface UseIsMobileOptions {
  /** Custom breakpoint (default: 768px) */
  breakpoint?: number;
  /** Kya device touch screen hai? (default: true) */
  detectTouch?: boolean;
}

export function useIsMobile(options: UseIsMobileOptions = {}) {
  const breakpoint = options.breakpoint ?? MOBILE_BREAKPOINT;
  const detectTouch = options.detectTouch ?? true;
  
  // Extra details ke liye state (Lekin return me purana format hi milega)
  const [state, setState] = React.useState({
    isMobile: false,
    isTouch: false,
    isPortrait: true,
    isReady: false,
  });

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const checkTouch = () => {
      if (!detectTouch) return false;
      return (
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0 ||
        window.matchMedia("(pointer: coarse)").matches
      );
    };

    const updateState = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      setState({
        isMobile: width < breakpoint,
        isTouch: checkTouch(),
        isPortrait: height > width,
        isReady: true,
      });
    };

    const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const orientationQuery = window.matchMedia("(orientation: portrait)");

    mql.addEventListener("change", updateState);
    orientationQuery.addEventListener("change", updateState);
    
    // Initial check
    updateState();

    return () => {
      mql.removeEventListener("change", updateState);
      orientationQuery.removeEventListener("change", updateState);
    };
  }, [breakpoint, detectTouch]);

  // Return purana format hi karega (true/false), taaki aapka existing code na toote
  return !!state.isMobile;
}