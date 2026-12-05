export function calculateRisk({ precipitationSumMm, currentRainMm, recentReportCount }) {
  const reasons = [];

  if (precipitationSumMm >= 10) reasons.push("Heavy rain expected in the next 6 hours");
  if (currentRainMm >= 2) reasons.push("It is raining heavily now");
  if (recentReportCount >= 2) reasons.push("Several recent flood reports in this area");

  if (reasons.length > 0) {
    return { level: "High", reasons };
  }

  if (precipitationSumMm >= 3) reasons.push("Moderate rain expected in the next 6 hours");
  if (currentRainMm >= 0.5) reasons.push("Light rain is falling now");
  if (recentReportCount >= 1) reasons.push("A recent flood report exists for this area");

  if (reasons.length > 0) {
    return { level: "Medium", reasons };
  }

  return {
    level: "Low",
    reasons: ["No heavy rain in the short forecast and no recent flood reports"],
  };
}