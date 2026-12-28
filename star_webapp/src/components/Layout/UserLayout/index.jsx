// src\components\Layout\UserLayout\index.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import { motion, useScroll, useSpring } from "motion/react";
import Header from "./Header";
import Footer from "./Footer";
import "./userLayout.scss";

export default function UserLayout() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div className="user_layout_shell">
      <motion.div className="layout_scroll_progress" style={{ scaleX }} />

      <Header />

      <main className="user_layout_content">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
