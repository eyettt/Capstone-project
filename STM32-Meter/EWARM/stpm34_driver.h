// PASTE THIS ENTIRE BLOCK INTO YOUR stpm34_driver.h FILE

#ifndef STPM34_DRIVER_H
THIS_IS_A_DELIBERATE_ERROR;
#define STPM34_DRIVER_H

#include "stm32g4xx_hal.h" // Primary HAL include

// --- STPM34 SPI Configuration ---
#define STPM34_SPI_INSTANCE      SPI2
#define STPM34_SPI_TIMEOUT       100

// These MUST match the actual hardware wiring and GPIO setup in main.c
// Make sure your main.c defines SCS1_Pin and SCS2_Pin map to these.
#define STPM34_1_CS_PORT         GPIOB
#define STPM34_1_CS_PIN          GPIO_PIN_12 // PB12
#define STPM34_2_CS_PORT         GPIOA
#define STPM34_2_CS_PIN          GPIO_PIN_15 // PA15

// --- STPM34 Control Registers (Addresses for LSW) ---
#define REG_DSP_CR1_LSW              0x00 // DSP Control Register 1
#define REG_DSP_CR1_MSW              0x01
#define REG_DSP_CR2_LSW              0x02 // DSP Control Register 2
#define REG_DSP_CR2_MSW              0x03
#define REG_DSP_CR3_LSW              0x04 // DSP Control Register 3
#define REG_DSP_CR3_MSW              0x05

// Bits in DSP_CR3 for Latching
#define BIT_SW_LATCH1               (1UL << 21) // Primary channel measurement register latch
#define BIT_SW_LATCH2               (1UL << 22) // Secondary channel measurement register latch
#define BIT_SW_AUTO_LATCH           (1UL << 23) // Automatic measurement register latch at 7.8125 kHz

// --- STPM34 DFE (Digital Front End) Registers and Bits ---
// DFE Control Register Addresses
#define REG_DFE_CR1_LSW              0x18 // Digital Front End Control Register 1
#define REG_DFE_CR1_MSW              0x19
#define REG_DFE_CR2_LSW              0x1A // Digital Front End Control Register 2
#define REG_DFE_CR2_MSW              0x1B

// Bitmasks for DSP_CR1 and DSP_CR2 Registers
#define DSP_CR_ENVREF_BIT           (1UL << 5)  // Enable internal voltage reference

// Bitmasks for DFE_CR1 and DFE_CR2 Registers
#define DFE_CR_ENV_BIT              (1UL << 0)  // Enable bit for a voltage channel (enV1 or enV2)
#define DFE_CR_ENC_BIT              (1UL << 16) // Enable bit for a current channel (enC1 or enC2)

// Bitmasks for GAIN selection (Bits 27:26) in DFE_CR1 and DFE_CR2
// Using HEX instead of '0b' for better compiler compatibility
#define DFE_CR_GAIN_X2              (0x0UL << 26) // Sets GAIN to x2 (binary 00)
#define DFE_CR_GAIN_X4              (0x1UL << 26) // Sets GAIN to x4 (binary 01)
#define DFE_CR_GAIN_X8              (0x2UL << 26) // Sets GAIN to x8 (binary 10)
#define DFE_CR_GAIN_X16             (0x3UL << 26) // Sets GAIN to x16 (binary 11)

// --- STPM34 Data Registers (Addresses for LSW, MSW is typically LSW_Addr + 1) ---
// Channel 1 (Primary) Data Registers
#define REG_V1_RMS_LSW              0x30 // DSP REG2 (V1 effective voltage)
#define REG_V1_RMS_MSW              0x31
#define REG_C1_RMS_LSW              0x32 // DSP REG3 (C1 effective current)
#define REG_C1_RMS_MSW              0x33
#define REG_PH1_ACTIVE_POWER_LSW    0x5C // PH1 Active Power
#define REG_PH1_ACTIVE_POWER_MSW    0x5D
#define REG_PH1_REACTIVE_POWER_LSW  0x60 // PH1 Reactive Power
#define REG_PH1_REACTIVE_POWER_MSW  0x61
#define REG_PH1_APPARENT_POWER_LSW  0x62 // PH1 Apparent RMS Power
#define REG_PH1_APPARENT_POWER_MSW  0x63
#define REG_PH1_ACTIVE_ENERGY_LSW   0x54 // PH1 Active Energy
#define REG_PH1_ACTIVE_ENERGY_MSW   0x55
#define REG_PH1_PHASE_ANGLE_LSW     0x4E // Phase Angle V1C1
#define REG_PH1_PHASE_ANGLE_MSW     0x4F

// Channel 2 (Secondary) Data Registers
#define REG_V2_RMS_LSW              0x34 // DSP REG4 (V2 effective voltage)
#define REG_V2_RMS_MSW              0x35
#define REG_C2_RMS_LSW              0x36 // DSP REG5 (C2 effective current)
#define REG_C2_RMS_MSW              0x37
#define REG_PH2_ACTIVE_POWER_LSW    0x74 // PH2 Active Power
#define REG_PH2_ACTIVE_POWER_MSW    0x75
#define REG_PH2_REACTIVE_POWER_LSW  0x78 // PH2 Reactive Power
#define REG_PH2_REACTIVE_POWER_MSW  0x79
#define REG_PH2_APPARENT_POWER_LSW  0x7A // PH2 Apparent RMS Power
#define REG_PH2_APPARENT_POWER_MSW  0x7B
#define REG_PH2_ACTIVE_ENERGY_LSW   0x6C // PH2 Active Energy
#define REG_PH2_ACTIVE_ENERGY_MSW   0x6D
#define REG_PH2_PHASE_ANGLE_LSW     0x52 // Phase Angle V2C2
#define REG_PH2_PHASE_ANGLE_MSW     0x53

// --- Data Structures ---
typedef struct {
    float voltage;
    float current;
    float active_power;
    float reactive_power;
    float apparent_power;
    float phase_angle;
    uint32_t active_energy_raw; // Raw accumulated value from STPM34 register
} STPM34_ChannelData_t;

typedef enum {
    STPM34_CHIP_1 = 0,
    STPM34_CHIP_2
} STPM34_ChipSelect_t;

typedef enum {
    STPM34_CHANNEL_1 = 0, // Primary Channel on STPM34
    STPM34_CHANNEL_2      // Secondary Channel on STPM34
} STPM34_Channel_t;

// --- Function Prototypes ---
void STPM34_Init(SPI_HandleTypeDef* hspi);
HAL_StatusTypeDef STPM34_ReadReg16(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, uint16_t reg_addr, uint16_t* data);
HAL_StatusTypeDef STPM34_WriteReg16(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, uint16_t reg_addr, uint16_t data);
HAL_StatusTypeDef STPM34_ReadReg32(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, uint16_t reg_addr_lsb, uint16_t reg_addr_msw, uint32_t* value);
HAL_StatusTypeDef STPM34_WriteReg32(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, uint16_t reg_addr_lsb, uint16_t reg_addr_msb, uint32_t value);
HAL_StatusTypeDef STPM34_LatchData(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel);
HAL_StatusTypeDef STPM34_GetVoltageRMS(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* voltage);
HAL_StatusTypeDef STPM34_GetCurrentRMS(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* current);
HAL_StatusTypeDef STPM34_GetActivePower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power);
HAL_StatusTypeDef STPM34_GetReactivePower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power);
HAL_StatusTypeDef STPM34_GetApparentPower(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* power);
HAL_StatusTypeDef STPM34_GetActiveEnergyRaw(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, uint32_t* energy_raw);
HAL_StatusTypeDef STPM34_GetPhaseAngle(SPI_HandleTypeDef* hspi, STPM34_ChipSelect_t chip, STPM34_Channel_t channel, float* angle);

// Helper for data conversion (STPM34 specific - these are placeholders)
// YOU MUST DEFINE THESE CONVERSION FACTORS ACCORDING TO YOUR HARDWARE AND STPM34 CONFIGURATION
float STPM34_ConvertRawToVolts(int32_t raw_voltage);
float STPM34_ConvertRawToAmps(int32_t raw_current);
float STPM34_ConvertRawToWatts(int32_t raw_power);
float STPM34_ConvertRawToAngle(int32_t raw_angle);

#endif // STPM34_DRIVER_H