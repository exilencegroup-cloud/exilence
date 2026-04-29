# n8n Workflows for Exilence AI Sales System

## Setup Instructions

### 1. Install n8n

**Option A: Docker (Recommended)**
```bash
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

**Option B: npm**
```bash
npm install n8n -g
n8n start
```

**Access n8n at:** http://localhost:5678

### 2. Import Workflows

1. Open n8n at http://localhost:5678
2. Click "Import from File" or drag & drop the JSON files
3. Import all 3 workflows:
   - `lead-generation-workflow.json`
   - `followup-workflow.json`
   - `reply-handler-workflow.json`

### 3. Configure Credentials

**For Lead Generation Workflow:**
- Add Apollo API credential
- Get API key from https://app.apollo.io/settings/api

**For Other Workflows:**
- No additional credentials needed (they use your local APIs)

### 4. Activate Workflows

1. Click on each workflow
2. Toggle the switch to "Active"
3. Workflows will now run automatically

## Workflow Descriptions

### 1. Lead Generation Workflow
**Trigger:** Daily (every 24 hours)
**What it does:**
- Fetches leads from Apollo API
- Filters and cleans data
- Saves to Google Sheets CRM
- Sends cold emails automatically

**Configuration:**
- Edit the `q_organization_domains` to target specific industries
- Edit `q_person_titles` to target specific job titles
- Adjust `per_page` for batch size

### 2. Follow-up Workflow
**Trigger:** Daily (every 24 hours)
**What it does:**
- Checks CRM for leads needing follow-up
- Generates personalized follow-up emails
- Sends follow-ups automatically
- Updates lead status

**Configuration:**
- Follow-up logic is in `/api/automation/followup`
- Currently triggers for leads >2 days old with no response

### 3. Reply Handler Workflow
**Trigger:** Every 30 minutes
**What it does:**
- Connects to Gmail via IMAP
- Fetches unread emails
- Classifies replies with AI
- Takes action based on classification
- Marks emails as read

**Configuration:**
- Requires Gmail IMAP credentials in `.env.local`
- Actions can be customized in the workflow

## API Endpoints Used

All workflows call these local API endpoints:

- `POST /api/crm/saveLead` - Save lead to CRM
- `POST /api/email/cold` - Send cold email
- `POST /api/automation/followup` - Trigger follow-ups
- `POST /api/email/replyHandler` - Process email replies
- `POST /api/email/classify` - Classify email content

## Customization

### Adding More Lead Sources

Add new HTTP Request nodes to the lead generation workflow:
- LinkedIn Sales Navigator
- Hunter.io
- Clearbit
- Custom scrapers

### Changing Schedule

Edit the Schedule Trigger node:
- Change hours/minutes interval
- Set specific times
- Add cron expressions

### Adding Email Templates

Add branches to the workflow based on:
- Industry
- Company size
- Lead score
- Previous interactions

## Monitoring

### View Execution History

1. Click on a workflow
2. Click "Executions" tab
3. See all past runs with results

### Error Handling

Workflows will show errors in the execution history:
- Check API endpoints are running
- Verify credentials are correct
- Check network connectivity

## Production Deployment

### Self-Hosted n8n

For 24/7 automation:
- Use a VPS (DigitalOcean, AWS, etc.)
- Install n8n with Docker
- Set up SSL with Let's Encrypt
- Configure environment variables
- Use PM2 or systemd for process management

### Environment Variables for n8n

```env
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=your_password
N8N_HOST=your-domain.com
N8N_PORT=5678
N8N_PROTOCOL=https
WEBHOOK_URL=https://your-domain.com/
```

## Troubleshooting

### Workflow not triggering
- Check the workflow is active (toggle switch)
- Verify the trigger time has passed
- Check execution history for errors

### API calls failing
- Ensure local server is running (http://localhost:3000)
- Check API endpoints are accessible
- Verify CORS settings if using different domains

### Apollo API errors
- Verify API key is valid
- Check API quota limits
- Ensure domains are correct

### Gmail IMAP errors
- Enable IMAP in Gmail settings
- Use app password (not regular password)
- Check firewall settings

## Next Steps

1. Set up n8n and import workflows
2. Configure credentials
3. Test each workflow manually
4. Activate for production
5. Monitor execution history
6. Iterate and optimize
