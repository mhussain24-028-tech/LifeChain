#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <Wire.h>
#include <math.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME680.h>
#include <Adafruit_SGP40.h>
#include <Adafruit_MPU6050.h>

#define PIN_I2C_SDA   6
#define PIN_I2C_SCL   7
#define PIN_BAT_ADC   3

#define BAT_CELLS         1
#define BAT_DIVIDER_RATIO 2.0f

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
  uint8_t sensorMask;
} CargoPacket;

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

#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION >= ESP_ARDUINO_VERSION_VAL(3, 3, 0))
void onDataSent(const wifi_tx_info_t *info, esp_now_send_status_t status) {
#else
void onDataSent(const uint8_t *mac_addr, esp_now_send_status_t status) {
#endif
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
  delay(800);
  Serial.println("BOOT OK - LIFECHAIN C3 (LED OFF)");

  analogReadResolution(12);
  analogSetAttenuation(ADC_11db);

  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);

  if (bme.begin(0x76) || bme.begin(0x77)) {
    hasBME = true;
    bme.setTemperatureOversampling(BME680_OS_4X);
    bme.setHumidityOversampling(BME680_OS_2X);
    bme.setPressureOversampling(BME680_OS_2X);
    bme.setIIRFilterSize(BME680_FILTER_SIZE_3);
    bme.setGasHeater(320, 150);
  }
  if (sgp.begin()) hasSGP = true;
  if (mpu.begin()) {
    hasMPU = true;
    mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
    mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
  }

  WiFi.mode(WIFI_STA);
  WiFi.setTxPower(WIFI_POWER_8_5dBm);
  WiFi.disconnect();
  esp_wifi_set_channel(1, WIFI_SECOND_CHAN_NONE);

  if (esp_now_init() != ESP_OK) return;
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

    esp_now_send(gatewayMac, (uint8_t *)&pkt, sizeof(pkt));
    peakShockG = 0.0f;
  }
}
