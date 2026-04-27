#!/usr/bin/env python3
"""
Example Usage Script for 3-Phase Power Anomaly Detection System

This script demonstrates how to use the anomaly detection system with sample data.
It includes data generation, model training, evaluation, and visualization.

Author: Manus AI
Date: 2025-01-08
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import matplotlib.pyplot as plt
from anomaly_detection_system import AnomalyDetectionSystem
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def generate_sample_data(n_samples: int = 10000, anomaly_rate: float = 0.05) -> pd.DataFrame:
    """
    Generate synthetic 3-phase power data for demonstration purposes.
    
    Args:
        n_samples (int): Number of data points to generate
        anomaly_rate (float): Proportion of anomalous data points
        
    Returns:
        pd.DataFrame: Generated power system data
    """
    logger.info(f"Generating {n_samples} samples with {anomaly_rate*100}% anomalies")
    
    # Generate timestamps
    start_time = datetime.now() - timedelta(hours=n_samples/60)  # Assuming 1-minute intervals
    timestamps = [start_time + timedelta(minutes=i) for i in range(n_samples)]
    
    # Normal operating conditions
    nominal_voltage = 230.0  # Volts
    nominal_frequency = 50.0  # Hz
    
    # Generate normal data
    np.random.seed(42)
    
    # Voltage data with small variations
    voltage_L1 = np.random.normal(nominal_voltage, 5, n_samples)
    voltage_L2 = np.random.normal(nominal_voltage, 5, n_samples)
    voltage_L3 = np.random.normal(nominal_voltage, 5, n_samples)
    
    # Current data (proportional to voltage with some noise)
    current_L1 = voltage_L1 / 230 * 10 + np.random.normal(0, 0.5, n_samples)
    current_L2 = voltage_L2 / 230 * 10 + np.random.normal(0, 0.5, n_samples)
    current_L3 = voltage_L3 / 230 * 10 + np.random.normal(0, 0.5, n_samples)
    
    # Phase angles (ideally 120 degrees apart)
    phase_angle_L1_L2 = np.random.normal(120, 2, n_samples)
    phase_angle_L2_L3 = np.random.normal(120, 2, n_samples)
    
    # Frequency with small variations
    frequency = np.random.normal(nominal_frequency, 0.1, n_samples)
    
    # Introduce anomalies
    n_anomalies = int(n_samples * anomaly_rate)
    anomaly_indices = np.random.choice(n_samples, n_anomalies, replace=False)
    
    # Create anomaly labels
    labels = np.zeros(n_samples)
    labels[anomaly_indices] = 1
    
    # Inject different types of anomalies
    for i, idx in enumerate(anomaly_indices):
        anomaly_type = i % 4  # Cycle through different anomaly types
        
        if anomaly_type == 0:  # Voltage sag
            voltage_L1[idx] *= 0.7
            voltage_L2[idx] *= 0.7
            voltage_L3[idx] *= 0.7
        elif anomaly_type == 1:  # Voltage swell
            voltage_L1[idx] *= 1.3
            voltage_L2[idx] *= 1.3
            voltage_L3[idx] *= 1.3
        elif anomaly_type == 2:  # Phase imbalance
            voltage_L1[idx] *= 1.2
            voltage_L2[idx] *= 0.8
            current_L1[idx] *= 1.2
            current_L2[idx] *= 0.8
        elif anomaly_type == 3:  # Frequency deviation
            frequency[idx] += np.random.choice([-2, 2])
    
    # Create DataFrame
    data = pd.DataFrame({
        'timestamp': timestamps,
        'voltage_L1': voltage_L1,
        'voltage_L2': voltage_L2,
        'voltage_L3': voltage_L3,
        'current_L1': current_L1,
        'current_L2': current_L2,
        'current_L3': current_L3,
        'phase_angle_L1_L2': phase_angle_L1_L2,
        'phase_angle_L2_L3': phase_angle_L2_L3,
        'frequency': frequency,
        'anomaly_label': labels
    })
    
    data.set_index('timestamp', inplace=True)
    logger.info(f"Sample data generated successfully. Shape: {data.shape}")
    return data

def main():
    """
    Main function demonstrating the complete workflow
    """
    logger.info("Starting 3-Phase Power Anomaly Detection Example")
    
    # Generate sample data
    data = generate_sample_data(n_samples=5000, anomaly_rate=0.05)
    
    # Save sample data for reference
    data.to_csv('sample_power_data.csv')
    logger.info("Sample data saved to 'sample_power_data.csv'")
    
    # Initialize the anomaly detection system
    config = {
        'window_size': 16,
        'stride': 1,
        'test_size': 0.2,
        'val_size': 0.2,
        'anomaly_threshold': 0.95,
        'random_state': 42
    }
    
    system = AnomalyDetectionSystem(config)
    
    # Preprocess the data
    logger.info("Preprocessing data...")
    data_clean = system.handle_missing_data(data.drop('anomaly_label', axis=1))
    data_enhanced = system.engineer_features(data_clean)
    data_normalized, scaler = system.normalize_data(data_enhanced)
    
    # Split the data
    true_labels = data['anomaly_label'].iloc[len(data) - len(data_normalized):].values
    splits = system.split_data(data_normalized, true_labels)
    
    # Train models
    logger.info("Training models...")
    
    # Train Isolation Forest (unsupervised)
    system.train_isolation_forest(splits['train_data'])
    
    # Train Random Forest (supervised)
    system.train_random_forest(splits['train_data'], splits['train_labels'])
    
    # Train XGBoost with hyperparameter tuning
    system.tune_hyperparameters('xgboost', 
                               splits['train_data'], splits['train_labels'],
                               splits['val_data'], splits['val_labels'])
    
    # Evaluate models
    logger.info("Evaluating models...")
    evaluation_results = []
    
    # Evaluate Isolation Forest
    if_predictions = system.detect_anomalies_threshold(splits['test_data'], 'isolation_forest')
    if_metrics = system.evaluate_model(splits['test_labels'], if_predictions, 'isolation_forest')
    evaluation_results.append(if_metrics)
    
    # Evaluate Random Forest
    rf_predictions = system.detect_anomalies_classification(splits['test_data'], 'random_forest')
    rf_metrics = system.evaluate_model(splits['test_labels'], rf_predictions, 'random_forest')
    evaluation_results.append(rf_metrics)
    
    # Evaluate XGBoost
    xgb_predictions = system.detect_anomalies_classification(splits['test_data'], 'xgboost')
    xgb_metrics = system.evaluate_model(splits['test_labels'], xgb_predictions, 'xgboost')
    evaluation_results.append(xgb_metrics)
    
    # Print results
    logger.info("Model Performance Results:")
    for result in evaluation_results:
        print(f"\n{result['model_name'].upper()} Results:")
        print(f"  Precision: {result['precision']:.4f}")
        print(f"  Recall: {result['recall']:.4f}")
        print(f"  F1-Score: {result['f1_score']:.4f}")
        print(f"  AUC-ROC: {result['auc_roc']:.4f if result['auc_roc'] else 'N/A'}")
    
    # Generate visualizations
    logger.info("Creating visualizations...")
    
    # Time series plot with anomalies
    fig1 = system.plot_time_series_with_anomalies(
        splits['test_data'].iloc[:500],  # Plot first 500 points for clarity
        if_predictions[:500],
        save_path='time_series_anomalies.html'
    )
    
    # Confusion matrices
    for result in evaluation_results:
        model_name = result['model_name']
        if model_name == 'isolation_forest':
            predictions = if_predictions
        elif model_name == 'random_forest':
            predictions = rf_predictions
        else:
            predictions = xgb_predictions
            
        fig = system.plot_confusion_matrix(
            splits['test_labels'], predictions, model_name,
            save_path=f'confusion_matrix_{model_name}.html'
        )
    
    # Generate comprehensive report
    logger.info("Generating report...")
    report = system.generate_report(evaluation_results, save_path='anomaly_detection_report.md')
    
    # Save models
    logger.info("Saving trained models...")
    system.save_models('trained_models/')
    
    # Demonstrate single prediction
    logger.info("Demonstrating single prediction...")
    sample_point = {
        'timestamp': '2025-01-08 12:00:00',
        'voltage_L1': 220.0,
        'voltage_L2': 225.0,
        'voltage_L3': 230.0,
        'current_L1': 9.5,
        'current_L2': 10.0,
        'current_L3': 10.2,
        'phase_angle_L1_L2': 118.0,
        'phase_angle_L2_L3': 122.0,
        'frequency': 50.1
    }
    
    prediction_result = system.predict_single(sample_point)
    print(f"\nSingle Prediction Result:")
    print(f"  Timestamp: {prediction_result['timestamp']}")
    print(f"  Anomaly Detected: {prediction_result['anomaly_detected']}")
    print(f"  Model Predictions: {prediction_result['predictions']}")
    
    logger.info("Example completed successfully!")
    print(f"\nFiles generated:")
    print(f"  - sample_power_data.csv")
    print(f"  - time_series_anomalies.html")
    print(f"  - confusion_matrix_*.html")
    print(f"  - anomaly_detection_report.md")
    print(f"  - trained_models/ directory")

if __name__ == "__main__":
    main()

