/**
 * Test Email Service - All emails sent to nishant.techdawn@gmail.com
 * For testing both inbound and outbound email functionality
 */

const TEST_EMAIL = "nishant.techdawn@gmail.com";
const TEST_MODE = process.env.NODE_ENV !== "production" && process.env.TEST_MODE === "true";

export function getTestRecipient(originalEmail: string): string {
  // In test mode, all emails go to the test address
  return TEST_MODE ? TEST_EMAIL : originalEmail;
}

export function isTestMode(): boolean {
  return TEST_MODE;
}

export function getTestEmailAddress(): string {
  return TEST_EMAIL;
}

/**
 * Test lead data for comprehensive email testing
 */
export const TEST_LEADS = [
  {
    id: "test_welcome_001",
    name: "Nishant Kumar",
    email: TEST_EMAIL,
    company: "TechDawn Technologies",
    projectType: "AI System",
    budget: "high",
    timeline: "immediately",
    score: 9,
    status: "qualified"
  },
  {
    id: "test_qualification_002",
    name: "Sarah Johnson",
    email: TEST_EMAIL,
    company: "InnovateAI Solutions",
    projectType: "ML Model",
    budget: "medium",
    timeline: "month",
    score: 7,
    status: "engaged"
  },
  {
    id: "test_proposal_003",
    name: "Michael Chen",
    email: TEST_EMAIL,
    company: "DataSmart Corp",
    projectType: "AI Agent",
    budget: "high",
    timeline: "immediately",
    score: 8,
    status: "hot"
  },
  {
    id: "test_followup_004",
    name: "Emily Rodriguez",
    email: TEST_EMAIL,
    company: "FutureTech Labs",
    projectType: "NLP System",
    budget: "medium",
    timeline: "quarter",
    score: 6,
    status: "qualified"
  },
  {
    id: "test_nurture_005",
    name: "David Park",
    email: TEST_EMAIL,
    company: "AutomateNow Inc",
    projectType: "Decision Intelligence",
    budget: "low",
    timeline: "month",
    score: 5,
    status: "new"
  }
];

/**
 * Email sequences to test
 */
export const EMAIL_SEQUENCES = [
  "welcome",
  "qualification", 
  "proposal",
  "followup",
  "nurture"
];

export default {
  getTestRecipient,
  isTestMode,
  getTestEmailAddress,
  TEST_LEADS,
  EMAIL_SEQUENCES
};
