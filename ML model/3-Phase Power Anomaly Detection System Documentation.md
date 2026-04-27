# 3-Phase Power Anomaly Detection System Documentation

## Project Overview

The 3-Phase Power Anomaly Detection System is a comprehensive machine learning solution designed to identify and classify anomalies in electrical power systems. This system analyzes voltage, current, phase angle, frequency, and other electrical parameters to detect various power quality issues including imbalances, sags, swells, harmonics, and other disturbances.

### Key Features

- **Multi-Model Approach**: Implements both supervised and unsupervised machine learning algorithms
- **Real-Time Processing**: Supports streaming data analysis with configurable buffer management
- **Comprehensive Feature Engineering**: Automatically generates relevant electrical features from raw measurements
- **Flexible Data Input**: Supports CSV and Excel file formats with automatic timestamp handling
- **Advanced Visualization**: Interactive plots for time-series analysis and anomaly visualization
- **REST API**: FastAPI-based endpoints for real-time predictions and system monitoring
- **Model Persistence**: Save and load trained models for production deployment
- **Detailed Reporting**: Automated generation of comprehensive analysis reports

### System Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Data Input    │───▶│   Preprocessing  │───▶│ Feature Engine  │
│ (CSV/Excel)     │    │   & Cleaning     │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                         │
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Evaluation    │◀───│   ML Models      │◀───│ Data Splitting  │
│  & Reporting    │    │                  │    │ & Windowing     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌──────────────────┐
│  Visualization  │    │   API Endpoints  │
│   & Plotting    │    │ (Real-time Pred) │
└─────────────────┘    └──────────────────┘
```

### Supported Data Schema

The system expects input data with the following structure:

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

### Machine Learning Models

#### Unsupervised Models

1. **Isolation Forest**
   - Purpose: Outlier detection in high-dimensional data
   - Advantages: No labeled data required, efficient for large datasets
   - Use Case: General anomaly detection without prior knowledge of fault types

2. **LSTM Autoencoder**
   - Purpose: Temporal pattern learning and reconstruction-based anomaly detection
   - Advantages: Captures time-series dependencies, sensitive to sequence anomalies
   - Use Case: Detecting temporal anomalies and pattern deviations

#### Supervised Models

3. **Random Forest Classifier**
   - Purpose: Ensemble learning for classification
   - Advantages: Robust to overfitting, provides feature importance
   - Use Case: When labeled anomaly data is available

4. **XGBoost Classifier**
   - Purpose: Gradient boosting for high-performance classification
   - Advantages: Excellent performance, handles missing values
   - Use Case: High-accuracy anomaly classification with labeled data

### Feature Engineering

The system automatically generates the following engineered features:

#### Imbalance Calculations
- Voltage imbalance per phase (%)
- Current imbalance per phase (%)
- Maximum imbalance across phases

#### Power Calculations
- Active power per phase and total
- Reactive power per phase and total
- Power factor considerations

#### Phase Analysis
- Phase symmetry analysis
- Phase angle deviations from ideal 120° separation

#### Frequency Analysis
- Frequency deviation from nominal (50Hz/60Hz)
- Frequency stability metrics

#### Statistical Features
- Rolling mean, standard deviation, min, max for voltage and current
- Configurable window sizes for statistical calculations

### Anomaly Detection Methods

#### Threshold-Based Detection
- Uses statistical percentiles to define anomaly thresholds
- Configurable threshold levels (default: 95th percentile)
- Suitable for unsupervised models

#### Classification-Based Detection
- Direct binary classification (normal/anomaly)
- Requires labeled training data
- Provides probability scores for anomaly likelihood

### Configuration Parameters

```python
default_config = {
    "window_size": 32,           # Sliding window size for LSTM
    "stride": 1,                 # Step size between windows
    "test_size": 0.15,          # Test set proportion
    "val_size": 0.15,           # Validation set proportion
    "anomaly_threshold": 0.95,   # Percentile threshold for anomalies
    "buffer_size": 1000,        # Streaming data buffer size
    "models_to_train": [         # Models to include in training
        "isolation_forest", 
        "autoencoder", 
        "random_forest"
    ],
    "random_state": 42          # Random seed for reproducibility
}
```

### API Endpoints

#### POST /predict
- **Purpose**: Single data point anomaly prediction
- **Input**: PowerDataSchema (JSON)
- **Output**: Prediction results from all loaded models

#### POST /stream
- **Purpose**: Streaming data processing with buffer management
- **Input**: PowerDataSchema (JSON)
- **Output**: Prediction results plus buffer statistics

#### GET /health
- **Purpose**: System health check
- **Output**: System status and loaded models

#### GET /models
- **Purpose**: Model information
- **Output**: Available models, feature columns, and configuration

### Performance Metrics

The system evaluates model performance using:

- **Precision**: Proportion of true anomalies among predicted anomalies
- **Recall**: Proportion of actual anomalies correctly identified
- **F1-Score**: Harmonic mean of precision and recall
- **AUC-ROC**: Area under the receiver operating characteristic curve
- **Confusion Matrix**: Detailed classification results

### Visualization Capabilities

1. **Time-Series Plots**
   - Multi-phase voltage, current, and frequency visualization
   - Anomaly highlighting with interactive markers
   - Configurable time ranges and zoom capabilities

2. **Confusion Matrices**
   - Model performance visualization
   - True positive, false positive analysis
   - Comparative model evaluation

3. **Feature Importance Plots**
   - Understanding key anomaly indicators
   - Model interpretability analysis

### Deployment Options

#### Batch Processing
- Process historical data files
- Generate comprehensive analysis reports
- Model training and evaluation

#### Real-Time Processing
- Stream processing with configurable buffers
- Immediate anomaly alerts
- Continuous monitoring capabilities

#### API Deployment
- RESTful API for integration with existing systems
- Scalable microservice architecture
- Health monitoring and logging

### Extension Guidelines

#### Adding New Features
1. Implement feature calculation in `engineer_features()` method
2. Update feature column list
3. Retrain models with new feature set
4. Validate feature importance and impact

#### Adding New Models
1. Create new training method following existing patterns
2. Implement prediction logic in detection methods
3. Add model to configuration and initialization
4. Update evaluation and reporting functions

#### Custom Preprocessing
1. Extend `handle_missing_data()` for specific requirements
2. Modify normalization methods as needed
3. Implement domain-specific data validation
4. Add custom data quality checks

### Best Practices

#### Data Quality
- Ensure consistent sampling rates
- Validate measurement ranges and units
- Handle missing data appropriately
- Monitor data drift over time

#### Model Training
- Use sufficient historical data for training
- Validate models on out-of-sample data
- Regular model retraining with new data
- Monitor model performance degradation

#### Anomaly Threshold Tuning
- Adjust thresholds based on operational requirements
- Balance false positive and false negative rates
- Consider seasonal and operational variations
- Implement adaptive threshold mechanisms

#### Production Deployment
- Implement proper logging and monitoring
- Set up automated model retraining pipelines
- Configure appropriate alert mechanisms
- Ensure system scalability and reliability

### Troubleshooting

#### Common Issues
1. **Memory Issues with Large Datasets**
   - Use data chunking for processing
   - Implement incremental learning approaches
   - Optimize feature selection

2. **Model Performance Degradation**
   - Check for data drift
   - Retrain with recent data
   - Validate feature distributions

3. **API Response Times**
   - Optimize model inference
   - Implement caching mechanisms
   - Use asynchronous processing

#### Performance Optimization
- Use appropriate batch sizes for training
- Implement parallel processing where possible
- Optimize feature engineering computations
- Consider model compression techniques

### Future Enhancements

#### Planned Features
- Advanced harmonic analysis
- Predictive maintenance capabilities
- Multi-site anomaly correlation
- Advanced visualization dashboards
- Integration with SCADA systems

#### Research Directions
- Deep learning architectures for power systems
- Federated learning for multi-site deployment
- Explainable AI for anomaly interpretation
- Edge computing optimization

This documentation provides a comprehensive overview of the 3-Phase Power Anomaly Detection System. For specific implementation details, refer to the source code and inline comments in `anomaly_detection_system.py`.



## Detailed Methodology

### Data Preprocessing Pipeline

The data preprocessing pipeline is designed to handle real-world power system data with its inherent challenges including missing values, noise, and varying sampling rates. The preprocessing consists of several critical stages that ensure data quality and prepare the measurements for machine learning analysis.

The first stage involves data loading and validation. The system supports multiple input formats including CSV and Excel files, with automatic detection and parsing of timestamp columns. During this stage, the system performs initial data quality checks including range validation for electrical parameters, consistency checks across phases, and identification of obvious measurement errors. The timestamp column is automatically converted to a pandas DatetimeIndex, enabling efficient time-series operations and ensuring proper temporal ordering of measurements.

Missing data handling represents a crucial component of the preprocessing pipeline, as power system measurements often contain gaps due to communication failures, sensor malfunctions, or maintenance activities. The system implements three distinct approaches for handling missing values. Linear interpolation is the default method, which maintains temporal continuity by estimating missing values based on neighboring measurements. This approach is particularly suitable for short-duration gaps where the underlying electrical parameters are expected to change gradually. For scenarios where data quality is paramount, the system offers a dropping strategy that removes any samples containing missing values, though this approach may result in significant data loss. The third option employs statistical imputation using median values, which provides robust estimates for missing measurements while preserving the overall data distribution.

Feature engineering transforms raw electrical measurements into meaningful indicators of power system health and performance. The system automatically generates a comprehensive set of engineered features that capture various aspects of power quality and system behavior. Voltage and current imbalance calculations quantify the degree of asymmetry across the three phases, which is critical for identifying unbalanced loads, single-phase faults, or equipment degradation. These calculations involve computing the average voltage and current across all phases, then determining the percentage deviation of each phase from this average. The maximum imbalance across all phases provides a single metric for overall system balance.

Power calculations extend the analysis beyond basic voltage and current measurements to include active and reactive power estimates. While precise power calculations require knowledge of the actual power factor, the system employs a reasonable approximation of 0.9 for active power calculations and derives reactive power using the relationship between apparent, active, and reactive power. These power-based features provide insights into load characteristics, power factor issues, and overall system efficiency.

Phase angle analysis focuses on the relationships between the three phases, which should ideally maintain 120-degree separation in a balanced three-phase system. The system calculates phase symmetry metrics by measuring deviations from the ideal 120-degree spacing, providing indicators of phase sequence errors, unbalanced loads, or harmonic distortion effects. Frequency analysis monitors deviations from the nominal system frequency (typically 50Hz or 60Hz), which can indicate generation-load imbalances, grid instability, or islanding conditions.

Statistical feature extraction employs rolling window calculations to capture temporal patterns and trends in the electrical measurements. For each primary measurement (voltage and current for all three phases), the system computes rolling statistics including mean, standard deviation, minimum, and maximum values over configurable time windows. These statistical features help identify gradual changes in system behavior, detect emerging trends, and provide context for instantaneous measurements.

Data normalization ensures that all features contribute appropriately to the machine learning models regardless of their original scales and units. The system supports both standard normalization (z-score) and min-max scaling approaches. Standard normalization transforms features to have zero mean and unit variance, which is particularly beneficial for algorithms that assume normally distributed inputs. Min-max scaling transforms features to a fixed range (typically 0 to 1), which can be advantageous for neural networks and other algorithms sensitive to input ranges.

### Machine Learning Model Architecture

The machine learning architecture employs a multi-model approach that combines the strengths of different algorithmic paradigms to provide robust and reliable anomaly detection capabilities. This approach recognizes that different types of anomalies may be better detected by different algorithms, and that ensemble methods often provide superior performance compared to single-model approaches.

Unsupervised learning models form the foundation of the anomaly detection system, as they can identify unusual patterns without requiring labeled examples of anomalous behavior. The Isolation Forest algorithm serves as the primary unsupervised detector, leveraging the principle that anomalies are few and different from normal observations. The algorithm works by randomly selecting features and split values to create isolation trees, with the assumption that anomalies will require fewer splits to isolate compared to normal observations. This approach is particularly effective for high-dimensional data and can handle various types of anomalies including point anomalies, contextual anomalies, and collective anomalies.

The LSTM Autoencoder provides temporal anomaly detection capabilities by learning to reconstruct normal sequences of power system measurements. The encoder portion of the network compresses the input sequence into a lower-dimensional representation, while the decoder attempts to reconstruct the original sequence. During training on normal data, the network learns the typical patterns and relationships in power system measurements. Anomalies are detected by measuring reconstruction error – sequences that cannot be accurately reconstructed are likely to represent abnormal system behavior. The LSTM architecture is particularly well-suited for this task as it can capture long-term dependencies and temporal patterns that are characteristic of power system dynamics.

Supervised learning models complement the unsupervised approaches by leveraging labeled examples of anomalous behavior when available. The Random Forest classifier provides robust ensemble learning capabilities by combining multiple decision trees, each trained on different subsets of the data and features. This approach is inherently resistant to overfitting and provides natural feature importance rankings, which can provide insights into which electrical parameters are most indicative of anomalous conditions. The algorithm's ability to handle mixed data types, missing values, and nonlinear relationships makes it particularly suitable for power system applications.

XGBoost represents the state-of-the-art in gradient boosting algorithms, providing exceptional performance for classification tasks through its sophisticated handling of regularization, missing values, and feature interactions. The algorithm builds an ensemble of weak learners (typically decision trees) in a sequential manner, with each new learner focusing on correcting the errors of the previous ensemble. This approach often achieves superior performance compared to other algorithms, particularly when sufficient labeled training data is available.

The sliding window approach enables the system to analyze temporal patterns and dependencies in power system measurements. Rather than treating each measurement independently, the system creates overlapping windows of consecutive measurements that preserve temporal relationships. This approach is essential for detecting anomalies that manifest as unusual sequences or patterns rather than individual outlying measurements. The window size and stride parameters can be adjusted based on the specific characteristics of the power system and the types of anomalies of interest.

### Anomaly Detection Strategies

The system implements two complementary strategies for anomaly detection, each suited to different types of models and use cases. Threshold-based detection establishes statistical boundaries for normal behavior and flags observations that exceed these boundaries as anomalous. For unsupervised models like Isolation Forest, this involves computing anomaly scores for all observations and establishing a threshold based on a specified percentile (typically the 95th percentile). Observations with scores below this threshold are classified as anomalous. For autoencoder models, the threshold is applied to reconstruction errors, with sequences that cannot be accurately reconstructed flagged as anomalous.

Classification-based detection treats anomaly detection as a binary classification problem, directly predicting whether each observation represents normal or anomalous behavior. This approach is applicable to supervised models that have been trained on labeled examples of both normal and anomalous conditions. The classification approach can provide more nuanced predictions and often includes confidence scores or probability estimates for each prediction.

The multi-model ensemble approach combines predictions from multiple algorithms to provide more robust and reliable anomaly detection. Different algorithms may be sensitive to different types of anomalies, and combining their predictions can improve overall detection performance while reducing false positive rates. The system supports various ensemble strategies including majority voting, weighted averaging, and more sophisticated meta-learning approaches.

### Evaluation Framework

The evaluation framework provides comprehensive assessment of model performance using multiple metrics that capture different aspects of anomaly detection effectiveness. Precision measures the proportion of predicted anomalies that are actually anomalous, providing insight into the false positive rate. High precision indicates that when the system flags an anomaly, it is likely to be a true anomaly. Recall measures the proportion of actual anomalies that are correctly identified, providing insight into the false negative rate. High recall indicates that the system successfully identifies most anomalous conditions.

The F1-score provides a balanced measure that considers both precision and recall, calculated as the harmonic mean of these two metrics. This metric is particularly useful when there is an uneven class distribution, which is common in anomaly detection applications where normal conditions vastly outnumber anomalous ones. The Area Under the Receiver Operating Characteristic curve (AUC-ROC) provides a threshold-independent measure of classification performance, indicating how well the model can distinguish between normal and anomalous conditions across all possible threshold settings.

Confusion matrices provide detailed breakdowns of classification performance, showing the counts of true positives, true negatives, false positives, and false negatives. These matrices enable detailed analysis of model behavior and can reveal systematic biases or weaknesses in the detection algorithms. For reconstruction-based models like autoencoders, additional metrics focus on reconstruction error distributions and the relationship between reconstruction error and anomaly severity.

### Real-Time Processing Architecture

The real-time processing architecture enables the system to analyze streaming power system data with minimal latency while maintaining detection accuracy. The architecture employs a buffered approach where incoming measurements are stored in a circular buffer that maintains a configurable number of recent observations. This buffer serves multiple purposes including providing context for temporal analysis, enabling sliding window calculations, and supporting batch processing of multiple observations.

The streaming processing pipeline implements several optimization strategies to minimize computational overhead and response time. Feature engineering calculations are optimized for incremental updates, where possible, avoiding full recalculation for each new observation. Model inference is optimized through techniques such as model compilation, batch processing of multiple observations, and caching of intermediate results.

The system supports configurable alerting thresholds and notification mechanisms, enabling immediate response to detected anomalies. Alert severity levels can be configured based on the confidence of the detection, the type of anomaly detected, and the potential impact on system operation. The alerting system can integrate with existing monitoring and control systems through standard protocols and interfaces.

### Scalability and Performance Considerations

The system architecture is designed to support deployment across a range of scales from single-site monitoring to large-scale grid applications. For single-site deployments, the system can operate on standard computing hardware with modest resource requirements. For larger deployments, the architecture supports distributed processing approaches where different components can be deployed across multiple computing nodes.

Memory management strategies ensure efficient operation even with large datasets or extended monitoring periods. The system employs techniques such as data streaming, incremental learning, and model compression to minimize memory requirements while maintaining detection performance. For very large datasets, the system supports data sampling and feature selection strategies that can reduce computational requirements while preserving detection accuracy.

The modular architecture enables selective deployment of system components based on specific requirements and constraints. For example, in resource-constrained environments, simpler models with lower computational requirements can be deployed, while high-performance environments can leverage the full suite of detection algorithms.

### Integration and Deployment Strategies

The system provides multiple deployment options to accommodate different operational environments and integration requirements. The REST API interface enables integration with existing monitoring and control systems through standard HTTP protocols. The API supports both real-time streaming data processing and batch analysis of historical data, providing flexibility for different use cases.

For embedded or edge computing deployments, the system supports model export and optimization for resource-constrained environments. Trained models can be exported in standard formats and deployed using lightweight inference engines that minimize resource requirements while maintaining detection accuracy.

The system includes comprehensive logging and monitoring capabilities that enable operational oversight and performance tracking. Detailed logs capture system performance metrics, detection results, and operational events, enabling both real-time monitoring and historical analysis of system behavior.

Configuration management supports both static configuration files and dynamic configuration updates, enabling operational adjustments without system restarts. This capability is particularly important for production deployments where detection thresholds and model parameters may need adjustment based on changing operational conditions or performance requirements.


