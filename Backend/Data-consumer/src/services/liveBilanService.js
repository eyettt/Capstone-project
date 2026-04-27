// backend/Data-consumer/src/services/liveBilanService.js
const { InfluxDB } = require('@influxdata/influxdb-client');

async function executeBilanQuery(queryApi, fluxQuery) {
  const results = {};
  await new Promise((resolve, reject) => {
    queryApi.queryRows(fluxQuery, {
      next(row, tableMeta) {
        const o = tableMeta.toObject(row);
        // Group results by machine name
        if (!results[o.machine_name]) {
          results[o.machine_name] = { machine_name: o.machine_name };
        }
        // Add the metric to the correct machine
        results[o.machine_name][o.metric] = o._value;
      },
      error(error) {
        console.error('Error executing Live Bilan query:', error);
        reject(error);
      },
      complete() {
        console.log('Live Bilan analysis finished successfully.');
        resolve();
      },
    });
  });
  return Object.values(results);
}

// These two functions call the new, more robust query generator
async function analyzeMachinePerformance(queryApi, bucket, machineName, startTime, endTime) {
  const fluxQuery = createFluxQuery(bucket, startTime, endTime, `|> filter(fn: (r) => r.machine_name == "${machineName}")`);
  return executeBilanQuery(queryApi, fluxQuery);
}

async function analyzeAllMachines(queryApi, bucket, startTime, endTime) {
  const fluxQuery = createFluxQuery(bucket, startTime, endTime, ""); // No machine filter
  return executeBilanQuery(queryApi, fluxQuery);
}

// NEW: More robust, simplified query generator without pivot()
function createFluxQuery(bucket, startTime, endTime, machineFilter) {
  const priceDay = 0.290;
  const priceSummerPeak = 0.417;
  const priceEveningPeak = 0.377;
  const priceNight = 0.222;

  return `
    import "timezone"
    import "date"
    option location = timezone.location(name: "Africa/Tunis")

    data = from(bucket: "${bucket}")
      |> range(start: ${startTime}, stop: ${endTime})
      |> filter(fn: (r) => r._measurement == "power_metrics")
      ${machineFilter} // Apply machine filter here

    data_grouped = data |> group(columns: ["machine_name"])

    peakVA = data_grouped |> filter(fn: (r) => r.group == "totals" and r._field == "total_apparent_power") |> max() |> map(fn: (r) => ({ machine_name: r.machine_name, _value: r._value / 1000.0, metric: "peak_kVA" }))
    avgPF = data_grouped |> filter(fn: (r) => r.group == "totals" and r._field == "total_power_factor") |> mean() |> map(fn: (r) => ({ machine_name: r.machine_name, _value: r._value, metric: "avg_power_factor" }))
    
    energyData = data_grouped |> filter(fn: (r) => r.group == "energy" and r._field == "active_energy") |> difference(nonNegative: true)
    
    totalKWh = energyData |> sum() |> map(fn: (r) => ({ machine_name: r.machine_name, _value: r._value / 1000.0, metric: "total_kWh" }))
      
    totalCost = energyData
      |> map(fn: (r) => {
          month = date.month(t: r._time)
          hour = date.hour(t: r._time)
          currentPrice = if month >= 6 and month <= 8 then
            if hour >= 8 and hour < 14 then ${priceSummerPeak} else if hour >= 19 and hour < 22 then ${priceEveningPeak} else if (hour >= 6 and hour < 8) or (hour >= 14 and hour < 19) then ${priceDay} else ${priceNight}
          else
            if hour >= 18 and hour < 21 then ${priceEveningPeak} else if hour >= 7 and hour < 18 then ${priceDay} else ${priceNight}
          return {r with _value: (r._value / 1000.0) * currentPrice}
      })
      |> sum()
      |> map(fn: (r) => ({ machine_name: r.machine_name, _value: r._value, metric: "total_cost_dnt" }))

    union(tables: [peakVA, avgPF, totalKWh, totalCost])
  `;
}

module.exports = { analyzeMachinePerformance, analyzeAllMachines };