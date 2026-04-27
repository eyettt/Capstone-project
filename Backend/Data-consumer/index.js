require('dotenv').config();

const mqtt = require('mqtt');
const { InfluxDB, Point } = require('@influxdata/influxdb-client');
const { BucketsAPI, OrgsAPI } = require('@influxdata/influxdb-client-apis');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Service imports
const bilanService = require('./src/services/bilanService');
const liveBilanService = require('./src/services/liveBilanService');
const { sendAccessRequestEmail } = require('./src/services/emailService');
const superadminRoutes = require('./src/routes/superadmin'); 

// Route imports
const authRoutes = require('./src/routes/auth');
const machineRoutes = require('./src/routes/machines');
const userRoutes = require('./src/routes/users');
const profileRoutes = require('./src/routes/profile');

// --- MongoDB Connection ---
const MONGO_URL = 'mongodb://mongoadmin:secret@mongo:27017/energy_platform?authSource=admin';
mongoose.connect(MONGO_URL)
    .then(() => console.log('✅ Connected to MongoDB!'))
    .catch(err => console.error('🔥 MongoDB Connection Error:', err));

// --- InfluxDB Configuration ---
const influxUrl = 'http://influxdb:8086';
const influxToken = process.env.INFLUX_TOKEN || '9CkOg-HqsEQGwUXTu0UpQqq4JTwf_wg6IAI_-OHrtZr_1yeZ2fk3LH0bRjOKO839Pb22WxKLdcvEBfXoi8ZjxA==';
const influxOrg = 'my-org';
const influxBucket = '3-phase-data';

// --- MQTT Configuration ---
const mqttBrokerUrl = 'mqtt://mosquitto:1883';
const mqttUsername = 'Eyet-mosquitto';
const mqttPassword = 'Eyet@1234';
const mqttTopic = '/data/#'; // Updated to new topic structure

const options = {
    clientId: `node-consumer-${Math.random().toString(16).slice(2, 10)}`,
    username: mqttUsername,
    password: mqttPassword,
    protocolVersion: 4,
    clean: true,
    reconnectPeriod: 1000,
};

// --- InfluxDB Client ---
const influxDB = new InfluxDB({ url: influxUrl, token: influxToken });
const writeApi = influxDB.getWriteApi(influxOrg, influxBucket, 'ns', {
  batchSize: 20,
  flushInterval: 5000,
});
const queryApi = influxDB.getQueryApi(influxOrg);
console.log(`🔌 InfluxDB Client Initialized.`);

// --- MQTT Client ---
const mqttClient = mqtt.connect(mqttBrokerUrl, options);

mqttClient.on('connect', () => {
    console.log('✅ [connect] - Client connected to MQTT Broker!');
    mqttClient.subscribe(mqttTopic, (err) => {
        if (!err) console.log(`✅ [subscribe] - Subscribed to topic: ${mqttTopic}`);
    });
});

mqttClient.on('error', (err) => console.error('🔥 [error] - An MQTT error occurred:', err));

mqttClient.on('message', (topic, payload) => {
    try {
        const message = payload.toString();
        const parts = topic.split('/');
        
        // Parse new topic structure: /data/<org_id>/<machine_name>/<group>/<metric>
        if (parts.length < 6) return;
        
        const orgId = parts[2]; // Extract organization ID
        const machineName = parts[3];
        const group = parts[4];
        const metric = parts[5];
        
        if (group === 'timestamp') return;
        const value = parseFloat(message);
        if (isNaN(value)) return;
        
        const point = new Point('power_metrics')
            .tag('org_id', orgId) // Add organization ID as tag
            .tag('machine_name', machineName)
            .tag('group', group)
            .floatField(metric, value);
            
        writeApi.writePoint(point);
        console.log(`📊 Stored data for org ${orgId}, machine ${machineName}, metric ${metric}: ${value}`);
    } catch (e) {
        console.error('An error occurred while processing a message:', e);
    }
});

// --- Express API Server ---
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// --- API ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/machines', machineRoutes);
app.use('/api/users', userRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/superadmin', superadminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => res.status(200).json({ status: 'API is running' }));

app.post('/api/bilan/predict', (req, res) => {
  try {
    const { equipmentList, coefficients } = req.body;
    if (!equipmentList || !coefficients) return res.status(400).json({ error: 'Missing equipment list or coefficients' });
    const result = bilanService.calculatePredictiveBilan(equipmentList, coefficients);
    res.status(200).json(result);
  } catch (error) {
    console.error('Bilan calculation failed:', error);
    res.status(500).json({ error: 'An internal error occurred during calculation.' });
  }
});

app.post('/api/live-bilan', async (req, res) => {
  try {
    const { machineName, startTime, endTime } = req.body;
    if (!startTime || !endTime) return res.status(400).json({ error: 'Missing startTime or endTime' });
    let results;
    if (machineName && machineName !== 'all') {
      results = await liveBilanService.analyzeMachinePerformance(queryApi, influxBucket, machineName, startTime, endTime);
    } else {
      results = await liveBilanService.analyzeAllMachines(queryApi, influxBucket, startTime, endTime);
    }
    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to perform live bilan analysis.' });
  }
});

app.post('/api/request-access', async (req, res) => {
    try {
        await sendAccessRequestEmail(req.body);
        res.status(200).json({ message: 'Request received. We will contact you shortly.' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to send access request.' });
    }
});

app.listen(PORT, () => {
  console.log(`🚀 API server is live and listening on http://localhost:${PORT}`);
});

// --- GRACEFUL SHUTDOWN ---
const cleanup = async () => {
    console.log('\nCleaning up resources...');
    try {
        await writeApi.close();
        console.log('InfluxDB write buffer flushed and closed.');
        mqttClient.end();
        console.log('MQTT client disconnected.');
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
        process.exit(0);
    } catch (e) {
        console.error('Error during cleanup:', e);
        process.exit(1);
    }
};
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);