/*
 * ==============================================================================
 * File: uart_protocol.c
 * Description: Implementation of the robust, framed JSON UART protocol.
 *
 * THIS VERSION ADDS THE HARMONIC POWER TO THE JSON OUTPUT.
 * ==============================================================================
 */

#include "uart_protocol.h"
#include <stdio.h>
#include <string.h>

/**
 * @see uart_protocol.h
 */
int UartProtocol_CreateJson(char* buffer, size_t buffer_size, const ThreePhaseMetrics_t* metrics) {
    // Using snprintf to safely format the comprehensive JSON string.
    // ADDED "harmonic" to the power object for each phase and the totals.
    int len = snprintf(buffer, buffer_size,
        "{"
        "\"phase_a\":{\"voltage\":%.2f,\"current\":%.3f,\"frequency\":%.2f,\"angle\":%.2f,\"pf\":%.2f,\"power\":{\"active\":%.2f,\"reactive\":%.2f,\"apparent\":%.2f,\"fundamental\":%.2f,\"harmonic\":%.2f}},"
        "\"phase_b\":{\"voltage\":%.2f,\"current\":%.3f,\"frequency\":%.2f,\"angle\":%.2f,\"pf\":%.2f,\"power\":{\"active\":%.2f,\"reactive\":%.2f,\"apparent\":%.2f,\"fundamental\":%.2f,\"harmonic\":%.2f}},"
        "\"phase_c\":{\"voltage\":%.2f,\"current\":%.3f,\"frequency\":%.2f,\"angle\":%.2f,\"pf\":%.2f,\"power\":{\"active\":%.2f,\"reactive\":%.2f,\"apparent\":%.2f,\"fundamental\":%.2f,\"harmonic\":%.2f}},"
        "\"totals\":{\"pf\":%.2f,\"power\":{\"active\":%.2f,\"reactive\":%.2f,\"apparent\":%.2f,\"fundamental\":%.2f,\"harmonic\":%.2f},\"energy\":{\"active\":%.4f,\"reactive\":%.4f,\"apparent\":%.4f,\"fundamental\":%.4f}}"
        "}",
        // Phase A Data
        metrics->phase_A.voltage, metrics->phase_A.current, metrics->phase_A.line_frequency, metrics->phase_A.phase_angle, metrics->phase_A.power_factor,
        metrics->phase_A.active_power, metrics->phase_A.reactive_power, metrics->phase_A.apparent_power, metrics->phase_A.fundamental_power, metrics->phase_A.harmonic_power,
        // Phase B Data
        metrics->phase_B.voltage, metrics->phase_B.current, metrics->phase_B.line_frequency, metrics->phase_B.phase_angle, metrics->phase_B.power_factor,
        metrics->phase_B.active_power, metrics->phase_B.reactive_power, metrics->phase_B.apparent_power, metrics->phase_B.fundamental_power, metrics->phase_B.harmonic_power,
        // Phase C Data
        metrics->phase_C.voltage, metrics->phase_C.current, metrics->phase_C.line_frequency, metrics->phase_C.phase_angle, metrics->phase_C.power_factor,
        metrics->phase_C.active_power, metrics->phase_C.reactive_power, metrics->phase_C.apparent_power, metrics->phase_C.fundamental_power, metrics->phase_C.harmonic_power,
        // Total Power and Power Factor Data
        metrics->total_power_factor,
        metrics->total_active_power, metrics->total_reactive_power, metrics->total_apparent_power, metrics->total_fundamental_power, metrics->total_harmonic_power,
        // Total Energy Data
        metrics->total_active_energy_Wh, metrics->total_reactive_energy_VARh, metrics->total_apparent_energy_VAh, metrics->total_fundamental_energy_Wh
    );

    if (len > 0 && len < buffer_size) {
        return len;
    } else {
        return -1; // Indicates an error or truncation
    }
}

/**
 * @see uart_protocol.h
 */
HAL_StatusTypeDef UartProtocol_SendJsonFrame(UART_HandleTypeDef* huart, const char* json_string) {
    uint16_t json_len = strlen(json_string);
    
    // Use a fixed-size buffer based on the maximum possible size defined in uart_protocol.h.
    char frame_buffer[UART_TX_BUFFER_SIZE];

    // Ensure the complete frame will fit in our fixed-size buffer before proceeding.
    if ((json_len + 2) > sizeof(frame_buffer)) {
        return HAL_ERROR;
    }

    // 1. Build the complete frame in the buffer
    frame_buffer[0] = FRAME_START_CHAR;
    memcpy(frame_buffer + 1, json_string, json_len);
    frame_buffer[json_len + 1] = FRAME_END_CHAR;

    // 2. Send the entire frame in a single, atomic operation.
    return HAL_UART_Transmit(huart, (uint8_t*)frame_buffer, json_len + 2, 1000);
}
