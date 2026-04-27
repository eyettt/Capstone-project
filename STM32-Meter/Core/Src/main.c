/*
 * ==============================================================================
 * File: main.c
 * Description: Definitive firmware for STM32-ESP32 UART communication test.
 * This version is corrected to fix all compiler and linker errors.
 *
 * --- BEHAVIOR ---
 * 1.  Initializes system and peripherals manually for clarity.
 * 2.  On startup, sends "STM32_READY\n".
 * 3.  Every 1 second, sends "TX_TEST\n" and toggles the green LED.
 * 4.  Listens for an exact echo of either message using ReceiveToIdle_IT.
 * 5.  A valid echo flashes the blue LED, indicating success.
 * 6.  If no valid echo is received for 5 seconds, it blinks an SOS pattern.
 * ==============================================================================
 */

#include "main.h"
#include <stdbool.h>
#include <string.h>

/* --- Private Handles --- */
UART_HandleTypeDef huart2;

/* --- Private Buffers and Flags --- */
#define RX_BUF_SIZE 64
uint8_t rx_buffer[RX_BUF_SIZE];
volatile bool valid_response_received = false;

/* --- Private Function Prototypes --- */
void SystemClock_Config(void);
void GPIO_Init_Manual(void);
void UART_Init_Manual(void);
void BlinkSOS(void);
void IndicateSuccess(void);

int main(void)
{
  HAL_Init();
  SystemClock_Config();
  GPIO_Init_Manual();
  UART_Init_Manual();

  uint32_t last_tx_tick = 0;
  uint32_t last_activity_tick = HAL_GetTick();
  const char* ready_msg = "STM32_READY\n";
  const char* test_msg = "TX_TEST\n";

  HAL_GPIO_WritePin(ESP_EN_GPIO_Port, ESP_EN_Pin, GPIO_PIN_SET);
  HAL_Delay(500);

  if(HAL_UARTEx_ReceiveToIdle_IT(&huart2, rx_buffer, RX_BUF_SIZE) != HAL_OK)
  {
      Error_Handler();
  }

  HAL_UART_Transmit(&huart2, (uint8_t*)ready_msg, strlen(ready_msg), 100);
  last_activity_tick = HAL_GetTick();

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
  * @brief  System Clock Configuration.
  */
void SystemClock_Config(void)
{
  RCC_OscInitTypeDef RCC_OscInitStruct = {0};
  RCC_ClkInitTypeDef RCC_ClkInitStruct = {0};
  RCC_OscInitStruct.OscillatorType = RCC_OSCILLATORTYPE_HSI;
  RCC_OscInitStruct.HSIState = RCC_HSI_ON;
  RCC_OscInitStruct.HSICalibrationValue = RCC_HSICALIBRATION_DEFAULT;
  RCC_OscInitStruct.PLL.PLLState = RCC_PLL_NONE;
  if (HAL_RCC_OscConfig(&RCC_OscInitStruct) != HAL_OK) Error_Handler();
  RCC_ClkInitStruct.ClockType = RCC_CLOCKTYPE_HCLK|RCC_CLOCKTYPE_SYSCLK|RCC_CLOCKTYPE_PCLK1|RCC_CLOCKTYPE_PCLK2;
  RCC_ClkInitStruct.SYSCLKSource = RCC_SYSCLKSOURCE_HSI;
  RCC_ClkInitStruct.AHBCLKDivider = RCC_SYSCLK_DIV1;
  RCC_ClkInitStruct.APB1CLKDivider = RCC_HCLK_DIV1;
  RCC_ClkInitStruct.APB2CLKDivider = RCC_HCLK_DIV1;
  if (HAL_RCC_ClockConfig(&RCC_ClkInitStruct, FLASH_LATENCY_0) != HAL_OK) Error_Handler();
}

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
  if (HAL_UART_Init(&huart2) != HAL_OK) Error_Handler();
}

void HAL_UARTEx_RxEventCallback(UART_HandleTypeDef *huart, uint16_t Size)
{
    if (huart->Instance == USART2)
    {
        if ((strncmp((char*)rx_buffer, "STM32_READY\n", Size) == 0) ||
            (strncmp((char*)rx_buffer, "TX_TEST\n", Size) == 0))
        {
            valid_response_received = true;
        }

        if(HAL_UARTEx_ReceiveToIdle_IT(&huart2, rx_buffer, RX_BUF_SIZE) != HAL_OK)
        {
            Error_Handler();
        }
    }
}

void HAL_UART_ErrorCallback(UART_HandleTypeDef *huart)
{
  if (huart->Instance == USART2)
  {
    __HAL_UART_CLEAR_OREFLAG(huart);
    __HAL_UART_CLEAR_NEFLAG(huart);
    __HAL_UART_CLEAR_FEFLAG(huart);

    if(HAL_UARTEx_ReceiveToIdle_IT(&huart2, rx_buffer, RX_BUF_SIZE) != HAL_OK)
    {
        Error_Handler();
    }
  }
}

void IndicateSuccess(void)
{
  HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_SET);
  HAL_Delay(50);
  HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_RESET);
}

void BlinkSOS(void)
{
  // S (...): 3 short blinks
  for(int i=0; i<3; i++) { HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_SET); HAL_Delay(100); HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_RESET); HAL_Delay(100); }
  HAL_Delay(300);
  // O (---): 3 long blinks
  // CORRECTED: Replaced 'i>' with 'i++'
  for(int i=0; i<3; i++) { HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_SET); HAL_Delay(400); HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_RESET); HAL_Delay(100); }
  HAL_Delay(300);
  // S (...): 3 short blinks
  for(int i=0; i<3; i++) { HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_SET); HAL_Delay(100); HAL_GPIO_WritePin(BLUE_LED_GPIO_Port, BLUE_LED_Pin, GPIO_PIN_RESET); HAL_Delay(100); }
}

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
