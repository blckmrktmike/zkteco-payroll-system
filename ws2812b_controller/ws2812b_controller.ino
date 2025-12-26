#include <WiFi.h>
#include <WebServer.h>
#include <FastLED.h>
#include "index_html.h"

// --- Configuration ---
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

#define LED_PIN     2      // Adjust this to your specific pin
#define NUM_LEDS    60     // Adjust this to your strip length
#define LED_TYPE    WS2812B
#define COLOR_ORDER GRB

// --- Globals ---
CRGB leds[NUM_LEDS];
WebServer server(80);

uint8_t currentEffect = 0; // 0: Solid, 1: Rainbow, 2: Chase, 3: Pulse
uint8_t gHue = 0;          // Rotating "base color" used by many of the patterns

// --- Web Handlers ---
void handleRoot() {
  server.send(200, "text/html", index_html);
}

void handleColor() {
  if (server.hasArg("r") && server.hasArg("g") && server.hasArg("b")) {
    int r = server.arg("r").toInt();
    int g = server.arg("g").toInt();
    int b = server.arg("b").toInt();
    fill_solid(leds, NUM_LEDS, CRGB(r, g, b));
    FastLED.show();
    currentEffect = 0; // Switch to solid mode
  }
  server.send(200, "text/plain", "OK");
}

void handleBrightness() {
  if (server.hasArg("val")) {
    int val = server.arg("val").toInt();
    FastLED.setBrightness(val);
    FastLED.show();
  }
  server.send(200, "text/plain", "OK");
}

void handleEffect() {
  if (server.hasArg("id")) {
    currentEffect = server.arg("id").toInt();
  }
  server.send(200, "text/plain", "OK");
}

// --- Setup ---
void setup() {
  Serial.begin(115200);
  
  // FastLED setup
  FastLED.addLeds<LED_TYPE, LED_PIN, COLOR_ORDER>(leds, NUM_LEDS).setCorrection(TypicalLEDStrip);
  FastLED.setBrightness(128);

  // WiFi setup
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  Serial.println("");
  
  // Wait for connection
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println("");
  Serial.print("Connected to ");
  Serial.println(ssid);
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());

  // Web Server setup
  server.on("/", handleRoot);
  server.on("/api/color", handleColor);
  server.on("/api/brightness", handleBrightness);
  server.on("/api/effect", handleEffect);
  server.begin();
  Serial.println("HTTP server started");
}

// --- Effects ---
void rainbow() {
  fill_rainbow(leds, NUM_LEDS, gHue, 7);
}

void chase() {
  fadeToBlackBy(leds, NUM_LEDS, 20);
  int pos = beatsin16(13, 0, NUM_LEDS - 1);
  leds[pos] += CHSV(gHue, 255, 192);
}

void pulse() {
    fill_solid(leds, NUM_LEDS, CHSV(gHue, 255, beatsin8(30, 50, 255)));
}

// --- Loop ---
void loop() {
  server.handleClient();

  // Effect logic
  if (currentEffect != 0) {
    EVERY_N_MILLISECONDS(20) { gHue++; } // Cycle base color
    
    switch (currentEffect) {
      case 1: rainbow(); break;
      case 2: chase(); break;
      case 3: pulse(); break;
    }
    FastLED.show();
  }
  
  // Small delay to prevent watchdog resets if loop is too tight, 
  // though handleClient and FastLED usually take enough time.
  delay(1); 
}
