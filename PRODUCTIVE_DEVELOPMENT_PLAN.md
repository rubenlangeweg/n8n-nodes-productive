# Productive.io n8n Node - Development Plan

## 🎯 Project Overview

Building a comprehensive n8n community node for Productive.io, focusing initially on Bookings resource to enable integration with incident.io for on-call schedule conflict detection.

**Primary Use Case**: Retrieve bookings (absences) from Productive.io to cross-reference with incident.io on-call schedules and detect conflicts.

---

## 📊 API Analysis

### Authentication
- **Method**: Custom headers
  - `X-Auth-Token`: API token (generated in Productive app settings)
  - `X-Organization-Id`: Organization ID
- **Headers Required**:
  - `Content-Type: application/vnd.api+json`
  - `Accept: application/vnd.api+json`

### Base Configuration
- **Base URL**: `https://api.productive.io/api/v2/`
- **API Version**: v2
- **Specification**: JSON:API compliant
- **Rate Limits**:
  - 100 requests per 10 seconds
  - 4000 requests per 30 minutes
  - Reports endpoint: 10 requests per 30 seconds

---

## 🎯 Phase 1: Core Bookings Implementation (Priority: HIGH)

### Resource: Bookings

#### Operations to Implement

1. **List Bookings** (GET /api/v2/bookings)
   - Core operation for retrieving booking data
   - Extensive filtering capabilities
   - Pagination support

2. **Get Booking** (GET /api/v2/bookings/{id})
   - Retrieve single booking by ID
   - Include related resources

3. **Create Booking** (POST /api/v2/bookings)
   - Create budget bookings (linked to service)
   - Create absence bookings (linked to event)

4. **Update Booking** (PATCH /api/v2/bookings/{id})
   - Update booking details
   - Change dates, times, notes, etc.

5. **Delete Booking** (DELETE /api/v2/bookings/{id})
   - Remove booking

#### Key Attributes (for all operations)

**Required for Create:**
- `person_id` (integer) - Person assigned to booking
- `started_on` (date) - Start date
- `ended_on` (date) - End date
- `booking_method_id` (1: Per day, 2: Percentage, 3: Total hours)
- For budget bookings: `service_id`
- For absence bookings: `event_id`

**Method-specific requirements:**
- Per day (1): `time` (minutes)
- Percentage (2): `percentage`
- Total hours (3): `total_time` (minutes)

**Optional:**
- `note` (text)
- `draft` (boolean) - Tentative state
- `autotracking` (boolean)
- `custom_fields` (json)
- `attachment_ids` (array)

#### Filter Parameters (for List operation)

**High Priority Filters:**
- `person_id` (array) - Filter by person
- `booking_type` ('event' or 'service') - Filter absence vs budget bookings
- `after` (date) - Bookings after date
- `before` (date) - Bookings before date
- `started_on` (date)
- `ended_on` (date)
- `draft` (boolean) - Tentative state
- `approval_status` (array) - For absence bookings
- `project_id` (array)
- `company_id` (array)

**Medium Priority Filters:**
- `event_id` (array)
- `approver_id` (array)
- `created_at` (date)
- `updated_at` (date)
- `tags` (array)
- `person_type` (1: user, 2: contact, 3: placeholder)
- `canceled` (boolean)

**Low Priority Filters:**
- `origin_id` (array)
- `budget_id` (array)
- `billing_type_id` (array)
- `people_custom_fields` (string)
- `note` (string)
- `project_type` (array)
- `person_subsidiary_id` (integer)
- Various date filters (approved_at, rejected_at, etc.)

#### Sort Options
- `id`
- `started_on`
- `last_activity_at`
- `draft`

---

## 📦 Phase 2: Additional Resources (Priority: MEDIUM)

### 2.1 Events (for absence bookings)
**Why**: Required to create/understand absence bookings

Operations:
- List Events (GET /api/v2/events)
- Get Event (GET /api/v2/events/{id})

### 2.2 People
**Why**: Essential for filtering and assigning bookings

Operations:
- List People (GET /api/v2/people)
- Get Person (GET /api/v2/people/{id})

### 2.3 Services (for budget bookings)
**Why**: Required to create/understand budget bookings

Operations:
- List Services (GET /api/v2/services)
- Get Service (GET /api/v2/services/{id})

### 2.4 Projects
**Why**: Helpful for filtering bookings by project

Operations:
- List Projects (GET /api/v2/projects)
- Get Project (GET /api/v2/projects/{id})

---

## 🏗️ Implementation Strategy

### 1. Use Declarative Style (n8n best practice)
```typescript
routing: {
    request: {
        method: 'GET',
        url: '/api/v2/bookings',
    }
}
```

### 2. Project Structure
```
n8n-nodes-productive/
├── credentials/
│   └── ProductiveApi.credentials.ts
├── nodes/
│   └── Productive/
│       ├── Productive.node.ts
│       └── productive.svg
├── dist/
├── docs/
│   ├── README.md
│   ├── SETUP_GUIDE.md
│   └── PRODUCTIVE_DEVELOPMENT_PLAN.md (this file)
├── package.json
├── tsconfig.json
├── .eslintrc.js
├── gulpfile.js
└── .prettierrc
```

### 3. Credential Configuration

```typescript
properties: [
    {
        displayName: 'API Token',
        name: 'apiToken',
        type: 'string',
        typeOptions: { password: true },
        default: '',
        required: true,
    },
    {
        displayName: 'Organization ID',
        name: 'organizationId',
        type: 'string',
        default: '',
        required: true,
    }
]

authenticate: {
    type: 'generic',
    properties: {
        headers: {
            'X-Auth-Token': '={{$credentials.apiToken}}',
            'X-Organization-Id': '={{$credentials.organizationId}}',
        }
    }
}
```

### 4. Node Configuration

**Request Defaults:**
```typescript
requestDefaults: {
    baseURL: 'https://api.productive.io/api/v2',
    headers: {
        'Accept': 'application/vnd.api+json',
        'Content-Type': 'application/vnd.api+json',
    },
}
```

---

## 🎨 UX Improvements (Based on incident.io learnings)

### ✅ From Start
1. **Use camelCase for parameter names** (not snake_case)
   - Good: `personId`, `startedOn`, `bookingType`
   - Bad: `person_id`, `started_on`, `booking_type`

2. **Add placeholders to all input fields**
   - `personId`: "e.g., 12345"
   - `startedOn`: "e.g., 2025-10-01"
   - `note`: "e.g., Annual leave - Family vacation"

3. **Use resourceLocator for ID fields**
   ```typescript
   {
       displayName: 'Booking',
       name: 'bookingId',
       type: 'resourceLocator',
       default: { mode: 'id', value: '' },
   }
   ```

4. **Add Return All and Limit for list operations**
   ```typescript
   {
       displayName: 'Return All',
       name: 'returnAll',
       type: 'boolean',
       default: false,
   },
   {
       displayName: 'Limit',
       name: 'limit',
       type: 'number',
       displayOptions: {
           show: { returnAll: [false] }
       },
       default: 50,
   }
   ```

5. **Field Validation**
   - Min/max values for numbers
   - Date format validation
   - Required field indicators

### Enhanced Descriptions
- Include examples in descriptions
- Link to API docs where helpful
- Explain enum values clearly

Example:
```typescript
{
    displayName: 'Booking Method',
    name: 'bookingMethodId',
    description: 'How time is allocated. Per Day: specify hours per day. Percentage: allocate % of available time. Total Hours: specify total hours for period.',
    type: 'options',
    options: [
        { name: 'Per Day', value: 1, description: 'Allocate specific hours per day' },
        { name: 'Percentage', value: 2, description: 'Allocate percentage of available time' },
        { name: 'Total Hours', value: 3, description: 'Specify total hours for entire period' },
    ],
}
```

---

## 📋 Implementation Checklist

### Pre-Development
- [x] Obtain API documentation
- [x] Identify authentication method
- [x] List main resources and operations
- [x] Check rate limits and API restrictions
- [x] Create DEVELOPMENT_PLAN.md

### Project Setup
- [ ] Initialize project with n8n CLI: `npx n8n-node-dev new`
- [ ] Configure package.json with proper metadata
- [ ] Set up TypeScript configuration
- [ ] Configure ESLint and Prettier
- [ ] Set up Gulp for icon copying
- [ ] Install dependencies

### Implementation - Credentials
- [ ] Create ProductiveApi.credentials.ts
- [ ] Implement custom header authentication (X-Auth-Token, X-Organization-Id)
- [ ] Add credential test endpoint (e.g., GET /api/v2/bookings?page[size]=1)
- [ ] Document where to get API token and Organization ID

### Implementation - Bookings Resource
- [ ] Create Productive.node.ts
- [ ] Define Bookings resource in dropdown
- [ ] Implement List operation with filters
  - [ ] Add high-priority filters (person_id, booking_type, dates)
  - [ ] Add pagination (returnAll, limit)
  - [ ] Add sort options
- [ ] Implement Get operation
- [ ] Implement Create operation
  - [ ] Handle budget booking (service_id)
  - [ ] Handle absence booking (event_id)
  - [ ] Handle booking methods (per day, percentage, total hours)
- [ ] Implement Update operation
- [ ] Implement Delete operation
- [ ] Add proper displayOptions for field visibility
- [ ] Use additionalFields for optional parameters
- [ ] Add placeholders to all fields
- [ ] Use camelCase for parameter names

### Implementation - Additional Resources (Optional)
- [ ] Add Events resource (List, Get)
- [ ] Add People resource (List, Get)
- [ ] Add Services resource (List, Get)
- [ ] Add Projects resource (List, Get)

### Icon & Branding
- [ ] Create/obtain Productive.io SVG icon
- [ ] Ensure icon is 100x100 viewBox
- [ ] Place in nodes/Productive/ folder

### Documentation
- [ ] Write comprehensive README.md
  - [ ] Installation instructions
  - [ ] Credential setup with screenshots/links
  - [ ] Operations overview
  - [ ] Example workflows
  - [ ] Rate limits documentation
- [ ] Create SETUP_GUIDE.md
  - [ ] Local testing with npm link
  - [ ] Testing each operation
  - [ ] Troubleshooting section
- [ ] Document API version compatibility
- [ ] Add use case examples (incident.io integration)

### Quality Assurance
- [ ] Build project: `npm run build`
- [ ] Fix TypeScript errors
- [ ] Run linter: `npm run lint`
- [ ] Fix linting issues: `npm run lintfix`
- [ ] Test locally with `npm link`
- [ ] Verify credentials work
- [ ] Test List Bookings with filters
- [ ] Test Get Booking
- [ ] Test Create Booking (both types)
- [ ] Test Update Booking
- [ ] Test Delete Booking
- [ ] Test pagination
- [ ] Test error handling

### Publishing
- [ ] Initialize git repository
- [ ] Create .gitignore
- [ ] Commit initial code
- [ ] Create public GitHub repository
- [ ] Push to GitHub
- [ ] Login to npm: `npm login`
- [ ] Publish: `npm publish --access public`
- [ ] Verify package on npm
- [ ] Test installation from npm

### Verification
- [ ] Run security scanner: `npx @n8n/scan-community-package`
- [ ] Check compliance with n8n guidelines
- [ ] Verify parameter names use camelCase
- [ ] Verify descriptions use Sentence case
- [ ] Verify display names use Title Case
- [ ] Confirm no runtime dependencies
- [ ] Verify MIT license
- [ ] Check all placeholders are added
- [ ] Verify proper error messages

### Submission (Optional)
- [ ] Submit to n8n verification portal
- [ ] Provide package name and repository URL
- [ ] Monitor for n8n team feedback

---

## 🎯 Success Criteria

### Minimum Viable Product (MVP)
1. ✅ Bookings resource fully implemented (List, Get, Create, Update, Delete)
2. ✅ Proper authentication with X-Auth-Token and X-Organization-Id
3. ✅ Key filters working (person_id, booking_type, date ranges)
4. ✅ Pagination support
5. ✅ Can distinguish between absence and budget bookings
6. ✅ Published to npm
7. ✅ Passes n8n security scanner

### Extended Features (Nice to Have)
1. ✅ Events resource (for absence types)
2. ✅ People resource (for person lookups)
3. ✅ Dynamic dropdowns for people/events/services
4. ✅ Proper error handling with user-friendly messages
5. ✅ Example workflow for incident.io integration

---

## 🚀 Estimated Timeline

**Total Time**: 3-4 hours

- **Planning & Setup**: 30 minutes ✅ (completed)
- **Credentials Implementation**: 20 minutes
- **Bookings Resource**: 90 minutes
  - List operation with filters: 30 min
  - Get operation: 10 min
  - Create operation: 25 min
  - Update operation: 15 min
  - Delete operation: 10 min
- **Testing**: 30 minutes
- **Documentation**: 30 minutes
- **Publishing**: 20 minutes
- **Buffer**: 20 minutes

---

## 📌 Key Differences from incident.io Node

1. **Authentication**: Custom headers (X-Auth-Token, X-Organization-Id) vs Bearer token
2. **API Format**: JSON:API specification (relationships, included resources)
3. **Complexity**: Bookings have two types (budget vs absence) with different requirements
4. **Booking Methods**: Three different allocation methods with different required fields
5. **Rate Limits**: More restrictive (100/10s vs 1200/min)
6. **Approval Workflow**: Absence bookings have approval states

---

## 🔗 Resources

- **Productive.io API Docs**: https://developer.productive.io/index.html
- **API Base URL**: https://api.productive.io/api/v2/
- **n8n Node Development**: https://docs.n8n.io/integrations/creating-nodes/
- **JSON:API Specification**: https://jsonapi.org/

---

## 🎯 Next Steps

1. Initialize project with n8n CLI
2. Set up credentials with custom headers
3. Implement Bookings List operation with key filters
4. Test authentication and basic list
5. Implement remaining CRUD operations
6. Add additional resources if time permits
7. Document and publish

**Ready to build! 🚀**
