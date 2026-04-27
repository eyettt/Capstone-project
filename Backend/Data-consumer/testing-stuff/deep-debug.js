const mqtt = require('mqtt');

// --- 🚨 New Debugging Step ---
// This enables verbose, low-level logging for all MQTT packets.
// Must be placed before any connect() call.
mqtt.Client.prototype.debug = console.log;

// --- Configuration ---
const mqttBrokerUrl = 'mqtt://localhost:1883';
const mqttUsername = 'Eyet-mosquitto';
const mqttPassword = 'Eyet@1234'; // Your password
const mqttTopic = '/devices/#';
const clientId = `deep-debug-test-${Math.random().toString(16).slice(2, 10)}`;

const options = {
    clientId: clientId,
    username: mqttUsername,
    password: mqttPassword,
    protocolVersion: 4,
    clean: true,
};

console.log('--- Starting Final Debug Test ---');
const client = mqtt.connect(mqttBrokerUrl, options);

client.on('connect', () => {
    console.log('✅ CONNECT event fired.');
    client.subscribe(mqttTopic, { qos: 1 }, (err, granted) => {
        if (err) {
            console.error("🔥 SUBSCRIBE failed:", err);
        } else {
            // This will show us exactly what the broker granted
            console.log("✅ SUBSCRIBE successful. Granted subscriptions:", granted);
        }
    });
});

// --- Low-Level Packet Listener ---
client.on('packetreceive', (packet) => {
    console.log(`[PACKET RECEIVED]: ${packet.cmd}`);
});

client.on('message', (topic, payload) => {
    console.log(`🎉 SUCCESS! Message received on topic ${topic}: ${payload.toString()}`);
    client.end();
});

client.on('error', (err) => {
    console.error('🔥 ERROR event fired:', err);
});

client.on('offline', () => {
    console.log('🌐 OFFLINE event fired.');
});