#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <Wire.h>
#include <math.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME680.h>
#include <Adafruit_SGP40.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_NeoPixel.h>

// ---------------- PIN CONFIG (ESP32-C3 Mini) ----------------
#define PIN_I2C_SDA   6
#define PIN_I2C_SCL   7
#define PIN_RGB_BAT   4
#define PIN_BAT_ADC   3
#define NUM_LEDS      8

// ---------------- BATTERY CONFIG ----------------
// Set BAT_CELLS to 1 for 1S LiPo (3.3V-4.2V) or 2 for 2S LiPo (6.6V-8.4V)
#define BAT_CELLS         1
// Voltage divider ratio = (R_top + R_bottom) / R_bottom
// Example: 100k + 100k = 2.0f | 100k + 33k (for 2S) = 4.03f
#define BAT_DIVIDER_RATIO 2.0f

// ---------------- SHARED ESP-NOW PACKET (PACKED) ----------------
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

uint8_t gatewayMac[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

Adafruit_BME680 bme;
Adafruit_SGP40 sgp;
Adafruit_MPU6050 mpu;
Adafruit_NeoPixel strip(NUM_LEDS, PIN_RGB_BAT, NEO_GRB + NEO_KHZ800);

bool hasBME = false;
bool hasSGP = false;
bool hasMPU = false;

uint32_t seqCounter = 0;
float peakShockG = 0.0f;
unsigned long lastSendMs = 0;
unsigned long lastMpuMs = 0;

#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION >= ESP_ARDUINO_VERSION_VAL(3, 3, 0))
void onDataSent(const wifi_tx_info_t *info, esp_now_send_status_t status) {
#else
void onDataSent(const uint8_t *mac_addr, esp_now_send_status_t status) {
#endif
}

void updateBatteryLEDs(uint8_t pct) {
  int lit = map(pct, 0, 100, 1, NUM_LEDS);
  lit = constrain(lit, 1, NUM_LEDS);

  uint32_t color;
  if (pct >= 55) {
    color = strip.Color(0, 180, 30);
  } else if (pct >= 25) {
    color = strip.Color(200, 130, 0);
  } else {
    color = strip.Color(220, 10, 0);
  }

  strip.clear();
  for (int i = 0; i < lit; i++) {
    strip.setPixelColor(i, color);
  }
  strip.show();
}

void readBattery(float &voltage, uint8_t &pct) {
  uint32_t mvSum = 0;
  for (int i = 0; i < 8; i++) {
    mvSum += analogReadMilliVolts(PIN_BAT_ADC);
  }
  float adcV = (mvSum / 8.0f) / 1000.0f;
  voltage = adcV * BAT_DIVIDER_RATIO;

  float minV = 3.3f * BAT_CELLS;
  float maxV = 4.2f * BAT_CELLS;
  float ratio = (voltage - minV) / (maxV - minV);
  pct = (uint8_t)constrain((int)(ratio * 100.0f), 0, 100);
}

void setup() {
  Serial.begin(115200);
  delay(500);

  analogReadResolution(12);
  analogSetAttenuation(ADC_11db);

  strip.begin();
  strip.setBrightness(25);
  strip.show();

  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);

  if (bme.begin(0x76) || bme.begin(0x77)) {
    hasBME = true;
    bme.setTemperatureOversampling(BME680_OS_4X);
    bme.setHumidityOversampling(BME680_OS_2X);
    bme.setPressureOversampling(BME680_OS_2X);
    bme.setIIRFilterSize(BME680_FILTER_SIZE_3);
    bme.setGasHeater(320, 150);
  }

  if (sgp.begin()) {
    hasSGP = true;
  }

  if (mpu.begin()) {
    hasMPU = true;
    mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
    mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
  }

  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  esp_wifi_set_channel(1, WIFI_SECOND_CHAN_NONE);

  if (esp_now_init() != ESP_OK) {
    Serial.println("ESP-NOW init failed");
    return;
  }
  esp_now_register_send_cb(onDataSent);

  esp_now_peer_info_t peerInfo = {};
  memcpy(peerInfo.peer_addr, gatewayMac, 6);
  peerInfo.channel = 1;
  peerInfo.encrypt = false;
  esp_now_add_peer(&peerInfo);

  Serial.printf("LIFECHAIN C3 Ready | BME:%d SGP:%d MPU:%d\n", hasBME, hasSGP, hasMPU);
}

void loop() {
  unsigned long now = millis();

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
      pkt.vocIndex = (voc > 0) ? voc : 100;
    }

    float batV = 0.0f;
    uint8_t batPct = 0;
    readBattery(batV, batPct);
    pkt.batVoltage = batV;
    pkt.batPct = batPct;
    updateBatteryLEDs(batPct);

    esp_now_send(gatewayMac, (uint8_t *)&pkt, sizeof(pkt));

    Serial.printf("TX #%lu | T:%.1fC H:%.1f%% VOC:%ld SHK:%.2fG BAT:%.2fV(%u%%)\n",
                  (unsigned long)pkt.seq, pkt.tempC, pkt.humidity, (long)pkt.vocIndex,
                  pkt.peakShockG, pkt.batVoltage, pkt.batPct);

    peakShockG = 0.0f;
  }
}
