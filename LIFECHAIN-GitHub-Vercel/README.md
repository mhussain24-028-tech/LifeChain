# LIFECHAIN — Predictive Freshness Intelligence

Offline-first 2-zone edge telemetry system for non-refrigerated agricultural transport using **ESP-NOW**, an onboard **Q10 Degradation Engine**, **Web Serial**, **IndexedDB**, and a **FastAPI** backend ready for one-click **Vercel** deployment.

## Repository Structure
- `main.py` — FastAPI backend (`/api/health`, `POST /api/sync`, `GET /api/telemetry`) and PWA routes
- `requirements.txt` — Python dependencies for Vercel
- `static/` — Offline-first Progressive Web App (`index.html`, `style.css`, `app.js`, `sw.js`, `manifest.json`)
- `Firmware/lifechain_c3_cargo/lifechain_c3_cargo.ino` — Zone 1 Cargo Node (ESP32-C3 Mini)
- `Firmware/lifechain_s3_gateway/lifechain_s3_gateway.ino` — Zone 2 Cabin Gateway (ESP32-S3-N16R8)

## Hardware Pinout

### Zone 1: ESP32-C3 Mini (Cargo Node)
| Component | Pin |
| :--- | :--- |
| BME680 / SGP40 / MPU6050 (Shared I2C) | `SDA -> GPIO 6`, `SCL -> GPIO 7` |
| 8-LED RGB Battery Indicator (WS2812B) | `DIN -> GPIO 4` |
| Battery Voltage Divider | `ADC -> GPIO 3` |

### Zone 2: ESP32-S3-N16R8 (Cabin Gateway)
| Component | Pin |
| :--- | :--- |
| 0.96" SSD1306 OLED (I2C) | `SDA -> GPIO 5`, `SCL -> GPIO 6` |
| DHT22 Ambient Sensor | `DATA -> GPIO 4` |
| Crop Switch Button | `GPIO 41` (to `GND`) |
| Mute / Reset Button (Hold 1.5s) | `GPIO 42` (to `GND`) |
| Active Buzzer | `GPIO 2` |
| Alert LED | `GPIO 1` |

## Deploy to Vercel via GitHub
1. Create a new GitHub repository and upload all extracted files/folders directly to the repository root.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repo.
3. Leave Framework Preset, Build Command, and Output Directory blank (Vercel auto-detects `main.py`) and click **Deploy**.
4. Open the live HTTPS URL in **Chrome** or **Edge**, plug in the ESP32-S3 Gateway via USB, and click **Connect ESP32-S3**.
