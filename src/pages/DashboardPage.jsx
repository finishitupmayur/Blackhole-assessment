// src/pages/DashboardPage.jsx
import React, { useEffect, useState } from "react";
import { postPredict, postScanAll } from "../services/mcpService";
import ConfidenceGauge from "../components/ConfidenceGauge";
import ImpactHeatmap from "../components/ImpactHeatmap";
import FeedbackModal from "../components/FeedbackModal";
import ThemeToggle from "../components/ThemeToggle";
import { motion } from "framer-motion";
import TrendChart from "../components/TrendChart";

export default function DashboardPage(){
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [heatRows, setHeatRows] = useState([]);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(()=>{
    // initial scan
    (async()=>{
      setLoading(true);
      const scan = await postScanAll();
      setHeatRows(scan.results.map(r=>({ metric:r.metric, score: (r.value/100) })));
      setLoading(false);
    })();
  },[]);

  const runPredict = async () => {
    setLoading(true);
    const res = await postPredict({ user: "demo" });
    setPrediction({ ...res, id: Date.now() });
    // set heatmap based on res.meta.impacted
    setHeatRows(prev => prev.map(p=>({
      ...p,
      score: res.meta.impacted.includes(p.metric) ? Math.min(1, p.score + 0.4) : p.score * 0.8
    })));
    setLoading(false);
    setFeedbackOpen(true);
  };

  return (
    <div
      style={{
        padding: 24,
        display: "grid",
        gridTemplateColumns: "1fr 360px",
        gap: 20,
      }}
    >
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <h2 style={{ margin: 0 }}>Blackhole — Predictive Dashboard</h2>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button
              onClick={runPredict}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                background: "var(--accent)",
              }}
            >
              Run Predict
            </button>
            <ThemeToggle />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
          >
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: "var(--panel)",
              }}
            >
              <h4 style={{ marginTop: 0 }}>Latest Prediction</h4>
              {prediction ? (
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <ConfidenceGauge value={prediction.confidence} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>
                      {prediction.prediction}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>
                      id: {prediction.id}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ color: "var(--muted)" }}>
                  No prediction run yet
                </div>
              )}
            </div>

            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: "var(--panel)",
              }}
            >
              <h4 style={{ marginTop: 0 }}>Impact Heatmap</h4>
              <ImpactHeatmap rows={heatRows} />
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <h4>Activity / Logs</h4>
            <small style={{ color: "var(--muted)" }}>
              All API interactions are logged to localStorage (mcp_logs)
            </small>
            <pre
              style={{
                maxHeight: 180,
                overflow: "auto",
                background: "rgba(0,0,0,0.2)",
                padding: 12,
                borderRadius: 8,
              }}
            >
              {JSON.stringify(
                JSON.parse(localStorage.getItem("mcp_logs") || "[]"),
                null,
                2
              )}
            </pre>
          </div>
        </motion.div>
      </div>

      <aside>
        <div
          style={{
            padding: 12,
            borderRadius: 10,
            background: "var(--panel)",
            marginBottom: 12,
          }}
        >
          <h4 style={{ marginTop: 0 }}>Controls</h4>
          <button
            onClick={runPredict}
            style={{
              width: "100%",
              padding: 10,
              borderRadius: 8,
              background: "var(--accent)",
            }}
          >
            Run Predict
          </button>
        </div>

        <div
          style={{ padding: 12, borderRadius: 10, background: "var(--panel)" }}
        >
          <h4 style={{ marginTop: 0 }}>Quick Actions</h4>
          <button
            onClick={() => {
              localStorage.removeItem("mcp_logs");
              window.location.reload();
            }}
            style={{ width: "100%", padding: 8, borderRadius: 8 }}
          >
            Clear Logs
          </button>
        </div>
      </aside>

      <div style={{ marginTop: 12 }}>
        <TrendChart
          data={heatRows.map((r, idx) => ({
            name: r.metric,
            value: Math.round(r.score * 100),
          }))}
        />
      </div>

      <FeedbackModal
        open={feedbackOpen}
        onClose={(sent) => {
          setFeedbackOpen(false);
          if (sent) console.info("feedback sent");
        }}
        predictionId={prediction?.id}
      />
    </div>
  );
}
