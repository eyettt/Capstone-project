/* USER CODE BEGIN Header */
/**
  ******************************************************************************
  * @file         stm32g4xx_hal_msp.c
  * @brief        This file provides code for the MSP Initialization
  * and de-Initialization codes.
  ******************************************************************************
  * @attention
  *
  * Copyright (c) 2025 STMicroelectronics.
  * All rights reserved.
  *
  * This software is licensed under terms that can be found in the LICENSE file
  * in the root directory of this software component.
  * If no LICENSE file comes with this software, it is provided AS-IS.
  *
  ******************************************************************************
  */
/* USER CODE END Header */

/* Includes ------------------------------------------------------------------*/
#include "main.h"

/**
  * Initializes the Global MSP.
  */
void HAL_MspInit(void)
{
  /* USER CODE BEGIN MspInit 0 */

  /* USER CODE END MspInit 0 */

  __HAL_RCC_SYSCFG_CLK_ENABLE();
  __HAL_RCC_PWR_CLK_ENABLE();

  /* System interrupt init*/

  /** Disable the internal Pull-Up in Dead Battery pins of UCPD peripheral
  */
  HAL_PWREx_DisableUCPDDeadBattery();

  /* USER CODE BEGIN MspInit 1 */

  /* USER CODE END MspInit 1 */
}

/**
* @brief UART MSP Initialization.
* This function configures the hardware resources needed for the UART:
* - Peripheral's clock enable
* - GPIO Configuration for TX and RX pins
* - NVIC configuration for the UART interrupt
* @param huart: UART handle pointer
* @retval None
*/
void HAL_UART_MspInit(UART_HandleTypeDef* huart)
{
  GPIO_InitTypeDef GPIO_InitStruct = {0};
  RCC_PeriphCLKInitTypeDef PeriphClkInit = {0};

  if(huart->Instance==USART2)
  {
    /* --- Step 1: Configure the Peripheral Clock Source (DIAGNOSTIC CHANGE) --- */
    // As a diagnostic step, we are changing the clock source from the peripheral
    // bus (PCLK1) to the HSI oscillator directly. This ensures the UART's timing
    // is independent of the bus configuration. Both are 16MHz, so the baud rate
    // calculation remains correct.
    PeriphClkInit.PeriphClockSelection = RCC_PERIPHCLK_USART2;
    PeriphClkInit.Usart2ClockSelection = RCC_USART2CLKSOURCE_HSI; // Use HSI directly
    if (HAL_RCCEx_PeriphCLKConfig(&PeriphClkInit) != HAL_OK)
    {
      Error_Handler();
    }

    /* --- Step 2: Enable RCC Clocks (CRITICAL!) --- */
    // The clock for the UART peripheral itself must be enabled.
    __HAL_RCC_USART2_CLK_ENABLE();

    // The clock for the GPIO port (GPIOA) where the TX/RX pins reside must be enabled.
    __HAL_RCC_GPIOA_CLK_ENABLE();

    /* --- Step 3: Configure GPIO Pins for Alternate Function --- */
    /**USART2 GPIO Configuration
    PA2 ------> USART2_TX
    PA3 ------> USART2_RX
    */
    // Configure both PA2 and PA3 pins.
    GPIO_InitStruct.Pin = GPIO_PIN_2|GPIO_PIN_3;
    GPIO_InitStruct.Mode = GPIO_MODE_AF_PP; // Alternate Function Push-Pull
    GPIO_InitStruct.Pull = GPIO_NOPULL;
    GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
    GPIO_InitStruct.Alternate = GPIO_AF7_USART2; // This value maps the pins to USART2
    HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);

    /* --- Step 4: Configure the NVIC for UART Interrupts (CRITICAL!) --- */
    // This enables the interrupt in the processor, allowing the USART2_IRQHandler
    // to be called when data arrives.
    HAL_NVIC_SetPriority(USART2_IRQn, 0, 0);
    HAL_NVIC_EnableIRQ(USART2_IRQn);
  }
}

/**
* @brief UART MSP De-Initialization.
* This function frees the hardware resources used by the UART.
* @param huart: UART handle pointer
* @retval None
*/
void HAL_UART_MspDeInit(UART_HandleTypeDef* huart)
{
  if(huart->Instance==USART2)
  {
    /* --- Step 1: Disable the Peripheral Clock --- */
    __HAL_RCC_USART2_CLK_DISABLE();

    /* --- Step 2: De-initialize the GPIO Pins --- */
    HAL_GPIO_DeInit(GPIOA, GPIO_PIN_2|GPIO_PIN_3);

    /* --- Step 3: Disable the NVIC Interrupt --- */
    HAL_NVIC_DisableIRQ(USART2_IRQn);
  }
}
