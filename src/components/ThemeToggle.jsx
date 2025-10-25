// src/components/ThemeToggle.jsx
import React, { useEffect, useState } from "react";
import Switch from "react-switch";

const LS_KEY = "ui_light";

export default function ThemeToggle(){
  // initialize from localStorage (explicitly check "true")
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem(LS_KEY) === "true";
    } catch (e) {
      return false;
    }
  });

  // apply body class immediately on mount and whenever changes
  useEffect(() => {
    const apply = (v) => {
      if (v) {
        document.body.classList.add("light");
      } else {
        document.body.classList.remove("light");
      }
    };
    apply(light); // initial apply
    localStorage.setItem(LS_KEY, light ? "true" : "false");
  }, [light]);

  // ensure server/client differences won't flash — re-apply on mount
  useEffect(() => {
    const stored = localStorage.getItem(LS_KEY) === "true";
    if (stored !== light) setLight(stored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{display:"flex",gap:8,alignItems:"center"}}>
      <span style={{fontSize:12,color:"var(--muted)"}}>Dark</span>
      <Switch
        checked={light}
        onChange={setLight}
        offColor="#222"
        onColor="#ddd"
        uncheckedIcon={false}
        checkedIcon={false}
        height={22}
        width={44}
      />
      <span style={{fontSize:12,color:"var(--muted)"}}>Light</span>
    </div>
  );
}
