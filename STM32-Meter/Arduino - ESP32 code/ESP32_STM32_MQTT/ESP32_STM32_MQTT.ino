/*
 * ESP32-S2-WROOM UART Data Receiver - ADAPTED FOR STM32
 *
 * This sketch is specifically adapted to receive data from the provided
 * STM32 main.c code.
 *
 * Key Changes:
 * 1. Increased buffer size to 256 to match the STM32's buffer and prevent
 * truncation of the incoming JSON data.
 * 2. Added logic to explicitly ignore the carriage return ('\r') character.
 * The STM32 sends messages terminated with "\r\n", and this code now
 * correctly handles that sequence by discarding '\r' and using '\n' as
 * the final end-of-message marker.
 *
 * -----------------------------------------------------------------------------
 * HARDWARE CONNECTIONS:
 * -----------------------------------------------------------------------------
 * ESP32-S2 Pin    <-->   STM32 Pin
 * ------------------------------------
 * GPIO 9 (RX1)    <-->   TX Pin of USART2 (Usually PA2 on STM32 Nucleo boards)
 * GPIO 10 (TX1)   <-->   RX Pin of USART2 (Usually PA3 on STM32 Nucleo boards)
 * GND             <-->   GND (CRITICAL: Must have a common ground)
 *
 * **LOGIC LEVELS**: Ensure both your STM32 board and the ESP32 are using 3.3V
 * logic. If your STM32 uses 5V, you MUST use a logic level shifter.
 *
 * **ESP RESET PIN**: Your STM32 code mentions an 'ESP_RESET_Pin'. Ensure this
 * pin is not being held low by the STM32, as that would keep the ESP32 in a
 * permanent reset state.
 * -----------------------------------------------------------------------------
 */

// --- Configuration ---
// Define the GPIO pins for the secondary UART (Serial1).
#define RX0_PIN 38
#define TX0_PIN 37

// Define the baud rate. This MUST match the STM32's configuration.
const long BAUD_RATE = 115200;

// Define the buffer size. Increased to 256 to match the STM32's tx buffer.
const int BUFFER_SIZE = 256;

// --- Global Variables ---
HardwareSerial McuSerial(1); // Using UART Port 1 for communication with the STM32.

// Buffer to store incoming data.
char receivedChars[BUFFER_SIZE];

// Flag to indicate when a new message has been fully received.
boolean newData = false;


// --- Arduino Setup Function ---
void setup() {
  // Start the primary Serial port (USB) for debugging.
  Serial.begin(115200);
  while (!Serial) { delay(10); }

  Serial.println("\n--- ESP32-S2 UART Receiver (STM32 Compatible) ---");
  Serial.println("Checking for common hardware issues...");
  Serial.println("1. Ensure STM32 TX is connected to ESP32 RX (Pin 9).");
  Serial.println("2. Ensure a common GND connection exists between boards.");
  Serial.println("3. Ensure logic levels are compatible (both 3.3V).");
  Serial.println("---------------------------------------------------");
  Serial.println("Listening for data from STM32...");

  // Initialize the secondary serial port (Serial1) to talk to the STM32.
  McuSerial.begin(BAUD_RATE, SERIAL_8N1, RX0_PIN, TX0_PIN);

  // Pre-fill the buffer with null characters.
  memset(receivedChars, '\0', BUFFER_SIZE);
}

// --- Arduino Loop Function ---
void loop() {
  // Check for new data from the STM32.
  receiveDataFromMcu();

  // If a complete message has arrived, process it.
  if (newData) {
    newData = false;

    Serial.print("STM32 SENT: ");
    Serial.println(receivedChars);

    // --- YOUR JSON PARSING CODE WOULD GO HERE ---
    // You can now use a library like ArduinoJson to parse the
    // `receivedChars` string and extract the power metrics.

    // Clear the buffer to get ready for the next message.
    memset(receivedChars, '\0', BUFFER_SIZE);
  }

  // Other non-blocking code can go here.
}

// --- Custom Functions ---

/**
 * @brief Checks for and receives data from the McuSerial port.
 *
 * This function reads characters from the UART and stores them in the
 * `receivedChars` buffer.
 *
 * IT HAS BEEN MODIFIED to handle the '\r\n' line ending sent by the STM32.
 * It ignores '\r' and uses '\n' as the end-of-message marker.
 */
void receiveDataFromMcu() {
  static byte bufferIndex = 0;

  while (McuSerial.available() > 0 && !newData) {
    char incomingChar = McuSerial.read();

    // *** MODIFICATION START ***
    // Ignore carriage return characters completely.
    if (incomingChar == '\r') {
      continue; // Skip to the next character
    }
    // *** MODIFICATION END ***

    if (incomingChar == '\n') {
      receivedChars[bufferIndex] = '\0'; // Null-terminate the string
      bufferIndex = 0;
      newData = true;
    }
    else if (bufferIndex < BUFFER_SIZE - 1) {
      receivedChars[bufferIndex] = incomingChar;
      bufferIndex++;
    }
    else {
      // Buffer overflow! Clear buffer and start over.
      // This prevents corrupted data.
      Serial.println("Error: UART Buffer Overflow!");
      bufferIndex = 0;
      memset(receivedChars, '\0', BUFFER_SIZE);
    }
  }
}
