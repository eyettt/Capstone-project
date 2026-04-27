const mqtt = require('mqtt');

// --- Configuration ---
const mqttBrokerUrl = 'mqtt://localhost:1883';
const mqttUsername = 'Eyet-mosquitto';
const mqttPassword = 'Eyet@1234'; // Your password
const testTopic = 'self/test/topic';

// --- Enhanced Connection Options ---
const options = {
    clientId: `node-final-test-${Date.now()}`, // Unique ID using timestamp
    username: mqttUsername,
    password: mqttPassword,
    protocolVersion: 4, // Force MQTT v3.1.1 for max compatibility
    clean: true,
    reconnectPeriod: 1000,
};

console.log('Attempting to connect with enhanced options...');
const client = mqtt.connect(mqttBrokerUrl, options);

// --- Connection State Monitoring ---
client.on('connect', () => {
    console.log('✅ [connect] - Client connected! Subscribing...');
    client.subscribe(testTopic, (err) => {
        if (!err) {
            console.log(`✅ [subscribe] - Subscribed to ${testTopic}. Publishing test message...`);
            // After subscribing, publish a message to the same topic
            client.publish(testTopic, 'Hello, world!');
        }
    });
});

client.on('reconnect', () => console.log('🔄 [reconnect] - Client is reconnecting...'));
client.on('close', () => console.log('❌ [close] - Connection closed.'));
client.on('offline', () => console.log('🌐 [offline] - Client is offline.'));
client.on('error', (err) => console.error('🔥 [error] - An error occurred:', err));

// --- Message Reception ---
client.on('message', (topic, payload) => {
    console.log(`🎉 SUCCESS! Message received on topic ${topic}: ${payload.toString()}`);
    // If we received our own message, the test is a success.
    if (topic === testTopic && payload.toString() === 'Hello, world!') {
        console.log('✅ Test Passed!');
        client.end(); // Close the connection
        process.exit(0); // Exit successfully
    }
});

// --- Timeout ---
// If we don't receive the message in 5 seconds, the test fails.
setTimeout(() => {
    console.error('❌ Test Failed: Timed out after 5 seconds. No message received.');
    client.end();
    process.exit(1); // Exit with an error code
}, 5000);