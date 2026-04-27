/*
 * ******************************************************************************
 * @file    system_metrics.c
 * @author  Your Name
 * @brief   Module for handling three-phase data acquisition and processing.
 * This file abstracts the reading of three-phase data from the
 * STPM34 driver and handles data aggregation, energy accumulation,
 * and basic data validation.
 * ******************************************************************************
 */

#include "system_metrics.h"
#include <stdio.h> // For debug printf
#include <string.h> // For memset
#include <math.h>   // For fabs()

// Structure to track the last read energy values for all types.
// This is used to detect and handle 32-bit register overflows.
typedef struct {
    uint32_t active;
    uint32_t reactive;
    uint32_t apparent;
    uint32_t fundamental;
} EnergyTracker_t;

static EnergyTracker_t last_energy_A = {0};
static EnergyTracker_t last_energy_B = {0};
static EnergyTracker_t last_energy_C = {0};

/**
 * @brief   Helper function to read all data for a single measurement channel.
 */
static HAL_StatusTypeDef ReadSingleChannelData(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, STPM34_ChannelData_t* phase_data)
{
    if (STPM34_LatchData(hspi, chip, channel) != HAL_OK) return HAL_ERROR;
    HAL_Delay(1); // Small delay after latching

    // Read all instantaneous values
    if (STPM34_GetVoltageRMS(hspi, chip, channel, &phase_data->voltage) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetCurrentRMS(hspi, chip, channel, &phase_data->current) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetActivePower(hspi, chip, channel, &phase_data->active_power) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetReactivePower(hspi, chip, channel, &phase_data->reactive_power) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetApparentPower(hspi, chip, channel, &phase_data->apparent_power) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetPhaseAngle(hspi, chip, channel, &phase_data->phase_angle) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetFundamentalPower(hspi, chip, channel, &phase_data->fundamental_power) != HAL_OK) return HAL_ERROR;

    uint16_t raw_period;
    if (STPM34_GetLinePeriod(hspi, chip, channel, &raw_period) != HAL_OK) return HAL_ERROR;
    phase_data->line_frequency = STPM34_ConvertRawToFrequency(raw_period);

    // Read raw energy values for ALL types.
    if (STPM34_GetActiveEnergyRaw(hspi, chip, channel, &phase_data->active_energy_raw) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetReactiveEnergyRaw(hspi, chip, channel, &phase_data->reactive_energy_raw) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetApparentEnergyRaw(hspi, chip, channel, &phase_data->apparent_energy_raw) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetFundamentalEnergyRaw(hspi, chip, channel, &phase_data->fundamental_energy_raw) != HAL_OK) return HAL_ERROR;

    return HAL_OK;
}

/**
 * @see system_metrics.h
 */
HAL_StatusTypeDef SystemMetrics_Init(ThreePhaseMetrics_t* metrics, SPI_HandleTypeDef* hspi)
{
    memset(metrics, 0, sizeof(ThreePhaseMetrics_t));
    metrics->data_valid = false;
    metrics->consistency_warning_issued = false;

    // Set all accumulators to zero
    metrics->total_active_energy_accumulated_raw = 0;
    metrics->total_reactive_energy_accumulated_raw = 0;
    metrics->total_apparent_energy_accumulated_raw = 0;
    metrics->total_fundamental_energy_accumulated_raw = 0;

    // Read initial energy values for ALL types from the correct phase mapping
    // to prevent a large jump on the first real read.
    // Phase A -> Chip 1, Chan 1
    // Phase B -> Chip 1, Chan 2
    // Phase C -> Chip 2, Chan 1

    // Phase A (Chip 1, Channel 1)
    if (STPM34_GetActiveEnergyRaw(hspi, STPM34_CHIP_1, STPM34_CHANNEL_1, &last_energy_A.active) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetReactiveEnergyRaw(hspi, STPM34_CHIP_1, STPM34_CHANNEL_1, &last_energy_A.reactive) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetApparentEnergyRaw(hspi, STPM34_CHIP_1, STPM34_CHANNEL_1, &last_energy_A.apparent) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetFundamentalEnergyRaw(hspi, STPM34_CHIP_1, STPM34_CHANNEL_1, &last_energy_A.fundamental) != HAL_OK) return HAL_ERROR;
    
    // Phase B (Chip 1, Channel 2)
    if (STPM34_GetActiveEnergyRaw(hspi, STPM34_CHIP_1, STPM34_CHANNEL_2, &last_energy_B.active) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetReactiveEnergyRaw(hspi, STPM34_CHIP_1, STPM34_CHANNEL_2, &last_energy_B.reactive) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetApparentEnergyRaw(hspi, STPM34_CHIP_1, STPM34_CHANNEL_2, &last_energy_B.apparent) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetFundamentalEnergyRaw(hspi, STPM34_CHIP_1, STPM34_CHANNEL_2, &last_energy_B.fundamental) != HAL_OK) return HAL_ERROR;

    // Phase C (Chip 2, Channel 1)
    if (STPM34_GetActiveEnergyRaw(hspi, STPM34_CHIP_2, STPM34_CHANNEL_1, &last_energy_C.active) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetReactiveEnergyRaw(hspi, STPM34_CHIP_2, STPM34_CHANNEL_1, &last_energy_C.reactive) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetApparentEnergyRaw(hspi, STPM34_CHIP_2, STPM34_CHANNEL_1, &last_energy_C.apparent) != HAL_OK) return HAL_ERROR;
    if (STPM34_GetFundamentalEnergyRaw(hspi, STPM34_CHIP_2, STPM34_CHANNEL_1, &last_energy_C.fundamental) != HAL_OK) return HAL_ERROR;

    return HAL_OK;
}

// Helper macro to calculate the delta energy, handling 32-bit wrap-around.
#define CALCULATE_ENERGY_DELTA(current, last) \
    ((current >= last) ? (current - last) : ((0xFFFFFFFFUL - last) + current + 1))

/**
 * @see system_metrics.h
 */
HAL_StatusTypeDef SystemMetrics_LatchAndReadAllData(SPI_HandleTypeDef* hspi, ThreePhaseMetrics_t* metrics)
{
    // Latch and read data from the correct hardware channels for each phase.
    // Phase A -> Chip 1, Channel 1
    // Phase B -> Chip 1, Channel 2
    // Phase C -> Chip 2, Channel 1
    if (ReadSingleChannelData(hspi, STPM34_CHIP_1, STPM34_CHANNEL_1, &metrics->phase_A) != HAL_OK) { metrics->data_valid = false; return HAL_ERROR; }
    if (ReadSingleChannelData(hspi, STPM34_CHIP_1, STPM34_CHANNEL_2, &metrics->phase_B) != HAL_OK) { metrics->data_valid = false; return HAL_ERROR; }
    if (ReadSingleChannelData(hspi, STPM34_CHIP_2, STPM34_CHANNEL_1, &metrics->phase_C) != HAL_OK) { metrics->data_valid = false; return HAL_ERROR; }

    // Energy accumulation logic: Calculate the delta since the last read (handling overflows)
    // and add it to the 64-bit total accumulator.

    // --- Phase A Energy Accumulation ---
    metrics->total_active_energy_accumulated_raw      += CALCULATE_ENERGY_DELTA(metrics->phase_A.active_energy_raw, last_energy_A.active);
    metrics->total_reactive_energy_accumulated_raw    += CALCULATE_ENERGY_DELTA(metrics->phase_A.reactive_energy_raw, last_energy_A.reactive);
    metrics->total_apparent_energy_accumulated_raw    += CALCULATE_ENERGY_DELTA(metrics->phase_A.apparent_energy_raw, last_energy_A.apparent);
    metrics->total_fundamental_energy_accumulated_raw += CALCULATE_ENERGY_DELTA(metrics->phase_A.fundamental_energy_raw, last_energy_A.fundamental);
    last_energy_A.active      = metrics->phase_A.active_energy_raw;
    last_energy_A.reactive    = metrics->phase_A.reactive_energy_raw;
    last_energy_A.apparent    = metrics->phase_A.apparent_energy_raw;
    last_energy_A.fundamental = metrics->phase_A.fundamental_energy_raw;

    // --- Phase B Energy Accumulation ---
    metrics->total_active_energy_accumulated_raw      += CALCULATE_ENERGY_DELTA(metrics->phase_B.active_energy_raw, last_energy_B.active);
    metrics->total_reactive_energy_accumulated_raw    += CALCULATE_ENERGY_DELTA(metrics->phase_B.reactive_energy_raw, last_energy_B.reactive);
    metrics->total_apparent_energy_accumulated_raw    += CALCULATE_ENERGY_DELTA(metrics->phase_B.apparent_energy_raw, last_energy_B.apparent);
    metrics->total_fundamental_energy_accumulated_raw += CALCULATE_ENERGY_DELTA(metrics->phase_B.fundamental_energy_raw, last_energy_B.fundamental);
    last_energy_B.active      = metrics->phase_B.active_energy_raw;
    last_energy_B.reactive    = metrics->phase_B.reactive_energy_raw;
    last_energy_B.apparent    = metrics->phase_B.apparent_energy_raw;
    last_energy_B.fundamental = metrics->phase_B.fundamental_energy_raw;

    // --- Phase C Energy Accumulation ---
    metrics->total_active_energy_accumulated_raw      += CALCULATE_ENERGY_DELTA(metrics->phase_C.active_energy_raw, last_energy_C.active);
    metrics->total_reactive_energy_accumulated_raw    += CALCULATE_ENERGY_DELTA(metrics->phase_C.reactive_energy_raw, last_energy_C.reactive);
    metrics->total_apparent_energy_accumulated_raw    += CALCULATE_ENERGY_DELTA(metrics->phase_C.apparent_energy_raw, last_energy_C.apparent);
    metrics->total_fundamental_energy_accumulated_raw += CALCULATE_ENERGY_DELTA(metrics->phase_C.fundamental_energy_raw, last_energy_C.fundamental);
    last_energy_C.active      = metrics->phase_C.active_energy_raw;
    last_energy_C.reactive    = metrics->phase_C.reactive_energy_raw;
    last_energy_C.apparent    = metrics->phase_C.apparent_energy_raw;
    last_energy_C.fundamental = metrics->phase_C.fundamental_energy_raw;

    metrics->data_valid = true;
    return HAL_OK;
}

/**
 * @see system_metrics.h
 */
float SystemMetrics_ConvertRawEnergyToWh(uint64_t raw_energy_sum)
{
    // The conversion for fundamental energy uses the same factor as active energy (Wh)
    return (float)raw_energy_sum * RAW_ENERGY_TO_WH_FACTOR;
}

/**
 * @see system_metrics.h
 */
float SystemMetrics_ConvertRawEnergyToVARh(uint64_t raw_energy_sum)
{
    return (float)raw_energy_sum * RAW_ENERGY_TO_VARH_FACTOR;
}

/**
 * @see system_metrics.h
 */
float SystemMetrics_ConvertRawEnergyToVAh(uint64_t raw_energy_sum)
{
    return (float)raw_energy_sum * RAW_ENERGY_TO_VAH_FACTOR;
}


/**
 * @see system_metrics.h
 */
void SystemMetrics_AggregateData(ThreePhaseMetrics_t* metrics)
{
    if (!metrics->data_valid) return;

    // --- ADDED: Calculate Harmonic Power for each phase ---
    // This is the portion of active power that is not from the fundamental frequency.
    // We use fabs() (absolute value) in case of minor measurement noise.
    metrics->phase_A.harmonic_power = fabs(metrics->phase_A.active_power - metrics->phase_A.fundamental_power);
    metrics->phase_B.harmonic_power = fabs(metrics->phase_B.active_power - metrics->phase_B.fundamental_power);
    metrics->phase_C.harmonic_power = fabs(metrics->phase_C.active_power - metrics->phase_C.fundamental_power);

    // Aggregate total power across the three phases
    metrics->total_active_power = metrics->phase_A.active_power + metrics->phase_B.active_power + metrics->phase_C.active_power;
    metrics->total_reactive_power = metrics->phase_A.reactive_power + metrics->phase_B.reactive_power + metrics->phase_C.reactive_power;
    metrics->total_apparent_power = metrics->phase_A.apparent_power + metrics->phase_B.apparent_power + metrics->phase_C.apparent_power;
    metrics->total_fundamental_power = metrics->phase_A.fundamental_power + metrics->phase_B.fundamental_power + metrics->phase_C.fundamental_power;
    metrics->total_harmonic_power = metrics->phase_A.harmonic_power + metrics->phase_B.harmonic_power + metrics->phase_C.harmonic_power;

    // Calculate Power Factor for each phase and total
    // Handle division by zero if apparent power is 0.
    metrics->phase_A.power_factor = (metrics->phase_A.apparent_power > 0.001f) ? (metrics->phase_A.active_power / metrics->phase_A.apparent_power) : 0.0f;
    metrics->phase_B.power_factor = (metrics->phase_B.apparent_power > 0.001f) ? (metrics->phase_B.active_power / metrics->phase_B.apparent_power) : 0.0f;
    metrics->phase_C.power_factor = (metrics->phase_C.apparent_power > 0.001f) ? (metrics->phase_C.active_power / metrics->phase_C.apparent_power) : 0.0f;
    metrics->total_power_factor   = (metrics->total_apparent_power > 0.001f)   ? (metrics->total_active_power / metrics->total_apparent_power) : 0.0f;


    // Convert the accumulated raw energy values to their final, calibrated units
    metrics->total_active_energy_Wh = SystemMetrics_ConvertRawEnergyToWh(metrics->total_active_energy_accumulated_raw);
    metrics->total_fundamental_energy_Wh = SystemMetrics_ConvertRawEnergyToWh(metrics->total_fundamental_energy_accumulated_raw);
    metrics->total_reactive_energy_VARh = SystemMetrics_ConvertRawEnergyToVARh(metrics->total_reactive_energy_accumulated_raw);
    metrics->total_apparent_energy_VAh = SystemMetrics_ConvertRawEnergyToVAh(metrics->total_apparent_energy_accumulated_raw);
}

/**
 * @see system_metrics.h
 */
void SystemMetrics_CheckConsistency(ThreePhaseMetrics_t* metrics)
{
    if (!metrics->data_valid) return;
    bool is_consistent = true;
    if ((metrics->phase_A.voltage > MAX_EXPECTED_VOLTAGE) || (metrics->phase_A.current > MAX_EXPECTED_CURRENT) ||
        (metrics->phase_B.voltage > MAX_EXPECTED_VOLTAGE) || (metrics->phase_B.current > MAX_EXPECTED_CURRENT) ||
        (metrics->phase_C.voltage > MAX_EXPECTED_VOLTAGE) || (metrics->phase_C.current > MAX_EXPECTED_CURRENT))
    {
        is_consistent = false;
    }
    if (!is_consistent && !metrics->consistency_warning_issued) {
        printf("\r\nWarning: Measurement out of range (V_max=%.0f, I_max=%.0f).\r\n", MAX_EXPECTED_VOLTAGE, MAX_EXPECTED_CURRENT);
        metrics->consistency_warning_issued = true;
    }
}
