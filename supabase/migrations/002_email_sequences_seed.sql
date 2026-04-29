-- Seed data for email sequences
-- Run this after the initial schema is created

-- Update High-Value Lead Sequence with actual emails
UPDATE email_sequences 
SET emails = '[
  {
    "delay": 0,
    "subject": "{{name}}, your personalized AI strategy is ready",
    "template": "Hi {{name}},\n\nBased on our conversation about {{company}}, I''ve created a personalized AI implementation strategy for you.\n\n**Your Key Challenge:** {{main_problem}}\n\n**Recommended Solution:**\n{{recommended_systems}}\n\n**Expected ROI:**\n{{expected_outcomes}}\n\n**Implementation Timeline:**\n{{implementation_phases}}\n\nReady to see the full strategy? [View Complete Strategy]\n\nBest,\nExile - AI Expert Agent",
    "personalization": {
      "useStrategy": true,
      "includeROI": true,
      "includeCaseStudies": true
    },
    "cta": {
      "text": "View Complete Strategy",
      "link": "https://exilence.app/strategy/{{lead_id}}",
      "type": "view_demo"
    }
  },
  {
    "delay": 48,
    "subject": "Quick question about {{company}}''s AI implementation",
    "template": "Hi {{name}},\n\nI noticed you viewed your AI strategy but haven''t taken the next step yet.\n\nQuick question: What''s the biggest blocker preventing {{company}} from moving forward with AI implementation?\n\nIs it:\n- Budget concerns?\n- Uncertainty about ROI?\n- Technical complexity?\n- Timeline pressure?\n- Need internal buy-in?\n\nLet me know and I can provide specific guidance.\n\nBest,\nExile",
    "personalization": {
      "useStrategy": false,
      "includeROI": false,
      "includeCaseStudies": false
    },
    "cta": {
      "text": "Reply to this email",
      "link": "mailto:exile@exilence.app",
      "type": "none"
    }
  },
  {
    "delay": 120,
    "subject": "How {{similar_company}} achieved {{roi_result}} with AI",
    "template": "Hi {{name}},\n\nI wanted to share a quick case study that might resonate with {{company}}.\n\n**Company:** {{similar_company}} ({{similar_industry}})\n**Challenge:** {{similar_challenge}}\n**Solution:** {{similar_solution}}\n**Results:** {{roi_result}}\n\nThe implementation took {{timeline}} and paid for itself within {{payback_period}}.\n\nWould you like to discuss how we can achieve similar results for {{company}}?\n\n[Book a Strategy Call]\n\nBest,\nExile",
    "personalization": {
      "useStrategy": false,
      "includeROI": true,
      "includeCaseStudies": true
    },
    "cta": {
      "text": "Book a Strategy Call",
      "link": "https://exilence.app/book/{{lead_id}}",
      "type": "book_call"
    }
  },
  {
    "delay": 240,
    "subject": "Final follow-up: {{company}}''s AI opportunity",
    "template": "Hi {{name}},\n\nThis is my final follow-up regarding the AI implementation strategy I prepared for {{company}}.\n\nI understand timing might not be right, or priorities may have shifted. That''s completely fine.\n\nIf AI becomes a priority in the future, I''ll be here to help. Your strategy will remain valid for the next 6 months.\n\nJust reply to this email when you''re ready to explore.\n\nWishing {{company}} continued success,\nExile\n\nP.S. If you have any quick questions about AI implementation in general, feel free to ask. Always happy to help!",
    "personalization": {
      "useStrategy": false,
      "includeROI": false,
      "includeCaseStudies": false
    },
    "cta": {
      "text": "Reply with questions",
      "link": "mailto:exile@exilence.app",
      "type": "none"
    }
  }
]'::jsonb
WHERE name = 'High-Value Lead Sequence';

-- Update Medium-Value Lead Sequence
UPDATE email_sequences 
SET emails = '[
  {
    "delay": 24,
    "subject": "{{name}}, here''s how AI can help {{company}}",
    "template": "Hi {{name}},\n\nThanks for chatting with me about {{company}}. Based on our conversation, I''ve identified some AI opportunities for your business.\n\n**Your Industry:** {{industry}}\n**Key Opportunity:** {{main_problem}}\n\n**How AI Can Help:**\n{{recommended_systems}}\n\n**Expected Impact:**\n{{expected_outcomes}}\n\nWant to see the full analysis? [View AI Strategy]\n\nBest,\nExile",
    "personalization": {
      "useStrategy": true,
      "includeROI": true,
      "includeCaseStudies": true
    },
    "cta": {
      "text": "View AI Strategy",
      "link": "https://exilence.app/strategy/{{lead_id}}",
      "type": "view_demo"
    }
  },
  {
    "delay": 168,
    "subject": "Still considering AI for {{company}}?",
    "template": "Hi {{name}},\n\nI wanted to check in about the AI strategy I shared for {{company}}.\n\nIf you''re still evaluating whether AI makes sense for your business, here are some resources that might help:\n\n**ROI Calculator:** Estimate your potential returns\n**Case Studies:** See how similar companies succeeded\n**FAQ:** Common questions about AI implementation\n\n[Access Resources]\n\nOr if you''d prefer to talk through your specific situation, feel free to reply to this email.\n\nBest,\nExile",
    "personalization": {
      "useStrategy": false,
      "includeROI": true,
      "includeCaseStudies": true
    },
    "cta": {
      "text": "Access Resources",
      "link": "https://exilence.app/resources",
      "type": "view_demo"
    }
  },
  {
    "delay": 336,
    "subject": "Last check-in: AI for {{company}}",
    "template": "Hi {{name}},\n\nI''ll keep this brief - I know you''re busy running {{company}}.\n\nIf AI implementation is still on your roadmap for this year, I''d love to help you plan it out.\n\nIf not, no worries at all. I''ll check back in a few months to see if priorities have shifted.\n\nEither way, wishing you and {{company}} success!\n\nBest,\nExile",
    "personalization": {
      "useStrategy": false,
      "includeROI": false,
      "includeCaseStudies": false
    },
    "cta": {
      "text": "Reply if interested",
      "link": "mailto:exile@exilence.app",
      "type": "none"
    }
  }
]'::jsonb
WHERE name = 'Medium-Value Lead Sequence';

-- Update Low-Value Lead Sequence
UPDATE email_sequences 
SET emails = '[
  {
    "delay": 72,
    "subject": "AI resources for {{company}}",
    "template": "Hi {{name}},\n\nThanks for stopping by Exilence. I wanted to share some resources that might be helpful as you explore AI for {{company}}.\n\n**Getting Started with AI:**\n- AI Readiness Checklist\n- ROI Calculator\n- Industry-specific guides\n\n**All free resources here:** [Access Resources]\n\nIf you have any questions while reviewing, feel free to reach out.\n\nBest,\nExile",
    "personalization": {
      "useStrategy": false,
      "includeROI": false,
      "includeCaseStudies": false
    },
    "cta": {
      "text": "Access Resources",
      "link": "https://exilence.app/resources",
      "type": "view_demo"
    }
  },
  {
    "delay": 504,
    "subject": "Following up on AI exploration",
    "template": "Hi {{name}},\n\nI hope {{company}} is doing well. I wanted to check if you had a chance to review the AI resources I shared.\n\nIf AI isn''t a priority right now, that''s completely understandable. Business priorities shift all the time.\n\nI''ll keep you on our occasional newsletter list with useful AI insights. You can unsubscribe anytime if it''s not relevant.\n\nBest,\nExile",
    "personalization": {
      "useStrategy": false,
      "includeROI": false,
      "includeCaseStudies": false
    },
    "cta": {
      "text": "Unsubscribe",
      "link": "https://exilence.app/unsubscribe?email={{email}}",
      "type": "none"
    }
  }
]'::jsonb
WHERE name = 'Low-Value Lead Sequence';

-- Update Re-engagement Sequence
UPDATE email_sequences 
SET emails = '[
  {
    "delay": 168,
    "subject": "{{name}}, did AI implementation fall off the radar?",
    "template": "Hi {{name}},\n\nI noticed you were interested in AI for {{company}} a few weeks ago but we haven''t connected since.\n\nDid the project get deprioritized? Or is there something specific holding you back?\n\nI''d love to help if I can. Sometimes a quick conversation can clarify the path forward.\n\n[Book a 15-min Chat]\n\nBest,\nExile",
    "personalization": {
      "useStrategy": false,
      "includeROI": false,
      "includeCaseStudies": false
    },
    "cta": {
      "text": "Book a 15-min Chat",
      "link": "https://exilence.app/book/{{lead_id}}?type=quick",
      "type": "book_call"
    }
  },
  {
    "delay": 336,
    "subject": "One more thing about {{company}} and AI",
    "template": "Hi {{name}},\n\nI''ll keep this short since you''re probably busy with {{company}}.\n\nI just wanted to share one insight: Companies in the {{industry}} space that implemented AI {{timeframe}} ago are now seeing an average of {{avg_roi}} ROI.\n\nIf you''re curious about what that could mean specifically for {{company}}, let me know.\n\nOtherwise, I won''t follow up again unless you reach out.\n\nBest,\nExile",
    "personalization": {
      "useStrategy": false,
      "includeROI": true,
      "includeCaseStudies": false
    },
    "cta": {
      "text": "Learn More",
      "link": "https://exilence.app/resources/{{industry}}",
      "type": "view_demo"
    }
  }
]'::jsonb
WHERE name = 'Re-engagement Sequence';
