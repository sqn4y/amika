"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { UserData, AppView } from "@/app/page";
import { missions } from "@/lib/missions-data";

interface FlightSimulatorProps {
  user: UserData;
  missionId: string | null;
  setView: (view: AppView) => void;
  token: string | null;
  refreshUser: () => Promise<void>;
}

interface Telemetry {
  altitude: number;
  speed: number;
  heading: number;
  battery: number;
  gpsSignal: number;
  commQuality: number;
  distance: number;
  latitude: number;
  longitude: number;
  verticalSpeed: number;
  roll: number;
  pitch: number;
  yaw: number;
  temperature: number;
  windSpeed: number;
  windDirection: number;
}

interface DroneState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  throttle: number;
  isFlying: boolean;
}

interface SimEvent {
  time: number;
  type: "warning" | "info" | "danger" | "success";
  message: string;
}

const INITIAL_TELEMETRY: Telemetry = {
  altitude: 0, speed: 0, heading: 0, battery: 100, gpsSignal: 98,
  commQuality: 100, distance: 0, latitude: 47.6062, longitude: -122.3321,
  verticalSpeed: 0, roll: 0, pitch: 0, yaw: 0, temperature: 22,
  windSpeed: 3, windDirection: 180,
};

export default function FlightSimulator({ user, missionId, setView, refreshUser }: FlightSimulatorProps) {
  const mission = missions.find(m => m.id === missionId);
  const [telemetry, setTelemetry] = useState<Telemetry>(INITIAL_TELEMETRY);
  const [drone, setDrone] = useState<DroneState>({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, throttle: 0, isFlying: false });
  const [events, setEvents] = useState<SimEvent[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [score, setScore] = useState(100);
  const [missionComplete, setMissionComplete] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiMessages, setAiMessages] = useState<string[]>([
    "Welcome, operator. I'm your AI flight instructor. I'll monitor your performance and provide real-time guidance.",
    "Remember to check your telemetry readings regularly. Battery and GPS signal are critical."
  ]);
  const [weather, setWeather] = useState("clear");
  const [emergencyActive, setEmergencyActive] = useState<string | null>(null);
  const [keysPressed, setKeysPressed] = useState<Set<string>>(new Set());
  const [objectivesComplete, setObjectivesComplete] = useState<boolean[]>(mission ? new Array(mission.objectives.length).fill(false) : []);
  const animationRef = useRef<number>(0);
  const lastTickRef = useRef<number>(Date.now());
  const droneRef = useRef(drone);
  droneRef.current = drone;

  const addEvent = useCallback((type: SimEvent["type"], message: string) => {
    setEvents(prev => [...prev.slice(-20), { time: Date.now(), type, message }]);
  }, []);

  const addAIMessage = useCallback((msg: string) => {
    setAiMessages(prev => [...prev.slice(-8), msg]);
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeysPressed(prev => new Set(prev).add(e.key.toLowerCase()));
      
      if (e.key === " " && !droneRef.current.isFlying) {
        setDrone(prev => ({ ...prev, isFlying: true, throttle: 0.5 }));
        addEvent("info", "Motors armed — Takeoff initiated");
        addAIMessage("Takeoff initiated. Maintain steady throttle and watch your altitude.");
      }
      if (e.key === "e") {
        triggerEmergency();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setKeysPressed(prev => {
        const next = new Set(prev);
        next.delete(e.key.toLowerCase());
        return next;
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [addEvent, addAIMessage]);

  const triggerEmergency = useCallback(() => {
    if (emergencyActive) return;
    const emergencies = ["gps_loss", "low_battery", "comm_loss"];
    const emergency = emergencies[Math.floor(Math.random() * emergencies.length)];
    setEmergencyActive(emergency);
    
    const messages: Record<string, string> = {
      gps_loss: "⚠️ WARNING: GPS signal lost! Switch to ATTI mode immediately.",
      low_battery: "⚠️ CRITICAL: Battery level critical! Initiate emergency landing.",
      comm_loss: "⚠️ WARNING: Communication link degraded! Check antenna orientation.",
    };
    addEvent("danger", messages[emergency] || "Emergency detected");
    addAIMessage(`Emergency scenario: ${emergency.replace(/_/g, " ")}. Stay calm and follow procedures.`);
    setScore(prev => Math.max(0, prev - 10));
  }, [emergencyActive, addEvent, addAIMessage]);

  // Physics simulation loop
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const dt = Math.min((now - lastTickRef.current) / 1000, 0.1);
      lastTickRef.current = now;

      setElapsedTime(prev => prev + dt);

      setDrone(prev => {
        if (!prev.isFlying) return prev;

        let { x, y, z, vx, vy, vz, yaw, throttle } = prev;

        // Controls
        const keys = keysPressed;
        const accel = 8;
        const yawRate = 90;
        const maxSpeed = 15;

        if (keys.has("w")) vx += Math.cos(yaw * Math.PI / 180) * accel * dt;
        if (keys.has("w")) vy += Math.sin(yaw * Math.PI / 180) * accel * dt;
        if (keys.has("s")) vx -= Math.cos(yaw * Math.PI / 180) * accel * dt;
        if (keys.has("s")) vy -= Math.sin(yaw * Math.PI / 180) * accel * dt;
        if (keys.has("a")) yaw -= yawRate * dt;
        if (keys.has("d")) yaw += yawRate * dt;
        if (keys.has("arrowup") || keys.has("shift")) throttle = Math.min(1, throttle + dt * 0.5);
        if (keys.has("arrowdown") || keys.has("control")) throttle = Math.max(0, throttle - dt * 0.5);
        if (keys.has("q")) {
          vx += Math.cos((yaw - 90) * Math.PI / 180) * accel * dt;
          vy += Math.sin((yaw - 90) * Math.PI / 180) * accel * dt;
        }
        if (keys.has("r")) { // Added as strafe right
          vx += Math.cos((yaw + 90) * Math.PI / 180) * accel * dt;
          vy += Math.sin((yaw + 90) * Math.PI / 180) * accel * dt;
        }

        // Vertical: throttle-based
        const hoverThrottle = 0.5;
        vz += (throttle - hoverThrottle) * 20 * dt;
        vz -= 0.5 * dt; // Slight gravity effect

        // Wind effect
        const windForce = weather === "clear" ? 0.1 : weather === "moderate_wind" ? 1.5 : 0.5;
        vx += Math.random() * windForce * dt - windForce * dt * 0.5;
        vy += Math.random() * windForce * dt - windForce * dt * 0.5;

        // Drag
        vx *= (1 - 2 * dt);
        vy *= (1 - 2 * dt);
        vz *= (1 - 3 * dt);

        // Clamp speed
        const hSpeed = Math.sqrt(vx * vx + vy * vy);
        if (hSpeed > maxSpeed) {
          vx = (vx / hSpeed) * maxSpeed;
          vy = (vy / hSpeed) * maxSpeed;
        }
        vz = Math.max(-8, Math.min(5, vz));

        // Position
        x += vx * dt;
        y += vy * dt;
        z += vz * dt;
        z = Math.max(0, Math.min(120, z));

        // Ground
        if (z <= 0) {
          z = 0;
          vz = 0;
          if (Math.abs(vx) < 0.5 && Math.abs(vy) < 0.5) {
            vx = 0;
            vy = 0;
          }
        }

        return { x, y, z, vx, vy, vz, yaw: yaw % 360, throttle, isFlying: true };
      });

      // Update telemetry
      setDrone(prev => {
        const speed = Math.sqrt(prev.vx * prev.vx + prev.vy * prev.vy) * 3.6; // m/s to km/h
        const distance = Math.sqrt(prev.x * prev.x + prev.y * prev.y);
        
        setTelemetry(t => ({
          ...t,
          altitude: Math.round(prev.z * 10) / 10,
          speed: Math.round(speed * 10) / 10,
          heading: Math.round(((prev.yaw % 360) + 360) % 360),
          verticalSpeed: Math.round(prev.vz * 10) / 10,
          distance: Math.round(distance * 10) / 10,
          battery: Math.max(0, t.battery - dt * 0.05 * (1 + speed / 50)),
          roll: Math.round(prev.vx * 3),
          pitch: Math.round(prev.vy * 3),
          yaw: Math.round(prev.yaw),
          gpsSignal: emergencyActive === "gps_loss" ? Math.max(0, t.gpsSignal - dt * 15) : Math.min(98, t.gpsSignal + dt * 2),
          commQuality: emergencyActive === "comm_loss" ? Math.max(10, t.commQuality - dt * 10) : Math.min(100, t.commQuality + dt * 5),
          windSpeed: weather === "clear" ? 3 : weather === "moderate_wind" ? 18 : 8,
        }));

        return prev;
      });

      // Check objectives
      setDrone(prev => {
        if (mission && !missionComplete) {
          setObjectivesComplete(objs => {
            const newObjs = [...objs];
            if (prev.z > 5 && !newObjs[0]) {
              newObjs[0] = true;
              addEvent("success", "✓ Objective complete: " + mission.objectives[0]);
            }
            if (prev.z > 10 && elapsedTime > 10 && !newObjs[1]) {
              newObjs[1] = true;
              addEvent("success", "✓ Objective complete: " + (mission.objectives[1] || "Altitude reached"));
            }
            if (elapsedTime > 30 && !newObjs[2]) {
              newObjs[2] = true;
              addEvent("success", "✓ Objective complete: " + (mission.objectives[2] || "Time threshold met"));
            }
            if (prev.z < 2 && elapsedTime > 60 && prev.isFlying && !newObjs[3]) {
              newObjs[3] = true;
              addEvent("success", "✓ Objective complete: " + (mission.objectives[3] || "Landing executed"));
            }
            return newObjs;
          });
        }
        return prev;
      });

      animationRef.current = requestAnimationFrame(tick);
    };

    animationRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationRef.current);
  }, [keysPressed, weather, emergencyActive, mission, missionComplete, addEvent, elapsedTime]);

  // Battery warning
  useEffect(() => {
    if (telemetry.battery < 20 && telemetry.battery > 19) {
      addEvent("warning", "⚠️ Battery below 20% — Return to base recommended");
      addAIMessage("Battery is getting low. Consider initiating RTH or finding a landing spot.");
    }
  }, [Math.floor(telemetry.battery), addEvent, addAIMessage]);

  const completeMission = async () => {
    setMissionComplete(true);
    const completedCount = objectivesComplete.filter(Boolean).length;
    const missionScore = Math.round((completedCount / (mission?.objectives.length || 4)) * 80 + (score * 0.2));

    try {
      await fetch("/api/missions/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          missionId: missionId || "free-flight",
          missionType: mission?.type || "free_flight",
          difficulty: mission?.difficulty || "beginner",
          score: missionScore,
          maxScore: 100,
          duration: elapsedTime,
          weatherCondition: weather,
          errors: [],
          aiRecommendations: aiMessages.slice(-3),
        }),
        credentials: "include",
      });
      await refreshUser();
    } catch {
      // handle error silently
    }
  };

  if (missionComplete) {
    const completedCount = objectivesComplete.filter(Boolean).length;
    const finalScore = Math.round((completedCount / (mission?.objectives.length || 4)) * 80 + (score * 0.2));
    return (
      <div className="min-h-screen neural-gradient grid-bg flex items-center justify-center p-4">
        <div className="glass-panel rounded-2xl p-8 max-w-lg w-full text-center">
          <span className="text-6xl block mb-4">{finalScore >= 80 ? "🏆" : finalScore >= 50 ? "✅" : "📋"}</span>
          <h2 className="text-2xl font-bold text-slate-100 mb-2">Mission Complete</h2>
          <p className="text-4xl font-bold text-cyan-accent my-4">{finalScore}/100</p>
          <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
            <div className="bg-navy-800/50 rounded-lg p-3"><p className="text-slate-500">Flight Time</p><p className="text-slate-200">{Math.floor(elapsedTime / 60)}m {Math.floor(elapsedTime % 60)}s</p></div>
            <div className="bg-navy-800/50 rounded-lg p-3"><p className="text-slate-500">Max Altitude</p><p className="text-slate-200">{Math.round(telemetry.altitude)}m</p></div>
            <div className="bg-navy-800/50 rounded-lg p-3"><p className="text-slate-500">Distance</p><p className="text-slate-200">{telemetry.distance.toFixed(0)}m</p></div>
            <div className="bg-navy-800/50 rounded-lg p-3"><p className="text-slate-500">Objectives</p><p className="text-slate-200">{completedCount}/{mission?.objectives.length || 4}</p></div>
          </div>
          {aiMessages.length > 0 && (
            <div className="bg-navy-800/50 rounded-lg p-4 mb-6 text-left">
              <p className="text-xs text-teal-accent font-semibold mb-2">🤖 AI Instructor Notes</p>
              <p className="text-sm text-slate-300">{aiMessages[aiMessages.length - 1]}</p>
            </div>
          )}
          <button onClick={() => setView("practice")} className="w-full py-3 bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30 rounded-lg hover:bg-cyan-accent/20 transition-all">
            Back to Practice
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-navy-950 overflow-hidden">
      {/* Top HUD Bar */}
      <div className="glass-panel border-b border-cyan-accent/10 px-4 py-2 flex items-center justify-between z-30">
        <div className="flex items-center gap-4">
          <button onClick={() => setView("practice")} className="text-sm text-slate-400 hover:text-cyan-accent transition-colors">
            ← Exit
          </button>
          <h3 className="text-sm font-semibold text-slate-200">{mission?.title || "Free Flight Mode"}</h3>
          {mission && (
            <span className="text-xs text-cyan-accent bg-cyan-accent/10 px-2 py-0.5 rounded-full">
              {mission.difficulty}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="text-slate-400 font-mono">
            ⏱ {Math.floor(elapsedTime / 60)}:{String(Math.floor(elapsedTime % 60)).padStart(2, "0")}
          </span>
          <span className="text-cyan-accent font-mono">SCORE: {score}</span>
          <button
            onClick={() => setShowAIAssistant(!showAIAssistant)}
            className={`px-3 py-1 rounded text-xs transition-all ${showAIAssistant ? "bg-teal-accent/20 text-teal-accent" : "bg-navy-700/50 text-slate-400"}`}
          >
            🤖 AI Assistant
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Viewport */}
        <div className="flex-1 relative">
          {/* 3D Viewport / FPV View */}
          <SimulatorViewport
            drone={drone}
            telemetry={telemetry}
            weather={weather}
            emergencyActive={emergencyActive}
          />

          {/* HUD Overlay */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Crosshair */}
            <div className="absolute inset-0 flex items-center justify-center">
              <svg width="80" height="80" viewBox="0 0 80 80" className="opacity-40">
                <circle cx="40" cy="40" r="20" fill="none" stroke="#00d4ff" strokeWidth="1" />
                <line x1="40" y1="10" x2="40" y2="25" stroke="#00d4ff" strokeWidth="1" />
                <line x1="40" y1="55" x2="40" y2="70" stroke="#00d4ff" strokeWidth="1" />
                <line x1="10" y1="40" x2="25" y2="40" stroke="#00d4ff" strokeWidth="1" />
                <line x1="55" y1="40" x2="70" y2="40" stroke="#00d4ff" strokeWidth="1" />
                <circle cx="40" cy="40" r="3" fill="#00d4ff" opacity="0.6" />
              </svg>
            </div>

            {/* Altitude Ladder - Left */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-12 flex flex-col items-end gap-1">
              <p className="text-xs text-cyan-accent font-mono">ALT</p>
              <div className="w-8 h-40 border-l border-cyan-accent/30 relative">
                <div
                  className="absolute left-0 w-full h-1 bg-cyan-accent"
                  style={{ bottom: `${Math.min(100, (telemetry.altitude / 120) * 100)}%` }}
                />
                <span className="absolute -left-6 text-xs text-cyan-accent font-mono" style={{ bottom: `${Math.min(100, (telemetry.altitude / 120) * 100)}%`, transform: "translateY(50%)" }}>
                  {Math.round(telemetry.altitude)}
                </span>
              </div>
            </div>

            {/* Speed Indicator - Right */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-12 flex flex-col items-start gap-1">
              <p className="text-xs text-cyan-accent font-mono">SPD</p>
              <div className="w-8 h-40 border-r border-cyan-accent/30 relative">
                <div
                  className="absolute right-0 w-full h-1 bg-teal-accent"
                  style={{ bottom: `${Math.min(100, (telemetry.speed / 54) * 100)}%` }}
                />
                <span className="absolute -right-8 text-xs text-teal-accent font-mono" style={{ bottom: `${Math.min(100, (telemetry.speed / 54) * 100)}%`, transform: "translateY(50%)" }}>
                  {Math.round(telemetry.speed)}
                </span>
              </div>
            </div>

            {/* Heading */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2">
              <div className="bg-navy-900/70 px-4 py-1 rounded-full border border-cyan-accent/20">
                <span className="text-xs text-cyan-accent font-mono">HDG {telemetry.heading}°</span>
              </div>
            </div>

            {/* Emergency Alert */}
            {emergencyActive && (
              <div className="absolute top-16 left-1/2 -translate-x-1/2 pointer-events-auto">
                <div className="bg-danger/20 border border-danger/50 px-6 py-2 rounded-lg animate-pulse">
                  <span className="text-danger font-bold text-sm">
                    ⚠ EMERGENCY: {emergencyActive.replace(/_/g, " ").toUpperCase()}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Weather selector */}
          <div className="absolute top-4 right-4 z-10">
            <select
              value={weather}
              onChange={e => setWeather(e.target.value)}
              className="bg-navy-900/80 border border-cyan-accent/20 rounded-lg text-xs text-slate-300 px-3 py-1.5 focus:outline-none"
            >
              <option value="clear">☀️ Clear</option>
              <option value="light_wind">🍃 Light Wind</option>
              <option value="moderate_wind">💨 Moderate Wind</option>
              <option value="rain">🌧️ Rain</option>
              <option value="fog">🌫️ Fog</option>
              <option value="night">🌙 Night</option>
              <option value="snow">❄️ Snow</option>
            </select>
          </div>

          {/* Controls hint */}
          {!drone.isFlying && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10">
              <div className="bg-navy-900/90 border border-cyan-accent/30 rounded-xl px-8 py-4 text-center">
                <p className="text-cyan-accent font-semibold mb-2">Press SPACE to Arm Motors & Takeoff</p>
                <p className="text-xs text-slate-400">W/S - Forward/Back • A/D - Yaw • Shift/Ctrl - Up/Down • E - Emergency</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div className="w-80 glass-panel border-l border-cyan-accent/10 flex flex-col overflow-hidden">
          {/* Telemetry Panel */}
          <div className="p-4 border-b border-navy-700">
            <h4 className="text-xs text-slate-500 uppercase tracking-wider mb-3">Telemetry</h4>
            <div className="grid grid-cols-2 gap-2">
              <TelemetryGauge label="Altitude" value={`${telemetry.altitude.toFixed(1)}m`} icon="📐" percent={telemetry.altitude / 120 * 100} color="cyan" />
              <TelemetryGauge label="Speed" value={`${telemetry.speed.toFixed(1)} km/h`} icon="⚡" percent={telemetry.speed / 54 * 100} color="teal" />
              <TelemetryGauge label="Battery" value={`${telemetry.battery.toFixed(0)}%`} icon="🔋" percent={telemetry.battery} color={telemetry.battery < 20 ? "red" : telemetry.battery < 40 ? "yellow" : "green"} />
              <TelemetryGauge label="GPS" value={`${telemetry.gpsSignal.toFixed(0)}%`} icon="📡" percent={telemetry.gpsSignal} color={telemetry.gpsSignal < 30 ? "red" : "cyan"} />
              <TelemetryGauge label="Distance" value={`${telemetry.distance.toFixed(0)}m`} icon="📏" percent={Math.min(100, telemetry.distance / 500 * 100)} color="blue" />
              <TelemetryGauge label="Comm" value={`${telemetry.commQuality.toFixed(0)}%`} icon="📶" percent={telemetry.commQuality} color={telemetry.commQuality < 30 ? "red" : "cyan"} />
              <TelemetryGauge label="V.Speed" value={`${telemetry.verticalSpeed.toFixed(1)} m/s`} icon="↕️" percent={50 + telemetry.verticalSpeed * 5} color="teal" />
              <TelemetryGauge label="Wind" value={`${telemetry.windSpeed} mph`} icon="💨" percent={telemetry.windSpeed / 30 * 100} color="blue" />
            </div>
          </div>

          {/* Objectives */}
          {mission && (
            <div className="p-4 border-b border-navy-700">
              <h4 className="text-xs text-slate-500 uppercase tracking-wider mb-3">Objectives</h4>
              <div className="space-y-2">
                {mission.objectives.map((obj, i) => (
                  <div key={i} className={`flex items-center gap-2 text-xs ${objectivesComplete[i] ? "text-success" : "text-slate-400"}`}>
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${objectivesComplete[i] ? "border-success bg-success/10" : "border-slate-600"}`}>
                      {objectivesComplete[i] ? "✓" : i + 1}
                    </span>
                    <span className="truncate">{obj}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Control Panel */}
          <div className="p-4 border-b border-navy-700">
            <h4 className="text-xs text-slate-500 uppercase tracking-wider mb-3">Controls</h4>
            <div className="grid grid-cols-3 gap-2">
              <ControlButton label="⬆" active={keysPressed.has("shift")} />
              <ControlButton label="W" active={keysPressed.has("w")} />
              <ControlButton label="⬇" active={keysPressed.has("control")} />
              <ControlButton label="A" active={keysPressed.has("a")} />
              <ControlButton label="S" active={keysPressed.has("s")} />
              <ControlButton label="D" active={keysPressed.has("d")} />
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={triggerEmergency}
                className="flex-1 py-2 bg-danger/10 border border-danger/30 text-danger text-xs rounded-lg hover:bg-danger/20 transition-all"
              >
                ⚠ Emergency (E)
              </button>
              <button
                onClick={completeMission}
                className="flex-1 py-2 bg-success/10 border border-success/30 text-success text-xs rounded-lg hover:bg-success/20 transition-all"
              >
                ✓ Complete
              </button>
            </div>
          </div>

          {/* Event Log */}
          <div className="flex-1 p-4 overflow-y-auto">
            <h4 className="text-xs text-slate-500 uppercase tracking-wider mb-3">Event Log</h4>
            <div className="space-y-1.5">
              {events.slice(-10).reverse().map((event, i) => (
                <div key={i} className={`text-xs p-2 rounded-md ${
                  event.type === "danger" ? "bg-danger/10 text-danger" :
                  event.type === "warning" ? "bg-warning/10 text-warning" :
                  event.type === "success" ? "bg-success/10 text-success" :
                  "bg-navy-800/50 text-slate-400"
                }`}>
                  {event.message}
                </div>
              ))}
              {events.length === 0 && (
                <p className="text-xs text-slate-500 italic">No events yet</p>
              )}
            </div>
          </div>
        </div>

        {/* AI Assistant Panel */}
        {showAIAssistant && (
          <div className="w-72 glass-panel border-l border-teal-accent/10 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-navy-700 flex items-center gap-2">
              <span className="text-lg">🤖</span>
              <h4 className="text-sm font-semibold text-teal-accent">AI Instructor</h4>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {aiMessages.map((msg, i) => (
                <div key={i} className="bg-teal-accent/5 border border-teal-accent/10 rounded-lg p-3">
                  <p className="text-xs text-slate-300">{msg}</p>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-navy-700">
              <p className="text-xs text-slate-500">AI monitors your flight and provides real-time guidance</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SimulatorViewport({ drone, telemetry, weather, emergencyActive }: {
  drone: DroneState;
  telemetry: Telemetry;
  weather: string;
  emergencyActive: string | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Sky
      const isNight = weather === "night";
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      if (isNight) {
        gradient.addColorStop(0, "#050510");
        gradient.addColorStop(0.5, "#0a0e20");
        gradient.addColorStop(1, "#151a30");
      } else if (weather === "fog") {
        gradient.addColorStop(0, "#2a3040");
        gradient.addColorStop(0.5, "#3a4050");
        gradient.addColorStop(1, "#4a5060");
      } else if (weather === "rain") {
        gradient.addColorStop(0, "#1a2030");
        gradient.addColorStop(0.5, "#253040");
        gradient.addColorStop(1, "#354050");
      } else {
        gradient.addColorStop(0, "#0a1628");
        gradient.addColorStop(0.3, "#0f2040");
        gradient.addColorStop(0.6, "#152850");
        gradient.addColorStop(1, "#1a3060");
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);

      // Stars (night)
      if (isNight) {
        for (let i = 0; i < 100; i++) {
          const sx = (Math.sin(i * 234.5) * 0.5 + 0.5) * w;
          const sy = (Math.cos(i * 567.8) * 0.5 + 0.5) * h * 0.5;
          ctx.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.5})`;
          ctx.fillRect(sx, sy, 1.5, 1.5);
        }
      }

      // Horizon line
      const horizonY = h * 0.55 + drone.z * 1.5;
      
      // Ground
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      if (isNight) {
        groundGrad.addColorStop(0, "#0a1020");
        groundGrad.addColorStop(1, "#050810");
      } else {
        groundGrad.addColorStop(0, "#1a3025");
        groundGrad.addColorStop(1, "#0d1a15");
      }
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Grid lines on ground (perspective)
      ctx.strokeStyle = isNight ? "rgba(0, 212, 255, 0.05)" : "rgba(0, 212, 255, 0.08)";
      ctx.lineWidth = 1;
      const gridSize = 60;
      const offsetX = (drone.x * 3) % gridSize;
      const offsetY = (drone.y * 3) % gridSize;
      
      for (let i = -10; i <= 10; i++) {
        const gx = w / 2 + i * gridSize - offsetX;
        ctx.beginPath();
        ctx.moveTo(gx, horizonY);
        const perspX = w / 2 + (gx - w / 2) * 3;
        ctx.lineTo(perspX, h);
        ctx.stroke();
      }
      for (let j = 0; j < 15; j++) {
        const gy = horizonY + j * (h - horizonY) / 15 + offsetY * 0.1;
        if (gy > horizonY) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }
      }

      // Buildings/objects
      for (let i = 0; i < 8; i++) {
        const bx = ((i * 197 + drone.x * 0.5) % w + w) % w;
        const bh = 20 + (i * 37 % 60);
        const bw = 15 + (i * 23 % 30);
        const by = horizonY - bh * (1 - i * 0.05);
        ctx.fillStyle = isNight ? `rgba(10, 15, 30, 0.8)` : `rgba(20, 30, 50, 0.6)`;
        ctx.fillRect(bx - bw / 2, by, bw, bh);
        // Windows
        if (isNight) {
          for (let wy = 0; wy < bh - 5; wy += 8) {
            for (let wx = 3; wx < bw - 3; wx += 7) {
              if (Math.random() > 0.3) {
                ctx.fillStyle = `rgba(255, 200, 50, ${0.3 + Math.random() * 0.4})`;
                ctx.fillRect(bx - bw / 2 + wx, by + wy + 2, 4, 4);
              }
            }
          }
        }
      }

      // Landing pad
      const padX = w / 2 - drone.x * 3;
      const padY = horizonY + 30 - drone.y * 0.5;
      if (padY > horizonY && padY < h) {
        ctx.strokeStyle = "#00d4ff";
        ctx.lineWidth = 2;
        ctx.strokeRect(padX - 25, padY - 10, 50, 20);
        ctx.beginPath();
        ctx.arc(padX, padY, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(0, 212, 255, 0.1)";
        ctx.fillRect(padX - 25, padY - 10, 50, 20);
      }

      // Waypoints
      for (let wp = 0; wp < 4; wp++) {
        const wpx = w / 2 + (wp * 120 - 180) - drone.x * 2;
        const wpy = horizonY - 20 + wp * 15 + drone.z * 0.5;
        if (wpy > 0 && wpy < h) {
          ctx.fillStyle = "rgba(20, 184, 166, 0.6)";
          ctx.beginPath();
          ctx.arc(wpx, wpy, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(20, 184, 166, 0.3)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(wpx, wpy, 12, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Weather effects
      if (weather === "rain") {
        ctx.strokeStyle = "rgba(150, 180, 220, 0.3)";
        ctx.lineWidth = 1;
        for (let i = 0; i < 80; i++) {
          const rx = Math.random() * w;
          const ry = Math.random() * h;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 2, ry + 15);
          ctx.stroke();
        }
      }
      if (weather === "snow") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        for (let i = 0; i < 60; i++) {
          const sx = Math.random() * w;
          const sy = Math.random() * h;
          ctx.beginPath();
          ctx.arc(sx, sy, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (weather === "fog") {
        ctx.fillStyle = "rgba(60, 70, 90, 0.4)";
        ctx.fillRect(0, 0, w, h);
      }

      // Emergency flash
      if (emergencyActive) {
        ctx.fillStyle = `rgba(239, 68, 68, ${0.05 + Math.sin(Date.now() / 200) * 0.05})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Compass
      ctx.save();
      ctx.translate(w - 60, 60);
      ctx.strokeStyle = "rgba(0, 212, 255, 0.3)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate((-drone.yaw * Math.PI) / 180);
      ctx.fillStyle = "#00d4ff";
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(-5, 5);
      ctx.lineTo(5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(239, 68, 68, 0.8)";
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.lineTo(-5, -5);
      ctx.lineTo(5, -5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Minimap
      ctx.save();
      ctx.translate(w - 60, h - 60);
      ctx.fillStyle = "rgba(10, 14, 26, 0.8)";
      ctx.strokeStyle = "rgba(0, 212, 255, 0.3)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Drone on minimap
      ctx.fillStyle = "#00d4ff";
      const mmx = Math.max(-35, Math.min(35, drone.x * 0.3));
      const mmy = Math.max(-35, Math.min(35, drone.y * 0.3));
      ctx.beginPath();
      ctx.arc(mmx, mmy, 3, 0, Math.PI * 2);
      ctx.fill();
      // Home on minimap
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      requestAnimationFrame(draw);
    };

    const frameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, [drone.x, drone.y, drone.z, drone.yaw, weather, emergencyActive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ imageRendering: "auto" }}
    />
  );
}

function TelemetryGauge({ label, value, icon, percent, color }: {
  label: string; value: string; icon: string; percent: number; color: string;
}) {
  const barColors: Record<string, string> = {
    cyan: "bg-cyan-accent",
    teal: "bg-teal-accent",
    blue: "bg-blue-accent",
    green: "bg-success",
    yellow: "bg-warning",
    red: "bg-danger",
  };

  return (
    <div className="bg-navy-800/50 rounded-lg p-2">
      <div className="flex items-center gap-1 mb-1">
        <span className="text-xs">{icon}</span>
        <span className="text-[10px] text-slate-500 uppercase">{label}</span>
      </div>
      <p className="text-xs font-mono text-slate-200 mb-1">{value}</p>
      <div className="w-full h-1 bg-navy-700 rounded-full">
        <div
          className={`h-full rounded-full transition-all ${barColors[color] || "bg-cyan-accent"}`}
          style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
        />
      </div>
    </div>
  );
}

function ControlButton({ label, active }: { label: string; active: boolean }) {
  return (
    <div className={`h-10 rounded-lg border flex items-center justify-center text-xs font-mono transition-all ${
      active
        ? "bg-cyan-accent/20 border-cyan-accent/50 text-cyan-accent"
        : "bg-navy-800/50 border-navy-600 text-slate-500"
    }`}>
      {label}
    </div>
  );
}
