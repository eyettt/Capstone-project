/*
 * ==============================================================================
 * File: uart_protocol.h
 * Author: Your Name
 * Date: July 24, 2025
 * Description: Header for the robust, framed JSON UART protocol.
 * ==============================================================================
 */

#ifndef UART_PROTOCOL_H
#define UART_PROTOCOL_H

#include "stm32g4xx_hal.h"
#include "system_metrics.h"
#include <stdint.h>

// --- Framing Constants ---
// Using non-printable ASCII characters for robust framing.
#define FRAME_START_CHAR '\x02' // STX (Start of Text)
#define FRAME_END_CHAR   '\n'   // LF (Line Feed)

// --- Buffer Size ---
// Ensure this is large enough for the biggest possible JSON string.
#define UART_TX_BUFFER_SIZE 1536

// --- Function Prototypes ---

/**
 * @brief Creates a complete JSON string from the system metrics.
 * @param buffer Pointer to the character buffer to write the JSON into.
 * @param buffer_size The size of the output buffer.
 * @param metrics Pointer to the source metrics data.
 * @return The length of the formatted JSON string, or -1 on error.
 */
int UartProtocol_CreateJson(char* buffer, size_t buffer_size, const ThreePhaseMetrics_t* metrics);

/**
 * @brief Sends a properly framed JSON string over UART.
 * This function takes a JSON string, prepends a start character,
 * and appends an end character before transmitting.
 * @param huart Pointer to the UART handle.
 * @param json_string The null-terminated JSON string to send.
 * @return HAL_StatusTypeDef HAL_OK on success, or a HAL error code.
 */
HAL_StatusTypeDef UartProtocol_SendJsonFrame(UART_HandleTypeDef* huart, const char* json_string);

#endif // UART_PROTOCOL_H
