import React, { useEffect, useRef, useState } from "react";



export default function App() {
  const [alarming, setAlarming] = useState(false);
  const [smokeLevel, setSmokeLevel] = useState(0);
  const audioCtxRef = useRef(null);
  const oscRef = useRef(null);
  const gainRef = useRef(null);

  // Request Notification permission once
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  const startAlarmSound = () => {
    if (!window.AudioContext) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 880; 
    gain.gain.value = 0;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    let pulse = 0;
    const interval = setInterval(() => {
      pulse = 1 - pulse;
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.linearRampToValueAtTime(pulse ? 0.6 : 0, ctx.currentTime + 0.05);
    }, 600);

    oscRef.current = { osc, interval };
    gainRef.current = gain;
  };

  const stopAlarmSound = () => {
    const audio = audioCtxRef.current;
    const refs = oscRef.current;
    if (refs) {
      clearInterval(refs.interval);
      try {
        refs.osc.stop();
      } catch {}
      oscRef.current = null;
    }
    if (gainRef.current) {
      try {
        gainRef.current.disconnect();
      } catch {}
      gainRef.current = null;
    }
  };

  useEffect(() => {
    if (alarming) {
      startAlarmSound();
      document.title = "🔥 FIRE ALARM!";
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Fire Alarm", {
          body: "A fire alarm has been triggered. Evacuate and follow safety procedures.",
          renotify: true,
        });
      }
    } else {
      stopAlarmSound();
      document.title = "Safe";
    }
    return () => {
      stopAlarmSound();
    };
  }, [alarming]);
  useEffect(() => {
    const threshold = 70;
    if (smokeLevel >= threshold && !alarming) {
      setAlarming(true);
    }
  }, [smokeLevel, alarming]);

  const handleTrigger = () => setAlarming(true);
  const handleSilence = () => setAlarming(false);

  const containerStyle = {
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: alarming
      ? "linear-gradient(180deg, rgba(255,90,90,0.2), rgba(255,0,0,0.6))"
      : "#f5f7fa",
    transition: "background 300ms ease",
  };

  const cardStyle = {
    width: 480,
    maxWidth: "94%",
    padding: 24,
    borderRadius: 12,
    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
    background: alarming ? "#fff3f3" : "#ffffff",
    textAlign: "center",
  };

  const buttonStyle = (primary) => ({
    padding: "12px 18px",
    margin: "8px",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    background: primary ? (alarming ? "#aa0000" : "#ff3b30") : "#e6e6e6",
    color: primary ? "#fff" : "#111",
  });

  return (
    <div style={containerStyle}>
      <main style={cardStyle} role="application" aria-label="Fire alarm control panel">
        <h1 style={{ marginTop: 0, marginBottom: 8 }}>
          {alarming ? "🔥 FIRE ALARM ACTIVE" : "Fire Alarm Simulator"}
        </h1>

        <p
          aria-live="polite"
          style={{ marginTop: 0, color: alarming ? "#820000" : "#333" }}
        >
          {alarming
            ? "Alarm sounding — evacuate immediately."
            : "Use the controls below to trigger or silence the alarm. Simulate smoke level with the slider."}
        </p>

        <div style={{ margin: "18px 0" }}>
          <button
            onClick={handleTrigger}
            style={buttonStyle(true)}
            aria-pressed={alarming}
            aria-label="Trigger alarm"
          >
            Trigger Alarm
          </button>
          <button
            onClick={handleSilence}
            style={buttonStyle(false)}
            aria-label="Silence alarm"
          >
            Silence
          </button>
        </div>

        <div style={{ marginTop: 12, textAlign: "left" }}>
          <label htmlFor="smoke" style={{ display: "block", fontWeight: 600 }}>
            Smoke level: {smokeLevel}%
          </label>
          <input
            id="smoke"
            type="range"
            min="0"
            max="100"
            value={smokeLevel}
            onChange={(e) => setSmokeLevel(Number(e.target.value))}
            style={{ width: "100%", marginTop: 6 }}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={smokeLevel}
          />
          <small style={{ display: "block", marginTop: 8, color: "#666" }}>
            When smoke level reaches 70% the alarm will auto-trigger.
          </small>
        </div>

        {alarming && (
          <div
            role="status"
            aria-live="assertive"
            style={{
              marginTop: 18,
              padding: 12,
              borderRadius: 8,
              background: "#fff6f6",
              color: "#7a0000",
              fontWeight: 700,
              boxShadow: "inset 0 1px 0 rgba(0,0,0,0.02)",
            }}
          >
            ALARM ACTIVE — DO NOT IGNORE
          </div>
        )}
      </main>
    </div>
  );
}