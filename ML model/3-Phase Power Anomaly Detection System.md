# 3-Phase Power Anomaly Detection System

A comprehensive machine learning system for detecting anomalies in 3-phase electrical power systems. This system analyzes voltage, current, phase angle, frequency, and other electrical parameters to identify power quality issues including imbalances, sags, swells, harmonics, and other disturbances.

## Features

- **Multi-Model Approach**: Implements both supervised and unsupervised machine learning algorithms
- **Real-Time Processing**: Supports streaming data analysis with configurable buffer management
- **Comprehensive Feature Engineering**: Automatically generates relevant electrical features from raw measurements
- **Flexible Data Input**: Supports CSV and Excel file formats with automatic timestamp handling
- **Advanced Visualization**: Interactive plots for time-series analysis and anomaly visualization
- **REST API**: FastAPI-based endpoints for real-time predictions and system monitoring
- **Model Persistence**: Save and load trained models for production deployment
- **Detailed Reporting**: Automated generation of comprehensive analysis reports

## Installation

1. Clone or download this repository
2. Install the required dependencies:

```bash
pip install -r requirements.txt
```

## Quick Start

### Basic Usage

```python
from anomaly_detection_system import AnomalyDetectionSystem

# Initialize the system
system = AnomalyDetectionSystem()

# Load your data
data = system.load_data('your_power_data.csv')

# Preprocess the data
data_clean = system.handle_missing_data(data)
data_enhanced = system.engineer_features(data_clean)
data_normalized, scaler = system.normalize_data(data_enhanced)

# Split the data
splits = system.split_data(data_normalized)

# Train models
system.train_isolation_forest(splits['train_data'])
system.train_random_forest(splits['train_data'], splits['train_labels'])

# Detect anomalies
anomalies = system.detect_anomalies_threshold(splits['test_data'], 'isolation_forest')

# Visualize results
fig = system.plot_time_series_with_anomalies(splits['test_data'], anomalies)
fig.show()
```

### Running the Example

```bash
python example_usage.py
```

This will generate sample data, train models, and create visualizations and reports.

### Running Tests

```bash
python test_system.py
```

### Starting the API Server

```python
import uvicorn
from anomaly_detection_system import app

# Load your trained models first
# system.load_models('path/to/trained/models')

uvicorn.run(app, host="0.0.0.0", port=8000)
```

Then access the API at `http://localhost:8000/docs` for interactive documentation.

## Data Format

The system expects input data with the following columns:

| Column Name | Type | Description |
|-------------|------|-------------|
| timestamp | datetime | Time of measurement |
| voltage_L1 | float | Line 1 voltage (V) |
| voltage_L2 | float | Line 2 voltage (V) |
| voltage_L3 | float | Line 3 voltage (V) |
| current_L1 | float | Line 1 current (A) |
| current_L2 | float | Line 2 current (A) |
| current_L3 | float | Line 3 current (A) |
| phase_angle_L1_L2 | float | Phase angle between L1 and L2 (degrees) |
| phase_angle_L2_L3 | float | Phase angle between L2 and L3 (degrees) |
| frequency | float | System frequency (Hz) |

## Machine Learning Models

### Unsupervised Models

1. **Isolation Forest**: Outlier detection in high-dimensional data
2. **LSTM Autoencoder**: Temporal pattern learning and reconstruction-based anomaly detection

### Supervised Models

3. **Random Forest Classifier**: Ensemble learning for classification
4. **XGBoost Classifier**: Gradient boosting for high-performance classification

## Configuration

The system can be configured with custom parameters:

```python
config = {
    'window_size': 32,           # Sliding window size for LSTM
    'stride': 1,                 # Step size between windows
    'test_size': 0.15,          # Test set proportion
    'val_size': 0.15,           # Validation set proportion
    'anomaly_threshold': 0.95,   # Percentile threshold for anomalies
    'buffer_size': 1000,        # Streaming data buffer size
    'models_to_train': [         # Models to include in training
        'isolation_forest', 
        'autoencoder', 
        'random_forest'
    ],
    'random_state': 42          # Random seed for reproducibility
}

system = AnomalyDetectionSystem(config)
```

## API Endpoints

- `POST /predict`: Single data point anomaly prediction
- `POST /stream`: Streaming data processing with buffer management
- `GET /health`: System health check
- `GET /models`: Model information

## File Structure

```
3_phase_anomaly_detection/
├── anomaly_detection_system.py    # Main system implementation
├── example_usage.py               # Example usage script
├── test_system.py                 # Unit tests
├── documentation.md               # Detailed documentation
├── requirements.txt               # Python dependencies
├── README.md                      # This file
└── todo.md                        # Development progress
```

## Performance Metrics

The system evaluates model performance using:

- **Precision**: Proportion of true anomalies among predicted anomalies
- **Recall**: Proportion of actual anomalies correctly identified
- **F1-Score**: Harmonic mean of precision and recall
- **AUC-ROC**: Area under the receiver operating characteristic curve
- **Confusion Matrix**: Detailed classification results

## Extending the System

### Adding New Features

1. Implement feature calculation in `engineer_features()` method
2. Update feature column list
3. Retrain models with new feature set
4. Validate feature importance and impact

### Adding New Models

1. Create new training method following existing patterns
2. Implement prediction logic in detection methods
3. Add model to configuration and initialization
4. Update evaluation and reporting functions

## License

This project is provided as-is for educational and research purposes.

## Support

For questions or issues, please refer to the documentation.md file for detailed technical information.

