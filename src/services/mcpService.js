// src/services/mcpService.js
import axios from "axios";

/**
 * For now we mock. When backend available, replace baseUrl or axios calls.
 * Each call logs to console and stores interaction in localStorage
 */

const localLog = (key, payload) => {
  try {
    const existing = JSON.parse(localStorage.getItem("mcp_logs") || "[]");
    existing.push({ key, payload, ts: new Date().toISOString() });
    localStorage.setItem("mcp_logs", JSON.stringify(existing));
  } catch (e) {
    console.error("localLog error", e);
  }
};

const mockDelay = (data, delay = 600) =>
  new Promise((res) => setTimeout(() => res(data), delay));

export const postPredict = async (input) => {
  const payload = { input };
  console.info("[MCP] POST /tools/predict", payload);
  localLog("/tools/predict", payload);

  // Mock response — shape: { prediction, confidence, meta }
  const response = {
    prediction: "ALERT",
    confidence: Math.round(60 + Math.random() * 40), // 60-100
    meta: { impacted: ["metricA", "metricC"], score: Math.random() },
  };

  return mockDelay(response, 700);
};

export const postScanAll = async () => {
  const payload = { action: "scan_all" };
  console.info("[MCP] POST /tools/scan_all", payload);
  localLog("/tools/scan_all", payload);

  const response = {
    status: "ok",
    results: [
      { id: 1, metric: "metricA", value: Math.random() * 100 },
      { id: 2, metric: "metricB", value: Math.random() * 100 },
      { id: 3, metric: "metricC", value: Math.random() * 100 },
    ],
  };
  return mockDelay(response, 900);
};

export const postFeedback = async ({ predictionId, helpful, comment }) => {
  const payload = { predictionId, helpful, comment };
  console.info("[MCP] POST /tools/feedback", payload);
  localLog("/tools/feedback", payload);

  return mockDelay({ status: "saved" }, 400);
};
