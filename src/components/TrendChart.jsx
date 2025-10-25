// src/components/TrendChart.jsx
import React from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";

/**
 * Simple responsive trend line chart.
 * data = [{name: 'T1', value: 34}, ...]
 */
export default function TrendChart({ data = [] }){
  // fallback sample data
  const fallback = [
    { name: "T-5", value: 20 },
    { name: "T-4", value: 40 },
    { name: "T-3", value: 35 },
    { name: "T-2", value: 60 },
    { name: "T-1", value: 55 },
    { name: "Now", value: 72 }
  ];
  const d = data.length ? data : fallback;

  return (
    <div style={{width:"100%", height:220, borderRadius:8, background:"var(--panel)", padding:12}}>
      <h4 style={{margin:"0 0 8px 0"}}>Metric Trend</h4>
      <ResponsiveContainer width="100%" height="80%">
        <LineChart data={d}>
          <CartesianGrid stroke="rgba(255,255,255,0.03)" vertical={false} />
          <XAxis dataKey="name" tick={{fill:"var(--muted)", fontSize:12}} />
          <YAxis tick={{fill:"var(--muted)", fontSize:12}} />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="var(--accent)" strokeWidth={3} dot={{r:2}} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
