// src/components/ImpactHeatmap.jsx
import React from "react";

/**
 * Simple heatmap from an array of {metric, score}
 * score: 0..1
 */
export default function ImpactHeatmap({ rows = [] }){
  return (
    <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:8}}>
      {rows.map((r, idx) => {
        const c = Math.round(240 - r.score * 200); // color calc
        const bg = `rgba(${255 - c}, ${120 + r.score*80}, ${60 + r.score*100}, 0.12)`;
        return (
          <div key={idx} style={{
            padding:12,
            background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
            borderRadius:10,
            display:"flex",
            justifyContent:"space-between",
            alignItems:"center",
            gap:12
          }}>
            <div>
              <div style={{fontSize:13,fontWeight:700}}>{r.metric}</div>
              <div style={{fontSize:12,color:"var(--muted)"}}>impact {Math.round(r.score*100)}%</div>
            </div>
            <div style={{width:80, height:12, borderRadius:6, background:bg}} />
          </div>
        );
      })}
    </div>
  );
}
