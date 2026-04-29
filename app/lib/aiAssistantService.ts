/**
 * AI Assistant Service - Exile
 * Handles AI responses that only trigger when addressed by name
 */

export interface AIResponse {
  shouldRespond: boolean;
  response: string;
  responseType: 'greeting' | 'opinion' | 'suggestion' | 'how_to' | 'general';
}

/**
 * Check if AI should respond based on message content
 * AI (Exile) only responds when addressed by name
 */
export function shouldAIRespond(message: string): boolean {
  const triggers = [
    'hi exile',
    'hello exile',
    'hey exile',
    'exile',
    'what do you think exile',
    'what do you think, exile',
    'suggestion exile',
    'suggestion, exile',
    'how will we achieve this exile',
    'how will we achieve this, exile',
    'exile help',
    'help exile',
    'exile what',
    'what exile',
  ];

  const lowerMessage = message.toLowerCase().trim();
  return triggers.some(trigger => lowerMessage.includes(trigger));
}

/**
 * Detect response type based on message content
 */
export function detectResponseType(message: string): AIResponse['responseType'] {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('hi') || lowerMessage.includes('hello') || lowerMessage.includes('hey')) {
    return 'greeting';
  }
  
  if (lowerMessage.includes('what do you think') || lowerMessage.includes('opinion') || lowerMessage.includes('suggestion')) {
    return 'opinion';
  }
  
  if (lowerMessage.includes('how will we') || lowerMessage.includes('how to') || lowerMessage.includes('how do')) {
    return 'how_to';
  }
  
  if (lowerMessage.includes('suggest') || lowerMessage.includes('recommendation')) {
    return 'suggestion';
  }

  return 'general';
}

/**
 * Generate AI response based on context and message type
 */
export async function generateAIResponse(
  message: string,
  context: {
    leadName?: string;
    leadCompany?: string;
    topic?: string;
    transcript?: string;
  }
): Promise<AIResponse> {
  const shouldRespond = shouldAIRespond(message);
  
  if (!shouldRespond) {
    return {
      shouldRespond: false,
      response: '',
      responseType: 'general',
    };
  }

  const responseType = detectResponseType(message);
  let response = '';

  switch (responseType) {
    case 'greeting':
      response = `Hello! I'm Exile, here to help with any questions about the project.`;
      break;
      
    case 'opinion':
      response = generateOpinionResponse(context);
      break;
      
    case 'suggestion':
      response = generateSuggestionResponse(context);
      break;
      
    case 'how_to':
      response = generateHowToResponse(context, message);
      break;
      
    case 'general':
      response = generateGeneralResponse(context, message);
      break;
  }

  return {
    shouldRespond: true,
    response,
    responseType,
  };
}

/**
 * Generate opinion response
 */
function generateOpinionResponse(context: any): string {
  if (context.topic) {
    return `Based on our discussion about ${context.topic}, I think this is a solid approach. The key consideration is ensuring proper integration with existing systems.`;
  }
  return `I think this direction makes sense given the requirements. We should focus on incremental implementation to minimize risk.`;
}

/**
 * Generate suggestion response
 */
function generateSuggestionResponse(context: any): string {
  if (context.topic) {
    return `I suggest we start with a pilot implementation for ${context.topic}. This allows us to validate the approach before full rollout.`;
  }
  return `I suggest we proceed with the proposed timeline and address any blockers as they arise.`;
}

/**
 * Generate how-to response
 */
function generateHowToResponse(context: any, message: string): string {
  // Extract the topic from the message
  const topicMatch = message.match(/how (will|do|to) (we|you)?\s*(.+?)\??/i);
  const topic = topicMatch ? topicMatch[3] : context.topic || 'this';
  
  return `To achieve ${topic}, we'll take a phased approach: 1) Assessment and planning, 2) Development and integration, 3) Testing and validation, 4) Deployment and monitoring. Each phase builds on the previous one.`;
}

/**
 * Generate general response
 */
function generateGeneralResponse(context: any, message: string): string {
  return `I'm here to help. Could you please clarify what you'd like me to assist with?`;
}

/**
 * Check if message is a direct address to Exile
 */
export function isDirectAddress(message: string): boolean {
  const patterns = [
    /^exile/i,
    /^hi exile/i,
    /^hello exile/i,
    /^hey exile/i,
  ];
  
  return patterns.some(pattern => pattern.test(message.trim()));
}

/**
 * Extract the question or request from a message addressed to Exile
 */
export function extractRequest(message: string): string {
  // Remove the address part
  let cleaned = message
    .replace(/^exile[:,]?\s*/i, '')
    .replace(/^hi exile[:,]?\s*/i, '')
    .replace(/^hello exile[:,]?\s*/i, '')
    .replace(/^hey exile[:,]?\s*/i, '')
    .trim();
  
  return cleaned;
}
