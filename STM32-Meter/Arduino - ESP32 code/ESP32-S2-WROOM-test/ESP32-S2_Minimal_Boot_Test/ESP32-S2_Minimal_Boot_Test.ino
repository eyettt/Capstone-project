/*
 * ESP32-S2 Minimal Boot Test ("Hello World")
 *
 * This is the simplest possible sketch to confirm if your ESP32-S2 board
 * is booting and running code correctly.
 *
 * It does one thing: It prints a counter to the USB Serial port every second.
 *
 * If you can see this output in PuTTY or the Arduino Serial Monitor, your
 * board is working fine. If you cannot, the problem is with the board's
 * hardware, its power supply, or the PC's drivers.
 */

// A counter to show the program is actively running.
unsigned long counter = 0;

void setup() {
  // Start the USB Serial port at 115200 baud.
  Serial.begin(115200);

  // A small delay to allow you to open the serial monitor.
  delay(2000);

  // This message is the key. If you don't see this, the setup() function
  // was never executed.
  Serial.println("\n--- ESP32-S2 Boot Test: SUCCESS! ---");
  Serial.println("If you can see this, the board is running code.");
  Serial.println("----------------------------------------");
}

void loop() {
  // Print the counter and increment it.
  Serial.print("Program is running. Count: ");
  Serial.println(counter++);

  // Wait for one second.
  delay(1000);
}
