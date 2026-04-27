const mqtt = require('mqtt');
const { InfluxDB, Point } = require('@influxdata/influxdb-client');

// --- InfluxDB Configuration ---
const influxUrl = 'http://localhost:8086'; // Assumes InfluxDB is exposed on the host
const influxToken = 'my-super-secret-token';
const influxOrg = 'my-org';
const influxBucket = 'my-bucket';

const influxClient = new InfluxDB({ url: influxUrl, token: influxToken });
const writeApi = influxClient.getWriteApi(influxOrg, influxBucket);
console.log('InfluxDB client initialized.');

// --- MQTT Client Configuration ---
const brokerUrl = 'mqtt://localhost:1883';
const options = {
  clientId: `mqtt_consumer_${Math.random().toString(16).slice(3)}`,
  connectTimeout: 4000,
  username: 'node-consumer',
  password: 'YOUR_SECURE_PASSWORD_FOR_NODE', // Replace with your actual password
  reconnectPeriod: 1000,
  clean: true,
};

console.log(`Attempting to connect to MQTT broker at ${brokerUrl}`);
const client = mqtt.connect(brokerUrl, options);

// --- MQTT Event Handlers ---
client.on('connect', (connack) => {
  console.log(`MQTT client connected to broker. CONNACK:`, connack);
  const topic = 'devices/esp32/status';
  client.subscribe(topic, { qos: 1 }, (err, granted) => {
    if (err) {
      console.error('Subscription failed:', err);
      return;
    }
    console.log(`Successfully subscribed to topic: ${granted.topic} with QoS ${granted.qos}`);
  });
});

client.on('message', (topic, payload) => {
  console.log(`Received raw message on topic '${topic}': ${payload.toString()}`);
  try {
    const data = JSON.parse(payload.toString());

    // Validate incoming data
    if (typeof data.temperature!== 'number' |

 typeof data.humidity!== 'number') {
      console.warn('Received malformed payload:', data);
      return;
    }

    const point = new Point('environment')
     .tag('device', 'esp32-1') // Example tag
     .floatField('temperature', data.temperature)
     .floatField('humidity', data.humidity);

    writeApi.writePoint(point);
    console.log(`Successfully wrote data to InfluxDB: temp=${data.temperature}, humidity=${data.humidity}`);

  } catch (e) {
    console.error('Error processing message or writing to InfluxDB:', e);
  }
});

client.on('error', (error) => {
  console.error('MQTT client error:', error);
});

client.on('reconnect', () => {
  console.log('MQTT client is attempting to reconnect...');
});

client.on('close', () => {
  console.log('MQTT client connection has been closed.');
});

client.on('offline', () => {
  console.log('MQTT client is now offline.');
});

// --- Graceful Shutdown ---
process.on('SIGINT', () => {
  console.log('Caught interrupt signal. Closing connections...');
  client.end(true, () => {
    console.log('MQTT client disconnected.');
    writeApi
     .close()
     .then(() => {
        console.log('InfluxDB write API closed.');
        process.exit(0);
      })
     .catch(e => {
        console.error('Error closing InfluxDB write API', e);
        process.exit(1);
      });
  });
});