/*
 * ==============================================================================
 * File: main.c
 * Author: Your Name
 * Date: June 28, 2025
 * Description: Definitive firmware for STM32-ESP32 UART communication.
 * This version is cleaned up for clarity and robustness.
 *
 * --- BEHAVIOR ---
 * 1.  Manually configures the system clock to a stable 16MHz from the HSI.
 * 2.  Manually initializes all necessary GPIOs (LEDs, ESP_EN).
 * 3.  Manually initializes USART2, which calls the required MSP init functions.
 * 4.  On startup, sends "STM32_READY\n" to the ESP32.
 * 5.  Every 1 second, it sends "TX_TEST\n" and toggles the green LED.
 * 6.  Listens for an echo of either "STM32_READY\n" or "TX_TEST\n".
 * 7.  A valid echo flashes the blue LED, indicating success.
 * 8.  If no valid echo is received for 5 seconds, it blinks an SOS pattern.
 * ==============================================================================
 */

#include "main.h"
#include <stdbool.h> // Required for bool, true, false
#include <string.h>  // Required for strlen, strncmp

/* --- Private Handles --- */
UART_HandleTypeDef huart2;

/* --- Private Buffers and Flags --- */
#define RX_BUF_SIZE 64
uint8_t rx_buffer[RX_BUF_SIZE];
volatile bool valid_response_received = false; // Set to true in ISR

/* --- Private Function Prototypes --- */
void SystemClock_Config_Manual(void);
void GPIO_Init_Manual(void);
void UART_Init_Manual(void);
void BlinkSOS(void);
void IndicateSuccess(void);

/**
  * @brief  The application entry point.
  * @retval int
  */
int main(void)
{
  /* --- 1. System and HAL Initialization --- */
  HAL_Init();
  SystemClock_Config_Manual();

  /* --- 2. Peripheral Initialization --- */
  GPIO_Init_Manual();
  UART_Init_Manual();

  /* --- 3. Application Setup --- */
  uint32_t last_tx_tick = 0;
  uint32_t last_activity_tick = HAL_GetTick();
  const char* ready_msg = "STM32_READY\n";
  const char* test_msg = "TX_TEST\n";

  HAL_GPIO_WritePin(ESP_EN_GPIO_Port, ESP_EN_Pin, GPIO_PIN_SET);
  HAL_Delay(500);

  // **MODIFIED:** Use ReceiveToIdle_IT for robust variable-length message reception.
  // This function listens until the line goes idle.
  if(HAL_UARTEx_ReceiveToIdle_IT(&huart2, rx_buffer, RX_BUF_SIZE) != HAL_OK)
  {
      Error_Handler();
  }

  HAL_UART_Transmit(&huart2, (uint8_t*)ready_msg, strlen(ready_msg), 100);
  last_activity_tick = HAL_GetTick();


  /* --- 4. Main Application Loop --- */
  while (1)
  {
    if (valid_response_received)
    {
      IndicateSuccess();
      last_activity_tick = HAL_GetTick();
      valid_response_received = false;
    }

    if (HAL_GetTick() - last_tx_tick >= 1000)
    {
      last_tx_tick = HAL_GetTick();
      HAL_GPIO_TogglePin(GREEN_LED_GPIO_Port, GREEN_LED_Pin);
      HAL_UART_Transmit(&huart2, (uint8_t*)test_msg, strlen(test_msg), 100);
    }

    if (HAL_GetTick() - last_activity_tick > 5000)
    {
      BlinkSOS();
      last_activity_tick = HAL_GetTick();
    }
  }
}

/**
  * @brief  Manually configures the System Clock to 16MHz HSI.
  */
void SystemClock_Config_Manual(void)
{
  RCC_OscInitTypeDef RCC_OscInitStruct = {0};
  RCC_ClkInitTypeDef RCC_ClkInitStruct = {0};

  RCC_OscInitStruct.OscillatorType = RCC_OSCILLATORTYPE_HSI;
  RCC_OscInitStruct.HSIState = RCC_HSI_ON;
  RCC_OscInitStruct.HSICalibrationValue = RCC_HSICALIBRATION_DEFAULT;
  RCC_OscInitStruct.PLL.PLLState = RCC_PLL_NONE;
  if (HAL_RCC_OscConfig(&RCC_OscInitStruct) != HAL_OK)
  {
    Error_Handler();
  }

  RCC_ClkInitStruct.ClockType = RCC_CLOCKTYPE_HCLK|RCC_CLOCKTYPE_SYSCLK
                              |RCC_CLOCKTYPE_PCLK1|RCC_CLOCKTYPE_PCLK2;
  RCC_ClkInitStruct.SYSCLKSource = RCC_SYSCLKSOURCE_HSI;
  RCC_ClkInitStruct.AHBCLKDivider = RCC_SYSCLK_DIV1;
  RCC_ClkInitStruct.APB1CLKDivider = RCC_HCLK_DIV1;
  RCC_ClkInitStruct.APB2CLKDivider = RCC_HCLK_DIV1;

  if (HAL_RCC_ClockConfig(&RCC_ClkInitStruct, FLASH_LATENCY_0) != HAL_OK)
  {
    Error_Handler();
  }
}

/**
  * @brief  Manually initializes all required GPIO pins.
  */
void GPIO_Init_Manual(void)
{
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  __HAL_RCC_GPIOA_CLK_ENABLE();
  __HAL_RCC_GPIOB_CLK_ENABLE();
  
  GPIO_InitStruct.Pin = GREEN_LED_Pin | BLUE_LED_Pin;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
  HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);
  
  GPIO_InitStruct.Pin = ESP_EN_Pin;
  HAL_GPIO_Init(ESP_EN_GPIO_Port, &GPIO_InitStruct);
  
  HAL_GPIO_WritePin(GPIOB, GREEN_LED_Pin | BLUE_LED_Pin, GPIO_PIN_RESET);
  HAL_GPIO_WritePin(ESP_EN_GPIO_Port, ESP_EN_Pin, GPIO_PIN_RESET);
}

/**
  * @brief  Manually initializes USART2 using the HAL.
  */
void UART_Init_Manual(void)
{
  huart2.Instance = USART2;
  huart2.Init.BaudRate = 115200;
  huart2.Init.WordLength = UART_WORDLENGTH_8B;
  huart2.Init.StopBits = UART_STOPBITS_1;
  huart2.Init.Parity = UART_PARITY_NONE;
  huart2.Init.Mode = UART_MODE_TX_RX;
  huart2.Init.HwFlowCtl = UART_HWCONTROL_NONE;
  huart2.Init.OverSampling = UART_OVERSAMPLING_16;
  huart2.Init.OneBitSampling = UART_ONE_BIT_SAMPLE_DISABLE;
  huart2.AdvancedInit.AdvFeatureInit = UART_ADVFEATURE_NO_INIT;

  if (HAL_UART_Init(&huart2) != HAL_OK)
  {
    Error_Handler();
  }
}

/**
  * @brief  UART Rx Event Callback, called when the line goes idle after receiving data.
  * @param  huart UART handle.
  * @param  Size  Number of data bytes received.
  */
void HAL_UARTEx_RxEventCallback(UART_HandleTypeDef *huart, uint16_t Size)
{
    if (huart->Instance == USART2)
    {
        // Compare the received data of length 'Size' with expected messages
        if ((strncmp((char*)rx_buffer, "STM32_READY\n", Size) == 0) ||
            (strncmp((char*)rx_buffer, "TX_TEST\n", Size) == 0))
        {
            valid_response_received = true;
        }

        // Clear the buffer to prevent old data from corrupting the next read
        memset(rx_buffer, 0, RX_BUF_SIZE);

        // Re-arm the reception for the next message
        if(HAL_UARTEx_ReceiveToIdle_IT(&huart2, rx_buffer, RX_BUF_SIZE) != HAL_OK)
        {
            Error_Handler();
        }
    }
}


/**
  * @brief  UART Error Callback.
  */
void HAL_UART_ErrorCallback(UART_HandleTypeDef *huart)
{
  if (huart->Instance == USART2)
  {
    // Upon error, re-arm the reception.
    memset(rx_buffer, 0, RX_BUF_SIZE);
    if(HAL_UARTEx_ReceiveToIdle_IT(&huart2, rx_buffer, RX_BUF_SIZE) != HAL_OK)
    {
        Error_Handler();
    }
  }
}

/**
  * @brief  Flashes the blue LED to indicate a successful echo was received.
  */
void IndicateSuccess(void)
{
  HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_SET);
  HAL_Delay(50);
  HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_RESET);
}

/**
  * @brief  Blinks an SOS pattern on the blue LED to indicate a timeout.
  */
void BlinkSOS(void)
{
  // S (...): 3 short blinks
  for(int i=0; i<3; i++) { HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_SET); HAL_Delay(100); HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_RESET); HAL_Delay(100); }
  HAL_Delay(300);
  // O (---): 3 long blinks
  for(int i=0; i<3; i++) { HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_SET); HAL_Delay(400); HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_RESET); HAL_Delay(100); }
  HAL_Delay(300);
  // S (...): 3 short blinks
  for(int i=0; i<3; i++) { HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_SET); HAL_Delay(100); HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_RESET); HAL_Delay(100); }
}

/**
  * @brief  This function is executed in case of error occurrence.
  */
void Error_Handler(void)
{
  __disable_irq();
  while (1)
  {
    HAL_GPIO_TogglePin(GREEN_LED_GPIO_Port, GREEN_LED_Pin);
    HAL_GPIO_TogglePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin);
    HAL_Delay(100);
  }
}
