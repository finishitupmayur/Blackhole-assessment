import React, { useCallback } from "react";
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";

export default function AnimatedParticles() {
  const init = useCallback(async (engine) => { await loadSlim(engine); }, []);
  return (
    <Particles
      id="tsparticles"
      init={init}
      options={{
        fullScreen: { enable: true, zIndex: -1 },
        background: { color: { value: "transparent" } },
        particles: {
          color: { value: "#6ee7b7" },
          links: { enable: true, color: "#6ee7b7", distance: 120, opacity: 0.3 },
          move: { enable: true, speed: 1 },
          number: { value: 45 },
          opacity: { value: 0.3 },
          size: { value: { min: 1, max: 3 } },
        },
      }}
    />
  );
}
