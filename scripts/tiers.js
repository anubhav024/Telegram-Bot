// Example tiers (can adjust ranges)
function getTier(balance) {
  if (balance >= 1000) return { tier: "Gold", benefits: "Priority support, VIP access" };
  if (balance >= 500) return { tier: "Silver", benefits: "Early access, free giveaways" };
  if (balance >= 100) return { tier: "Bronze", benefits: "Basic access" };
  return { tier: "None", benefits: "No benefits available" };
}

module.exports = { getTier };
// This script defines tiers based on user balance