#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>
#include <math.h>

// ---------------- PIN CONFIG (ESP32-S3-N16R8) ----------------
#define PIN_OLED_SDA   5
#define PIN_OLED_SCL   6
#define PIN_DHT22      4
#define PIN_BTN_CROP   41
#define PIN_BTN_RESET  42
#define PIN_BUZZER     2
#define PIN_LED_ALERT  1

#define SCREEN_WIDTH   128
#define SCREEN_HEIGHT  64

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

struct CropProfile {
  const char *name;
  float tRefC;
  float q10;
  float baseHours;
  int32_t maxVoc;
  float maxShockG;
};

const CropProfile CROPS[] = {
  {"Tomato", 12.0f, 2.2f, 120.0f, 260, 1.8f},
  {"Banana", 14.0f, 2.4f,  96.0f, 240, 1.5f},
  {"Leafy",   4.0f, 2.8f,  48.0f, 220, 1.2f},
  {"Mango",  13.0f, 2.1f, 144.0f, 280, 1.8f}
};
const int NUM_CROPS = sizeof(CROPS) / sizeof(CROPS[0]);

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);
DHT dht(PIN_DHT22, DHT22);

CargoPacket rxCargo = {};
volatile bool newCargoFlag = false;
unsigned long lastCargoMs = 0;
bool hasOled = false;

float z2Temp = 28.0f;
float z2Hum  = 65.0f;
bool z2Valid = false;

int cropIdx = 0;
float remainingBaseHours = CROPS[0].baseHours;
float effectiveRulHours  = CROPS[0].baseHours;
float freshnessPct       = 100.0f;
float currentDecayRate   = 1.0f;
const char *statusStr    = "SAFE";
bool alarmMuted          = false;

unsigned long lastDhtMs    = 0;
unsigned long lastEngineMs = 0;
unsigned long lastOutputMs = 0;
unsigned long lastCropBtnMs = 0;
unsigned long resetPressStart = 0;
bool resetHandledLong = false;

#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION >= ESP_ARDUINO_VERSION_VAL(3, 0, 0))
void onDataRecv(const esp_now_recv_info_t *info, const uint8_t *incomingData, int len) {
#else
void onDataRecv(const uint8_t *mac, const uint8_t *incomingData, int len) {
#endif
  if (len == sizeof(CargoPacket)) {
    memcpy((void *)&rxCargo, incomingData, sizeof(CargoPacket));
    newCargoFlag = true;
  }
}

void beepShort(int ms = 60) {
  digitalWrite(PIN_BUZZER, HIGH);
  delay(ms);
  digitalWrite(PIN_BUZZER, LOW);
}

void resetFreshness() {
  remainingBaseHours = CROPS[cropIdx].baseHours;
  alarmMuted = false;
}

void handleButtons() {
  unsigned long now = millis();

  static bool lastCropState = HIGH;
  bool cropState = digitalRead(PIN_BTN_CROP);
  if (lastCropState == HIGH && cropState == LOW && (now - lastCropBtnMs > 250)) {
    lastCropBtnMs = now;
    cropIdx = (cropIdx + 1) % NUM_CROPS;
    resetFreshness();
    beepShort(50);
  }
  lastCropState = cropState;

  bool resetState = digitalRead(PIN_BTN_RESET);
  if (resetState == LOW) {
    if (resetPressStart == 0) {
      resetPressStart = now;
      resetHandledLong = false;
    } else if (!resetHandledLong && (now - resetPressStart >= 1500)) {
      resetHandledLong = true;
      resetFreshness();
      beepShort(120);
      delay(60);
      beepShort(120);
    }
  } else if (resetPressStart > 0) {
    if (!resetHandledLong && (now - resetPressStart > 40)) {
      alarmMuted = !alarmMuted;
      if (alarmMuted) digitalWrite(PIN_BUZZER, LOW);
    }
    resetPressStart = 0;
  }
}

void updateEngine(float dtSec, bool cargoOnline, bool freshShockEvent) {
  const CropProfile &crop = CROPS[cropIdx];

  float activeTemp = cargoOnline ? rxCargo.tempC : z2Temp;
  float activeHum  = cargoOnline ? rxCargo.humidity : z2Hum;
  int32_t voc      = cargoOnline ? rxCargo.vocIndex : 100;
  float shockG     = cargoOnline ? rxCargo.peakShockG : 0.0f;

  float q10Factor = powf(crop.q10, (activeTemp - crop.tRefC) / 10.0f);
  q10Factor = constrain(q10Factor, 0.3f, 8.0f);

  float vocFactor = (voc > 150) ? (1.0f + ((voc - 150.0f) / 350.0f) * 0.8f) : 1.0f;
  float rhFactor  = (activeHum > 85.0f) ? 1.15f : 1.0f;
  currentDecayRate = q10Factor * vocFactor * rhFactor;

  remainingBaseHours -= (dtSec / 3600.0f) * currentDecayRate;

  if (freshShockEvent && shockG > crop.maxShockG) {
    remainingBaseHours -= 1.5f;
  }
  if (remainingBaseHours < 0.0f) remainingBaseHours = 0.0f;

  effectiveRulHours = remainingBaseHours / currentDecayRate;
  freshnessPct = (remainingBaseHours / crop.baseHours) * 100.0f;

  bool critical = (effectiveRulHours < 12.0f) || (freshnessPct < 30.0f) ||
                  (voc >= crop.maxVoc) || (shockG >= crop.maxShockG);
  bool warn     = (effectiveRulHours < 30.0f) || (freshnessPct < 60.0f) ||
                  (currentDecayRate >= 2.5f);

  if (critical) {
    statusStr = "CRITICAL";
  } else if (warn) {
    statusStr = "WARN";
  } else {
    statusStr = "SAFE";
  }

  if (critical) {
    bool pulse = ((millis() / 300) % 2) == 0;
    digitalWrite(PIN_LED_ALERT, HIGH);
    digitalWrite(PIN_BUZZER, (!alarmMuted && pulse) ? HIGH : LOW);
  } else if (warn) {
    digitalWrite(PIN_LED_ALERT, ((millis() / 800) % 2) == 0 ? HIGH : LOW);
    digitalWrite(PIN_BUZZER, LOW);
  } else {
    digitalWrite(PIN_LED_ALERT, LOW);
    digitalWrite(PIN_BUZZER, LOW);
  }
}

void drawOLED(bool cargoOnline) {
  if (!hasOled) return;
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);

  display.setTextSize(1);
  display.setCursor(0, 0);
  display.printf("LIFECHAIN:%s", CROPS[cropIdx].name);
  display.setCursor(104, 0);
  display.print(cargoOnline ? "LINK" : " -- ");
  display.drawLine(0, 10, 127, 10, SSD1306_WHITE);

  display.setCursor(0, 13);
  if (cargoOnline) {
    display.printf("Z1:%.1fC %.0f%% V:%ld", rxCargo.tempC, rxCargo.humidity, (long)rxCargo.vocIndex);
  } else {
    display.print("Z1: Waiting C3 Node..");
  }

  display.setCursor(0, 24);
  display.printf("Z2:%.1fC %.0f%% G:%.1f", z2Temp, z2Hum, cargoOnline ? rxCargo.peakShockG : 0.0f);

  display.setTextSize(2);
  display.setCursor(0, 36);
  display.printf("%.1fh", effectiveRulHours);
  display.setTextSize(1);
  display.setCursor(82, 42);
  display.printf("%.0f%%", freshnessPct);

  display.setCursor(0, 55);
  display.printf("%s%s", statusStr, alarmMuted ? "(M)" : "");
  display.setCursor(78, 55);
  display.printf("BAT:%u%%", cargoOnline ? rxCargo.batPct : 0);

  display.display();
}

void emitJsonTelemetry(bool cargoOnline) {
  Serial.printf(
    "{\"crop\":\"%s\",\"z1_online\":%s,\"seq\":%lu,"
    "\"z1_temp\":%.2f,\"z1_hum\":%.2f,\"z1_pres\":%.1f,\"z1_voc\":%ld,"
    "\"z1_shock\":%.2f,\"z1_bat_v\":%.2f,\"z1_bat_pct\":%u,"
    "\"z2_valid\":%s,\"z2_temp\":%.2f,\"z2_hum\":%.2f,"
    "\"q10_rate\":%.2f,\"rul_hours\":%.2f,\"freshness_pct\":%.1f,"
    "\"status\":\"%s\",\"muted\":%s}\n",
    CROPS[cropIdx].name,
    cargoOnline ? "true" : "false",
    (unsigned long)rxCargo.seq,
    rxCargo.tempC, rxCargo.humidity, rxCargo.pressureHpa, (long)rxCargo.vocIndex,
    rxCargo.peakShockG, rxCargo.batVoltage, rxCargo.batPct,
    z2Valid ? "true" : "false", z2Temp, z2Hum,
    currentDecayRate, effectiveRulHours, freshnessPct,
    statusStr, alarmMuted ? "true" : "false"
  );
}

void setup() {
  Serial.begin(115200);
  delay(500);

  pinMode(PIN_BTN_CROP, INPUT_PULLUP);
  pinMode(PIN_BTN_RESET, INPUT_PULLUP);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_LED_ALERT, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);
  digitalWrite(PIN_LED_ALERT, LOW);

  dht.begin();

  Wire.begin(PIN_OLED_SDA, PIN_OLED_SCL);
  if (display.begin(SSD1306_SWITCHCAPVCC, 0x3C) || display.begin(SSD1306_SWITCHCAPVCC, 0x3D)) {
    hasOled = true;
    display.clearDisplay();
    display.setTextSize(1);
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(18, 26);
    display.println("LIFECHAIN BOOT...");
    display.display();
  }

  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  esp_wifi_set_channel(1, WIFI_SECOND_CHAN_NONE);

  if (esp_now_init() == ESP_OK) {
    esp_now_register_recv_cb(onDataRecv);
  }

  lastEngineMs = millis();
  beepShort(70);
}

void loop() {
  unsigned long now = millis();
  handleButtons();

  bool freshShockEvent = false;
  if (newCargoFlag) {
    newCargoFlag = false;
    lastCargoMs = now;
    freshShockEvent = true;
  }
  bool cargoOnline = (lastCargoMs > 0) && (now - lastCargoMs < 6000);

  if (now - lastDhtMs >= 2500) {
    lastDhtMs = now;
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (!isnan(t) && !isnan(h)) {
      z2Temp = t;
      z2Hum = h;
      z2Valid = true;
    }
  }

  if (now - lastEngineMs >= 250) {
    float dtSec = (now - lastEngineMs) / 1000.0f;
    lastEngineMs = now;
    updateEngine(dtSec, cargoOnline, freshShockEvent);
  } else if (freshShockEvent) {
    updateEngine(0.0f, cargoOnline, true);
  }

  if (now - lastOutputMs >= 1000) {
    lastOutputMs = now;
    drawOLED(cargoOnline);
    emitJsonTelemetry(cargoOnline);
  }
}
