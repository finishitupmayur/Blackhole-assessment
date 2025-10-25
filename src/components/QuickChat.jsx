// src/components/QuickChat.jsx
import React, { useState, useRef, useEffect } from "react";
import { postPredict } from "../services/mcpService";

export default function QuickChat(){
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => JSON.parse(localStorage.getItem("chat_msgs") || "[]"));
  const [text, setText] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    localStorage.setItem("chat_msgs", JSON.stringify(messages));
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [messages]);

  const send = async () => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), who: "user", text: text.trim(), ts: new Date().toISOString() };
    setMessages(m => [...m, userMsg]);
    setText("");
    // call mock predict for a reply
    const res = await postPredict({ q: userMsg.text });
    const botTxt = `Prediction: ${res.prediction} (confidence ${res.confidence}%)`;
    const botMsg = { id: Date.now()+1, who: "bot", text: botTxt, ts: new Date().toISOString() };
    setMessages(m => [...m, botMsg]);
  };

  return (
    <>
      <div style={{
        position:"fixed", right:20, bottom:20, zIndex:3000
      }}>
        <div style={{display:"flex", justifyContent:"flex-end"}}>
          <button onClick={()=>setOpen(v=>!v)} style={{
            width:56, height:56, borderRadius:28, background:"var(--accent)", border:"none", boxShadow:"0 6px 18px rgba(0,0,0,0.4)"
          }}>
            {open ? "×" : "Chat"}
          </button>
        </div>

        {open && (
          <div style={{
            width:320, height:420, marginTop:12, borderRadius:12, background:"var(--panel)", padding:8, display:"flex", flexDirection:"column"
          }}>
            <div style={{fontWeight:700, padding:8}}>Assistant</div>
            <div ref={ref} style={{flex:1, overflow:"auto", padding:8}}>
              {messages.length===0 && <div style={{color:"var(--muted)"}}>Ask about current predictions or run a quick query.</div>}
              {messages.map(m=>(
                <div key={m.id} style={{margin:"8px 0", display:"flex", justifyContent: m.who==="user" ? "flex-end" : "flex-start"}}>
                  <div style={{
                    maxWidth:"78%",
                    background: m.who==="user" ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.02)",
                    padding:"8px 10px",
                    borderRadius:8
                  }}>
                    <div style={{fontSize:13}}>{m.text}</div>
                    <div style={{fontSize:10, color:"var(--muted)", marginTop:6}}>{new Date(m.ts).toLocaleTimeString()}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{display:"flex", gap:8, padding:8}}>
              <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{ if(e.key==="Enter") send(); }} placeholder="Ask..." style={{flex:1, padding:8, borderRadius:8, border:"1px solid rgba(255,255,255,0.03)", background:"transparent"}} />
              <button onClick={send} style={{padding:"8px 12px", borderRadius:8, background:"var(--accent)"}}>Send</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
