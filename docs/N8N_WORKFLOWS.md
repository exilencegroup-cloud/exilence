# n8n Automation Workflow Specifications

## Overview

This document defines the n8n automation workflows for the AI Growth Engine. These workflows handle the complete content lifecycle from generation to distribution and performance tracking.

## Required n8n Setup

### Credentials Needed

1. **Exilence API**
   - Name: `exilence-api`
   - Type: Header Auth
   - Value: `Bearer <internal-api-key>`

2. **OpenAI**
   - Name: `openai-api`
   - Type: OpenAI API
   - API Key: From environment

3. **Supabase**
   - Name: `supabase-service`
   - Type: Supabase API
   - URL: `https://<project>.supabase.co`
   - Service Role Key: From environment

4. **Search Console** (for performance data)
   - Name: `google-search-console`
   - Type: OAuth2

## Workflow 1: Weekly Content Generation

**Trigger**: Schedule (Every Tuesday and Friday at 10:00 AM)
**Purpose**: Generate 2 case studies per week automatically

```json
{
  "name": "AI Growth - Weekly Content Generation",
  "nodes": [
    {
      "type": "n8n-nodes-base.scheduleTrigger",
      "name": "Weekly Trigger",
      "parameters": {
        "rule": {
          "interval": [{"field": "weekday", "value": "tuesday"}, {"field": "weekday", "value": "friday"}],
          "time": "10:00"
        }
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Fetch Topics",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/topics",
        "method": "GET",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth"
      }
    },
    {
      "type": "n8n-nodes-base.function",
      "name": "Select Best Topic",
      "parameters": {
        "functionCode": "// Select topic with highest opportunity_score\nconst topics = $input.all()[0].json;\nconst sorted = topics.sort((a, b) => b.opportunity_score - a.opportunity_score);\nreturn {\n  topic: sorted[0] || null\n};"
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Generate Case Study",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/generate",
        "method": "POST",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "body": {
          "topic": "={{ $json.topic.name }}",
          "targetAudience": "enterprise decision makers",
          "intent": "commercial",
          "keywords": "={{ $json.topic.ai_suggested_keywords.join(',') }}"
        }
      }
    },
    {
      "type": "n8n-nodes-base.if",
      "name": "Check Success",
      "parameters": {
        "conditions": {
          "options": {
            "caseSensitive": true,
            "leftValue": "={{ $json.success }}",
            "operator": {
              "type": "boolean",
              "operation": "equals"
            },
            "rightValue": "true"
          }
        }
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Log Success",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/log",
        "method": "POST",
        "body": {
          "workflow_type": "content_generation",
          "status": "success",
          "topic_id": "={{ $json.data.topic_id }}",
          "case_study_id": "={{ $json.data.case_study_id }}"
        }
      }
    },
    {
      "type": "n8n-nodes-base.slack",
      "name": "Notify Team",
      "parameters": {
        "channel": "#content-alerts",
        "text": "✅ New case study generated: {{ $json.data.slug }}\nStatus: {{ $json.data.status }}\nValidation: {{ $json.data.validation_passed ? 'Passed' : 'Failed' }}"
      }
    }
  ],
  "connections": {
    "Weekly Trigger": {
      "main": [[{"node": "Fetch Topics", "type": "main", "index": 0}]]
    },
    "Fetch Topics": {
      "main": [[{"node": "Select Best Topic", "type": "main", "index": 0}]]
    },
    "Select Best Topic": {
      "main": [[{"node": "Generate Case Study", "type": "main", "index": 0}]]
    },
    "Generate Case Study": {
      "main": [[{"node": "Check Success", "type": "main", "index": 0}]]
    },
    "Check Success": {
      "main": [
        [{"node": "Log Success", "type": "main", "index": 0}],
        [{"node": "Notify Team", "type": "main", "index": 0}]
      ]
    }
  }
}
```

## Workflow 2: Content Validation & Publishing

**Trigger**: Webhook (called after generation) or Schedule (Daily at 2:00 PM)
**Purpose**: Validate pending content and auto-publish if validation passes

```json
{
  "name": "AI Growth - Validate and Publish",
  "nodes": [
    {
      "type": "n8n-nodes-base.scheduleTrigger",
      "name": "Daily Check",
      "parameters": {
        "rule": {
          "interval": [{"field": "day", "value": "*"}],
          "time": "14:00"
        }
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Get Pending Drafts",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/case-studies?status=draft",
        "method": "GET"
      }
    },
    {
      "type": "n8n-nodes-base.splitInBatches",
      "name": "Process Each",
      "parameters": {
        "batchSize": 1
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Validate Content",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/validate",
        "method": "POST",
        "body": {
          "case_study_id": "={{ $json.id }}"
        }
      }
    },
    {
      "type": "n8n-nodes-base.if",
      "name": "Validation Passed?",
      "parameters": {
        "conditions": {
          "options": {
            "leftValue": "={{ $json.data.is_valid }}",
            "operator": {
              "type": "boolean",
              "operation": "equals"
            },
            "rightValue": "true"
          }
        }
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Publish Content",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/publish",
        "method": "POST",
        "body": {
          "id": "={{ $json.id }}",
          "auto_publish": true
        }
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Trigger Distribution",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/distribute",
        "method": "POST",
        "body": {
          "case_study_id": "={{ $json.id }}",
          "channels": ["linkedin", "twitter", "newsletter"]
        }
      }
    },
    {
      "type": "n8n-nodes-base.slack",
      "name": "Notify Published",
      "parameters": {
        "channel": "#content-alerts",
        "text": "🚀 Case study published: /case-study/{{ $json.slug }}"
      }
    }
  ]
}
```

## Workflow 3: Performance Tracking

**Trigger**: Schedule (Daily at 6:00 AM)
**Purpose**: Fetch search performance data and update database

```json
{
  "name": "AI Growth - Performance Sync",
  "nodes": [
    {
      "type": "n8n-nodes-base.scheduleTrigger",
      "name": "Daily Sync",
      "parameters": {
        "rule": {
          "interval": [{"field": "day", "value": "*"}],
          "time": "06:00"
        }
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Get Published Studies",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/case-studies?status=published",
        "method": "GET"
      }
    },
    {
      "type": "n8n-nodes-base.splitInBatches",
      "name": "Process Each URL",
      "parameters": {
        "batchSize": 1
      }
    },
    {
      "type": "n8n-nodes-base.googleSearchConsole",
      "name": "Fetch Performance",
      "parameters": {
        "operation": "get",
        "siteUrl": "sc-domain:exilence.io",
        "dimensions": ["page"],
        "filters": [
          {
            "dimension": "page",
            "operator": "equals",
            "expression": "https://exilence.io/case-study/{{ $json.slug }}"
          }
        ],
        "startDate": "={{ $vars.lastSyncDate }}",
        "endDate": "={{ new Date().toISOString().split('T')[0] }}"
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Update Performance",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/performance",
        "method": "POST",
        "body": {
          "case_study_id": "={{ $json.case_study_id }}",
          "clicks": "={{ $json.clicks }}",
          "impressions": "={{ $json.impressions }}",
          "ctr": "={{ $json.ctr }}",
          "position": "={{ $json.position }}"
        }
      }
    }
  ]
}
```

## Workflow 4: Learning & Optimization

**Trigger**: Schedule (Weekly on Sunday at 11:00 PM)
**Purpose**: Analyze performance and generate improvement recommendations

```json
{
  "name": "AI Growth - Learning Loop",
  "nodes": [
    {
      "type": "n8n-nodes-base.scheduleTrigger",
      "name": "Weekly Analysis",
      "parameters": {
        "rule": {
          "interval": [{"field": "weekday", "value": "sunday"}],
          "time": "23:00"
        }
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Get Performance Data",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/analytics?days=7",
        "method": "GET"
      }
    },
    {
      "type": "n8n-nodes-base.openAi",
      "name": "Generate Insights",
      "parameters": {
        "model": "gpt-4",
        "messages": [
          {
            "role": "system",
            "content": "You are an SEO/content strategist. Analyze the performance data and generate specific recommendations."
          },
          {
            "role": "user",
            "content": "={{ JSON.stringify($json) }}"
          }
        ]
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Save Learnings",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/learnings",
        "method": "POST",
        "body": {
          "category": "performance_analysis",
          "insight": "={{ $json.choices[0].message.content }}",
          "confidence": 0.8,
          "generated_from": "weekly_analysis"
        }
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Update Topic Priorities",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/topics/reprioritize",
        "method": "POST"
      }
    }
  ]
}
```

## Workflow 5: Error Recovery

**Trigger**: Webhook (on generation/validation failures)
**Purpose**: Handle failures and retry logic

```json
{
  "name": "AI Growth - Error Recovery",
  "nodes": [
    {
      "type": "n8n-nodes-base.webhook",
      "name": "Failure Webhook",
      "parameters": {
        "httpMethod": "POST",
        "path": "ai-growth-failure",
        "responseMode": "onReceived"
      }
    },
    {
      "type": "n8n-nodes-base.if",
      "name": "Retryable?",
      "parameters": {
        "conditions": {
          "options": {
            "leftValue": "={{ $json.error_type }}",
            "operator": {
              "type": "string",
              "operation": "equals"
            },
            "rightValue": "validation_failed"
          }
        }
      }
    },
    {
      "type": "n8n-nodes-base.wait",
      "name": "Wait 5min",
      "parameters": {
        "resume": "afterTimeInterval",
        "amount": 5,
        "unit": "minutes"
      }
    },
    {
      "type": "n8n-nodes-base.httpRequest",
      "name": "Retry Generation",
      "parameters": {
        "url": "https://exilence.io/api/ai-growth/generate",
        "method": "POST",
        "body": "={{ $json.original_request }}"
      }
    },
    {
      "type": "n8n-nodes-base.slack",
      "name": "Alert Team",
      "parameters": {
        "channel": "#content-alerts",
        "text": "⚠️ AI Growth Engine failure: {{ $json.error_message }}\nCase Study: {{ $json.case_study_id || 'N/A' }}"
      }
    }
  ]
}
```

## API Endpoints for n8n Integration

The workflows rely on these endpoints:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/ai-growth/topics` | GET | List available topics |
| `/api/ai-growth/generate` | POST | Generate case study |
| `/api/ai-growth/validate` | POST | Validate case study |
| `/api/ai-growth/publish` | POST | Publish case study |
| `/api/ai-growth/distribute` | POST | Distribute to channels |
| `/api/ai-growth/case-studies` | GET | List case studies |
| `/api/ai-growth/performance` | POST | Update performance metrics |
| `/api/ai-growth/analytics` | GET | Get analytics data |
| `/api/ai-growth/learnings` | POST | Save learning insights |
| `/api/ai-growth/log` | POST | Log workflow events |

## Error Handling Strategy

1. **Retry Logic**: Max 3 retries for generation, with exponential backoff
2. **Validation Failures**: Log for manual review, do not auto-retry
3. **Webhook Failures**: Queue and retry every 10 minutes
4. **Slack Alerts**: Immediate notification on critical failures
5. **Database Logging**: All workflow events logged to `ai_workflow_logs`

## Monitoring & Observability

### Metrics to Track
- Generation success rate (target: >95%)
- Validation pass rate (target: >90%)
- Publishing success rate (target: 100%)
- Average time from generation to publish
- Performance improvement week-over-week

### Alert Conditions
- 2+ consecutive generation failures
- Validation pass rate <80% in a week
- No new content published for 3+ days
- Search Console data sync failures

## Workflow Deployment Steps

1. Import JSON workflow definitions into n8n
2. Configure all credentials
3. Test each workflow in isolation
4. Enable schedules one by one
5. Monitor first week closely
6. Adjust retry logic based on actual failure patterns
