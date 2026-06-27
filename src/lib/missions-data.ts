export interface Mission {
  id: string;
  title: string;
  description: string;
  type: "takeoff_landing" | "navigation" | "hover" | "search" | "photography" | "emergency";
  difficulty: "beginner" | "intermediate" | "advanced" | "expert";
  duration: number; // estimated seconds
  objectives: string[];
  weatherOptions: string[];
  requiredLevel: number;
  xpReward: number;
  icon: string;
}

export const missions: Mission[] = [
  {
    id: "m-basic-takeoff",
    title: "Basic Takeoff & Landing",
    description: "Master the fundamentals of safe takeoff and controlled landing procedures.",
    type: "takeoff_landing",
    difficulty: "beginner",
    duration: 120,
    objectives: ["Perform pre-flight checks", "Execute smooth takeoff to 10m", "Hover stable for 10 seconds", "Perform controlled landing within 1m of target"],
    weatherOptions: ["clear"],
    requiredLevel: 1,
    xpReward: 30,
    icon: "🛫"
  },
  {
    id: "m-stable-hover",
    title: "Precision Hover",
    description: "Maintain stable hover at various altitudes while correcting for drift.",
    type: "hover",
    difficulty: "beginner",
    duration: 180,
    objectives: ["Hover at 5m altitude for 30 seconds", "Hover at 15m altitude for 30 seconds", "Maintain position within 2m radius", "Control yaw orientation"],
    weatherOptions: ["clear", "light_wind"],
    requiredLevel: 1,
    xpReward: 35,
    icon: "🎯"
  },
  {
    id: "m-waypoint-nav",
    title: "Waypoint Navigation",
    description: "Navigate through a series of waypoints following a predefined route.",
    type: "navigation",
    difficulty: "intermediate",
    duration: 300,
    objectives: ["Follow waypoint route accurately", "Maintain consistent altitude", "Complete route within time limit", "Stay within corridor boundaries"],
    weatherOptions: ["clear", "light_wind", "moderate_wind"],
    requiredLevel: 2,
    xpReward: 50,
    icon: "🧭"
  },
  {
    id: "m-area-search",
    title: "Search & Identify",
    description: "Systematically search an area to locate and identify target objects.",
    type: "search",
    difficulty: "intermediate",
    duration: 360,
    objectives: ["Cover 80% of search area", "Identify all target objects", "Maintain search altitude", "Document findings with photos"],
    weatherOptions: ["clear", "light_wind", "fog"],
    requiredLevel: 3,
    xpReward: 60,
    icon: "🔍"
  },
  {
    id: "m-photo-mission",
    title: "Aerial Photography",
    description: "Capture high-quality aerial photos of designated targets from specific angles.",
    type: "photography",
    difficulty: "intermediate",
    duration: 300,
    objectives: ["Capture 5 target photos", "Maintain proper framing", "Achieve required overlap", "Manage camera gimbal angles"],
    weatherOptions: ["clear", "light_wind"],
    requiredLevel: 3,
    xpReward: 55,
    icon: "📸"
  },
  {
    id: "m-wind-nav",
    title: "Wind Challenge Navigation",
    description: "Navigate a course in strong wind conditions while maintaining control.",
    type: "navigation",
    difficulty: "advanced",
    duration: 240,
    objectives: ["Complete course in strong winds", "Maintain altitude within 3m", "Land accurately in crosswind", "Monitor battery consumption"],
    weatherOptions: ["strong_wind"],
    requiredLevel: 4,
    xpReward: 75,
    icon: "💨"
  },
  {
    id: "m-night-ops",
    title: "Night Operations",
    description: "Execute a night flight mission using instruments and anti-collision lighting.",
    type: "navigation",
    difficulty: "advanced",
    duration: 300,
    objectives: ["Navigate using instruments only", "Maintain safe altitude", "Identify landmarks with spotlight", "Execute precision night landing"],
    weatherOptions: ["night_clear", "night_fog"],
    requiredLevel: 5,
    xpReward: 80,
    icon: "🌙"
  },
  {
    id: "m-gps-loss",
    title: "Emergency: GPS Loss",
    description: "Handle GPS signal loss and navigate back using manual control and visual references.",
    type: "emergency",
    difficulty: "advanced",
    duration: 180,
    objectives: ["Maintain control after GPS loss", "Switch to ATTI mode", "Navigate visually to base", "Execute safe landing"],
    weatherOptions: ["clear", "light_wind"],
    requiredLevel: 4,
    xpReward: 85,
    icon: "📡"
  },
  {
    id: "m-battery-emergency",
    title: "Emergency: Critical Battery",
    description: "Manage a critical battery situation and execute an emergency landing.",
    type: "emergency",
    difficulty: "advanced",
    duration: 120,
    objectives: ["Identify nearest safe landing zone", "Optimize remaining flight time", "Execute emergency descent", "Land safely before battery depletion"],
    weatherOptions: ["clear", "moderate_wind"],
    requiredLevel: 4,
    xpReward: 80,
    icon: "🔋"
  },
  {
    id: "m-motor-failure",
    title: "Emergency: Motor Failure",
    description: "Handle a motor failure scenario and perform a controlled emergency landing.",
    type: "emergency",
    difficulty: "expert",
    duration: 90,
    objectives: ["Recognize motor failure", "Activate emergency protocols", "Guide descent to safe area", "Minimize damage on landing"],
    weatherOptions: ["clear"],
    requiredLevel: 6,
    xpReward: 100,
    icon: "⚙️"
  },
  {
    id: "m-comms-loss",
    title: "Emergency: Communication Loss",
    description: "Handle loss of communication link and rely on automated failsafe systems.",
    type: "emergency",
    difficulty: "expert",
    duration: 150,
    objectives: ["Monitor failsafe activation", "Verify RTH engagement", "Clear landing zone", "Re-establish communication"],
    weatherOptions: ["clear", "moderate_wind"],
    requiredLevel: 6,
    xpReward: 95,
    icon: "📶"
  },
  {
    id: "m-blizzard-rescue",
    title: "Blizzard Rescue Operation",
    description: "Conduct a search and rescue mission in severe winter conditions.",
    type: "search",
    difficulty: "expert",
    duration: 420,
    objectives: ["Navigate through snowstorm", "Locate distress signal", "Maintain thermal camera feed", "Guide rescue team to target"],
    weatherOptions: ["snow_heavy"],
    requiredLevel: 7,
    xpReward: 120,
    icon: "❄️"
  }
];

export const weatherConditions: Record<string, { name: string; icon: string; description: string }> = {
  clear: { name: "Clear Sky", icon: "☀️", description: "Perfect visibility, calm winds" },
  light_wind: { name: "Light Wind", icon: "🍃", description: "5-10 mph winds, good visibility" },
  moderate_wind: { name: "Moderate Wind", icon: "💨", description: "15-20 mph winds, slight turbulence" },
  strong_wind: { name: "Strong Wind", icon: "🌬️", description: "25-30 mph winds, significant drift" },
  rain: { name: "Rain", icon: "🌧️", description: "Light rain, reduced visibility" },
  fog: { name: "Fog", icon: "🌫️", description: "Dense fog, visibility < 500m" },
  night_clear: { name: "Night (Clear)", icon: "🌙", description: "Clear night, stars visible" },
  night_fog: { name: "Night (Foggy)", icon: "🌑", description: "Foggy night, very low visibility" },
  snow_heavy: { name: "Heavy Snow", icon: "❄️", description: "Blizzard conditions, icing risk" },
};

export function getAvailableMissions(userLevel: number): Mission[] {
  return missions.filter(m => m.requiredLevel <= userLevel);
}

export function generateAIMission(userLevel: number, weakAreas: string[]): Mission {
  const types: Mission["type"][] = ["navigation", "hover", "search", "photography", "emergency"];
  const focusType = weakAreas.length > 0 ? weakAreas[0] as Mission["type"] : types[Math.floor(Math.random() * types.length)];
  const difficulties: Mission["difficulty"][] = ["beginner", "intermediate", "advanced", "expert"];
  const diffIdx = Math.min(Math.floor(userLevel / 2), 3);
  
  return {
    id: `ai-gen-${Date.now()}`,
    title: `AI Training: ${focusType.charAt(0).toUpperCase() + focusType.slice(1)} Focus`,
    description: `Personalized training mission generated by AI based on your performance analysis. Focus area: ${focusType}.`,
    type: focusType,
    difficulty: difficulties[diffIdx],
    duration: 240 + Math.floor(Math.random() * 180),
    objectives: [
      "Complete AI-generated objectives",
      `Improve ${focusType} skills`,
      "Score above 80% accuracy",
      "Follow AI instructor guidance"
    ],
    weatherOptions: userLevel > 3 ? ["clear", "moderate_wind", "fog"] : ["clear", "light_wind"],
    requiredLevel: Math.max(1, userLevel - 1),
    xpReward: 40 + userLevel * 10,
    icon: "🤖"
  };
}
