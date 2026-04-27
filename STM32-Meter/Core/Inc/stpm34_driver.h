/*
 * ******************************************************************************
 * @file    stpm34_driver.h
 * @author  Your Name
 * @brief   Header file for the STPM34 dual-channel energy meter IC driver.
 * This driver provides functions to configure and read electrical
 * parameters like RMS voltage, current, power, and energy.
 * ******************************************************************************
 */

#ifndef STPM34_DRIVER_H
#define STPM34_DRIVER_H

#include "stm32g4xx_hal.h"

// --- Public Configurations and Constants ---

// SPI communication timeout in milliseconds.
#define STPM34_SPI_TIMEOUT       100
#define STPM34_DSP_CLOCK_HZ      4000000.0f // Internal DSP clock frequency for calculations

// These defines must match the GPIO pins connected to the Chip Select (CS)
// lines of the STPM34 ICs. They are defined in main.h.
#define STPM34_1_CS_PORT         STPM34_1_CS_GPIO_Port
#define STPM34_1_CS_PIN          STPM34_1_CS_Pin
#define STPM34_2_CS_PORT         STPM34_2_CS_GPIO_Port
#define STPM34_2_CS_PIN          STPM34_2_CS_Pin

// --- STPM34 Register Map ---
// The STPM34 datasheet provides a comprehensive list of all registers.
// Only the registers used in this driver are defined here.
// Suffixes _LSW and _MSW refer to the Least/Most Significant Word of a 32-bit register.

// Control Registers
#define REG_DSP_CR1_LSW              0x00
#define REG_DSP_CR1_MSW              0x01
#define REG_DSP_CR2_LSW              0x02
#define REG_DSP_CR2_MSW              0x03
#define REG_DSP_CR3_LSW              0x04
#define REG_DSP_CR3_MSW              0x05
#define REG_DFE_CR1_LSW              0x18
#define REG_DFE_CR1_MSW              0x19
#define REG_DFE_CR2_LSW              0x1A
#define REG_DFE_CR2_MSW              0x1B

// Control Register Bitmasks
#define BIT_SW_LATCH1               (1UL << 21) // Latch data for Channel 1
#define BIT_SW_LATCH2               (1UL << 22) // Latch data for Channel 2
#define DSP_CR_ENVREF_BIT           (1UL << 5)  // Enable internal voltage reference
#define DFE_CR_ENV_BIT              (1UL << 0)  // Enable voltage channel sensing
#define DFE_CR_ENC_BIT              (1UL << 16) // Enable current channel sensing
#define DFE_CR_GAIN_X2              (0x0UL << 26) // PGA Gain x2
#define DFE_CR_GAIN_X4              (0x1UL << 26) // PGA Gain x4
#define DFE_CR_GAIN_X8              (0x2UL << 26) // PGA Gain x8
#define DFE_CR_GAIN_X16             (0x3UL << 26) // PGA Gain x16

// Data Registers - Channel 1
#define REG_V1_RMS_LSW                  0x30
#define REG_V1_RMS_MSW                  0x31
#define REG_C1_RMS_LSW                  0x32
#define REG_C1_RMS_MSW                  0x33
#define REG_PH1_ACTIVE_POWER_LSW        0x5C
#define REG_PH1_ACTIVE_POWER_MSW        0x5D
#define REG_PH1_REACTIVE_POWER_LSW      0x60
#define REG_PH1_REACTIVE_POWER_MSW      0x61
#define REG_PH1_APPARENT_POWER_LSW      0x62
#define REG_PH1_APPARENT_POWER_MSW      0x63
#define REG_PH1_ACTIVE_ENERGY_LSW       0x54
#define REG_PH1_ACTIVE_ENERGY_MSW       0x55
#define REG_PH1_PHASE_ANGLE_LSW         0x4E
#define REG_PH1_PHASE_ANGLE_MSW         0x4F
// CHANGED: Added new register definitions
#define REG_PH1_FUND_POWER_LSW          0x5E
#define REG_PH1_FUND_POWER_MSW          0x5F
#define REG_PH1_FUND_ENERGY_LSW         0x56
#define REG_PH1_FUND_ENERGY_MSW         0x57
#define REG_PH1_REACTIVE_ENERGY_LSW     0x58
#define REG_PH1_REACTIVE_ENERGY_MSW     0x59
#define REG_PH1_APPARENT_ENERGY_LSW     0x5A
#define REG_PH1_APPARENT_ENERGY_MSW     0x5B
#define REG_V1_PERIOD_LSW               0x4C // This 32-bit register holds Period in MSW and Sag Time in LSW
#define REG_V1_PERIOD_MSW               0x4D

// Data Registers - Channel 2
#define REG_V2_RMS_LSW                  0x34
#define REG_V2_RMS_MSW                  0x35
#define REG_C2_RMS_LSW                  0x36
#define REG_C2_RMS_MSW                  0x37
#define REG_PH2_ACTIVE_POWER_LSW        0x74
#define REG_PH2_ACTIVE_POWER_MSW        0x75
#define REG_PH2_REACTIVE_POWER_LSW      0x78
#define REG_PH2_REACTIVE_POWER_MSW      0x79
#define REG_PH2_APPARENT_POWER_LSW      0x7A
#define REG_PH2_APPARENT_POWER_MSW      0x7B
#define REG_PH2_ACTIVE_ENERGY_LSW       0x6C
#define REG_PH2_ACTIVE_ENERGY_MSW       0x6D
#define REG_PH2_PHASE_ANGLE_LSW         0x52
#define REG_PH2_PHASE_ANGLE_MSW         0x53
// CHANGED: Added new register definitions
#define REG_PH2_FUND_POWER_LSW          0x76
#define REG_PH2_FUND_POWER_MSW          0x77
#define REG_PH2_FUND_ENERGY_LSW         0x6E
#define REG_PH2_FUND_ENERGY_MSW         0x6F
#define REG_PH2_REACTIVE_ENERGY_LSW     0x70
#define REG_PH2_REACTIVE_ENERGY_MSW     0x71
#define REG_PH2_APPARENT_ENERGY_LSW     0x72
#define REG_PH2_APPARENT_ENERGY_MSW     0x73
#define REG_V2_PERIOD_LSW               0x50 // This 32-bit register holds Period in MSW and Sag Time in LSW
#define REG_V2_PERIOD_MSW               0x51


// --- Public Data Structures ---

/**
 * @brief Identifies which STPM34 chip to communicate with.
 */
typedef enum {
    STPM34_CHIP_1 = 0,
    STPM34_CHIP_2
} STPM34_ChipSelect_t;

/**
 * @brief Identifies the channel (primary or secondary) on a single STPM34 chip.
 */
typedef enum {
    STPM34_CHANNEL_1 = 0, // V1, C1
    STPM34_CHANNEL_2      // V2, C2
} STPM34_Channel_t;

// --- Public Function Prototypes ---

// Initialization
HAL_StatusTypeDef STPM34_Init(SPI_HandleTypeDef* hspi);

// Low-level SPI communication
HAL_StatusTypeDef STPM34_ReadReg32(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, uint16_t reg_addr_lsb, uint16_t reg_addr_msb, uint32_t* value);
HAL_StatusTypeDef STPM34_WriteReg32(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, uint16_t reg_addr_lsb, uint16_t reg_addr_msb, uint32_t value);

// High-level data acquisition
HAL_StatusTypeDef STPM34_LatchData(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel);
HAL_StatusTypeDef STPM34_GetVoltageRMS(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* voltage);
HAL_StatusTypeDef STPM34_GetCurrentRMS(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* current);
HAL_StatusTypeDef STPM34_GetActivePower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power);
HAL_StatusTypeDef STPM34_GetReactivePower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power);
HAL_StatusTypeDef STPM34_GetApparentPower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power);
HAL_StatusTypeDef STPM34_GetActiveEnergyRaw(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint32_t* energy_raw);
HAL_StatusTypeDef STPM34_GetPhaseAngle(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* angle);

/*
 * ==============================================================================
 * CHANGED: Added prototypes for new measurement functions.
 * ==============================================================================
 */
HAL_StatusTypeDef STPM34_GetFundamentalPower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power);
HAL_StatusTypeDef STPM34_GetFundamentalEnergyRaw(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint32_t* energy_raw);
HAL_StatusTypeDef STPM34_GetReactiveEnergyRaw(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint32_t* energy_raw);
HAL_StatusTypeDef STPM34_GetApparentEnergyRaw(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint32_t* energy_raw);
HAL_StatusTypeDef STPM34_GetLinePeriod(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint16_t* period);

// Data Conversion Helpers (Calibration Required)
float STPM34_ConvertRawToVolts(int32_t raw_voltage);
float STPM34_ConvertRawToAmps(int32_t raw_current);
float STPM34_ConvertRawToWatts(int32_t raw_power);
float STPM34_ConvertRawToAngle(int32_t raw_angle);
// CHANGED: Added new conversion function. Note that fundamental/apparent power uses the same factor as active power.
float STPM34_ConvertRawToFrequency(uint16_t raw_period);


#endif // STPM34_DRIVER_H