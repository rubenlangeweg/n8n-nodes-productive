# Productive.io n8n Node - Quick Start Guide

## Installation

### Option 1: Local Testing (Recommended First)

```bash
cd /Users/ruben/Desktop/n8n-productive
npm link
```

Then in your n8n installation directory:
```bash
npm link @rubenlangeweg/n8n-nodes-productive
```

Restart n8n to see the node.

### Option 2: From npm (After Publishing)

In n8n Community Nodes:
1. Go to Settings > Community Nodes
2. Click Install
3. Enter: `@rubenlangeweg/n8n-nodes-productive`
4. Click Install

## Setup Credentials

1. In Productive.io:
   - Go to Settings > Integrations > API
   - Generate a new API token
   - Note your Organization ID from the URL (e.g., `https://app.productive.io/12345-org` → ID is `12345`)

2. In n8n:
   - Add a Productive node to your workflow
   - Click "Select Credential"
   - Click "Create New Credential"
   - Enter your API Token and Organization ID
   - Click "Save"

## Basic Usage

### List All Bookings

1. Add Productive node
2. Resource: **Booking**
3. Operation: **List**
4. Return All: **true** (or set a limit)
5. Execute

### List Bookings for Specific Person

1. Add Productive node
2. Resource: **Booking**
3. Operation: **List**
4. Additional Fields > Add Field > **Person IDs**
5. Enter person ID (e.g., `12345`)
6. Execute

### List Absences in Date Range

1. Add Productive node
2. Resource: **Booking**
3. Operation: **List**
4. Additional Fields:
   - **Booking Type**: Absence (Event)
   - **After Date**: 2025-10-01
   - **Before Date**: 2025-10-31
5. Execute

### Create an Absence Booking

1. Add Productive node
2. Resource: **Booking**
3. Operation: **Create**
4. Fill required fields:
   - **Person ID**: 12345
   - **Started On**: 2025-10-15
   - **Ended On**: 2025-10-20
   - **Booking Method**: Per Day
   - **Booking Type**: Absence (Event)
   - **Event ID**: 123 (vacation type)
   - **Time (Minutes per Day)**: 480 (8 hours)
5. Execute

### Update a Booking

1. Add Productive node
2. Resource: **Booking**
3. Operation: **Update**
4. **Booking ID**: 67890
5. Update Fields > Add Field:
   - **Note**: "Updated vacation dates"
   - **Ended On**: 2025-10-22
6. Execute

### Delete a Booking

1. Add Productive node
2. Resource: **Booking**
3. Operation: **Delete**
4. **Booking ID**: 67890
5. Execute

## Common Use Cases

### On-Call Schedule Conflict Detection

**Workflow:**
1. Productive node: List absences (filter by date range)
2. incident.io node: Get on-call schedule for same period
3. Code node: Compare to find conflicts
4. Slack node: Send alert if conflicts found

**Example Logic:**
```javascript
// Get data from previous nodes
const absences = $input.first().json.data; // From Productive
const oncalls = $input.all()[1].json.data; // From incident.io

// Find conflicts
const conflicts = [];
for (const absence of absences) {
  const personId = absence.attributes.person_id;
  for (const oncall of oncalls) {
    if (oncall.person_id === personId) {
      // Check date overlap
      if (datesOverlap(absence, oncall)) {
        conflicts.push({ absence, oncall });
      }
    }
  }
}

return conflicts;
```

### Weekly Absence Report

**Workflow:**
1. Schedule trigger (every Monday)
2. Productive node: List absences (next 7 days)
3. Code node: Format data
4. Email node: Send report to team

### Booking Approval Automation

**Workflow:**
1. Productive webhook trigger (booking created)
2. Productive node: Get booking details
3. If statement: Check if requires approval
4. Slack node: Send approval request to manager
5. Wait for webhook response
6. Productive node: Update booking with approval status

## Troubleshooting

### "Unauthorized" Error

- Check API token is correct
- Verify Organization ID is correct
- Ensure token has not expired

### "Resource not found" Error

- Verify the booking ID exists
- Check you have permission to access the resource

### No Results Returned

- Check your filters are not too restrictive
- Try without filters first
- Verify the date format (YYYY-MM-DD)

### Rate Limit Exceeded

- Reduce frequency of requests
- Add delays between bulk operations
- Consider caching results

## API Limits

- **Rate Limits**:
  - 100 requests per 10 seconds
  - 4000 requests per 30 minutes
- **Pagination**: Max 200 results per page
- **Filters**: Multiple filters can be combined

## Getting Help

- **API Documentation**: https://developer.productive.io/
- **n8n Forum**: https://community.n8n.io/
- **GitHub Issues**: https://github.com/rubenlangeweg/n8n-nodes-productive/issues

## Next Steps

1. Test with your Productive.io account
2. Create example workflows
3. Integrate with other n8n nodes
4. Share feedback and issues

---

Generated with [Claude Code](https://claude.com/claude-code)