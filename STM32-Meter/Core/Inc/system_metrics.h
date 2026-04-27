/*
 * ******************************************************************************
 * @file    system_metrics.h
 * @author  Your Name
 * @brief   Header for the system metrics module.
 * This module abstracts the reading of three-phase data from the
 * STPM34 driver and handles data aggregation and energy accumulation.
 * ******************************************************************************
 */

#ifndef SYSTEM_METRICS_H
#define SYSTEM_METRICS_H

#include "stpm34_driver.h"
#include <stdbool.h> // For bool type

/*
 * ==============================================================================
 * CALIBRATION FACTORS
 * !!! IMPORTANT: CALIBRATION REQUIRED !!!
 * These factors convert the raw, accumulated energy values from the STPM34
 * into standard units (Wh, VARh, VAh). They depend on your hardware
 * (voltage divider, current sensor) and STPM34 configuration (PGA gain).
 * The values below are examples and MUST BE CALIBRATED for accuracy.
 * ==============================================================================
 */
#define RAW_ENERGY_TO_WH_FACTOR     (0.0001f) // Example: 0.1 mWh per LSB.
#define RAW_ENERGY_TO_VARH_FACTOR   (0.0001f) // Example: 0.1 mVARh per LSB.
#define RAW_ENERGY_TO_VAH_FACTOR    (0.0001f) // Example: 0.1 mVAh per LSB.


// --- Sanity check thresholds. ---
#define MAX_EXPECTED_VOLTAGE 300.0f  // e.g., 240V + 25%
#define MIN_EXPECTED_VOLTAGE -1.0f   // Allow 0V for development
#define MAX_EXPECTED_CURRENT 35.0f   // e.g., 32A max load

/**
 * @brief Holds all measured electrical data for a single channel.
 */
typedef struct {
    // Instantaneous Values
    float voltage;
    float current;
    float active_power;
    float reactive_power;
    float apparent_power;
    float fundamental_power;
    float harmonic_power;   // ADDED: Power component due to harmonics
    float phase_angle;
    float line_frequency;
    float power_factor;

    // Raw Energy Register Values (read in each cycle)
    uint32_t active_energy_raw;
    uint32_t reactive_energy_raw;
    uint32_t apparent_energy_raw;
    uint32_t fundamental_energy_raw;
} STPM34_ChannelData_t;


/**
 * @brief Holds all processed data for the complete three-phase system.
 */
typedef struct {
    // Per-phase instantaneous data
    STPM34_ChannelData_t phase_A; // From Chip 1, Channel 1
    STPM34_ChannelData_t phase_B; // From Chip 1, Channel 2
    STPM34_ChannelData_t phase_C; // From Chip 2, Channel 1

    // Aggregated totals for the whole system
    float total_active_power;       // Sum of P_A, P_B, P_C in Watts
    float total_reactive_power;     // Sum of Q_A, Q_B, Q_C in VAR
    float total_apparent_power;     // Arithmetic sum of S_A, S_B, S_C in VA
    float total_fundamental_power;  // Sum of P_fund_A, P_fund_B, P_fund_C in Watts
    float total_harmonic_power;     // ADDED: Total power component due to harmonics
    float total_power_factor;

    // Accumulated energy (raw 64-bit values to handle 32-bit overflows)
    uint64_t total_active_energy_accumulated_raw;
    uint64_t total_reactive_energy_accumulated_raw;
    uint64_t total_apparent_energy_accumulated_raw;
    uint64_t total_fundamental_energy_accumulated_raw;

    // Accumulated energy (converted to standard units)
    float total_active_energy_Wh;
    float total_reactive_energy_VARh;
    float total_apparent_energy_VAh;
    float total_fundamental_energy_Wh;

    // Status flags
    bool data_valid;                // True if the last read was successful and data is coherent
    bool consistency_warning_issued;// Used to prevent spamming the console with warnings
} ThreePhaseMetrics_t;


/**
 * @brief   Initializes the metrics structure and baselines the energy registers.
 * @param   metrics: Pointer to the metrics structure to initialize.
 * @param   hspi: Pointer to the SPI handle.
 * @return  HAL_StatusTypeDef: HAL_OK if successful, HAL_ERROR on SPI failure.
 */
HAL_StatusTypeDef SystemMetrics_Init(ThreePhaseMetrics_t* metrics, SPI_HandleTypeDef* hspi);

/**
 * @brief   Latches all channels and reads all data from both STPM34 chips.
 * This function also handles the accumulation of all energy types, including
 * register overflow detection.
 * @param   hspi: Pointer to the SPI handle.
 * @param   metrics: Pointer to the metrics structure to populate.
 * @return  HAL_StatusTypeDef: HAL_OK if successful, HAL_ERROR on SPI failure.
 */
HAL_StatusTypeDef SystemMetrics_LatchAndReadAllData(SPI_HandleTypeDef* hspi, ThreePhaseMetrics_t* metrics);

/**
 * @brief   Calculates total power, power factors, and converted energy values.
 * @param   metrics: Pointer to the metrics structure.
 */
void SystemMetrics_AggregateData(ThreePhaseMetrics_t* metrics);

/**
 * @brief   Performs a basic sanity check on the read data.
 * @param   metrics: Pointer to the metrics structure.
 */
void SystemMetrics_CheckConsistency(ThreePhaseMetrics_t* metrics);

/**
 * @brief Converts a raw 64-bit accumulated energy sum to Watt-hours.
 */
float SystemMetrics_ConvertRawEnergyToWh(uint64_t raw_energy_sum);

/**
 * @brief Converts a raw 64-bit accumulated energy sum to Volt-Ampre-Reactive-hours.
 */
float SystemMetrics_ConvertRawEnergyToVARh(uint64_t raw_energy_sum);

/**
 * @brief Converts a raw 64-bit accumulated energy sum to Volt-Ampre-hours.
 */
float SystemMetrics_ConvertRawEnergyToVAh(uint64_t raw_energy_sum);


#endif // SYSTEM_METRICS_H
