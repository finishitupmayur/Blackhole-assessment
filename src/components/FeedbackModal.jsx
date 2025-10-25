// src/components/FeedbackModal.jsx
import React, { useState } from "react";
import { postFeedback } from "../services/mcpService";

export default function FeedbackModal({ open, onClose, predictionId }){
  const [helpful, setHelpful] = useState(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  if(!open) return null;

  const send = async () => {
    setLoading(true);
    await postFeedback({ predictionId, helpful, comment });
    setLoading(false);
    onClose(true);
  };

  return (
    <div style={{
      position:"fixed", inset:0, display:"flex", alignItems:"center", justifyContent:"center",
      background:"rgba(2,6,10,0.6)", zIndex:2000
    }}>
      <div style={{width:420, padding:20, borderRadius:12, background:"var(--panel)"}}>
        <h3 style={{margin:0}}>Was this prediction helpful?</h3>
        <div style={{marginTop:12, display:"flex", gap:8}}>
          <button onClick={()=>setHelpful(true)} style={{flex:1, padding:10, borderRadius:8, background:helpful===true?"var(--accent)":"transparent"}}>Yes</button>
          <button onClick={()=>setHelpful(false)} style={{flex:1, padding:10, borderRadius:8, background:helpful===false?"#ff6b6b":"transparent"}}>No</button>
        </div>

        <textarea value={comment} onChange={e=>setComment(e.target.value)} placeholder="Add a comment (optional)" style={{width:"100%", marginTop:12, minHeight:80, borderRadius:8, padding:8}} />

        <div style={{display:"flex", justifyContent:"flex-end", gap:8, marginTop:12}}>
          <button onClick={()=>onClose(false)} style={{padding:"8px 12px", borderRadius:8}}>Cancel</button>
          <button disabled={loading || helpful===null} onClick={send} style={{padding:"8px 12px", borderRadius:8, background:"var(--accent)"}}>{loading?"Sending...":"Send"}</button>
        </div>
      </div>
    </div>
  );
}
