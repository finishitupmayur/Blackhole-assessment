// src/App.jsx
import React from "react";
import DashboardPage from "./pages/DashboardPage";
import "./styles/variables.css";
import QuickChat from "./components/QuickChat";
import AnimatedParticles from "./components/AnimatedParticles";

export default function App(){
  return (
    <>
      <AnimatedParticles />
      <DashboardPage />
      <QuickChat />
    </>
  );
}
