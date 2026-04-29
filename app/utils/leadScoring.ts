interface Memory {
  revenue: string;
  mainProblem: string;
  intentScore: number;
  automationLevel: string;
}

export function calculateLeadScore(memory: Memory): number {
  let score = 0;

  // Revenue scoring
  if (memory.revenue) {
    const revenueNum = parseInt(memory.revenue.replace(/[^0-9]/g, ""));
    if (revenueNum >= 5000000) score += 3; // ₹50L+
    else if (revenueNum >= 1000000) score += 2; // ₹10L+
    else if (revenueNum >= 500000) score += 1; // ₹5L+
  }

  // Problem clarity scoring
  if (memory.mainProblem && memory.mainProblem.length > 20) {
    score += 2;
  } else if (memory.mainProblem && memory.mainProblem.length > 10) {
    score += 1;
  }

  // Intent scoring
  if (memory.intentScore >= 8) score += 2;
  else if (memory.intentScore >= 5) score += 1;

  // Automation level scoring
  if (memory.automationLevel === "none" || memory.automationLevel === "low") {
    score += 2;
  } else if (memory.automationLevel === "medium") {
    score += 1;
  }

  return Math.min(score, 10); // Max score of 10
}

export function getLeadTier(score: number): string {
  if (score >= 7) return "hot";
  if (score >= 4) return "warm";
  return "cold";
}
