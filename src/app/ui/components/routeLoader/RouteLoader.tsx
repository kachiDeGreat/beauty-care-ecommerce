import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./RouteLoader.css";

const RouteLoader: React.FC = () => {
  const location = useLocation();
  const [isNavigating, setIsNavigating] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Start loader on route change
    setIsNavigating(true);
    setProgress(20);

    const timer1 = setTimeout(() => setProgress(60), 100);
    const timer2 = setTimeout(() => setProgress(100), 300);

    // Hide loader shortly after hitting 100%
    const timer3 = setTimeout(() => {
      setIsNavigating(false);
      setProgress(0);
    }, 550);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [location.pathname, location.search]);
  if (!isNavigating && progress === 0) return null;

  return (
    <div className="route-loader-container">
      <div
        className="route-loader-bar"
        style={{
          width: `${progress}%`,
          opacity: progress === 100 ? 0 : 1,
          transition:
            progress === 0
              ? "none"
              : "width 200ms ease, opacity 250ms ease-out",
        }}
      />
    </div>
  );
};

export default RouteLoader;
