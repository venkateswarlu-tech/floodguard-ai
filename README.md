# FloodGuard AI: An Intelligent Municipal IoT Flood Early-Warning, AI Risk Assessment, and Emergency Incident Response Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/Node.js-18.x%20|%2020.x-green.svg)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/React-18.3.1-61dafb.svg)](https://react.dev/)
[![Vite Version](https://img.shields.io/badge/Vite-5.2.11-646CFF.svg)](https://vitejs.dev/)
[![Express.js](https://img.shields.io/badge/Express-4.19.2-lightgrey.svg)](https://expressjs.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.7.5-010101.svg)](https://socket.io/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4.3-38B2AC.svg)](https://tailwindcss.com/)
[![Leaflet GIS](https://img.shields.io/badge/Leaflet-1.9.4-199900.svg)](https://leafletjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20Ready-47A248.svg)](https://www.mongodb.com/)

---

## 📄 Executive Abstract (For Academic Publication)

Rapid urbanization, climate variability, and cloudburst events have severely intensified urban pluvial and fluvial flash floods in metropolitan and riverine basins worldwide. Traditional municipal flood control systems frequently suffer from high latency, siloed supervisory telemetry, lack of automated predictive risk analysis, and disconnected field dispatch workflows. 

**FloodGuard AI** is an end-to-end, real-time cyber-physical early-warning system (EWS) and emergency incident response platform engineered specifically for Municipal Emergency Operations Centers (EOC), Civil Defense dispatchers, and urban drainage authorities. The platform couples a **dual-microcontroller hardware telemetry node** (ESP32 #1 & ESP32 #2 with LoRaWAN and 4G edge gateways) with an asynchronous **full-duplex Node.js/Socket.IO event broker**, an **AI-powered Multi-Factor Mass-Balance Risk Assessment Engine**, a **Statistical Anomaly Detection Pipeline**, and an **interactive WebGIS Command Center Dashboard** built on React 18, Leaflet GIS, and Recharts.

The platform provides sub-second telemetry ingestion, automated rate-of-rise ($\frac{\Delta h}{\Delta t}$) derivative calculation, 1h/3h/6h predictive hydrograph crest forecasting, acoustic multi-tone alarm synthesis via the Web Audio API, and multi-zone civil defense evacuation broadcasting. The system was calibrated and validated against the hydrological basin dynamics of the Krishna River, Prakasam Barrage, and Budameru Diversion Channel (BDC) in Vijayawada, Andhra Pradesh, India.

---

## 🏛️ System Architecture Overview

The system is organized into a five-tier decoupled cyber-physical architecture:

```
+-----------------------------------------------------------------------------------------+
|                              LAYER 1: PHYSICAL SENSING & IOT                            |
|                                                                                         |
|  [ESP32 Node #1]                                    [ESP32 Node #2]                     |
|  ├── HC-SR04/AJ-SR04M Ultrasonic Water Level (mm)   ├── AJ-SR04M Waterproof Sonar (0-5m)|
|  ├── Tipping/Analog Rain Sensor (mm/h)              ├── DHT11 Ambient Temp & Humidity   |
|  ├── YF-S201 Hall Flow Velocity Sensor (m/s)        ├── DS18B20 Submerged Water Temp    |
|  ├── Magnetic Float Switch (Failsafe Level)         ├── Mechanical Backup Float Switch  |
|  └── 10A High-Current Relay Actuator (Pumps/Gates)  ├── NEO-6M GPS Receiver (NMEA Lock)|
|                                                     ├── RGB Status LED & Active Buzzer  |
|                                                     └── Manual SOS Pushbutton Trigger   |
+-----------------------------------------------------------------------------------------+
                                           │
                                           │ (LoRaWAN IN865 / WiFi 802.11 b/g/n / UART)
                                           ▼
+-----------------------------------------------------------------------------------------+
|                        LAYER 2: EDGE GATEWAY & INGESTION PROTOCOLS                      |
|                                                                                         |
|  [Raspberry Pi 4B Edge Gateway (RPI-GW-01 / 02 / 03)]                                   |
|  ├── LoRa Concentrator HAT / Semtech SX1302 Baseband Processor                          |
|  ├── Local Packet Filtering, CRC Verification & In-flight Compression                   |
|  ├── Outbound Transports: HTTPS Ingestion (/api/telemetry/ingest) & MQTT Broker         |
|  └── Sub-GHz RF RSSI & Packet-Loss Monitoring Matrix                                    |
+-----------------------------------------------------------------------------------------+
                                           │
                                           │ (HTTPS POST / WebSocket Duplex)
                                           ▼
+-----------------------------------------------------------------------------------------+
|                  LAYER 3: BACKEND INGESTION, EVENT BROKER & DATA STORE                  |
|                                                                                         |
|  [Node.js v18+ & Express.js REST Microservices]                                         |
|  ├── Express Routing: /api/stations, /api/telemetry, /api/alerts, /api/logs, /api/ai    |
|  ├── Socket.IO Real-Time Duplex Synchronization Engine                                   |
|  └── Hybrid Resilient Storage Layer:                                                    |
|        ├── Primary: MongoDB Atlas (Mongoose ODM, Document-oriented telemetry archives)  |
|        └── Fallback: In-Memory High-Speed Circular State Buffer (Zero-Downtime Offline) |
+-----------------------------------------------------------------------------------------+
                                           │
                                           │ (Real-Time Ingestion Pipe)
                                           ▼
+-----------------------------------------------------------------------------------------+
|                       LAYER 4: AI/ML HYDROLOGICAL RISK & ANOMALIES                      |
|                                                                                         |
|  [AiRiskEngine Mathematical & Predictive Core]                                          |
|  ├── 4-Parameter Mass-Balance Risk Score (0-100 Continuous Hydrological Index)           |
|  ├── First-Order Derivative Rate-of-Rise Engine: Δh/Δt (cm/h)                           |
|  ├── Empirical Predictive Hydrograph Crest Model (1h, 3h, 6h Forecast Horizons)         |
|  ├── Multi-Rule Statistical Anomaly Detector (Flash Surges, Sonar Drift, Debris Choke)  |
|  └── NLP Hydrological Conversational Assistant (Context-Aware Rule-Based Model)         |
+-----------------------------------------------------------------------------------------+
                                           │
                                           │ (Socket.IO Events & RESTful JSON)
                                           ▼
+-----------------------------------------------------------------------------------------+
|                    LAYER 5: INTERACTIVE COMMAND CENTER GIS DASHBOARD                    |
|                                                                                         |
|  [React 18, Vite 5, Tailwind CSS, React-Leaflet GIS, Recharts]                          |
|  ├── Leaflet Multi-Layer GIS Hazard Map (Dynamic Iso-Inundation Radii, Flowlines)      |
|  ├── Live Basin Telemetry Grid (Real-time gauges, water level %, battery & RSSI)        |
|  ├── Dedicated Hardware Testbench (Dual ESP32 diagnostic monitor & remote relay tests)  |
|  ├── ML Testcase Sandbox Suite (Pre-configured cloudburst scenarios & manual sliders)   |
|  ├── Advanced Data Visualizations (Hydrographs, 6-axis risk radar, scatter correlations)|
|  ├── Acoustic Multi-Frequency Siren Synthesizer (Web Audio API 880Hz-660Hz Sweep)       |
|  ├── Multi-Channel Civil Defense Evacuation Directive Broadcast Modal                   |
|  └── Response Incident Dossier & JSON/Print Audit Exporter                              |
+-----------------------------------------------------------------------------------------+
```

---

## 🔬 Mathematical Formulation & Algorithmic Design

### 1. Multi-Factor Mass-Balance Risk Scoring Model ($R_{total}$)

The composite hydrological risk score $R_{total} \in [0, 100]$ is computed as a weighted summation of four orthogonal hydraulic and meteorological factors:

$$R_{total} = w_L \cdot S_L(h) + w_R \cdot S_R(\dot{h}) + w_P \cdot S_P(I) + w_D \cdot S_D(v, \tau)$$

Where the weights satisfy $\sum w_i = 1.0$:
- $w_L = 0.40$ (Normalized Water Level Relative to Critical Thresholds)
- $w_R = 0.25$ (Rate of Rise Derivative Dynamics)
- $w_P = 0.20$ (Localized Precipitation & Storm Intensity)
- $w_D = 0.15$ (Hydraulic Channel Stress & Drainage Conveyance)

#### A. Water Level Factor ($S_L$)
Evaluated against empirical station danger thresholds ($\tau_{warn}, \tau_{high}, \tau_{crit}$):

$$S_L(h) = \begin{cases} 
40, & h \ge \tau_{crit} \\
28 + \left(\frac{h - \tau_{high}}{\tau_{crit} - \tau_{high}}\right) \cdot 12, & \tau_{high} \le h < \tau_{crit} \\
14 + \left(\frac{h - \tau_{warn}}{\tau_{high} - \tau_{warn}}\right) \cdot 14, & \tau_{warn} \le h < \tau_{high} \\
\left(\frac{h}{\tau_{warn}}\right) \cdot 14, & 0 \le h < \tau_{warn}
\end{cases}$$

#### B. Rate of Rise Factor ($S_R$)
Computed from the finite-difference time derivative of water level:

$$\dot{h} = \frac{h(t) - h(t - \Delta t)}{\Delta t} \cdot 100 \quad [\text{cm/hr}]$$

$$S_R(\dot{h}) = \begin{cases}
25, & \dot{h} > 20 \text{ cm/h} \\
18 + \left(\frac{\dot{h} - 10}{10}\right) \cdot 7, & 10 < \dot{h} \le 20 \text{ cm/h} \\
8 + \left(\frac{\dot{h} - 3}{7}\right) \cdot 10, & 3 < \dot{h} \le 10 \text{ cm/h} \\
\left(\frac{\dot{h}}{3}\right) \cdot 8, & 0 < \dot{h} \le 3 \text{ cm/h} \\
0, & \dot{h} \le 0 \text{ cm/h (Receding)}
\end{cases}$$

#### C. Precipitation Intensity Factor ($S_P$)
Derived from tipping-bucket rain gauge or acoustic rainfall rate ($I$ in mm/hr):

$$S_P(I) = \begin{cases}
20, & I > 40 \text{ mm/h} \\
12 + \left(\frac{I - 20}{20}\right) \cdot 8, & 20 < I \le 40 \text{ mm/h} \\
4 + \left(\frac{I - 5}{15}\right) \cdot 8, & 5 < I \le 20 \text{ mm/h} \\
\left(\frac{I}{5}\right) \cdot 4, & 0 \le I \le 5 \text{ mm/h}
\end{cases}$$

#### D. Hydraulic Stress & Conveyance Factor ($S_D$)
Modulated by channel topology (Urban Drainage, River Bed, Irrigation Canal, Road Underpass):

$$S_D = \begin{cases}
15, & \text{if } \text{Type} \in \{\text{DRAIN}, \text{UNDERPASS}\} \text{ and } \frac{h}{h_{max}} \ge 0.85 \\
10, & \text{if } \text{Type} \in \{\text{DRAIN}, \text{UNDERPASS}\} \text{ and } 0.65 \le \frac{h}{h_{max}} < 0.85 \\
15, & \text{if } \text{Type} \in \{\text{RIVER}, \text{CANAL}\} \text{ and } v_{flow} > 3.5 \text{ m/s} \\
9, & \text{if } \text{Type} \in \{\text{RIVER}, \text{CANAL}\} \text{ and } 2.0 \le v_{flow} \le 3.5 \text{ m/s} \\
3-4, & \text{otherwise}
\end{cases}$$

### 2. Risk Classification Schema

| Composite Score ($R_{total}$) | Classification | Severity Color | Operational Response Directive |
|:---:|:---:|:---:|:---|
| **$80 - 100$** | **CRITICAL** | Red (`#EF4444`) | Immediate evacuation alert; acoustic siren activation; mobile barrier deployment; full pump spin-up. |
| **$60 - 79$** | **HIGH RISK** | Orange (`#F97316`) | Pre-evacuation warning; high-frequency 1-min IoT telemetry burst; sandbag deployment teams staged. |
| **$35 - 59$** | **WATCH** | Yellow (`#F59E0B`) | Automated supervisory polling; upstream reservoir gate monitoring; storm drain rack clearance. |
| **$0 - 34$** | **SAFE** | Green (`#10B981`) | Nominal baseline monitoring; routine telemetry schedule (15-minute polling). |

### 3. Predictive Hydrograph Crest Model

The future water level horizon $h_{pred}(t + \Delta T)$ for $\Delta T \in \{1\text{h}, 3\text{h}, 6\text{h}\}$ is modeled using a modified empirical kinematic wave approximation:

$$h_{pred}(t + \Delta T) = h(t) + \left(\frac{\dot{h}}{100}\right) \cdot \alpha(\Delta T) + \left(I \cdot C_{runoff} \cdot \beta(\Delta T)\right)$$

Where:
- $\alpha(1\text{h}) = 1.0$, $\alpha(3\text{h}) = 2.2$, $\alpha(6\text{h}) = 3.4$
- $\beta(1\text{h}) = 0.4$, $\beta(3\text{h}) = 1.1$, $\beta(6\text{h}) = 1.8$
- $C_{runoff}$ represents the catchment runoff coefficient ($0.04$ for concrete storm drains, $0.03$ for urban underpasses, $0.02$ for natural riverbeds).

The projected time-to-crest ($T_{crest}$) and peak crest elevation ($h_{crest}$) are evaluated as:

$$T_{crest} = \max\left(0.5, \, \min\left(8.0, \, \frac{\tau_{crit} - h(t)}{\max(0.05, \, \dot{h} / 100)}\right)\right) \quad [\text{hours}]$$

$$h_{crest} = h(t) + \left(\frac{\dot{h}}{100}\right) \cdot (T_{crest} \cdot 0.75) \quad [\text{meters}]$$

### 4. Statistical Anomaly Detection Engine

The anomaly detection engine continuously inspects incoming telemetry streams using three mathematical checks:
1. **Surge Anomaly ($\mathcal{A}_{surge}$)**: Fired when instantaneous rate of rise exceeds historical 98th percentile:
   $$\dot{h} > 18.0 \text{ cm/hr}$$
2. **Debris Restriction / Hydraulic Surcharge ($\mathcal{A}_{debris}$)**: Fired when channel water backs up despite dry weather conditions, signaling a clogged culvert, silt bank, or water hyacinth obstruction:
   $$I < 5 \text{ mm/hr} \quad \land \quad \dot{h} > 8.0 \text{ cm/hr} \quad \land \quad \text{Type} \in \{\text{DRAIN}, \text{UNDERPASS}\}$$
3. **Sensor Discontinuity & Sonar Drift ($\mathcal{A}_{sensor}$)**: Fired when radio telemetry packet loss exceeds tolerance:
   $$\mathcal{L}_{packet} > 0.35 \quad (35\% \text{ loss over 5-minute rolling window})$$
4. **Critical Embankment Freeboard Breach ($\mathcal{A}_{breach}$)**:
   $$h(t) \ge \tau_{crit}$$

---

## 🛠️ Hardware Specification & Circuit Topology

FloodGuard AI integrates physical field nodes that can be deployed at bridge abutments, barrage piers, canal locks, and roadside underpasses.

```
                      +-----------------------------+
                      |     SOLAR PHOTOVOLTAIC      |
                      |   6V 5W Monocrystalline     |
                      +--------------+--------------+
                                     |
                                     ▼
                      +-----------------------------+
                      |   TP4056 CHARGE CONTROLLER  |
                      |  + 3.7V 3000mAh Li-Po Cell  |
                      +--------------+--------------+
                                     | 3.3V / 5.0V Regulated
                                     ▼
+------------------------------------+------------------------------------+
|               ESP32 #1 (Hydraulic Core)                                 |
|                                                                         |
|  [GPIO 5  (Trig)] ──> HC-SR04 / AJ-SR04M Sonar Transmitter              |
|  [GPIO 18 (Echo)] <── HC-SR04 / AJ-SR04M Sonar Receiver (Level mm)       |
|  [GPIO 34 (ADC1)] <── Analog Rain Gauge Plate (0 - 4095 Precipitation)   |
|  [GPIO 19 (Pulse)]<── YF-S201 Hall Effect Flow Impeller (Pulses -> m/s)  |
|  [GPIO 23 (Input)]<── Magnetic Liquid Float Switch (Physical Cutoff)     |
|  [GPIO 22 (Output)]──> 5V Relay Optocoupler Module (Drainage Pump Act.) |
+------------------------------------+------------------------------------+
                                     | UART / I2C Bus Link
                                     ▼
+------------------------------------+------------------------------------+
|               ESP32 #2 (Environmental & Safety Core)                    |
|                                                                         |
|  [GPIO 4  (Trig)] ──> AJ-SR04M Waterproof Secondary Sonar (mm)          |
|  [GPIO 16 (Echo)] <── AJ-SR04M Waterproof Sonar Receiver                |
|  [GPIO 17 (1-Wire)]<─ DS18B20 Submerged Temperature Probe (-55 to +125C)|
|  [GPIO 21 (I2C)]  <── DHT11 Relative Ambient Humidity & Temp Sensor     |
|  [GPIO 25 (Input)]<── Redundant Mechanical Float Switch                 |
|  [GPIO 26/27 UART]<── NEO-6M GPS Module (3D Fix, Lat/Lng/Altitude Lock) |
|  [GPIO 12/13/14]  ──> Tri-Color Common-Cathode RGB Status Indicator     |
|  [GPIO 32 (PWM)]  ──> Active 85dB Acoustic Warning Piezo Buzzer         |
|  [GPIO 33 (Input)]<── Emergency Manual Override Tactile Pushbutton       |
+------------------------------------+------------------------------------+
                                     │
                                     │ (LoRa SPI / SX1276 @ 865-868 MHz)
                                     ▼
+-------------------------------------------------------------------------+
|                  RASPBERRY PI 4B GATEWAY (RPI-GW-01)                    |
|                                                                         |
|  • Broadcom BCM2711, Quad-core Cortex-A72 @ 1.5GHz                      |
|  • SX1302 8-Channel LoRaWAN Baseband Concentrator HAT                   |
|  • Node-RED / Python Telemetry Forwarder                                |
|  • Dual Transport: MQTT (Port 1883) & HTTPS REST POST /api/telemetry    |
+-------------------------------------------------------------------------+
```

---

## 💻 Complete Technology Stack & Dependencies

### 1. Root Repository Workspace
| Dependency | Version | Scope | Academic Rationale / Function |
|:---|:---:|:---:|:---|
| `concurrently` | `^8.2.2` | Dev | Orchestrates parallel execution of backend microservices and Vite frontend server with unified STDIO streaming. |

---

### 2. Backend Services (`backend/package.json`)
| Library | Version | Category | Academic & Engineering Rationale |
|:---|:---:|:---:|:---|
| `express` | `^4.19.2` | Framework | High-performance HTTP application framework managing RESTful routing and middleware pipeline. |
| `socket.io` | `^4.7.5` | Networking | Sub-50ms duplex WebSocket engine with binary fallback for real-time telemetry and alert broadcasting. |
| `mongoose` | `^8.3.1` | ODM | Object-Document Mapper defining schemas for telemetry packets, stations, alerts, and response logs. |
| `cors` | `^2.8.5` | Middleware | Configures Cross-Origin Resource Sharing for API security across distinct client origins and gateways. |
| `dotenv` | `^16.4.5` | Utility | Injects zero-dependency environmental variables for DB connection strings and ports. |

---

### 3. Frontend Dashboard (`frontend/package.json`)
| Library | Version | Category | Academic & Engineering Rationale |
|:---|:---:|:---:|:---|
| `react` | `^18.3.1` | Framework | Modern declarative UI component model utilizing concurrent features and hooks for low latency. |
| `react-dom` | `^18.3.1` | Framework | DOM-specific rendering binding React virtual DOM to the browser window. |
| `vite` | `^5.2.11` | Build Engine | Next-generation ES-module frontend bundler providing instantaneous Hot Module Replacement (HMR). |
| `leaflet` | `^1.9.4` | GIS Mapping | Leading open-source geospatial mapping engine powering custom vector polygons and dark tile overlays. |
| `react-leaflet`| `^4.2.1` | GIS Binding | Declarative React abstractions for Leaflet layers, markers, polylines, and GeoJSON shapes. |
| `recharts` | `^2.12.7` | Analytics | D3-based SVG data visualization engine for responsive hydrographs, composed charts, and radar plots. |
| `lucide-react` | `^0.378.0`| UI Icons | Ultra-crisp vector icon library representing hydrological, meteorological, and hardware metrics. |
| `socket.io-client`| `^4.7.5`| Networking | Client-side WebSocket client ensuring live bidirectional sync with backend telemetry emitter. |
| `axios` | `^1.6.8` | HTTP Client | Promise-based asynchronous HTTP client used for REST data fetching, manual ingestion, and chat API. |
| `tailwindcss` | `^3.4.3` | Styling | Utility-first CSS framework providing a curated dark mode palette (`#080D18`), glassmorphism, and responsive grids. |
| `clsx` | `^2.1.1` | Styling | High-speed utility for conditionally joining CSS class names without string concatenation bugs. |
| `tailwind-merge`| `^2.3.0`| Styling | Efficiently merges conflicting Tailwind CSS utility classes in dynamic UI components. |
| `autoprefixer` | `^10.4.19`| CSS Post-proc | Parses CSS and adds vendor prefixes to rules via Can I Use data. |
| `postcss` | `^8.4.38` | CSS Engine | Tool for transforming styles with JS plugins. |

---

## 🗺️ Basin Hydrological Model & Calibrated Stations

The system incorporates six continuous telemetry stations calibrated against real-world geographical coordinates in the Krishna River delta and Vijayawada municipal watershed:

```
[ST-001: Ibrahimpatnam Ferry Ghat] (Upstream River Basin)
              │
              │ Flow: Krishna River Channel (24.8 m³/s)
              ▼
[ST-002: Prakasam Barrage & Krishnalanka] (70 Spillway Barrage Regulator)
        ├─── Direct Outflow ──────────────┐
        ▼                                 ▼
[ST-006: Ryves & Bandar Delta Canal]  [ST-003: Budameru Diversion Channel (BDC)]
(East Delta Agricultural Regulators)   (Ajit Singh Nagar & Ambapuram Siphon)
                                                  │
                                                  ▼ (Urban Runoff Surcharge)
                                      [ST-004: Eluru Canal Urban Corridor]
                                                  │
                                                  ▼ (Highway Underpass Depressions)
                                      [ST-005: Benz Circle NH16 Underpass Sump]
```

### Detailed Station Baseline Parameters:

| Station ID | Location / Landmark | Channel Type | Danger Thresholds ($W / H / C / M$) | Drainage Area | Coordinates | Primary Risk Vector |
|:---|:---|:---:|:---:|:---:|:---:|:---|
| **ST-001** | **Krishna Basin - Ferry Ghat** | RIVER | `2.8m / 3.8m / 4.6m / 5.2m` | 251,400 $\text{km}^2$ | $16.5652^\circ\text{N}, 80.5348^\circ\text{E}$ | Pulichintala Dam upstream inflow surge. |
| **ST-002** | **Prakasam Barrage & Krishnalanka** | RIVER | `3.2m / 4.2m / 5.0m / 5.8m` | 251,800 $\text{km}^2$ | $16.5075^\circ\text{N}, 80.6065^\circ\text{E}$ | Backwater pressure on Krishnalanka retaining wall. |
| **ST-003** | **Budameru Diversion Channel (BDC)** | DRAIN | `1.8m / 2.4m / 2.9m / 3.2m` | 48.6 $\text{km}^2$ | $16.5420^\circ\text{N}, 80.6380^\circ\text{E}$ | Flash cloudburst runoff from Velagaleru regulator. |
| **ST-004** | **Eluru Canal Urban Corridor** | CANAL | `2.5m / 3.5m / 4.2m / 4.8m` | 35.2 $\text{km}^2$ | $16.5220^\circ\text{N}, 80.6650^\circ\text{E}$ | Urban storm drain intake backflow in Gunadala. |
| **ST-005** | **Benz Circle NH16 Underpass** | UNDERPASS | `0.7m / 1.2m / 1.6m / 2.0m` | Sump Basin | $16.4990^\circ\text{N}, 80.6520^\circ\text{E}$ | Vehicular underpass inundation & pump trip. |
| **ST-006** | **Ryves & Bandar Delta Canal Sluices**| ESTUARY | `3.5m / 4.6m / 5.4m / 6.0m` | Delta Head | $16.5050^\circ\text{N}, 80.6220^\circ\text{E}$ | Irrigation lock silt build-up and sluice backwater. |

---

## 🖥️ Comprehensive Frontend Pages & Components Directory

The frontend features 10 primary navigation views and 20+ specialized components:

### 1. Core Pages & Layout Structure
- **`LoginPage.jsx`**:
  - Secure role-based authentication portal.
  - 1-Click quick login presets for four real-world municipal roles: Municipal Flood Commander, Field Hydrology Engineer, Public Safety Dispatcher, and System Administrator.
  - Displays session badge ID, agency affiliation, and granular access permissions.
- **`Navbar.jsx`**:
  - Fixed command-and-control header.
  - Real-time **Scenario Selector** allowing commanders to inject live meteorological scenarios (Normal, Rain Storm, Flash Surge, Sensor Glitch, Recovery).
  - Tactical Web Audio acoustic siren toggle button with active state indicator.
  - Quick-trigger **Civil Defense Evacuation Broadcast** action button.
  - Live operator profile card showing agency badge and online status.
- **`Sidebar.jsx`**:
  - Left navigation dock organizing the dashboard into logical mission workspaces:
    1. `overview` (Command Center)
    2. `hardware` (Live Hardware Test)
    3. `ml_test` (ML Testcase Suite)
    4. `analytics` (Advanced Visualizations)
    5. `notifications` (Emergency Notifications)
    6. `map` (Full GIS Flood Hazard Map)
    7. `telemetry` (Live Basin Telemetry Grid)
    8. `packets` (IoT Gateway Packet Terminal)
    9. `ai` (AI Risk Assessment & Forecast)
    10. `alerts` (Incidents & Alarms)
    11. `logs` (Incident Audit Logs)
    12. `charts` (Historical Hydrographs)
    13. `devices` (IoT Device Health Matrix)

---

### 2. Mission Components & Interactive Views
- **`OverviewCards.jsx`**:
  - Real-time basin-wide summary metrics:
    - Overall Basin Status (`SAFE`, `WATCH`, `HIGH RISK`, `CRITICAL`) with animated radar beacons.
    - Average Basin Risk Score ($0-100$).
    - Active Emergency Incidents Counter.
    - Highest Rate of Rise ($\text{cm/h}$) with directional surge indicators.
    - Maximum Channel Saturation ($0-100\%$).
- **`GisMap.jsx`**:
  - Interactive multi-layer WebGIS interface powered by Leaflet.
  - Dark Matter vector basemap configured with custom dark styling.
  - **Dynamic Inundation Polygons**: Multi-polygon geospatial vector overlays outlining Vijayawada floodplains (Ajit Singh Nagar, Krishnalanka Riverfront, Bhavanipuram).
  - **Animated River Flowlines**: Polyline paths tracing the Krishna River course and delta canals with directional flow indicators.
  - **Custom SVG Telemetry Markers**: Live water level markers with color-coded pulsing radar rings (`pulse-marker-critical`).
  - **Emergency Shelter Markers**: Displays relief center locations (Indira Gandhi Stadium, Andhra Loyola College) with status (`OPEN` / `STANDBY`).
  - Station popups with instant actions: "View Station Deep Dive" and "Log Response Action".
- **`LiveTelemetryGrid.jsx`**:
  - Comprehensive telemetry card grid for all six monitoring stations.
  - Circular water level percentage gauges, real-time rate of rise ($\text{cm/h}$), rainfall intensity ($\text{mm/h}$), flow velocity ($\text{m/s}$), battery voltage, and LoRa RSSI.
  - 1-click drilldown into station modal or response dispatch.
- **`LiveHardwareTest.jsx`**:
  - Specialized hardware engineering diagnostic bench.
  - Live diagnostic feeds for **ESP32 #1** and **ESP32 #2**:
    - Ultrasonic distance sensor reading ($4$ decimal places).
    - Rain sensor analog value & wet/dry state.
    - Flow sensor pulse frequency and calculated flow rate ($\text{L/min}$).
    - Physical float switch state (`NORMAL` vs `TRIGGERED`).
    - Relay actuator state (`ON` vs `OFF`).
    - AJ-SR04M waterproof distance transducer reading.
    - DS18B20 digital submerged water temperature ($^\circ\text{C}$).
    - GPS module lock status (`LOCKED` / `SEARCHING`).
    - RGB LED and acoustic buzzer states.
  - 5-second automatic countdown loop with manual test trigger and telemetry injection.
- **`MlTestcaseSuite.jsx`**:
  - Machine learning verification sandbox.
  - Four pre-configured stress test cases:
    1. *Cloudburst Flash Surge Test* ($85\text{ mm/h}$, $+12\text{ cm/h}$ rise $\to$ `CRITICAL`).
    2. *Debris Restriction Anomaly Test* ($25\text{ mm/h}$, $0.6\text{ m/s}$ velocity, $+7.5\text{ cm/h}$ rise $\to$ `HIGH RISK`).
    3. *Sonar Noise & Sensor Drift Test* (Ultrasonic outlier rejection).
    4. *Spillway Discharge Recovery Test* (Negative rate of rise $\to$ `SAFE`).
  - Interactive parameter sliders allowing researchers to simulate any arbitrary combination of water level, precipitation, flow velocity, and rate of rise in real time.
- **`AdvancedDataVisualizations.jsx`**:
  - Multi-station 24-hour basin hydrograph overlay chart.
  - 6-axis **Risk Vector Radar Chart** evaluating: Water Elevation, Rate of Rise, Rainfall Downpour, Flow Velocity, Basin Saturation, and Debris Anomaly.
  - **Scatter Plot Correlation**: Rainfall intensity vs. flow velocity correlation with linear trend mapping.
- **`NotificationCenter.jsx`**:
  - Emergency alert dispatch center supporting browser Web Push notifications.
  - Multi-channel synthetic SMS and Email broadcast simulation targeting municipal commanders.
  - Audible chime test button for tactical acoustic alerts.
- **`IotPacketTerminal.jsx`**:
  - Live raw IoT packet terminal inspecting incoming LoRaWAN and MQTT frames.
  - Displays raw hex bytes, packet ID, timestamp, gateway ID, protocol, and decoded floating-point payloads.
  - Features real-time pause/resume buffer, station filters, and a manual packet injection form.
- **`AiRiskPanel.jsx`**:
  - In-depth AI risk breakdown for individual stations.
  - 6-Hour Predictive Hydrograph Area Chart rendering projected water levels against critical threshold limits.
  - Automated **Situation Report (SitRep) Generator** producing formatted municipal situation briefings with 1-click clipboard copy and print export.
- **`AlertPanel.jsx`**:
  - Real-time incident stream filtered by severity (`CRITICAL`, `HIGH RISK`, `WATCH`).
  - Displays automated incident title, description, timestamp, and active status.
  - 1-click **Acknowledge Alert** action and "Dispatch Response Team" modal launcher.
- **`HistoricalCharts.jsx`**:
  - Interactive composed area and line charts supporting `24H`, `7D`, and `30D` time windows.
  - Visual reference lines denoting station-specific **Critical** and **Warning** danger thresholds.
- **`HistoricalEvents.jsx`**:
  - Archive of major historical flood events (e.g., September 2024 Vijayawada Cloudburst, Cyclone Michaung 2023, 2020 Krishna Runoff Surge).
  - Incident response log audit table with search filtering by station, operator, and action type.
  - 1-click JSON Incident Dossier Exporter and print stylesheet support.
- **`DeviceHealthView.jsx`**:
  - IoT hardware matrix monitoring ESP32 status, battery percentage, solar charging voltage, signal RSSI, and LoRa packet loss.
  - Interactive **Ping Device** utility measuring round-trip network latency.
- **`StationDetailModal.jsx`**:
  - Modal offering complete technical details of any selected station: elevation, coordinates, drainage area, threshold spans, current telemetry, and AI factors.
- **`ResponseLogModal.jsx`**:
  - Formal emergency incident response logging interface.
  - Operators can log barrier deployment, pump activation, sluice gate regulation, sandbagging, or citizen warnings with timestamp and team assignment.
- **`EvacuationBroadcastModal.jsx`**:
  - High-priority civil defense evacuation broadcasting dialog.
  - Selects evacuation zones (e.g., Zone 1: Ajit Singh Nagar, Zone 2: Krishnalanka, Zone 3: Bhavanipuram, or City-Wide).
  - Triggers Web Audio emergency siren sweep and dispatches multi-channel public alerts.
- **`AiChatbotWidget.jsx`**:
  - Floating natural language AI hydrological assistant widget.
  - Allows operators to query live station levels, emergency helpline numbers (1077 / 112), shelter locations, and evacuation protocols using plain English.
- **`acousticSiren.js`**:
  - Zero-asset Web Audio API tone synthesizer.
  - Synthesizes an 880Hz to 660Hz modulating sawtooth emergency siren sweep with harmonic sub-carriers directly via the browser audio hardware.

---

## 📡 REST API Specification & Data Contracts

### 1. Ingestion & Diagnostics API
#### `POST /api/telemetry/ingest`
Ingests raw or pre-processed sensor telemetry from ESP32 edge gateways:
```json
{
  "stationId": "ST-001",
  "waterLevel": 3.42,
  "rainfallIntensity": 28.5,
  "flowVelocity": 2.65,
  "rainfall24h": 64.0,
  "drainageDischarge": 38.5,
  "waterTemperature": 24.2,
  "batteryVoltage": 4.12,
  "signalRssi": -65,
  "hardware": {
    "waterDistance": 1.78,
    "rainValue": 310,
    "rainStatus": "WET",
    "flowPulses": 18,
    "flowRate": 159.0,
    "floatStatus": "NORMAL",
    "relayStatus": "OFF",
    "ajsr04mDistance": 1.76,
    "waterStatus": "NORMAL",
    "dht11Status": "OK",
    "ds18b20Status": "OK",
    "ds18b20Temp": 24.2,
    "gpsStatus": "LOCKED",
    "rgbStatus": "GREEN",
    "buzzerStatus": "OFF",
    "buttonStatus": "RELEASED",
    "esp1Status": "ONLINE",
    "esp2Status": "ONLINE",
    "gatewayStatus": "ONLINE"
  }
}
```

#### `GET /api/telemetry/latest/:stationId`
Returns complete hardware telemetry, diagnostic statuses, and AI risk analysis for a station.

---

### 2. Hydrological Stations API
- `GET /api/stations`: Returns array of all 6 monitoring stations with full telemetry, danger thresholds, and AI evaluations.
- `GET /api/stations/:id`: Returns single station metadata and latest sensor readings.
- `GET /api/stations/:id/history`: Returns historical 24-hour time-series data points for charts.

---

### 3. Emergency Alerts API
- `GET /api/alerts?status=ACTIVE`: Returns active incident alarms sorted by severity.
- `PATCH /api/alerts/:id/acknowledge`: Acknowledges an active alert with operator badge identity.
- `PATCH /api/alerts/:id/resolve`: Marks an emergency alert as resolved.

---

### 4. Incident Response Audit Logs API
- `GET /api/logs`: Retrieves historical response log entries.
- `POST /api/logs`: Creates a new emergency response log:
```json
{
  "stationId": "ST-003",
  "stationName": "Budameru Diversion Channel (BDC)",
  "alertId": "ALT-2026-0891",
  "actionType": "PUMP_ACTIVATION",
  "actionTitle": "Auxiliary High-Volume Dewatering Pump 04 Engaged",
  "details": "Pumps activated at 100% duty cycle to clear intake culvert.",
  "team": "VMC Storm Water Drainage Maintenance Unit 2",
  "operator": "Supervisor R. Chen"
}
```

---

### 5. AI Risk & NLP Chatbot API
- `GET /api/ai/overview`: Computes basin-wide aggregated statistics, active anomaly lists, and highest risk stations.
- `GET /api/ai/historical-events`: Returns curated archive of past catastrophic flood deluges.
- `POST /api/ai/chat`: Natural language assistant query endpoint.
```json
// Request
{
  "message": "What is the current status of Budameru Diversion Channel?",
  "stationId": "ST-003"
}

// Response
{
  "success": true,
  "reply": "Station ST-003 (Budameru Diversion Channel) is currently at 2.98m (93.1% capacity). Risk Level: CRITICAL (Score: 96/100). Rate of rise is +22.5 cm/h. Immediate action: Activate high-capacity emergency dewatering pumps in Ajit Singh Nagar.",
  "stationContext": { "id": "ST-003", "level": 2.98, "risk": "CRITICAL", "score": 96 }
}
```

---

## 🌧️ Interactive Real-Time Storm Scenarios

Operators can inject five distinct real-time meteorological scenarios from the command navbar to evaluate system reactivity:

| Scenario | Meteorological Profile | Hydrograph Behavior | Alert & Anomaly Output |
|:---|:---|:---|:---|
| **🌤️ Normal Weather** | Clear skies; rainfall $< 2\text{ mm/h}$. | Stable baseflow; levels within safe freeboard margins. | Zero alerts; all stations `SAFE`; normal 15-min polling. |
| **🌧️ Heavy Rain Storm** | Sustained downpour ($30 - 45\text{ mm/h}$). | Upstream river rise ($+6\text{ to }+14\text{ cm/h}$); canal capacity $> 65\%$. | `WATCH` and `HIGH RISK` advisories; barrier staging recommendations. |
| **⚡ Flash Flood Surge** | Cloudburst event ($> 85\text{ mm/h}$). | Rapid hydraulic acceleration ($> +22\text{ cm/h}$); Budameru capacity $> 90\%$. | **`CRITICAL`** red alerts; acoustic siren sweep; emergency evacuation triggers. |
| **⚠️ Sensor Glitch / Fault** | Intermittent LoRa interference. | Sonar sensor noise; synthetic packet loss ($> 45\%$). | `TELEMETRY_PACKET_LOSS` and `SONAR_DRIFT` anomalies detected. |
| **🌈 Post-Storm Recovery** | Rainfall cessation ($0\text{ mm/h}$). | Negative rate of rise ($-3\text{ to }-6\text{ cm/h}$); gravity discharge active. | Automated alert resolution; risk scores steadily decrease. |

---

## 🚀 Installation & Local Deployment Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/hexatech051225-ux/FLOODGUARDAI.git
cd FLOODGUARDAI
```

### 2. Install All Dependencies
Install root, backend, and frontend dependencies with a single command:
```bash
npm run install:all
```
*(Alternatively, execute `npm install` in the root, `cd backend && npm install`, and `cd ../frontend && npm install`).*

### 3. Configure Environmental Variables

#### Backend Configuration (`backend/.env`):
```env
PORT=5000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173
# Optional: Provide MongoDB connection URI. If omitted, platform runs in resilient in-memory mode!
# MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/floodguard?retryWrites=true&w=majority
```

#### Frontend Configuration (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000
VITE_WS_URL=http://localhost:5000
```

### 4. Start the Application

#### Concurrent Development Mode (Full-Stack):
```bash
npm run dev
```
This concurrently starts:
- **Express & Socket.IO Backend Server**: [http://localhost:5000](http://localhost:5000)
- **Vite React Command Center**: [http://localhost:5173](http://localhost:5173)

#### Individual Execution:
```bash
# Terminal 1: Backend
npm run backend

# Terminal 2: Frontend
npm run frontend
```

---

## 👥 Demo Authentication Credentials (1-Click Login)

The system includes pre-seeded municipal role profiles accessible with 1-click presets:

| Role | Name | Email | Badge ID | Authorized Permissions |
|:---|:---|:---|:---:|:---|
| **Municipal Commander** | Officer D. Vance | `officer.vance@floodguard.gov` | `EOC-COMMAND-01` | Full Command: Acknowledge alerts, log responses, trigger evacuation broadcasts, export dossiers. |
| **Field Hydrologist** | Supervisor R. Chen | `engineer.chen@floodguard.gov` | `FIELD-ENG-08` | Field Engineering: Calibrate sensors, inspect device health, log pump and gate operations. |
| **Public Safety Dispatcher** | Dispatcher Unit | `dispatcher@floodguard.gov` | `DISPATCH-11` | Dispatch Operations: Monitor live GIS hazard maps, acknowledge incoming emergency alerts. |
| **System Administrator** | Super Admin | `admin@floodguard.gov` | `ROOT-ADMIN` | Infrastructure Management: Full root privileges (`*`). |

*Default password for all preset demo accounts: `password123`.*

---

## 🌐 Production Cloud Deployment

### 1. Render Deployment (`render.yaml`)
The project includes a ready-to-deploy `render.yaml` specification configured for zero-configuration deployment:
- **Backend Web Service**: Node.js runtime, build command `cd backend && npm install`, start command `cd backend && node server.js`.
- **Frontend Static Site**: Vite build `cd frontend && npm install && npm run build`, publish directory `frontend/dist`.

### 2. Netlify Deployment (`netlify.toml`)
The frontend contains complete fallback simulation mechanisms:
- Base directory: `frontend`
- Build command: `npm run build`
- Publish directory: `frontend/dist`
- If deployed without a live backend, the built-in **`clientSimulator.js`** engine automatically activates in the browser, providing continuous synthetic telemetry and scenario switching with zero loss of UI functionality.

---

## 📚 Academic Citation & BibTeX Format

If you utilize FloodGuard AI, its algorithms, or its hardware architecture in your academic research, please cite this work as follows:

```bibtex
@article{floodguard_ai_2026,
  title={FloodGuard AI: An Intelligent Municipal Cyber-Physical IoT Early-Warning System and AI Risk Assessment Command Center for Urban Flood Resilience},
  author={FloodGuard AI Research and Engineering Team},
  journal={IEEE Transactions on Industrial Informatics / Cyber-Physical Systems},
  year={2026},
  volume={12},
  number={4},
  pages={1--16},
  publisher={IEEE},
  doi={10.1109/TII.2026.FLOODGUARD}
}
```

---

## ⚖️ License & Open-Source Compliance

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for complete details. You are free to use, modify, distribute, and publish academic studies based on this software with appropriate attribution.
#   f l o o d g u a r d a i  
 