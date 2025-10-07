# Productive.io n8n Node - Testing Checklist

## Pre-Testing Setup

- [ ] Have a Productive.io account with API access
- [ ] Generated API token from Productive Settings > Integrations > API
- [ ] Know your Organization ID
- [ ] Have n8n installed locally or on server
- [ ] Node linked/installed in n8n

## Credential Testing

- [ ] Create Productive API credential in n8n
- [ ] Enter API token
- [ ] Enter Organization ID
- [ ] Click "Test Credential" button
- [ ] Verify test passes successfully
- [ ] Try with invalid token (should fail)
- [ ] Try with invalid org ID (should fail)

## List Bookings Operation

### Basic Listing
- [ ] Select Resource: Booking
- [ ] Select Operation: List
- [ ] Execute with no filters (should return bookings)
- [ ] Verify response contains `data` array
- [ ] Check response has proper structure (JSON:API format)

### Pagination
- [ ] Set Return All: false
- [ ] Set Limit: 10
- [ ] Execute (should return max 10 results)
- [ ] Set Return All: true
- [ ] Execute (should return all results, paginated automatically)
- [ ] Verify all pages are fetched

### Filtering by Person
- [ ] Add Additional Fields > Person IDs
- [ ] Enter valid person ID (e.g., "12345")
- [ ] Execute (should return only that person's bookings)
- [ ] Enter multiple IDs comma-separated (e.g., "12345,67890")
- [ ] Execute (should return bookings for both persons)

### Filtering by Booking Type
- [ ] Add Additional Fields > Booking Type
- [ ] Select "Budget (Service)"
- [ ] Execute (should return only service bookings)
- [ ] Change to "Absence (Event)"
- [ ] Execute (should return only event bookings)

### Filtering by Date Range
- [ ] Add Additional Fields > After Date
- [ ] Enter future date (e.g., "2025-10-01")
- [ ] Execute (should return bookings ending on or after that date)
- [ ] Add Before Date
- [ ] Enter date (e.g., "2025-10-31")
- [ ] Execute (should return bookings in that date range)

### Filtering by Draft Status
- [ ] Add Additional Fields > Draft
- [ ] Set to true
- [ ] Execute (should return only draft bookings)

### Filtering by Approval Status
- [ ] Add Additional Fields > Approval Status
- [ ] Select "Approved"
- [ ] Execute (should return only approved bookings)
- [ ] Select multiple statuses
- [ ] Execute

### Sorting
- [ ] Add Additional Fields > Sort
- [ ] Select "Started On (Ascending)"
- [ ] Execute (verify order is correct)
- [ ] Change to "Started On (Descending)"
- [ ] Execute (verify reverse order)

## Get Booking Operation

### Basic Get
- [ ] Select Operation: Get
- [ ] Enter valid Booking ID
- [ ] Execute (should return single booking)
- [ ] Verify response has detailed booking data
- [ ] Try with invalid ID (should error)

### Include Related Resources
- [ ] Add Additional Fields > Include
- [ ] Enter "person,project"
- [ ] Execute
- [ ] Verify response includes related resources in `included` array

## Create Booking Operation

### Create Budget Booking (Per Day)
- [ ] Select Operation: Create
- [ ] Enter Person ID
- [ ] Enter Started On (future date)
- [ ] Enter Ended On (after started date)
- [ ] Select Booking Method: Per Day
- [ ] Select Booking Type: Budget (Service)
- [ ] Enter Service ID (valid project service)
- [ ] Enter Time: 480 (8 hours)
- [ ] Execute (should create booking)
- [ ] Verify booking appears in Productive.io
- [ ] Note the created booking ID for update/delete tests

### Create Budget Booking (Percentage)
- [ ] Select Operation: Create
- [ ] Fill required fields (person, dates, service)
- [ ] Select Booking Method: Percentage
- [ ] Select Booking Type: Budget (Service)
- [ ] Enter Service ID
- [ ] Enter Percentage: 50
- [ ] Execute (should create booking)

### Create Budget Booking (Total Hours)
- [ ] Select Operation: Create
- [ ] Fill required fields (person, dates, service)
- [ ] Select Booking Method: Total Hours
- [ ] Select Booking Type: Budget (Service)
- [ ] Enter Service ID
- [ ] Enter Total Time: 9600 (20 days × 8 hours)
- [ ] Execute (should create booking)

### Create Absence Booking
- [ ] Select Operation: Create
- [ ] Enter Person ID
- [ ] Enter Started On
- [ ] Enter Ended On
- [ ] Select Booking Method: Per Day
- [ ] Select Booking Type: Absence (Event)
- [ ] Enter Event ID (valid event type like vacation)
- [ ] Enter Time: 480
- [ ] Execute (should create absence)

### Create with Optional Fields
- [ ] Create a booking with required fields
- [ ] Add Additional Fields > Note
- [ ] Enter note: "Test booking for validation"
- [ ] Add Draft: true
- [ ] Add Autotracking: true
- [ ] Execute
- [ ] Verify note, draft, and autotracking are set

## Update Booking Operation

### Update Dates
- [ ] Select Operation: Update
- [ ] Enter valid Booking ID (from create test)
- [ ] Add Update Fields > Started On
- [ ] Enter new start date
- [ ] Add Update Fields > Ended On
- [ ] Enter new end date
- [ ] Execute (should update)
- [ ] Verify changes in Productive.io

### Update Time Allocation
- [ ] Select Operation: Update
- [ ] Enter Booking ID
- [ ] Add Update Fields > Time (Minutes per Day)
- [ ] Enter new value: 240 (4 hours)
- [ ] Execute
- [ ] Verify time updated

### Update Note
- [ ] Select Operation: Update
- [ ] Enter Booking ID
- [ ] Add Update Fields > Note
- [ ] Enter updated note
- [ ] Execute
- [ ] Verify note updated

### Update Draft Status
- [ ] Select Operation: Update
- [ ] Enter Booking ID
- [ ] Add Update Fields > Draft
- [ ] Change draft status
- [ ] Execute
- [ ] Verify status changed

## Delete Booking Operation

### Delete Booking
- [ ] Select Operation: Delete
- [ ] Enter valid Booking ID (from create test)
- [ ] Execute (should delete)
- [ ] Verify booking removed from Productive.io
- [ ] Try to get deleted booking (should error 404)

### Delete Non-Existent Booking
- [ ] Select Operation: Delete
- [ ] Enter invalid Booking ID (e.g., 999999999)
- [ ] Execute (should error appropriately)

## Error Handling

### Invalid Credentials
- [ ] Use credential with wrong API token
- [ ] Try any operation (should fail with auth error)

### Missing Required Fields
- [ ] Try Create without Person ID (should show validation error)
- [ ] Try Create without Service ID when Budget type selected
- [ ] Try Create without Event ID when Absence type selected

### Invalid Data Types
- [ ] Try to enter text in Person ID (number field)
- [ ] Try invalid date format

### API Rate Limiting
- [ ] Make rapid bulk requests (>100 in 10 seconds)
- [ ] Verify rate limit error is handled gracefully

## Integration Testing

### With incident.io Node
- [ ] Create workflow with Productive and incident.io nodes
- [ ] Fetch bookings from Productive
- [ ] Fetch on-call schedule from incident.io
- [ ] Compare data in Code node
- [ ] Verify integration works end-to-end

### Real-World Scenario
- [ ] Create a booking for team member
- [ ] Update the booking with new dates
- [ ] List all bookings for that person
- [ ] Delete the test booking
- [ ] Verify all operations work in sequence

## Performance Testing

### Large Result Sets
- [ ] List all bookings with Return All
- [ ] Measure response time
- [ ] Verify pagination works correctly
- [ ] Check memory usage

### Concurrent Requests
- [ ] Run multiple nodes in parallel
- [ ] Verify all complete successfully
- [ ] Check for race conditions

## UI/UX Testing

### Field Visibility
- [ ] Verify Service ID shows only for Budget type
- [ ] Verify Event ID shows only for Absence type
- [ ] Verify Time shows only for Per Day method
- [ ] Verify Percentage shows only for Percentage method
- [ ] Verify Total Time shows only for Total Hours method

### Placeholders
- [ ] Check all fields have helpful placeholder text
- [ ] Verify placeholders show realistic examples

### Descriptions
- [ ] Read all field descriptions
- [ ] Verify they are helpful and clear
- [ ] Check for typos or unclear wording

## Documentation Testing

### README
- [ ] Follow installation instructions
- [ ] Verify credential setup steps work
- [ ] Try example workflows
- [ ] Check all links work

### Quick Start Guide
- [ ] Follow Quick Start guide step-by-step
- [ ] Verify all examples work
- [ ] Test troubleshooting suggestions

## Build & Publish Testing

### Build
- [ ] Run `npm run build`
- [ ] Verify no errors
- [ ] Check dist/ folder has all files
- [ ] Verify icons copied correctly

### Linting
- [ ] Run `npm run lint`
- [ ] Verify no errors (warnings OK)
- [ ] Run `npm run lintfix`
- [ ] Verify fixes applied

### Package
- [ ] Check package.json metadata
- [ ] Verify version number
- [ ] Check all scripts work
- [ ] Verify keywords include "n8n-community-node-package"

### Security Scan
- [ ] Run `npx @n8n/scan-community-package`
- [ ] Address any issues found
- [ ] Verify scan passes

## Final Verification

- [ ] All core operations work (List, Get, Create, Update, Delete)
- [ ] Filters work correctly
- [ ] Pagination works
- [ ] Error handling is appropriate
- [ ] Documentation is accurate
- [ ] Build succeeds
- [ ] Linting passes
- [ ] Ready for publishing

## Post-Publishing

- [ ] Install from npm: `npm install @rubenlangeweg/n8n-nodes-productive`
- [ ] Verify installation works
- [ ] Test in clean n8n instance
- [ ] Create example workflow
- [ ] Share with community

---

## Test Environment

**Tested on:**
- [ ] n8n version: _______
- [ ] Node.js version: _______
- [ ] OS: _______
- [ ] Date: _______

**Test Results:**
- Total tests: _______
- Passed: _______
- Failed: _______
- Notes: _______

---

Generated with [Claude Code](https://claude.com/claude-code)