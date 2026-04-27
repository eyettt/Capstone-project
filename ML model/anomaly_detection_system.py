"""
3-Phase Power Anomaly Detection System

A comprehensive machine learning system for detecting anomalies in 3-phase electrical power systems.
Analyzes voltage, current, phase angle, and other electrical parameters to identify imbalances,
sags, swells, harmonics, and other power quality issues.

Author: Manus AI
Date: 2025-01-08
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, precision_recall_fscore_support
from sklearn.impute import SimpleImputer
import xgboost as xgb
from tensorflow.keras.models import Sequential, Model
from tensorflow.keras.layers import LSTM, Dense, Dropout, Input
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping
import warnings
import logging
from datetime import datetime, timedelta
import joblib
import json
from typing import Tuple, Dict, List, Optional, Union
from pathlib import Path
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import plotly.express as px
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uvicorn
from collections import deque
import asyncio
import tensorflow as tf

warnings.filterwarnings("ignore")

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

class PowerDataSchema(BaseModel):
    """Pydantic model for API input validation"""
    timestamp: str
    voltage_L1: float
    voltage_L2: float
    voltage_L3: float
    current_L1: float
    current_L2: float
    current_L3: float
    phase_angle_L1_L2: float
    phase_angle_L2_L3: float
    frequency: float

class AnomalyDetectionSystem:
    """
    Main class for 3-phase power anomaly detection system
    """
    
    def __init__(self, config: Dict = None):
        """
        Initialize the anomaly detection system
        
        Args:
            config (Dict): Configuration parameters for the system
        """
        self.config = config or self._get_default_config()
        self.models = {}
        self.scalers = {}
        self.feature_columns = []
        self.data_buffer = deque(maxlen=self.config["buffer_size"])
        
    def _get_default_config(self) -> Dict:
        """Get default configuration parameters"""
        return {
            "window_size": 32,
            "stride": 1,
            "test_size": 0.15,
            "val_size": 0.15,
            "anomaly_threshold": 0.95,
            "buffer_size": 1000,
            "models_to_train": ["isolation_forest", "autoencoder", "random_forest"],
            "random_state": 42
        }
    
    # ==================== DATA LOADING AND PREPROCESSING ====================
    
    def load_data(self, file_path: str, file_type: str = "csv") -> pd.DataFrame:
        """
        Load power system data from file
        
        Args:
            file_path (str): Path to the data file
            file_type (str): Type of file ("csv" or "excel")
            
        Returns:
            pd.DataFrame: Loaded data
        """
        logger.info(f"Loading data from {file_path}")
        
        try:
            if file_type.lower() == "csv":
                data = pd.read_csv(file_path)
            elif file_type.lower() in ["excel", "xlsx", "xls"]:
                data = pd.read_excel(file_path)
            else:
                raise ValueError(f"Unsupported file type: {file_type}")
            
            # Convert timestamp column to datetime
            if "timestamp" in data.columns:
                data["timestamp"] = pd.to_datetime(data["timestamp"])
                data.set_index("timestamp", inplace=True)
            
            logger.info(f"Data loaded successfully. Shape: {data.shape}")
            return data
            
        except Exception as e:
            logger.error(f"Error loading data: {str(e)}")
            raise
    
    def handle_missing_data(self, data: pd.DataFrame, method: str = "interpolate") -> pd.DataFrame:
        """
        Handle missing values in the dataset
        
        Args:
            data (pd.DataFrame): Input data with potential missing values
            method (str): Method to handle missing data ("interpolate", "drop", "fill")
            
        Returns:
            pd.DataFrame: Data with missing values handled
        """
        logger.info(f"Handling missing data using method: {method}")
        
        missing_count = data.isnull().sum().sum()
        logger.info(f"Total missing values: {missing_count}")
        
        if missing_count == 0:
            return data
        
        if method == "interpolate":
            # Use linear interpolation for time series data
            data_cleaned = data.interpolate(method="linear", limit_direction="both")
        elif method == "drop":
            # Drop rows with any missing values
            data_cleaned = data.dropna()
        elif method == "fill":
            # Fill with median values
            imputer = SimpleImputer(strategy="median")
            numeric_columns = data.select_dtypes(include=[np.number]).columns
            data_cleaned = data.copy()
            data_cleaned[numeric_columns] = imputer.fit_transform(data[numeric_columns])
        else:
            raise ValueError(f"Unknown method: {method}")
        
        logger.info(f"Missing data handled. New shape: {data_cleaned.shape}")
        return data_cleaned
    
    def engineer_features(self, data: pd.DataFrame) -> pd.DataFrame:
        """
        Create additional features from raw electrical measurements
        
        Args:
            data (pd.DataFrame): Raw electrical data
            
        Returns:
            pd.DataFrame: Data with engineered features
        """
        logger.info("Engineering features from raw data")
        
        data_enhanced = data.copy()
        
        # Voltage imbalance calculation
        voltage_avg = (data["voltage_L1"] + data["voltage_L2"] + data["voltage_L3"]) / 3
        data_enhanced["voltage_imbalance_L1"] = abs(data["voltage_L1"] - voltage_avg) / voltage_avg * 100
        data_enhanced["voltage_imbalance_L2"] = abs(data["voltage_L2"] - voltage_avg) / voltage_avg * 100
        data_enhanced["voltage_imbalance_L3"] = abs(data["voltage_L3"] - voltage_avg) / voltage_avg * 100
        data_enhanced["voltage_imbalance_max"] = data_enhanced[["voltage_imbalance_L1", "voltage_imbalance_L2", "voltage_imbalance_L3"]].max(axis=1)
        
        # Current imbalance calculation
        current_avg = (data["current_L1"] + data["current_L2"] + data["current_L3"]) / 3
        data_enhanced["current_imbalance_L1"] = abs(data["current_L1"] - current_avg) / current_avg * 100
        data_enhanced["current_imbalance_L2"] = abs(data["current_L2"] - current_avg) / current_avg * 100
        data_enhanced["current_imbalance_L3"] = abs(data["current_L3"] - current_avg) / current_avg * 100
        data_enhanced["current_imbalance_max"] = data_enhanced[["current_imbalance_L1", "current_imbalance_L2", "current_imbalance_L3"]].max(axis=1)
        
        # Power calculations (assuming power factor of 0.9 for approximation)
        power_factor = 0.9
        data_enhanced["active_power_L1"] = data["voltage_L1"] * data["current_L1"] * power_factor
        data_enhanced["active_power_L2"] = data["voltage_L2"] * data["current_L2"] * power_factor
        data_enhanced["active_power_L3"] = data["voltage_L3"] * data["current_L3"] * power_factor
        data_enhanced["total_active_power"] = data_enhanced["active_power_L1"] + data_enhanced["active_power_L2"] + data_enhanced["active_power_L3"]
        
        # Reactive power (simplified calculation)
        reactive_factor = np.sqrt(1 - power_factor**2)
        data_enhanced["reactive_power_L1"] = data["voltage_L1"] * data["current_L1"] * reactive_factor
        data_enhanced["reactive_power_L2"] = data["voltage_L2"] * data["current_L2"] * reactive_factor
        data_enhanced["reactive_power_L3"] = data["voltage_L3"] * data["current_L3"] * reactive_factor
        data_enhanced["total_reactive_power"] = data_enhanced["reactive_power_L1"] + data_enhanced["reactive_power_L2"] + data_enhanced["reactive_power_L3"]
        
        # Phase angle features
        data_enhanced["phase_angle_L3_L1"] = (data["phase_angle_L1_L2"] + data["phase_angle_L2_L3"]) % 360
        data_enhanced["phase_symmetry"] = abs(data["phase_angle_L1_L2"] - 120) + abs(data["phase_angle_L2_L3"] - 120) + abs(data_enhanced["phase_angle_L3_L1"] - 120)
        
        # Frequency deviation
        nominal_frequency = 50.0  # Assuming 50Hz system
        data_enhanced["frequency_deviation"] = abs(data["frequency"] - nominal_frequency)
        
        # Statistical features (rolling windows)
        window_size = 10
        for col in ["voltage_L1", "voltage_L2", "voltage_L3", "current_L1", "current_L2", "current_L3"]:
            data_enhanced[f"{col}_rolling_mean"] = data[col].rolling(window=window_size).mean()
            data_enhanced[f"{col}_rolling_std"] = data[col].rolling(window=window_size).std()
            data_enhanced[f"{col}_rolling_min"] = data[col].rolling(window=window_size).min()
            data_enhanced[f"{col}_rolling_max"] = data[col].rolling(window=window_size).max()
        
        # Drop rows with NaN values created by rolling operations
        data_enhanced = data_enhanced.dropna()
        
        logger.info(f"Feature engineering completed. New shape: {data_enhanced.shape}")
        return data_enhanced
    
    def normalize_data(self, data: pd.DataFrame, method: str = "standard") -> Tuple[pd.DataFrame, object]:
        """
        Normalize/standardize the data
        
        Args:
            data (pd.DataFrame): Input data
            method (str): Normalization method ("standard" or "minmax")
            
        Returns:
            Tuple[pd.DataFrame, object]: Normalized data and fitted scaler
        """
        logger.info(f"Normalizing data using {method} scaling")
        
        if method == "standard":
            scaler = StandardScaler()
        elif method == "minmax":
            scaler = MinMaxScaler()
        else:
            raise ValueError(f"Unknown normalization method: {method}")
        
        # Select only numeric columns
        numeric_columns = data.select_dtypes(include=[np.number]).columns
        
        # Fit and transform the data
        data_normalized = data.copy()
        data_normalized[numeric_columns] = scaler.fit_transform(data[numeric_columns])
        
        self.scalers[method] = scaler
        self.feature_columns = numeric_columns.tolist()
        
        logger.info("Data normalization completed")
        return data_normalized, scaler
    
    # ==================== DATA SPLITTING AND WINDOWING ====================
    
    def create_sliding_windows(self, data: pd.DataFrame, window_size: int = None, stride: int = None) -> Tuple[np.ndarray, np.ndarray]:
        """
        Create sliding windows for time series data
        
        Args:
            data (pd.DataFrame): Input time series data
            window_size (int): Size of each window
            stride (int): Step size between windows
            
        Returns:
            Tuple[np.ndarray, np.ndarray]: Windowed features and timestamps
        """
        window_size = window_size or self.config["window_size"]
        stride = stride or self.config["stride"]
        
        logger.info(f"Creating sliding windows with size {window_size} and stride {stride}")
        
        # Convert to numpy array
        values = data[self.feature_columns].values
        timestamps = data.index.values
        
        windows = []
        window_timestamps = []
        
        for i in range(0, len(values) - window_size + 1, stride):
            windows.append(values[i:i + window_size])
            window_timestamps.append(timestamps[i + window_size - 1])  # Use the last timestamp of the window
        
        windows = np.array(windows)
        window_timestamps = np.array(window_timestamps)
        
        logger.info(f"Created {len(windows)} windows of shape {windows.shape}")
        return windows, window_timestamps
    
    def split_data(self, data: pd.DataFrame, labels: np.ndarray = None) -> Dict:
        """
        Split data into train, validation, and test sets
        
        Args:
            data (pd.DataFrame): Input data
            labels (np.ndarray): Labels for supervised learning (optional)
            
        Returns:
            Dict: Dictionary containing train, validation, and test splits
        """
        logger.info("Splitting data into train/validation/test sets")
        
        test_size = self.config["test_size"]
        val_size = self.config["val_size"]
        
        # For time series, use temporal splitting
        n_samples = len(data)
        train_end = int(n_samples * (1 - test_size - val_size))
        val_end = int(n_samples * (1 - test_size))
        
        train_data = data.iloc[:train_end]
        val_data = data.iloc[train_end:val_end]
        test_data = data.iloc[val_end:]
        
        splits = {
            "train_data": train_data,
            "val_data": val_data,
            "test_data": test_data
        }
        
        if labels is not None:
            splits.update({
                "train_labels": labels[:train_end],
                "val_labels": labels[train_end:val_end],
                "test_labels": labels[val_end:]
            })
        
        logger.info(f"Data split completed. Train: {len(train_data)}, Val: {len(val_data)}, Test: {len(test_data)}")
        return splits
    
    # ==================== MODEL TRAINING ====================
    
    def train_isolation_forest(self, train_data: pd.DataFrame) -> IsolationForest:
        """
        Train Isolation Forest for anomaly detection
        
        Args:
            train_data (pd.DataFrame): Training data
            
        Returns:
            IsolationForest: Trained model
        """
        logger.info("Training Isolation Forest model")
        
        model = IsolationForest(
            contamination=0.1,
            random_state=self.config["random_state"],
            n_estimators=100
        )
        
        model.fit(train_data[self.feature_columns])
        self.models["isolation_forest"] = model
        
        logger.info("Isolation Forest training completed")
        return model
    
    def train_autoencoder(self, train_data: pd.DataFrame, val_data: pd.DataFrame) -> Model:
        """
        Train LSTM Autoencoder for anomaly detection
        
        Args:
            train_data (pd.DataFrame): Training data
            val_data (pd.DataFrame): Validation data
            
        Returns:
            Model: Trained autoencoder model
        """
        logger.info("Training LSTM Autoencoder model")
        
        # Create windowed data for LSTM
        train_windows, _ = self.create_sliding_windows(train_data)
        val_windows, _ = self.create_sliding_windows(val_data)
        
        # Build autoencoder architecture
        input_dim = train_windows.shape[2]
        sequence_length = train_windows.shape[1]
        
        # Encoder
        input_layer = Input(shape=(sequence_length, input_dim))
        encoded = LSTM(64, activation="relu", return_sequences=True)(input_layer)
        encoded = LSTM(32, activation="relu", return_sequences=False)(encoded)
        
        # Decoder
        decoded = Dense(32, activation="relu")(encoded)
        decoded = Dense(64, activation="relu")(decoded)
        decoded = Dense(sequence_length * input_dim, activation="linear")(decoded)
        decoded = tf.keras.layers.Reshape((sequence_length, input_dim))(decoded)
        
        autoencoder = Model(input_layer, decoded)
        autoencoder.compile(optimizer=Adam(learning_rate=0.001), loss="mse")
        
        # Train the model
        early_stopping = EarlyStopping(monitor="val_loss", patience=10, restore_best_weights=True)
        
        history = autoencoder.fit(
            train_windows, train_windows,
            epochs=100,
            batch_size=32,
            validation_data=(val_windows, val_windows),
            callbacks=[early_stopping],
            verbose=1
        )
        
        self.models["autoencoder"] = autoencoder
        
        logger.info("LSTM Autoencoder training completed")
        return autoencoder
    
    def train_random_forest(self, train_data: pd.DataFrame, train_labels: np.ndarray) -> RandomForestClassifier:
        """
        Train Random Forest classifier for supervised anomaly detection
        
        Args:
            train_data (pd.DataFrame): Training data
            train_labels (np.ndarray): Training labels
            
        Returns:
            RandomForestClassifier: Trained model
        """
        logger.info("Training Random Forest classifier")
        
        model = RandomForestClassifier(
            n_estimators=100,
            random_state=self.config["random_state"],
            n_jobs=-1
        )
        
        model.fit(train_data[self.feature_columns], train_labels)
        self.models["random_forest"] = model
        
        logger.info("Random Forest training completed")
        return model
    
    def train_xgboost(self, train_data: pd.DataFrame, train_labels: np.ndarray, val_data: pd.DataFrame, val_labels: np.ndarray) -> xgb.XGBClassifier:
        """
        Train XGBoost classifier for supervised anomaly detection
        
        Args:
            train_data (pd.DataFrame): Training data
            train_labels (np.ndarray): Training labels
            val_data (pd.DataFrame): Validation data
            val_labels (np.ndarray): Validation labels
            
        Returns:
            xgb.XGBClassifier: Trained model
        """
        logger.info("Training XGBoost classifier")
        
        model = xgb.XGBClassifier(
            random_state=self.config["random_state"],
            eval_metric="logloss"
        )
        
        model.fit(
            train_data[self.feature_columns], train_labels,
            eval_set=[(val_data[self.feature_columns], val_labels)],
            early_stopping_rounds=10,
            verbose=False
        )
        
        self.models["xgboost"] = model
        
        logger.info("XGBoost training completed")
        return model
    
    # ==================== ANOMALY DETECTION ====================
    
    def detect_anomalies_threshold(self, data: pd.DataFrame, model_name: str) -> np.ndarray:
        """
        Detect anomalies using threshold-based approach
        
        Args:
            data (pd.DataFrame): Input data
            model_name (str): Name of the model to use
            
        Returns:
            np.ndarray: Binary anomaly predictions
        """
        logger.info(f"Detecting anomalies using {model_name} with threshold approach")
        
        if model_name == "isolation_forest":
            scores = self.models[model_name].decision_function(data[self.feature_columns])
            threshold = np.percentile(scores, (1 - self.config["anomaly_threshold"]) * 100)
            anomalies = (scores < threshold).astype(int)
            
        elif model_name == "autoencoder":
            windows, _ = self.create_sliding_windows(data)
            reconstructed = self.models[model_name].predict(windows)
            reconstruction_errors = np.mean(np.square(windows - reconstructed), axis=(1, 2))
            threshold = np.percentile(reconstruction_errors, self.config["anomaly_threshold"] * 100)
            anomalies = (reconstruction_errors > threshold).astype(int)
            
        else:
            raise ValueError(f"Threshold-based detection not supported for {model_name}")
        
        logger.info(f"Detected {np.sum(anomalies)} anomalies out of {len(anomalies)} samples")
        return anomalies
    
    def detect_anomalies_classification(self, data: pd.DataFrame, model_name: str) -> np.ndarray:
        """
        Detect anomalies using classification approach
        
        Args:
            data (pd.DataFrame): Input data
            model_name (str): Name of the model to use
            
        Returns:
            np.ndarray: Binary anomaly predictions
        """
        logger.info(f"Detecting anomalies using {model_name} classification")
        
        if model_name in ["random_forest", "xgboost"]:
            predictions = self.models[model_name].predict(data[self.feature_columns])
        else:
            raise ValueError(f"Classification-based detection not supported for {model_name}")
        
        logger.info(f"Detected {np.sum(predictions)} anomalies out of {len(predictions)} samples")
        return predictions
    
    # ==================== EVALUATION ====================
    
    def evaluate_model(self, true_labels: np.ndarray, predictions: np.ndarray, model_name: str) -> Dict:
        """
        Evaluate model performance
        
        Args:
            true_labels (np.ndarray): True anomaly labels
            predictions (np.ndarray): Predicted anomaly labels
            model_name (str): Name of the model
            
        Returns:
            Dict: Evaluation metrics
        """
        logger.info(f"Evaluating {model_name} model performance")
        
        # Calculate metrics
        precision, recall, f1, _ = precision_recall_fscore_support(true_labels, predictions, average="binary")
        
        try:
            auc_roc = roc_auc_score(true_labels, predictions)
        except ValueError:
            auc_roc = None  # In case of single class
        
        metrics = {
            "model_name": model_name,
            "precision": precision,
            "recall": recall,
            "f1_score": f1,
            "auc_roc": auc_roc,
            "confusion_matrix": confusion_matrix(true_labels, predictions).tolist()
        }
        
        logger.info(f"Evaluation completed for {model_name}")
        return metrics
    
    # ==================== VISUALIZATION ====================
    
    def plot_time_series_with_anomalies(self, data: pd.DataFrame, anomalies: np.ndarray, save_path: str = None) -> go.Figure:
        """
        Plot time series data with anomalies highlighted
        
        Args:
            data (pd.DataFrame): Time series data
            anomalies (np.ndarray): Binary anomaly indicators
            save_path (str): Path to save the plot
            
        Returns:
            go.Figure: Plotly figure object
        """
        logger.info("Creating time series plot with anomalies")
        
        # Create subplots
        fig = make_subplots(
            rows=3, cols=1,
            subplot_titles=["Voltage (V)", "Current (A)", "Frequency (Hz)"],
            vertical_spacing=0.1
        )
        
        # Plot voltage
        for i, phase in enumerate(["L1", "L2", "L3"]):
            fig.add_trace(
                go.Scatter(
                    x=data.index,
                    y=data[f"voltage_{phase}"],
                    mode="lines",
                    name=f"Voltage {phase}",
                    line=dict(color=px.colors.qualitative.Set1[i])
                ),
                row=1, col=1
            )
        
        # Plot current
        for i, phase in enumerate(["L1", "L2", "L3"]):
            fig.add_trace(
                go.Scatter(
                    x=data.index,
                    y=data[f"current_{phase}"],
                    mode="lines",
                    name=f"Current {phase}",
                    line=dict(color=px.colors.qualitative.Set1[i])
                ),
                row=2, col=1
            )
        
        # Plot frequency
        fig.add_trace(
            go.Scatter(
                x=data.index,
                y=data["frequency"],
                mode="lines",
                name="Frequency",
                line=dict(color="blue")
            ),
            row=3, col=1
        )
        
        # Highlight anomalies
        anomaly_indices = data.index[anomalies.astype(bool)]
        for row in range(1, 4):
            fig.add_trace(
                go.Scatter(
                    x=anomaly_indices,
                    y=[0] * len(anomaly_indices),
                    mode="markers",
                    name="Anomalies",
                    marker=dict(color="red", size=8, symbol="x"),
                    showlegend=(row == 1)
                ),
                row=row, col=1
            )
        
        fig.update_layout(
            title="3-Phase Power System Data with Anomalies",
            height=800,
            showlegend=True
        )
        
        if save_path:
            fig.write_html(save_path)
            logger.info(f"Plot saved to {save_path}")
        
        return fig
    
    def plot_confusion_matrix(self, true_labels: np.ndarray, predictions: np.ndarray, model_name: str, save_path: str = None) -> go.Figure:
        """
        Plot confusion matrix
        
        Args:
            true_labels (np.ndarray): True labels
            predictions (np.ndarray): Predicted labels
            model_name (str): Name of the model
            save_path (str): Path to save the plot
            
        Returns:
            go.Figure: Plotly figure object
        """
        logger.info(f"Creating confusion matrix for {model_name}")
        
        cm = confusion_matrix(true_labels, predictions)
        
        fig = go.Figure(data=go.Heatmap(
            z=cm,
            x=["Normal", "Anomaly"],
            y=["Normal", "Anomaly"],
            colorscale="Blues",
            text=cm,
            texttemplate="%{text}",
            textfont={"size": 20}
        ))
        
        fig.update_layout(
            title=f"Confusion Matrix - {model_name}",
            xaxis_title="Predicted",
            yaxis_title="Actual"
        )
        
        if save_path:
            fig.write_html(save_path)
            logger.info(f"Confusion matrix saved to {save_path}")
        
        return fig
    
    # ==================== REPORTING ====================
    
    def generate_report(self, evaluation_results: List[Dict], save_path: str = None) -> str:
        """
        Generate a comprehensive report
        
        Args:
            evaluation_results (List[Dict]): List of evaluation results for different models
            save_path (str): Path to save the report
            
        Returns:
            str: Report content
        """
        logger.info("Generating comprehensive report")
        
        report = f"""
# 3-Phase Power Anomaly Detection System Report

Generated on: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}

## Executive Summary

This report presents the results of anomaly detection analysis on 3-phase power system data.
Multiple machine learning models were evaluated for their effectiveness in detecting power quality issues.

## Model Performance Summary

"""
        
        for result in evaluation_results:
            report += f"""
### {result["model_name"].replace("_", " ").title()}

- **Precision**: {result["precision"]:.4f}
- **Recall**: {result["recall"]:.4f}
- **F1-Score**: {result["f1_score"]:.4f}
- **AUC-ROC**: {result["auc_roc"]:.4f if result["auc_roc"] else "N/A"}

"""
        
        report += """
## Methodology

### Data Preprocessing
1. **Missing Data Handling**: Linear interpolation for time series continuity
2. **Feature Engineering**: 
   - Voltage and current imbalance calculations
   - Active and reactive power estimation
   - Phase angle symmetry analysis
   - Frequency deviation monitoring
   - Rolling statistical features

### Model Training
1. **Unsupervised Models**:
   - Isolation Forest for outlier detection
   - LSTM Autoencoder for temporal pattern learning

2. **Supervised Models**:
   - Random Forest for ensemble learning
   - XGBoost for gradient boosting

### Evaluation Metrics
- Precision: Proportion of true anomalies among predicted anomalies
- Recall: Proportion of actual anomalies correctly identified
- F1-Score: Harmonic mean of precision and recall
- AUC-ROC: Area under the receiver operating characteristic curve

## Recommendations

1. **Model Selection**: Choose the model with the best balance of precision and recall for your specific use case
2. **Threshold Tuning**: Adjust anomaly detection thresholds based on operational requirements
3. **Feature Importance**: Analyze feature importance to understand key indicators of anomalies
4. **Continuous Monitoring**: Implement real-time monitoring with automated alerting
5. **Model Retraining**: Regularly retrain models with new data to maintain performance

## Technical Implementation

The system is designed for both batch processing and real-time anomaly detection.
Key components include:

- Data preprocessing pipeline
- Multiple ML model implementations
- Evaluation and visualization tools
- REST API for real-time predictions
- Comprehensive logging and monitoring

"""
        
        if save_path:
            with open(save_path, "w") as f:
                f.write(report)
            logger.info(f"Report saved to {save_path}")
        
        return report
    
    # ==================== API AND DEPLOYMENT ====================
    
    def save_models(self, save_dir: str):
        """
        Save trained models and scalers
        
        Args:
            save_dir (str): Directory to save models
        """
        logger.info(f"Saving models to {save_dir}")
        
        save_path = Path(save_dir)
        save_path.mkdir(parents=True, exist_ok=True)
        
        # Save sklearn models
        for name, model in self.models.items():
            if name in ["isolation_forest", "random_forest", "xgboost"]:
                joblib.dump(model, save_path / f"{name}.pkl")
        
        # Save Keras model
        if "autoencoder" in self.models:
            self.models["autoencoder"].save(save_path / "autoencoder.h5")
        
        # Save scalers
        for name, scaler in self.scalers.items():
            joblib.dump(scaler, save_path / f"scaler_{name}.pkl")
        
        # Save configuration
        with open(save_path / "config.json", "w") as f:
            json.dump(self.config, f, indent=2)
        
        # Save feature columns
        with open(save_path / "feature_columns.json", "w") as f:
            json.dump(self.feature_columns, f, indent=2)
        
        logger.info("Models saved successfully")
    
    def load_models(self, load_dir: str):
        """
        Load trained models and scalers
        
        Args:
            load_dir (str): Directory to load models from
        """
        logger.info(f"Loading models from {load_dir}")
        
        load_path = Path(load_dir)
        
        # Load sklearn models
        for model_file in load_path.glob("*.pkl"):
            if "scaler" not in model_file.name:
                model_name = model_file.stem
                self.models[model_name] = joblib.load(model_file)
        
        # Load Keras model
        autoencoder_path = load_path / "autoencoder.h5"
        if autoencoder_path.exists():
            from tensorflow.keras.models import load_model
            self.models["autoencoder"] = load_model(autoencoder_path)
        
        # Load scalers
        for scaler_file in load_path.glob("scaler_*.pkl"):
            scaler_name = scaler_file.stem.replace("scaler_", "")
            self.scalers[scaler_name] = joblib.load(scaler_file)
        
        # Load configuration
        config_path = load_path / "config.json"
        if config_path.exists():
            with open(config_path, "r") as f:
                self.config = json.load(f)
        
        # Load feature columns
        features_path = load_path / "feature_columns.json"
        if features_path.exists():
            with open(features_path, "r") as f:
                self.feature_columns = json.load(f)
        
        logger.info("Models loaded successfully")
    
    def predict_single(self, data_point: Dict) -> Dict:
        """
        Make prediction for a single data point
        
        Args:
            data_point (Dict): Single data point
            
        Returns:
            Dict: Prediction results
        """
        # Convert to DataFrame
        df = pd.DataFrame([data_point])
        
        # Preprocess
        df_processed = self.engineer_features(df)
        df_normalized, _ = self.normalize_data(df_processed)
        
        # Make predictions with all available models
        predictions = {}
        
        for model_name, model in self.models.items():
            try:
                if model_name == "isolation_forest":
                    pred = self.detect_anomalies_threshold(df_normalized, model_name)
                elif model_name == "autoencoder":
                    pred = self.detect_anomalies_threshold(df_normalized, model_name)
                else:
                    pred = self.detect_anomalies_classification(df_normalized, model_name)
                
                predictions[model_name] = int(pred[0])
            except Exception as e:
                logger.error(f"Error in prediction with {model_name}: {str(e)}")
                predictions[model_name] = None
        
        return {
            "timestamp": data_point.get("timestamp"),
            "predictions": predictions,
            "anomaly_detected": any(pred == 1 for pred in predictions.values() if pred is not None)
        }
    
    def process_streaming_data(self, data_point: Dict) -> Dict:
        """
        Process streaming data with buffer
        
        Args:
            data_point (Dict): New data point
            
        Returns:
            Dict: Processing result
        """
        # Add to buffer
        self.data_buffer.append(data_point)
        
        # Make prediction
        result = self.predict_single(data_point)
        
        # Add buffer statistics
        result["buffer_size"] = len(self.data_buffer)
        result["buffer_full"] = len(self.data_buffer) == self.data_buffer.maxlen
        
        return result

# ==================== API ENDPOINTS ====================

# Initialize the anomaly detection system
anomaly_system = AnomalyDetectionSystem()
app = FastAPI(title="3-Phase Power Anomaly Detection API", version="1.0.0")

@app.post("/predict")
async def predict_anomaly(data: PowerDataSchema):
    """
    Predict anomaly for a single data point
    """
    try:
        data_dict = data.dict()
        result = anomaly_system.predict_single(data_dict)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/stream")
async def process_stream(data: PowerDataSchema):
    """
    Process streaming data point
    """
    try:
        data_dict = data.dict()
        result = anomaly_system.process_streaming_data(data_dict)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    """
    Health check endpoint
    """
    return {
        "status": "healthy",
        "models_loaded": list(anomaly_system.models.keys()),
        "timestamp": datetime.now().isoformat()
    }

@app.get("/models")
async def get_models():
    """
    Get information about loaded models
    """
    return {
        "available_models": list(anomaly_system.models.keys()),
        "feature_columns": anomaly_system.feature_columns,
        "config": anomaly_system.config
    }

# ==================== MAIN EXECUTION ====================

def main():
    """
    Main function to demonstrate the anomaly detection system
    """
    logger.info("Starting 3-Phase Power Anomaly Detection System")
    
    # Initialize system
    system = AnomalyDetectionSystem()
    
    # Example usage (uncomment and modify as needed)
    """
    # Load data
    data = system.load_data("power_data.csv")
    
    # Preprocess data
    data_clean = system.handle_missing_data(data)
    data_enhanced = system.engineer_features(data_clean)
    data_normalized, scaler = system.normalize_data(data_enhanced)
    
    # Split data
    splits = system.split_data(data_normalized)
    
    # Train models
    system.train_isolation_forest(splits["train_data"])
    system.train_autoencoder(splits["train_data"], splits["val_data"])
    
    # Detect anomalies
    anomalies = system.detect_anomalies_threshold(splits["test_data"], "isolation_forest")
    
    # Visualize results
    fig = system.plot_time_series_with_anomalies(splits["test_data"], anomalies)
    fig.show()
    
    # Save models
    system.save_models("models/")
    """
    
    logger.info("System initialization completed")

if __name__ == "__main__":
    main()



    def tune_hyperparameters(self, model_name: str, X_train: pd.DataFrame, y_train: np.ndarray, X_val: pd.DataFrame, y_val: np.ndarray) -> object:
        """
        Perform hyperparameter tuning for supervised models.
        
        Args:
            model_name (str): Name of the model to tune.
            X_train (pd.DataFrame): Training features.
            y_train (np.ndarray): Training labels.
            X_val (pd.DataFrame): Validation features.
            y_val (np.ndarray): Validation labels.
            
        Returns:
            object: Best trained model after tuning.
        """
        logger.info(f"Starting hyperparameter tuning for {model_name}")
        
        if model_name == 'random_forest':
            param_grid = {
                'n_estimators': [50, 100, 200],
                'max_depth': [None, 10, 20],
                'min_samples_split': [2, 5, 10]
            }
            model = RandomForestClassifier(random_state=self.config['random_state'])
            
        elif model_name == 'xgboost':
            param_grid = {
                'n_estimators': [50, 100, 200],
                'learning_rate': [0.01, 0.1, 0.2],
                'max_depth': [3, 5, 7]
            }
            model = xgb.XGBClassifier(random_state=self.config['random_state'], eval_metric='logloss')
            
        else:
            logger.warning(f"Hyperparameter tuning not supported for {model_name}")
            return None
            
        grid_search = GridSearchCV(model, param_grid, cv=3, scoring='f1', n_jobs=-1, verbose=1)
        grid_search.fit(X_train, y_train)
        
        best_model = grid_search.best_estimator_
        self.models[model_name] = best_model
        
        logger.info(f"Hyperparameter tuning completed for {model_name}. Best params: {grid_search.best_params_}")
        return best_model



