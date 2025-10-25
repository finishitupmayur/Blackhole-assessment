// src/components/ConfidenceGauge.jsx
import React from "react";
import { PieChart, Pie, Cell } from "recharts";

export default function ConfidenceGauge({ value = 75, size = 120 }){
  const remaining = 100 - value;
  const data = [{ name: "v", value }, { name: "r", value: remaining }];
  const color = value > 75 ? "#3ee6a1" : value > 50 ? "#ffd166" : "#ff6b6b";

  return (
    <div style={{width:size, height:size, display:"flex", alignItems:"center", justifyContent:"center"}}>
      <PieChart width={size} height={size}>
        <Pie data={data} innerRadius={size * 0.35} outerRadius={size * 0.48} startAngle={180} endAngle={-180} dataKey="value">
          <Cell key="c1" fill={color} />
          <Cell key="c2" fill="rgba(255,255,255,0.06)" />
        </Pie>
      </PieChart>
      <div style={{position:"absolute", textAlign:"center"}}>
        <div style={{fontSize:18, fontWeight:700}}>{value}%</div>
        <div style={{fontSize:11, color:"var(--muted)"}}>confidence</div>
      </div>
    </div>
  );
}
