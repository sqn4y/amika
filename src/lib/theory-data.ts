export interface TheorySection {
  id: string;
  title: string;
  icon: string;
  description: string;
  content: string[];
  quiz: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const theorySections: TheorySection[] = [
  {
    id: "uas-fundamentals",
    title: "UAS Fundamentals",
    icon: "✈️",
    description: "Learn the basic principles of unmanned aircraft systems, components, and their functions.",
    content: [
      "An Unmanned Aircraft System (UAS) consists of three main components: the unmanned aircraft (UA), the ground control station (GCS), and the communication data link connecting them. Modern quadcopters use four rotors arranged in an X or + configuration to achieve stable flight.",
      "Key components include: Frame (carbon fiber or composite), Motors (brushless DC), Electronic Speed Controllers (ESC), Flight Controller (FC), Battery (LiPo), GPS Module, IMU (Inertial Measurement Unit), Barometer, Magnetometer, and Radio Receiver.",
      "Flight dynamics of a quadcopter rely on differential thrust between rotors. Pitch control is achieved by varying speed between front and rear motors. Roll is controlled by left/right motor speed differential. Yaw is controlled by the torque difference between clockwise and counter-clockwise spinning rotors.",
      "Flight modes include: Manual/Acro (full control), Stabilize (self-leveling), Altitude Hold (barometer-based), Position Hold (GPS-based), Return-to-Home (automated), and Waypoint Navigation (autonomous mission).",
      "The flight controller processes data from multiple sensors at rates up to 8kHz to maintain stable flight. PID (Proportional-Integral-Derivative) controllers are used to correct deviations from the desired attitude and position."
    ],
    quiz: [
      {
        id: "uas-q1",
        question: "What are the three main components of a UAS?",
        options: [
          "Propellers, battery, and camera",
          "Unmanned aircraft, ground control station, and data link",
          "GPS, compass, and accelerometer",
          "Frame, motors, and controller"
        ],
        correctIndex: 1,
        explanation: "A UAS consists of the unmanned aircraft (UA), ground control station (GCS), and the communication data link that connects them."
      },
      {
        id: "uas-q2",
        question: "How is yaw controlled in a quadcopter?",
        options: [
          "By tilting the entire frame",
          "By varying all motor speeds equally",
          "By torque difference between CW and CCW rotors",
          "By using a tail rotor"
        ],
        correctIndex: 2,
        explanation: "Yaw is controlled by creating a torque imbalance between clockwise and counter-clockwise spinning rotors."
      },
      {
        id: "uas-q3",
        question: "What type of battery is most commonly used in quadcopters?",
        options: ["NiMH", "Lead-acid", "LiPo (Lithium Polymer)", "Alkaline"],
        correctIndex: 2,
        explanation: "LiPo batteries are preferred due to their high energy density, light weight, and ability to deliver high discharge rates."
      },
      {
        id: "uas-q4",
        question: "What sensor is primarily used for altitude hold mode?",
        options: ["GPS", "Barometer", "Magnetometer", "Gyroscope"],
        correctIndex: 1,
        explanation: "The barometer measures atmospheric pressure changes to estimate altitude, which is the primary sensor for altitude hold mode."
      }
    ]
  },
  {
    id: "legislation",
    title: "Aviation Legislation & Regulations",
    icon: "📋",
    description: "Understand the legal framework governing UAS operations, airspace classifications, and operator responsibilities.",
    content: [
      "UAS operators must comply with national aviation regulations. Key regulatory bodies include the FAA (USA), EASA (EU), CAA (UK), and ICAO (International). All operators must register their aircraft and obtain appropriate certifications.",
      "Airspace classifications: Class A (18,000ft+, IFR only), Class B (major airports), Class C (busy airports), Class D (controlled towers), Class E (general controlled), Class G (uncontrolled). Most UAS operations occur in Class G airspace below 400ft AGL.",
      "Operating restrictions include: Maximum altitude of 400ft AGL (120m), Visual Line of Sight (VLOS) requirement, No flight over people without waiver, No night operations without authorization, Minimum distance from airports (5 miles/8km), No operations in Temporary Flight Restrictions (TFR).",
      "Remote Pilot Certificate requirements: Minimum age of 16 years, Pass an aeronautical knowledge test, TSA security vetting, Valid government-issued photo ID, Certificate is valid for 24 calendar months.",
      "Privacy and data protection: Operators must respect privacy laws when capturing images or video. Recording in restricted areas may be illegal. Data handling must comply with GDPR, CCPA, or applicable local regulations."
    ],
    quiz: [
      {
        id: "leg-q1",
        question: "What is the maximum altitude for most UAS operations?",
        options: ["200ft AGL", "400ft AGL", "600ft AGL", "1000ft AGL"],
        correctIndex: 1,
        explanation: "Most regulations limit UAS operations to 400 feet (120 meters) Above Ground Level (AGL)."
      },
      {
        id: "leg-q2",
        question: "What does VLOS stand for?",
        options: [
          "Variable Line of Service",
          "Visual Line of Sight",
          "Vertical Line of Signal",
          "Video Link Operating System"
        ],
        correctIndex: 1,
        explanation: "VLOS stands for Visual Line of Sight, meaning the pilot must be able to see the aircraft at all times during flight."
      },
      {
        id: "leg-q3",
        question: "How far must UAS operations be from airports without authorization?",
        options: ["1 mile", "3 miles", "5 miles", "10 miles"],
        correctIndex: 2,
        explanation: "UAS must maintain a minimum distance of 5 miles (8 km) from airports unless specific authorization is obtained."
      }
    ]
  },
  {
    id: "safety",
    title: "Safety & Emergency Procedures",
    icon: "🛡️",
    description: "Master safety protocols, pre-flight checks, and emergency response procedures for UAS operations.",
    content: [
      "Pre-flight checklist: Inspect airframe for damage, Check propeller condition and attachment, Verify battery charge level (>80%), Confirm GPS lock (minimum 8 satellites), Test all control surfaces, Check weather conditions, Survey launch/landing area, Verify airspace restrictions, Confirm Return-to-Home altitude setting.",
      "Emergency procedures for GPS loss: Switch to ATTI (Attitude) mode immediately, Maintain visual contact, Use manual control to navigate back, Reduce altitude gradually, Land at nearest safe location. Practice manual flying skills regularly.",
      "Battery emergency protocol: Monitor voltage per cell (minimum 3.5V/cell), Set low battery RTH at 30%, Set critical battery landing at 20%, Never discharge below 3.0V/cell, Land immediately if battery swells or becomes hot, Store at 3.8V/cell for long-term storage.",
      "Motor/ESC failure response: The aircraft will become unstable, Attempt to reduce altitude immediately, Use remaining motors to guide descent, Choose the safest available landing area, Call emergency services if operating near people, Document the incident for investigation.",
      "Communication loss protocol: The aircraft should execute failsafe (RTH or land), Do not panic — wait for failsafe to engage, If no failsafe: aircraft may hover in place, Contact ATC if operating in controlled airspace, File an incident report after recovery."
    ],
    quiz: [
      {
        id: "safe-q1",
        question: "What is the minimum battery voltage per cell before landing?",
        options: ["2.5V", "3.0V", "3.5V", "4.0V"],
        correctIndex: 2,
        explanation: "The minimum safe voltage per cell is 3.5V. Going below 3.0V can permanently damage the battery."
      },
      {
        id: "safe-q2",
        question: "What should you do immediately upon GPS signal loss?",
        options: [
          "Turn off the controller",
          "Switch to ATTI mode and maintain visual contact",
          "Increase altitude to regain signal",
          "Press the emergency landing button"
        ],
        correctIndex: 1,
        explanation: "Upon GPS loss, switch to ATTI (Attitude) mode to maintain manual control while keeping visual contact with the aircraft."
      },
      {
        id: "safe-q3",
        question: "What is the recommended minimum number of GPS satellites for safe flight?",
        options: ["4", "6", "8", "12"],
        correctIndex: 2,
        explanation: "A minimum of 8 GPS satellites is recommended for stable position hold and reliable navigation."
      }
    ]
  },
  {
    id: "weather",
    title: "Meteorology & Weather Operations",
    icon: "🌦️",
    description: "Learn how weather conditions affect UAS flight and how to operate safely in various conditions.",
    content: [
      "Wind effects: Maximum safe wind speed for most consumer drones is 20-25 mph. Wind speed increases with altitude. Be aware of wind shear near buildings and terrain. Crosswinds affect landing accuracy. Always check wind conditions at operating altitude.",
      "Precipitation: Rain can damage electronics and affect visibility. Snow can accumulate on propellers, reducing efficiency. Ice formation (icing) is extremely dangerous. Most UAS are not rated for operation in precipitation. IP rating indicates water resistance level.",
      "Temperature effects: Cold weather reduces battery capacity by 10-30%. Hot weather can cause motor/ESC overheating. Optimal operating temperature: 0°C to 40°C (32°F to 104°F). Allow batteries to warm to 20°C before flight in cold conditions.",
      "Visibility: Legal minimum visibility is typically 3 statute miles. Fog, haze, and smoke reduce visual line of sight. Sun glare can impair pilot vision. Dawn and dusk operations require extra caution. Night operations need anti-collision lighting.",
      "Density altitude: Higher temperatures and altitudes reduce air density. Reduced air density means less lift and thrust. Performance degrades at high density altitudes. Calculate density altitude before operations at elevation."
    ],
    quiz: [
      {
        id: "wx-q1",
        question: "What is the typical maximum safe wind speed for consumer drones?",
        options: ["5-10 mph", "10-15 mph", "20-25 mph", "35-40 mph"],
        correctIndex: 2,
        explanation: "Most consumer drones can safely operate in winds up to 20-25 mph, though this varies by model."
      },
      {
        id: "wx-q2",
        question: "How does cold weather affect battery performance?",
        options: [
          "Increases capacity by 10%",
          "No effect",
          "Reduces capacity by 10-30%",
          "Doubles the discharge rate"
        ],
        correctIndex: 2,
        explanation: "Cold temperatures reduce LiPo battery capacity by 10-30%, significantly reducing flight time."
      }
    ]
  },
  {
    id: "mission-planning",
    title: "Mission Planning & Execution",
    icon: "🗺️",
    description: "Learn systematic approaches to planning and executing UAS missions safely and efficiently.",
    content: [
      "Mission planning steps: Define mission objectives, Survey the operational area, Check NOTAMs and airspace restrictions, Assess weather conditions, Plan flight path and waypoints, Calculate battery requirements, Identify emergency landing zones, Brief all personnel, Obtain necessary authorizations.",
      "Risk assessment matrix: Identify hazards (obstacles, people, weather), Assess likelihood and severity, Implement mitigations, Document in a Safety Management System (SMS), Review and update for each mission.",
      "Payload considerations: Camera weight affects flight time, Center of gravity must be maintained, Payload mounting must be secure, Consider wind load of payload, Test with payload before operational flights.",
      "Post-flight procedures: Download and review flight data, Check aircraft for damage, Document any anomalies, Recharge and store batteries properly, Update flight log, Debrief crew members.",
      "Data management: Organize captured data systematically, Geo-tag images and video, Backup data promptly, Comply with data retention policies, Deliver results per client requirements."
    ],
    quiz: [
      {
        id: "mp-q1",
        question: "What should be checked during mission planning regarding airspace?",
        options: [
          "Only the weather",
          "NOTAMs and airspace restrictions",
          "Only airport proximity",
          "Just the local traffic"
        ],
        correctIndex: 1,
        explanation: "NOTAMs (Notices to Air Missions) and airspace restrictions must be checked to ensure the planned operation is legal and safe."
      },
      {
        id: "mp-q2",
        question: "What is the first step in mission planning?",
        options: [
          "Check the weather",
          "Charge the batteries",
          "Define mission objectives",
          "Brief the crew"
        ],
        correctIndex: 2,
        explanation: "Defining clear mission objectives is the first step, as all other planning decisions depend on the mission goals."
      }
    ]
  }
];
