#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <Wire.h>
#include <math.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME680.h>
#include <Adafruit_SGP40.h>
#include <Adafruit_MPU6050.h>

// ---------------- PIN CONFIG (ESP32-C3 Mini) ----------------
// Strapping pins GPIO 2, 8, 9 kept strictly EMPTY
#define PIN_I2C_SDA   6
#define PIN_I2C_SCL   7
#define PIN_BAT_ADC   3   // Optional voltage divider (leave open if USB powered)

// ---------------- BATTERY CONFIG ----------------
#define BAT_CELLS         1     // 1 for 1S LiPo (3.3V-4.2V), 2 for 2S LiPo (6.6V-8.4V)
#define BAT_DIVIDER_RATIO 2.0f  // (R_top + R_bottom) / R_bottom

// ---------------- SHARED ESP-NOW PACKET (MUST MATCH ESP32-S3) ----------------
typedef struct __attribute__((packed)) {
  uint32_t seq;
  float tempC;
  float humidity;
  float pressureHpa;
  float gasKOhm;
  int32_t vocIndex;
  float peakShockG;
  float batVoltage;
  uint8_t batPct;
  uint8_t sensorMask; // bit0:BME680, bit1:SGP40, bit2:MPU6050
} CargoPacket;

// Broadcast MAC on Channel 1 so S3 Gateway locks on automatically
uint8_t gatewayMac[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

Adafruit_BME680 bme;
Adafruit_SGP40 sgp;
Adafruit_MPU6050 mpu;

bool hasBME = false;
bool hasSGP = false;
bool hasMPU = false;

uint32_t seqCounter = 0;
float peakShockG = 0.0f;
unsigned long lastSendMs = 0;
unsigned long lastMpuMs = 0;

// Cross-version Arduino-ESP32 ESP-NOW send callback
#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION >= ESP_ARDUINO_VERSION_VAL(3, 3, 0))
void onDataSent(const wifi_tx_info_t *info, esp_now_send_status_t status) {
#else
void onDataSent(const uint8_t *mac_addr, esp_now_send_status_t status) {
#endif
}

void scanI2C() {
  Serial.print("I2C Scan (SDA=6, SCL=7): ");
  int found = 0;
  for (uint8_t addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      Serial.printf("0x%02X ", addr);
      found++;
    }
  }
  if (found == 0) Serial.print("NONE FOUND (check 3.3V/GND/SDA/SCL)");
  Serial.println();
}

void readBattery(float &voltage, uint8_t &pct) {
  uint32_t mvSum = 0;
  for (int i = 0; i < 8; i++) {
    mvSum += analogReadMilliVolts(PIN_BAT_ADC);
  }
  float adcV = (mvSum / 8.0f) / 1000.0f;

  // If GPIO 3 is unconnected (bench USB / power bank test), report 5.0V / 100% cleanly
  if (adcV < 0.25f) {
    voltage = 5.00f;
    pct = 100;
    return;
  }

  voltage = adcV * BAT_DIVIDER_RATIO;
  float minV = 3.3f * BAT_CELLS;
  float maxV = 4.2f * BAT_CELLS;
  float ratio = (voltage - minV) / (maxV - minV);
  pct = (uint8_t)constrain((int)(ratio * 100.0f), 0, 100);
}

void setup() {
  Serial.begin(115200);
  delay(800);
  Serial.println("\n=== LIFECHAIN ESP32-C3 CARGO NODE (UPGRADED / LED OFF) ===");

  analogReadResolution(12);
  analogSetAttenuation(ADC_11db);

  // Start I2C at 100 kHz for maximum wiring stability
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setClock(100000);
  delay(100);
  scanI2C();

  // Init BME680 (0x76 or 0x77)
  if (bme.begin(0x76) || bme.begin(0x77)) {
    hasBME = true;
    bme.setTemperatureOversampling(BME680_OS_4X);
    bme.setHumidityOversampling(BME680_OS_2X);
    bme.setPressureOversampling(BME680_OS_2X);
    bme.setIIRFilterSize(BME680_FILTER_SIZE_3);
    bme.setGasHeater(320, 150);
  }

  // Init SGP40 (0x59)
  if (sgp.begin()) {
    hasSGP = true;
  }

  // Init MPU6050 (0x68 or 0x69)
  if (mpu.begin()) {
    hasMPU = true;
    mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
    mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
  }

  // Init ESP-NOW on Channel 1 with stable 8.5 dBm TX power (prevents C3 Mini brownouts)
  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false);
  esp_wifi_set_ps(WIFI_PS_NONE);
  WiFi.setTxPower(WIFI_POWER_8_5dBm);
  WiFi.disconnect();
  esp_wifi_set_channel(1, WIFI_SECOND_CHAN_NONE);

  if (esp_now_init() != ESP_OK) {
    Serial.println("ERROR: ESP-NOW init failed!");
    return;
  }
  esp_now_register_send_cb(onDataSent);

  esp_now_peer_info_t peerInfo = {};
  memcpy(peerInfo.peer_addr, gatewayMac, 6);
  peerInfo.channel = 1;
  peerInfo.encrypt = false;
  esp_now_add_peer(&peerInfo);

  Serial.printf("READY | BME680:%d | SGP40:%d | MPU6050:%d | MAC:%s\n",
                hasBME, hasSGP, hasMPU, WiFi.macAddress().c_str());
}

void loop() {
  unsigned long now = millis();

  // Sample shock at 20 Hz so sudden jolts/drops are captured
  if (hasMPU && (now - lastMpuMs >= 50)) {
    lastMpuMs = now;
    sensors_event_t a, g, temp;
    mpu.getEvent(&a, &g, &temp);
    float totalG = sqrtf(a.acceleration.x * a.acceleration.x +
                         a.acceleration.y * a.acceleration.y +
                         a.acceleration.z * a.acceleration.z) / 9.80665f;
    float shock = fabsf(totalG - 1.0f);
    if (shock > peakShockG) peakShockG = shock;
  }

  // Transmit every 1.5 seconds to ESP32-S3 Gateway
  if (now - lastSendMs >= 1500) {
    lastSendMs = now;

    CargoPacket pkt = {};
    pkt.seq = ++seqCounter;
    pkt.tempC = 28.0f;
    pkt.humidity = 65.0f;
    pkt.pressureHpa = 1013.2f;
    pkt.gasKOhm = 0.0f;
    pkt.vocIndex = 100;
    pkt.peakShockG = peakShockG;
    pkt.sensorMask = (hasBME ? 1 : 0) | (hasSGP ? 2 : 0) | (hasMPU ? 4 : 0);

    if (hasBME && bme.performReading()) {
      pkt.tempC = bme.temperature;
      pkt.humidity = bme.humidity;
      pkt.pressureHpa = bme.pressure / 100.0f;
      pkt.gasKOhm = bme.gas_resistance / 1000.0f;
    }

    if (hasSGP) {
      int32_t voc = sgp.measureVocIndex(pkt.tempC, pkt.humidity);
      pkt.vocIndex = (voc > 0) ? voc : 100; // 0 during first ~10s sensor warmup
    }

    // Read into locals first (avoids RISC-V packed-struct reference error)
    float batV = 0.0f;
    uint8_t batPct = 0;
    readBattery(batV, batPct);
    pkt.batVoltage = batV;
    pkt.batPct = batPct;

    esp_err_t res = esp_now_send(gatewayMac, (uint8_t *)&pkt, sizeof(pkt));

    Serial.printf("TX #%lu [%s] | T:%.1fC H:%.1f%% VOC:%ld SHK:%.2fG BAT:%.2fV(%u%%)\n",
                  (unsigned long)pkt.seq, (res == ESP_OK ? "OK" : "ERR"),
                  pkt.tempC, pkt.humidity, (long)pkt.vocIndex,
                  pkt.peakShockG, pkt.batVoltage, pkt.batPct);

    peakShockG = 0.0f;
  }
}
