
import React from "react";
import PWAInstall from "../components/PWAInstall";

export default function Install() {
  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#f8fafc",
      padding: 20
    }}>
      <PWAInstall />
    </main>
  );
}
