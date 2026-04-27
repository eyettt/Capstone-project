// bilanService.js

function calculatePredictiveBilan(equipmentList, coefficients) {
  const { ku, ks, kr } = coefficients;

  if (!equipmentList || !ku || !ks || !kr) {
    throw new Error('Invalid input: Missing equipment list or coefficients.');
  }

  // P_total = Σ (Quantity * Pn * Ku * Ks)
  const totalActivePowerW = equipmentList.reduce((sum, item) => {
    return sum + (item.quantity * item.powerW * ku * ks);
  }, 0);

  // Q_total = Σ (P_calc * tan(acos(cosφ)))
  const totalReactivePowerVAR = equipmentList.reduce((sum, item) => {
    const pCalc = item.quantity * item.powerW * ku * ks;
    const validPowerFactor = Math.max(-1, Math.min(1, item.powerFactor));
    const qCalc = pCalc * Math.tan(Math.acos(validPowerFactor));
    return sum + qCalc;
  }, 0);
  
  // S_total = sqrt(P_total² + Q_total²)
  const totalApparentPowerVA = Math.sqrt(
    Math.pow(totalActivePowerW, 2) + Math.pow(totalReactivePowerVAR, 2)
  );
    
  // S_design = S_total * Kr
  const designApparentPowerVA = totalApparentPowerVA * kr;

  return {
    totalActivePowerW,
    totalReactivePowerVAR,
    totalApparentPowerVA,
    designApparentPowerVA,
  };
}

module.exports = { calculatePredictiveBilan };