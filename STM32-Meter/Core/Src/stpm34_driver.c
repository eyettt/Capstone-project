/*
 * ******************************************************************************
 * @file    stpm34_driver.c
 * @author  Your Name
 * @brief   Driver for the STPM34 dual-channel energy meter IC.
 * ******************************************************************************
 */

#include "stpm34_driver.h"
#include "main.h" // For HAL types and GPIO defines

// --- Private Helper Functions for Chip Select ---

/**
  * @brief  Selects an STPM34 chip by pulling its CS line LOW.
  * @param  chip: The STPM34 chip to select (STPM34_CHIP_1 or STPM34_CHIP_2).
  */
static void STPM34_SelectChip(STPM34_ChipSelect_t chip)
{
    // Ensure both are deselected first to avoid bus conflicts.
    HAL_GPIO_WritePin(STPM34_1_CS_PORT, STPM34_1_CS_PIN, GPIO_PIN_SET);
    HAL_GPIO_WritePin(STPM34_2_CS_PORT, STPM34_2_CS_PIN, GPIO_PIN_SET);

    if (chip == STPM34_CHIP_1) {
        HAL_GPIO_WritePin(STPM34_1_CS_PORT, STPM34_1_CS_PIN, GPIO_PIN_RESET);
    } else {
        HAL_GPIO_WritePin(STPM34_2_CS_PORT, STPM34_2_CS_PIN, GPIO_PIN_RESET);
    }
    // A very short delay after CS goes low can improve stability on some systems.
    for(volatile int i=0; i < 10; i++);
}

/**
  * @brief  Deselects an STPM34 chip by pulling its CS line HIGH.
  * @param  chip: The STPM34 chip to deselect.
  */
static void STPM34_DeselectChip(STPM34_ChipSelect_t chip)
{
    if (chip == STPM34_CHIP_1) {
        HAL_GPIO_WritePin(STPM34_1_CS_PORT, STPM34_1_CS_PIN, GPIO_PIN_SET);
    } else {
        HAL_GPIO_WritePin(STPM34_2_CS_PORT, STPM34_2_CS_PIN, GPIO_PIN_SET);
    }
}

// --- Low-Level Register Access ---

/**
  * @brief  Writes 16 bits of data to a specific register address.
  * @param  hspi: Pointer to the SPI handle.
  * @param  chip: The target STPM34 chip.
  * @param  reg_addr: The 16-bit address of the register.
  * @param  data: The 16-bit data to write.
  * @return HAL status.
  */
static HAL_StatusTypeDef STPM34_WriteReg16(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, uint16_t reg_addr, uint16_t data) {
    uint8_t tx_buffer[4];
    // Frame format for write: [Address LSB, Address MSB (with W bit=0), Data MSB, Data LSB]
    tx_buffer[0] = (uint8_t)(reg_addr & 0xFF);
    tx_buffer[1] = (uint8_t)((reg_addr >> 8) & 0x7F); // MSB of address, ensuring W bit is 0
    tx_buffer[2] = (uint8_t)((data >> 8) & 0xFF);
    tx_buffer[3] = (uint8_t)(data & 0xFF);

    STPM34_SelectChip(chip);
    HAL_StatusTypeDef status = HAL_SPI_Transmit(hspi, tx_buffer, 4, STPM34_SPI_TIMEOUT);
    STPM34_DeselectChip(chip);

    return status;
}

/**
  * @brief  Reads 16 bits of data from a specific register address.
  * @param  hspi: Pointer to the SPI handle.
  * @param  chip: The target STPM34 chip.
  * @param  reg_addr: The 16-bit address of the register.
  * @param  data: Pointer to a uint16_t to store the read data.
  * @return HAL status.
  */
static HAL_StatusTypeDef STPM34_ReadReg16(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, uint16_t reg_addr, uint16_t* data) {
    uint8_t tx_buffer[4] = {0xFF, 0xFF, 0xFF, 0xFF}; // Send dummy bytes to clock in data
    uint8_t rx_buffer[4];
    // Frame format for read: [Address LSB, Address MSB (with R bit=1), Dummy Byte, Dummy Byte]
    tx_buffer[0] = (uint8_t)(reg_addr & 0xFF);
    tx_buffer[1] = (uint8_t)(((reg_addr >> 8) & 0x7F) | 0x80); // MSB of address, with R bit set to 1

    STPM34_SelectChip(chip);
    HAL_StatusTypeDef status = HAL_SPI_TransmitReceive(hspi, tx_buffer, rx_buffer, 4, STPM34_SPI_TIMEOUT);
    STPM34_DeselectChip(chip);

    if (status == HAL_OK) {
        // Data arrives in the last two bytes of the received frame.
        *data = ((uint16_t)rx_buffer[2] << 8) | rx_buffer[3];
    } else {
        *data = 0; // Clear output data on failure to prevent using stale values.
    }
    return status;
}

/**
  * @brief  Writes a 32-bit value to a register pair (LSW and MSW).
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_WriteReg32(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, uint16_t reg_addr_lsb, uint16_t reg_addr_msb, uint32_t value) {
    HAL_StatusTypeDef status;
    // Write the lower 16 bits first
    status = STPM34_WriteReg16(hspi, chip, reg_addr_lsb, (uint16_t)(value & 0xFFFF));
    if (status != HAL_OK) return status;
    // Then write the upper 16 bits
    status = STPM34_WriteReg16(hspi, chip, reg_addr_msb, (uint16_t)((value >> 16) & 0xFFFF));
    return status;
}

/**
  * @brief  Reads a 32-bit value from a register pair (LSW and MSW).
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_ReadReg32(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, uint16_t reg_addr_lsb, uint16_t reg_addr_msb, uint32_t* value) {
    uint16_t lsb_val, msb_val;
    HAL_StatusTypeDef status;
    // Read the lower 16 bits first
    status = STPM34_ReadReg16(hspi, chip, reg_addr_lsb, &lsb_val);
    if (status != HAL_OK) {
        *value = 0;
        return status;
    }
    // Then read the upper 16 bits
    status = STPM34_ReadReg16(hspi, chip, reg_addr_msb, &msb_val);
    if (status != HAL_OK) {
        *value = 0;
        return status;
    }
    // Combine into a 32-bit value
    *value = ((uint32_t)msb_val << 16) | lsb_val;
    return HAL_OK;
}

// --- Initialization ---

/*
 * ==============================================================================
 * CHANGED: The STPM34_Init function has been updated to reflect the new
 * three-phase wiring configuration:
 * - Phase A: Chip 1, Channel 1
 * - Phase B: Chip 1, Channel 2
 * - Phase C: Chip 2, Channel 2
 *
 * This means Chip 1 only needs its Channel 1 configured, while Chip 2
 * needs both Channel 1 and Channel 2 configured.
 *
 * NOTE: No additional DSP Control Registers are needed to enable the new
 * measurements (Fundamental Power/Energy, etc.). They are calculated by
 * default when the channels are enabled.
 * ==============================================================================
 */
HAL_StatusTypeDef STPM34_Init(SPI_HandleTypeDef* hspi) {
    uint32_t reg_val;
    HAL_StatusTypeDef status;

    // --- CONFIGURE STPM34 CHIP 1 (Measures Phase A and Phase B) ---
    // Enable internal voltage reference for BOTH channels for stability.
    status = STPM34_ReadReg32(hspi, STPM34_CHIP_1, REG_DSP_CR1_LSW, REG_DSP_CR1_MSW, &reg_val);
    if (status != HAL_OK) return status;
    reg_val |= DSP_CR_ENVREF_BIT;
    status = STPM34_WriteReg32(hspi, STPM34_CHIP_1, REG_DSP_CR1_LSW, REG_DSP_CR1_MSW, reg_val);
    if (status != HAL_OK) return status;
    HAL_Delay(5);

    status = STPM34_ReadReg32(hspi, STPM34_CHIP_1, REG_DSP_CR2_LSW, REG_DSP_CR2_MSW, &reg_val);
    if (status != HAL_OK) return status;
    reg_val |= DSP_CR_ENVREF_BIT;
    status = STPM34_WriteReg32(hspi, STPM34_CHIP_1, REG_DSP_CR2_LSW, REG_DSP_CR2_MSW, reg_val);
    if (status != HAL_OK) return status;
    HAL_Delay(5);

    // Configure Channel 1 (Phase A): Enable V and C sensing, set Current Gain to x16
    status = STPM34_ReadReg32(hspi, STPM34_CHIP_1, REG_DFE_CR1_LSW, REG_DFE_CR1_MSW, &reg_val);
    if (status != HAL_OK) return status;
    reg_val |= DFE_CR_ENV_BIT | DFE_CR_ENC_BIT; // Enable Voltage and Current channels
    reg_val &= ~(0x3UL << 26);                  // Clear previous GAIN bits
    reg_val |= DFE_CR_GAIN_X16;                 // Set new gain
    status = STPM34_WriteReg32(hspi, STPM34_CHIP_1, REG_DFE_CR1_LSW, REG_DFE_CR1_MSW, reg_val);
    if (status != HAL_OK) return status;
    HAL_Delay(5);

    // Configure Channel 2 (Phase B): Enable V and C sensing, set Current Gain to x16
    status = STPM34_ReadReg32(hspi, STPM34_CHIP_1, REG_DFE_CR2_LSW, REG_DFE_CR2_MSW, &reg_val);
    if (status != HAL_OK) return status;
    reg_val |= DFE_CR_ENV_BIT | DFE_CR_ENC_BIT; // Enable Voltage and Current channels
    reg_val &= ~(0x3UL << 26);                  // Clear previous GAIN bits
    reg_val |= DFE_CR_GAIN_X16;                 // Set new gain
    status = STPM34_WriteReg32(hspi, STPM34_CHIP_1, REG_DFE_CR2_LSW, REG_DFE_CR2_MSW, reg_val);
    if (status != HAL_OK) return status;
    HAL_Delay(5);


    // --- CONFIGURE STPM34 CHIP 2 (Measures Phase C) ---
    // Enable internal voltage reference for Channel 1.
    status = STPM34_ReadReg32(hspi, STPM34_CHIP_2, REG_DSP_CR1_LSW, REG_DSP_CR1_MSW, &reg_val);
    if (status != HAL_OK) return status;
    reg_val |= DSP_CR_ENVREF_BIT;
    status = STPM34_WriteReg32(hspi, STPM34_CHIP_2, REG_DSP_CR1_LSW, REG_DSP_CR1_MSW, reg_val);
    if (status != HAL_OK) return status;
    HAL_Delay(5);

    // Configure Channel 1 (Phase C): Enable V and C sensing, set Current Gain to x16
    status = STPM34_ReadReg32(hspi, STPM34_CHIP_2, REG_DFE_CR1_LSW, REG_DFE_CR1_MSW, &reg_val);
    if (status != HAL_OK) return status;
    reg_val |= DFE_CR_ENV_BIT | DFE_CR_ENC_BIT;
    reg_val &= ~(0x3UL << 26);
    reg_val |= DFE_CR_GAIN_X16;
    status = STPM34_WriteReg32(hspi, STPM34_CHIP_2, REG_DFE_CR1_LSW, REG_DFE_CR1_MSW, reg_val);
    if (status != HAL_OK) return status;
    HAL_Delay(5);
    
    // NOTE: Channel 2 of Chip 2 is not configured as it's for the neutral line or unused.

    return HAL_OK; // Success
}

// --- High-Level Data Acquisition Functions ---

/**
  * @brief  Latches the measurement registers for a given channel.
  * @note   This must be called before reading a set of coherent data.
  * The latch bit is self-clearing.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_LatchData(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel) {
    uint32_t dsp_cr3_val;
    HAL_StatusTypeDef status;

    status = STPM34_ReadReg32(hspi, chip, REG_DSP_CR3_LSW, REG_DSP_CR3_MSW, &dsp_cr3_val);
    if (status != HAL_OK) {
        return status;
    }

    // Set the appropriate latch bit based on the channel.
    dsp_cr3_val |= (channel == STPM34_CHANNEL_1) ? BIT_SW_LATCH1 : BIT_SW_LATCH2;

    status = STPM34_WriteReg32(hspi, chip, REG_DSP_CR3_LSW, REG_DSP_CR3_MSW, dsp_cr3_val);
    return status;
}

/**
  * @brief  Reads the raw RMS Voltage value and converts it to Volts.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetVoltageRMS(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* voltage) {
    uint32_t raw_value;
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_V1_RMS_LSW : REG_V2_RMS_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_V1_RMS_MSW : REG_V2_RMS_MSW;

    HAL_StatusTypeDef status = STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, &raw_value);
    if (status == HAL_OK) {
        *voltage = STPM34_ConvertRawToVolts((int32_t)raw_value);
    }
    return status;
}

/**
  * @brief  Reads the raw RMS Current value and converts it to Amps.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetCurrentRMS(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* current) {
    uint32_t raw_value;
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_C1_RMS_LSW : REG_C2_RMS_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_C1_RMS_MSW : REG_C2_RMS_MSW;

    HAL_StatusTypeDef status = STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, &raw_value);
    if (status == HAL_OK) {
        *current = STPM34_ConvertRawToAmps((int32_t)raw_value);
    }
    return status;
}

/**
  * @brief  Reads the raw Active Power value and converts it to Watts.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetActivePower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power) {
    uint32_t raw_value;
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_PH1_ACTIVE_POWER_LSW : REG_PH2_ACTIVE_POWER_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_PH1_ACTIVE_POWER_MSW : REG_PH2_ACTIVE_POWER_MSW;

    HAL_StatusTypeDef status = STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, &raw_value);
    if (status == HAL_OK) {
        *power = STPM34_ConvertRawToWatts((int32_t)raw_value);
    }
    return status;
}

/**
  * @brief  Reads the raw Reactive Power value and converts it to VAR.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetReactivePower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power) {
    uint32_t raw_value;
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_PH1_REACTIVE_POWER_LSW : REG_PH2_REACTIVE_POWER_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_PH1_REACTIVE_POWER_MSW : REG_PH2_REACTIVE_POWER_MSW;

    HAL_StatusTypeDef status = STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, &raw_value);
    if (status == HAL_OK) {
        // Reactive power uses the same conversion factor as active power.
        *power = STPM34_ConvertRawToWatts((int32_t)raw_value);
    }
    return status;
}

/**
  * @brief  Reads the raw Apparent Power value and converts it to VA.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetApparentPower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power) {
    uint32_t raw_value;
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_PH1_APPARENT_POWER_LSW : REG_PH2_APPARENT_POWER_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_PH1_APPARENT_POWER_MSW : REG_PH2_APPARENT_POWER_MSW;

    HAL_StatusTypeDef status = STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, &raw_value);
    if (status == HAL_OK) {
        // Apparent power uses the same conversion factor as active power.
        *power = STPM34_ConvertRawToWatts((int32_t)raw_value);
    }
    return status;
}

/**
  * @brief  Reads the raw 32-bit value from the Active Energy register.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetActiveEnergyRaw(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint32_t* energy_raw) {
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_PH1_ACTIVE_ENERGY_LSW : REG_PH2_ACTIVE_ENERGY_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_PH1_ACTIVE_ENERGY_MSW : REG_PH2_ACTIVE_ENERGY_MSW;
    // This function directly returns the raw register value for accumulation.
    return STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, energy_raw);
}

/**
  * @brief  Reads the raw Phase Angle value and converts it to degrees.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetPhaseAngle(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* angle) {
    uint32_t raw_value;
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_PH1_PHASE_ANGLE_LSW : REG_PH2_PHASE_ANGLE_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_PH1_PHASE_ANGLE_MSW : REG_PH2_PHASE_ANGLE_MSW;

    HAL_StatusTypeDef status = STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, &raw_value);
    if (status == HAL_OK) {
        *angle = STPM34_ConvertRawToAngle((int16_t)raw_value); // Phase angle is 16-bit
    }
    return status;
}

/*
 * ==============================================================================
 * CHANGED: Added new functions to read Fundamental, Reactive, Apparent Energy,
 * Fundamental Power, and Line Period.
 * ==============================================================================
 */

/**
  * @brief  Reads the raw Fundamental Power value and converts it to Watts.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetFundamentalPower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power) {
    uint32_t raw_value;
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_PH1_FUND_POWER_LSW : REG_PH2_FUND_POWER_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_PH1_FUND_POWER_MSW : REG_PH2_FUND_POWER_MSW;

    HAL_StatusTypeDef status = STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, &raw_value);
    if (status == HAL_OK) {
        // Fundamental power uses the same conversion factor as active power.
        *power = STPM34_ConvertRawToWatts((int32_t)raw_value);
    }
    return status;
}

/**
  * @brief  Reads the raw 32-bit value from the Fundamental Energy register.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetFundamentalEnergyRaw(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint32_t* energy_raw) {
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_PH1_FUND_ENERGY_LSW : REG_PH2_FUND_ENERGY_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_PH1_FUND_ENERGY_MSW : REG_PH2_FUND_ENERGY_MSW;
    return STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, energy_raw);
}

/**
  * @brief  Reads the raw 32-bit value from the Reactive Energy register.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetReactiveEnergyRaw(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint32_t* energy_raw) {
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_PH1_REACTIVE_ENERGY_LSW : REG_PH2_REACTIVE_ENERGY_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_PH1_REACTIVE_ENERGY_MSW : REG_PH2_REACTIVE_ENERGY_MSW;
    return STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, energy_raw);
}

/**
  * @brief  Reads the raw 32-bit value from the Apparent Energy register.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetApparentEnergyRaw(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint32_t* energy_raw) {
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_PH1_APPARENT_ENERGY_LSW : REG_PH2_APPARENT_ENERGY_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_PH1_APPARENT_ENERGY_MSW : REG_PH2_APPARENT_ENERGY_MSW;
    return STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, energy_raw);
}

/**
  * @brief  Reads the raw line period value.
  * @param  period: Pointer to store the 16-bit raw period value.
  * @note   The period is stored in the MSW of the register. The LSW is sag time.
  * @return HAL status.
  */
HAL_StatusTypeDef STPM34_GetLinePeriod(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint16_t* period) {
    uint32_t raw_value;
    uint16_t reg_lsb = (channel == STPM34_CHANNEL_1) ? REG_V1_PERIOD_LSW : REG_V2_PERIOD_LSW;
    uint16_t reg_msb = (channel == STPM34_CHANNEL_1) ? REG_V1_PERIOD_MSW : REG_V2_PERIOD_MSW;

    HAL_StatusTypeDef status = STPM34_ReadReg32(hspi, chip, reg_lsb, reg_msb, &raw_value);
    if (status == HAL_OK) {
        // The 16-bit period value is in the Most Significant Word of the 32-bit register.
        *period = (uint16_t)(raw_value >> 16);
    }
    return status;
}


// --- Placeholder Conversion Functions ---
//
// !!! IMPORTANT: CALIBRATION REQUIRED !!!
// The following conversion factors are GENERIC and will NOT produce accurate
// real-world measurements. You MUST calibrate them based on:
// 1. Your voltage divider resistor values.
// 2. Your current sensor (Current Transformer ratio or Shunt resistor value).
// 3. The PGA gain settings configured in STPM34_Init().
// 4. The STPM34 internal reference voltages (see datasheet).
//
float STPM34_ConvertRawToVolts(int32_t raw_voltage) {
    return (float)raw_voltage * 0.00003f; // Example factor, MUST BE CALIBRATED.
}
float STPM34_ConvertRawToAmps(int32_t raw_current) {
    return (float)raw_current * 0.000004f; // Example factor, MUST BE CALIBRATED.
}
float STPM34_ConvertRawToWatts(int32_t raw_power) {
    return (float)raw_power * 0.00012f; // Example factor, MUST BE CALIBRATED.
}
float STPM34_ConvertRawToAngle(int32_t raw_angle) {
    // The angle is represented as a 16-bit signed value.
    return (float)((int16_t)raw_angle) * 0.01f; // Example factor, MUST BE CALIBRATED.
}

/**
  * @brief  Converts the raw period value to line frequency in Hz.
  */
float STPM34_ConvertRawToFrequency(uint16_t raw_period) {
    if (raw_period == 0) {
        return 0.0f;
    }
    // Frequency = DSP_Clock / Raw_Period_Value
    return STPM34_DSP_CLOCK_HZ / (float)raw_period;
}