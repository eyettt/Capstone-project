#!/usr/bin/env python3
"""
Unit Tests for 3-Phase Power Anomaly Detection System

This module contains comprehensive unit tests for all components of the anomaly detection system.

Author: Manus AI
Date: 2025-01-08
"""

import unittest
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import tempfile
import os
import sys
from unittest.mock import patch, MagicMock

# Add the current directory to the path to import the main module
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from anomaly_detection_system import AnomalyDetectionSystem, PowerDataSchema

class TestAnomalyDetectionSystem(unittest.TestCase):
    """Test cases for the AnomalyDetectionSystem class"""
    
    def setUp(self):
        """Set up test fixtures before each test method"""
        self.system = AnomalyDetectionSystem()
        self.sample_data = self._create_sample_data()
        
    def _create_sample_data(self, n_samples=100):
        """Create sample data for testing"""
        timestamps = [datetime.now() + timedelta(minutes=i) for i in range(n_samples)]
        
        data = pd.DataFrame({
            'timestamp': timestamps,
            'voltage_L1': np.random.normal(230, 5, n_samples),
            'voltage_L2': np.random.normal(230, 5, n_samples),
            'voltage_L3': np.random.normal(230, 5, n_samples),
            'current_L1': np.random.normal(10, 1, n_samples),
            'current_L2': np.random.normal(10, 1, n_samples),
            'current_L3': np.random.normal(10, 1, n_samples),
            'phase_angle_L1_L2': np.random.normal(120, 2, n_samples),
            'phase_angle_L2_L3': np.random.normal(120, 2, n_samples),
            'frequency': np.random.normal(50, 0.1, n_samples)
        })
        
        data.set_index('timestamp', inplace=True)
        return data
    
    def test_initialization(self):
        """Test system initialization"""
        self.assertIsInstance(self.system, AnomalyDetectionSystem)
        self.assertIsInstance(self.system.config, dict)
        self.assertEqual(self.system.config['window_size'], 32)
        self.assertEqual(self.system.config['random_state'], 42)
        
    def test_custom_config(self):
        """Test initialization with custom configuration"""
        custom_config = {'window_size': 16, 'test_size': 0.2}
        system = AnomalyDetectionSystem(custom_config)
        self.assertEqual(system.config['window_size'], 16)
        self.assertEqual(system.config['test_size'], 0.2)
        
    def test_load_data_csv(self):
        """Test loading data from CSV file"""
        # Create temporary CSV file
        with tempfile.NamedTemporaryFile(mode='w', suffix='.csv', delete=False) as f:
            self.sample_data.to_csv(f.name)
            temp_file = f.name
        
        try:
            loaded_data = self.system.load_data(temp_file, 'csv')
            self.assertIsInstance(loaded_data, pd.DataFrame)
            self.assertEqual(len(loaded_data), len(self.sample_data))
            self.assertTrue(isinstance(loaded_data.index, pd.DatetimeIndex))
        finally:
            os.unlink(temp_file)
    
    def test_handle_missing_data_interpolate(self):
        """Test missing data handling with interpolation"""
        # Introduce missing values
        data_with_missing = self.sample_data.copy()
        data_with_missing.iloc[10:15, 0] = np.nan
        data_with_missing.iloc[50:55, 2] = np.nan
        
        cleaned_data = self.system.handle_missing_data(data_with_missing, method='interpolate')
        self.assertFalse(cleaned_data.isnull().any().any())
        self.assertEqual(len(cleaned_data), len(data_with_missing))
    
    def test_handle_missing_data_drop(self):
        """Test missing data handling with dropping"""
        # Introduce missing values
        data_with_missing = self.sample_data.copy()
        data_with_missing.iloc[10, 0] = np.nan
        data_with_missing.iloc[50, 2] = np.nan
        
        cleaned_data = self.system.handle_missing_data(data_with_missing, method='drop')
        self.assertFalse(cleaned_data.isnull().any().any())
        self.assertLess(len(cleaned_data), len(data_with_missing))
    
    def test_engineer_features(self):
        """Test feature engineering"""
        enhanced_data = self.system.engineer_features(self.sample_data)
        
        # Check that new features are created
        expected_features = [
            'voltage_imbalance_L1', 'voltage_imbalance_L2', 'voltage_imbalance_L3',
            'current_imbalance_L1', 'current_imbalance_L2', 'current_imbalance_L3',
            'active_power_L1', 'active_power_L2', 'active_power_L3',
            'reactive_power_L1', 'reactive_power_L2', 'reactive_power_L3',
            'phase_symmetry', 'frequency_deviation'
        ]
        
        for feature in expected_features:
            self.assertIn(feature, enhanced_data.columns)
        
        # Check that rolling features are created
        rolling_features = [col for col in enhanced_data.columns if 'rolling' in col]
        self.assertGreater(len(rolling_features), 0)
        
        # Check data types
        self.assertTrue(enhanced_data.select_dtypes(include=[np.number]).shape[1] > 0)
    
    def test_normalize_data_standard(self):
        """Test data normalization with StandardScaler"""
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, scaler = self.system.normalize_data(enhanced_data, method='standard')
        
        self.assertIsInstance(normalized_data, pd.DataFrame)
        self.assertIsNotNone(scaler)
        self.assertIn('standard', self.system.scalers)
        
        # Check that numeric columns are normalized (mean ≈ 0, std ≈ 1)
        numeric_cols = normalized_data.select_dtypes(include=[np.number]).columns
        for col in numeric_cols:
            self.assertAlmostEqual(normalized_data[col].mean(), 0, places=1)
            self.assertAlmostEqual(normalized_data[col].std(), 1, places=1)
    
    def test_normalize_data_minmax(self):
        """Test data normalization with MinMaxScaler"""
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, scaler = self.system.normalize_data(enhanced_data, method='minmax')
        
        self.assertIsInstance(normalized_data, pd.DataFrame)
        self.assertIsNotNone(scaler)
        self.assertIn('minmax', self.system.scalers)
        
        # Check that numeric columns are normalized (range [0, 1])
        numeric_cols = normalized_data.select_dtypes(include=[np.number]).columns
        for col in numeric_cols:
            self.assertGreaterEqual(normalized_data[col].min(), 0)
            self.assertLessEqual(normalized_data[col].max(), 1)
    
    def test_create_sliding_windows(self):
        """Test sliding window creation"""
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, _ = self.system.normalize_data(enhanced_data)
        
        windows, timestamps = self.system.create_sliding_windows(normalized_data, window_size=10, stride=2)
        
        self.assertIsInstance(windows, np.ndarray)
        self.assertIsInstance(timestamps, np.ndarray)
        self.assertEqual(windows.shape[1], 10)  # Window size
        self.assertEqual(windows.shape[2], len(self.system.feature_columns))  # Number of features
        self.assertEqual(len(windows), len(timestamps))
    
    def test_split_data(self):
        """Test data splitting"""
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, _ = self.system.normalize_data(enhanced_data)
        
        splits = self.system.split_data(normalized_data)
        
        self.assertIn('train_data', splits)
        self.assertIn('val_data', splits)
        self.assertIn('test_data', splits)
        
        total_samples = len(splits['train_data']) + len(splits['val_data']) + len(splits['test_data'])
        self.assertEqual(total_samples, len(normalized_data))
    
    def test_split_data_with_labels(self):
        """Test data splitting with labels"""
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, _ = self.system.normalize_data(enhanced_data)
        labels = np.random.randint(0, 2, len(normalized_data))
        
        splits = self.system.split_data(normalized_data, labels)
        
        self.assertIn('train_labels', splits)
        self.assertIn('val_labels', splits)
        self.assertIn('test_labels', splits)
        
        total_labels = len(splits['train_labels']) + len(splits['val_labels']) + len(splits['test_labels'])
        self.assertEqual(total_labels, len(labels))
    
    def test_train_isolation_forest(self):
        """Test Isolation Forest training"""
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, _ = self.system.normalize_data(enhanced_data)
        splits = self.system.split_data(normalized_data)
        
        model = self.system.train_isolation_forest(splits['train_data'])
        
        self.assertIsNotNone(model)
        self.assertIn('isolation_forest', self.system.models)
        self.assertTrue(hasattr(model, 'decision_function'))
    
    def test_train_random_forest(self):
        """Test Random Forest training"""
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, _ = self.system.normalize_data(enhanced_data)
        labels = np.random.randint(0, 2, len(normalized_data))
        splits = self.system.split_data(normalized_data, labels)
        
        model = self.system.train_random_forest(splits['train_data'], splits['train_labels'])
        
        self.assertIsNotNone(model)
        self.assertIn('random_forest', self.system.models)
        self.assertTrue(hasattr(model, 'predict'))
    
    def test_detect_anomalies_threshold(self):
        """Test threshold-based anomaly detection"""
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, _ = self.system.normalize_data(enhanced_data)
        splits = self.system.split_data(normalized_data)
        
        # Train model first
        self.system.train_isolation_forest(splits['train_data'])
        
        anomalies = self.system.detect_anomalies_threshold(splits['test_data'], 'isolation_forest')
        
        self.assertIsInstance(anomalies, np.ndarray)
        self.assertEqual(len(anomalies), len(splits['test_data']))
        self.assertTrue(np.all(np.isin(anomalies, [0, 1])))  # Binary predictions
    
    def test_detect_anomalies_classification(self):
        """Test classification-based anomaly detection"""
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, _ = self.system.normalize_data(enhanced_data)
        labels = np.random.randint(0, 2, len(normalized_data))
        splits = self.system.split_data(normalized_data, labels)
        
        # Train model first
        self.system.train_random_forest(splits['train_data'], splits['train_labels'])
        
        predictions = self.system.detect_anomalies_classification(splits['test_data'], 'random_forest')
        
        self.assertIsInstance(predictions, np.ndarray)
        self.assertEqual(len(predictions), len(splits['test_data']))
        self.assertTrue(np.all(np.isin(predictions, [0, 1])))  # Binary predictions
    
    def test_evaluate_model(self):
        """Test model evaluation"""
        true_labels = np.array([0, 1, 0, 1, 0, 1, 0, 1])
        predictions = np.array([0, 1, 0, 0, 1, 1, 0, 1])
        
        metrics = self.system.evaluate_model(true_labels, predictions, 'test_model')
        
        self.assertIn('model_name', metrics)
        self.assertIn('precision', metrics)
        self.assertIn('recall', metrics)
        self.assertIn('f1_score', metrics)
        self.assertIn('auc_roc', metrics)
        self.assertIn('confusion_matrix', metrics)
        
        self.assertEqual(metrics['model_name'], 'test_model')
        self.assertIsInstance(metrics['precision'], float)
        self.assertIsInstance(metrics['recall'], float)
        self.assertIsInstance(metrics['f1_score'], float)
    
    def test_predict_single(self):
        """Test single data point prediction"""
        # Prepare system with trained models
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, _ = self.system.normalize_data(enhanced_data)
        labels = np.random.randint(0, 2, len(normalized_data))
        splits = self.system.split_data(normalized_data, labels)
        
        self.system.train_isolation_forest(splits['train_data'])
        self.system.train_random_forest(splits['train_data'], splits['train_labels'])
        
        # Test single prediction
        data_point = {
            'timestamp': '2025-01-08 12:00:00',
            'voltage_L1': 230.0,
            'voltage_L2': 230.0,
            'voltage_L3': 230.0,
            'current_L1': 10.0,
            'current_L2': 10.0,
            'current_L3': 10.0,
            'phase_angle_L1_L2': 120.0,
            'phase_angle_L2_L3': 120.0,
            'frequency': 50.0
        }
        
        result = self.system.predict_single(data_point)
        
        self.assertIn('timestamp', result)
        self.assertIn('predictions', result)
        self.assertIn('anomaly_detected', result)
        self.assertIsInstance(result['anomaly_detected'], bool)
    
    def test_process_streaming_data(self):
        """Test streaming data processing"""
        # Prepare system with trained models
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, _ = self.system.normalize_data(enhanced_data)
        labels = np.random.randint(0, 2, len(normalized_data))
        splits = self.system.split_data(normalized_data, labels)
        
        self.system.train_isolation_forest(splits['train_data'])
        
        # Test streaming processing
        data_point = {
            'timestamp': '2025-01-08 12:00:00',
            'voltage_L1': 230.0,
            'voltage_L2': 230.0,
            'voltage_L3': 230.0,
            'current_L1': 10.0,
            'current_L2': 10.0,
            'current_L3': 10.0,
            'phase_angle_L1_L2': 120.0,
            'phase_angle_L2_L3': 120.0,
            'frequency': 50.0
        }
        
        result = self.system.process_streaming_data(data_point)
        
        self.assertIn('buffer_size', result)
        self.assertIn('buffer_full', result)
        self.assertEqual(result['buffer_size'], 1)
        self.assertFalse(result['buffer_full'])
    
    def test_save_and_load_models(self):
        """Test model saving and loading"""
        # Train a model
        enhanced_data = self.system.engineer_features(self.sample_data)
        normalized_data, _ = self.system.normalize_data(enhanced_data)
        splits = self.system.split_data(normalized_data)
        
        self.system.train_isolation_forest(splits['train_data'])
        
        # Save models
        with tempfile.TemporaryDirectory() as temp_dir:
            self.system.save_models(temp_dir)
            
            # Check that files are created
            self.assertTrue(os.path.exists(os.path.join(temp_dir, 'isolation_forest.pkl')))
            self.assertTrue(os.path.exists(os.path.join(temp_dir, 'config.json')))
            self.assertTrue(os.path.exists(os.path.join(temp_dir, 'feature_columns.json')))
            
            # Create new system and load models
            new_system = AnomalyDetectionSystem()
            new_system.load_models(temp_dir)
            
            self.assertIn('isolation_forest', new_system.models)
            self.assertEqual(new_system.feature_columns, self.system.feature_columns)

class TestPowerDataSchema(unittest.TestCase):
    """Test cases for the PowerDataSchema Pydantic model"""
    
    def test_valid_data(self):
        """Test valid data schema"""
        valid_data = {
            'timestamp': '2025-01-08T12:00:00',
            'voltage_L1': 230.0,
            'voltage_L2': 230.0,
            'voltage_L3': 230.0,
            'current_L1': 10.0,
            'current_L2': 10.0,
            'current_L3': 10.0,
            'phase_angle_L1_L2': 120.0,
            'phase_angle_L2_L3': 120.0,
            'frequency': 50.0
        }
        
        schema = PowerDataSchema(**valid_data)
        self.assertEqual(schema.voltage_L1, 230.0)
        self.assertEqual(schema.frequency, 50.0)
    
    def test_invalid_data_types(self):
        """Test invalid data types"""
        invalid_data = {
            'timestamp': '2025-01-08T12:00:00',
            'voltage_L1': 'invalid',  # Should be float
            'voltage_L2': 230.0,
            'voltage_L3': 230.0,
            'current_L1': 10.0,
            'current_L2': 10.0,
            'current_L3': 10.0,
            'phase_angle_L1_L2': 120.0,
            'phase_angle_L2_L3': 120.0,
            'frequency': 50.0
        }
        
        with self.assertRaises(ValueError):
            PowerDataSchema(**invalid_data)

def run_tests():
    """Run all tests"""
    # Create test suite
    test_suite = unittest.TestSuite()
    
    # Add test cases
    test_suite.addTest(unittest.makeSuite(TestAnomalyDetectionSystem))
    test_suite.addTest(unittest.makeSuite(TestPowerDataSchema))
    
    # Run tests
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(test_suite)
    
    return result.wasSuccessful()

if __name__ == '__main__':
    success = run_tests()
    sys.exit(0 if success else 1)

