// src/AppRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import ScreenAds from "../screens/ScreenAds";
import { Preindex } from "../screens/Preindex";
import Main from "../screens/Main";
import Notification from "../screens/Notification";
import AllLiveMatches from "../screens/AllLiveMatches";
import LiveMatch from "../screens/LiveMatch";
import AiBot from "../screens/AiBot";
import More from "../screens/More";
import GameAccumulator from "../screens/GameAccumulator";
import Dashboard from "../screens/Dashboard";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ScreenAds />} />
      <Route path="/Preindex" element={<Preindex />} />
      <Route path="/Main" element={<Main />} />
      <Route path="/Notifications" element={<Notification />} />
      <Route path="/AllLiveMatches" element={<AllLiveMatches />} />
      <Route path="/LiveMatch" element={<LiveMatch />} />
      <Route path="/AiBot" element={<AiBot />} />
      <Route path="/More" element={<More />} />
      <Route path="/GameAccumulator" element={<GameAccumulator />} />
      <Route path="/Dashboard" element={<Dashboard />} />
    </Routes>
  );
}
