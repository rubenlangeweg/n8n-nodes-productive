import { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class Productive implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Productive',
		name: 'productive',
		icon: 'file:productive.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with Productive.io API',
		defaults: {
			name: 'Productive',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'productiveApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://api.productive.io',
			headers: {
				Accept: 'application/vnd.api+json',
				'Content-Type': 'application/vnd.api+json',
			},
		},
		properties: [
			// Resource selector
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Booking',
						value: 'booking',
					},
				{
					name: 'Company',
					value: 'company',
				},
					{
						name: 'Event',
						value: 'event',
					},
					{
						name: 'Person',
						value: 'person',
					},
					{
						name: 'Project',
						value: 'project',
					},
					{
						name: 'Service',
						value: 'service',
					},
					{
						name: 'Task',
						value: 'task',
					},
				{
					name: 'Task List',
					value: 'taskList',
				},
				{
					name: 'Time Entry',
					value: 'timeEntry',
				},
				],
				default: 'booking',
			},

			// ==========================================
			//               Booking Operations
			// ==========================================
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['booking'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a new booking',
						action: 'Create a booking',
						routing: {
							request: {
								method: 'POST',
								url: '/api/v2/bookings',
							},
							send: {
								preSend: [
									async function (this, requestOptions) {
										const personId = this.getNodeParameter('personId', 0) as number;
										const startedOn = this.getNodeParameter('startedOn', 0) as string;
										const endedOn = this.getNodeParameter('endedOn', 0) as string;
										const bookingMethodId = this.getNodeParameter('bookingMethodId', 0) as number;
										const bookingType = this.getNodeParameter('bookingType', 0) as string;
										const additionalFields = this.getNodeParameter('additionalFields', 0, {}) as any;

										const attributes: any = {
											person_id: personId,
											started_on: startedOn.split('T')[0],
											ended_on: endedOn.split('T')[0],
											booking_method_id: bookingMethodId,
										};

										// Add service_id or event_id based on booking type
										if (bookingType === 'budget') {
											const serviceId = this.getNodeParameter('serviceId', 0) as number;
											attributes.service_id = serviceId;
										} else if (bookingType === 'absence') {
											const eventId = this.getNodeParameter('eventId', 0) as number;
											attributes.event_id = eventId;
										}

										// Add time-related fields based on booking method
										if (bookingMethodId === 1) {
											const time = this.getNodeParameter('time', 0) as number;
											attributes.time = time;
										} else if (bookingMethodId === 2) {
											const percentage = this.getNodeParameter('percentage', 0) as number;
											attributes.percentage = percentage;
										} else if (bookingMethodId === 3) {
											const totalTime = this.getNodeParameter('totalTime', 0) as number;
											attributes.total_time = totalTime;
										}

										// Add optional fields
										if (additionalFields.note) {
											attributes.note = additionalFields.note;
										}
										if (additionalFields.draft !== undefined) {
											attributes.draft = additionalFields.draft;
										}
										if (additionalFields.autotracking !== undefined) {
											attributes.autotracking = additionalFields.autotracking;
										}

										requestOptions.body = {
											data: {
												type: 'bookings',
												attributes,
											},
										};

										return requestOptions;
									},
								],
							},
						},
					},
					{
						name: 'Delete',
						value: 'delete',
						description: 'Delete a booking',
						action: 'Delete a booking',
						routing: {
							request: {
								method: 'DELETE',
								url: '=/api/v2/bookings/{{$parameter["bookingId"]}}',
							},
							output: {
								postReceive: [
									{
										type: 'set',
										properties: {
											value: '={{ { "success": true } }}',
										},
									},
								],
							},
						},
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a booking by ID',
						action: 'Get a booking',
						routing: {
							request: {
								method: 'GET',
								url: '=/api/v2/bookings/{{$parameter["bookingId"]}}',
							},
						},
					},
					{
						name: 'List',
						value: 'list',
						description: 'List all bookings',
						action: 'List bookings',
						routing: {
							request: {
								method: 'GET',
								url: '/api/v2/bookings',
							},
							send: {
								paginate: '={{$parameter["returnAll"]}}',
							},
							operations: {
								pagination: {
									type: 'generic',
									properties: {
										continue: '={{ $response.body?.links?.next !== undefined }}',
										request: {
											url: '={{ $response.body.links.next }}',
										},
									},
								},
							},
						},
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update a booking',
						action: 'Update a booking',
						routing: {
							request: {
								method: 'PATCH',
								url: '=/api/v2/bookings/{{$parameter["bookingId"]}}',
							},
							send: {
								preSend: [
									async function (this, requestOptions) {
										const updateFields = this.getNodeParameter('updateFields', 0, {}) as any;
										const attributes: any = {};

										// Map camelCase to snake_case for API
										if (updateFields.personId !== undefined) {
											attributes.person_id = updateFields.personId;
										}
										if (updateFields.startedOn) {
											attributes.started_on = updateFields.startedOn.split('T')[0];
										}
										if (updateFields.endedOn) {
											attributes.ended_on = updateFields.endedOn.split('T')[0];
										}
										if (updateFields.bookingMethodId !== undefined) {
											attributes.booking_method_id = updateFields.bookingMethodId;
										}
										if (updateFields.serviceId !== undefined) {
											attributes.service_id = updateFields.serviceId;
										}
										if (updateFields.eventId !== undefined) {
											attributes.event_id = updateFields.eventId;
										}
										if (updateFields.time !== undefined) {
											attributes.time = updateFields.time;
										}
										if (updateFields.percentage !== undefined) {
											attributes.percentage = updateFields.percentage;
										}
										if (updateFields.totalTime !== undefined) {
											attributes.total_time = updateFields.totalTime;
										}
										if (updateFields.note !== undefined) {
											attributes.note = updateFields.note;
										}
										if (updateFields.draft !== undefined) {
											attributes.draft = updateFields.draft;
										}
										if (updateFields.autotracking !== undefined) {
											attributes.autotracking = updateFields.autotracking;
										}

										requestOptions.body = {
											data: {
												type: 'bookings',
												attributes,
											},
										};

										return requestOptions;
									},
								],
							},
						},
					},
				],
				default: 'list',
			},

			// ==========================================
			//          Booking: List Operation
			// ==========================================
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['list'],
					},
				},
				default: false,
				description: 'Whether to return all results or only up to a given limit',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['list'],
						returnAll: [false],
					},
				},
				typeOptions: {
					minValue: 1,
					maxValue: 200,
				},
				default: 50,
				description: 'Max number of results to return',
				routing: {
					send: {
						type: 'query',
						property: 'page[size]',
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['list'],
					},
				},
				options: [
					{
						displayName: 'Person IDs',
						name: 'personId',
						type: 'string',
						default: '',
						description: 'Filter by person IDs (comma-separated). Example: 123,456,789',
						placeholder: 'e.g., 123,456',
						routing: {
							send: {
								type: 'query',
								property: 'filter[person_id][]',
								propertyInDotNotation: false,
								value: '={{$value.split(",").map(id => id.trim())}}',
							},
						},
					},
					{
						displayName: 'Booking Type',
						name: 'bookingType',
						type: 'options',
						options: [
							{
								name: 'Absence (Event)',
								value: 'event',
								description: 'Time off, vacation, sick leave',
							},
							{
								name: 'Budget (Service)',
								value: 'service',
								description: 'Project work allocation',
							},
						],
						default: '',
						description: 'Filter by booking type',
						routing: {
							send: {
								type: 'query',
								property: 'filter[booking_type]',
							},
						},
					},
					{
						displayName: 'After Date',
						name: 'after',
						type: 'dateTime',
						default: '',
						description: 'Return bookings that end on or after this date',
						placeholder: 'e.g., 2025-10-01',
						routing: {
							send: {
								type: 'query',
								property: 'filter[after]',
								value: '={{$value.split("T")[0]}}',
							},
						},
					},
					{
						displayName: 'Before Date',
						name: 'before',
						type: 'dateTime',
						default: '',
						description: 'Return bookings that start on or before this date',
						placeholder: 'e.g., 2025-10-31',
						routing: {
							send: {
								type: 'query',
								property: 'filter[before]',
								value: '={{$value.split("T")[0]}}',
							},
						},
					},
					{
						displayName: 'Started On',
						name: 'startedOn',
						type: 'dateTime',
						default: '',
						description: 'Filter by exact start date',
						placeholder: 'e.g., 2025-10-01',
						routing: {
							send: {
								type: 'query',
								property: 'filter[started_on]',
								value: '={{$value.split("T")[0]}}',
							},
						},
					},
					{
						displayName: 'Ended On',
						name: 'endedOn',
						type: 'dateTime',
						default: '',
						description: 'Filter by exact end date',
						placeholder: 'e.g., 2025-10-31',
						routing: {
							send: {
								type: 'query',
								property: 'filter[ended_on]',
								value: '={{$value.split("T")[0]}}',
							},
						},
					},
					{
						displayName: 'Draft',
						name: 'draft',
						type: 'boolean',
						default: false,
						description: 'Whether to filter for draft (tentative) bookings only',
						routing: {
							send: {
								type: 'query',
								property: 'filter[draft]',
							},
						},
					},
					{
						displayName: 'Approval Status',
						name: 'approvalStatus',
						type: 'multiOptions',
						options: [
							{ name: 'Approved', value: 'approved' },
							{ name: 'Pending', value: 'pending' },
							{ name: 'Rejected', value: 'rejected' },
						],
						default: [],
						description: 'Filter by approval status (for absence bookings)',
						routing: {
							send: {
								type: 'query',
								property: 'filter[approval_status][]',
								propertyInDotNotation: false,
							},
						},
					},
					{
						displayName: 'Project IDs',
						name: 'projectId',
						type: 'string',
						default: '',
						description: 'Filter by project IDs (comma-separated). Example: 123,456',
						placeholder: 'e.g., 123,456',
						routing: {
							send: {
								type: 'query',
								property: 'filter[project_id][]',
								propertyInDotNotation: false,
								value: '={{$value.split(",").map(id => id.trim())}}',
							},
						},
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						options: [
							{ name: 'ID (Ascending)', value: 'id' },
							{ name: 'ID (Descending)', value: '-id' },
							{ name: 'Started On (Ascending)', value: 'started_on' },
							{ name: 'Started On (Descending)', value: '-started_on' },
							{ name: 'Last Activity (Ascending)', value: 'last_activity_at' },
							{ name: 'Last Activity (Descending)', value: '-last_activity_at' },
							{ name: 'Draft (Ascending)', value: 'draft' },
							{ name: 'Draft (Descending)', value: '-draft' },
						],
						default: '-id',
						description: 'Sort order for results',
						routing: {
							send: {
								type: 'query',
								property: 'sort',
							},
						},
					},
					{
						displayName: 'Include',
						name: 'include',
						type: 'multiOptions',
						default: [],
						description: 'Related resources to include in the response',
						placeholder: 'Select relationships to include',
						options: [
							{ name: 'Person', value: 'person' },
							{ name: 'Service', value: 'service' },
							{ name: 'Event', value: 'event' },
							{ name: 'Creator', value: 'creator' },
							{ name: 'Approver', value: 'approver' },
							{ name: 'Project (via Service)', value: 'service.project' },
							{ name: 'Deal (via Service)', value: 'service.deal' },
						],
						routing: {
							send: {
								type: 'query',
								property: 'include',
								value: '={{ $value.join(",") }}',
							},
						},
					},
				],
			},

			// ==========================================
			//          Booking: Get Operation
			// ==========================================
			{
				displayName: 'Booking ID',
				name: 'bookingId',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['get', 'delete', 'update'],
					},
				},
				default: '',
				description: 'The ID of the booking',
				placeholder: 'e.g., 12345',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['get'],
					},
				},
				options: [
					{
						displayName: 'Include',
						name: 'include',
						type: 'string',
						default: '',
						description:
							'Comma-separated list of related resources to include. Example: person,project,service,event',
						placeholder: 'e.g., person,project',
						routing: {
							send: {
								type: 'query',
								property: 'include',
							},
						},
					},
				],
			},

			// ==========================================
			//          Booking: Create Operation
			// ==========================================
			{
				displayName: 'Person ID',
				name: 'personId',
				type: 'number',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
					},
				},
				default: 0,
				description: 'The ID of the person to assign this booking to',
				placeholder: 'e.g., 12345',
			},
			{
				displayName: 'Started On',
				name: 'startedOn',
				type: 'dateTime',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
					},
				},
				default: '',
				description: 'Start date of the booking',
				placeholder: 'e.g., 2025-10-01',
			},
			{
				displayName: 'Ended On',
				name: 'endedOn',
				type: 'dateTime',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
					},
				},
				default: '',
				description: 'End date of the booking',
				placeholder: 'e.g., 2025-10-31',
			},
			{
				displayName: 'Booking Method',
				name: 'bookingMethodId',
				type: 'options',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
					},
				},
				options: [
					{
						name: 'Per Day',
						value: 1,
						description: 'Allocate specific hours per day',
					},
					{
						name: 'Percentage',
						value: 2,
						description: 'Allocate percentage of available time',
					},
					{
						name: 'Total Hours',
						value: 3,
						description: 'Specify total hours for entire period',
					},
				],
				default: 1,
				description:
					'How time is allocated. Per Day: specify hours per day. Percentage: allocate % of available time. Total Hours: specify total hours for period.',
			},
			{
				displayName: 'Booking Type',
				name: 'bookingType',
				type: 'options',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
					},
				},
				options: [
					{
						name: 'Budget (Service)',
						value: 'budget',
						description: 'Project work allocation - requires Service ID',
					},
					{
						name: 'Absence (Event)',
						value: 'absence',
						description: 'Time off, vacation, sick leave - requires Event ID',
					},
				],
				default: 'budget',
				description: 'Type of booking to create',
			},
			{
				displayName: 'Service ID',
				name: 'serviceId',
				type: 'number',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
						bookingType: ['budget'],
					},
				},
				default: 0,
				description: 'The service (project task) to allocate time to',
				placeholder: 'e.g., 67890',
			},
			{
				displayName: 'Event ID',
				name: 'eventId',
				type: 'number',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
						bookingType: ['absence'],
					},
				},
				default: 0,
				description: 'The event type (vacation, sick leave, etc.)',
				placeholder: 'e.g., 11223',
			},
			{
				displayName: 'Time (Minutes per Day)',
				name: 'time',
				type: 'number',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
						bookingMethodId: [1],
					},
				},
				default: 480,
				typeOptions: {
					minValue: 0,
				},
				description: 'Minutes to allocate per day (e.g., 480 = 8 hours)',
				placeholder: 'e.g., 480',
			},
			{
				displayName: 'Percentage',
				name: 'percentage',
				type: 'number',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
						bookingMethodId: [2],
					},
				},
				default: 100,
				typeOptions: {
					minValue: 0,
					maxValue: 100,
				},
				description: 'Percentage of available time to allocate (0-100)',
				placeholder: 'e.g., 50',
			},
			{
				displayName: 'Total Time (Minutes)',
				name: 'totalTime',
				type: 'number',
				required: true,
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
						bookingMethodId: [3],
					},
				},
				default: 0,
				typeOptions: {
					minValue: 0,
				},
				description: 'Total minutes for the entire booking period',
				placeholder: 'e.g., 9600',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['create'],
					},
				},
				options: [
					{
						displayName: 'Note',
						name: 'note',
						type: 'string',
						typeOptions: {
							rows: 4,
						},
						default: '',
						description: 'Notes about this booking',
						placeholder: 'e.g., Annual leave - Family vacation',
					},
					{
						displayName: 'Draft',
						name: 'draft',
						type: 'boolean',
						default: false,
						description: 'Whether this booking is a draft (tentative)',
					},
					{
						displayName: 'Autotracking',
						name: 'autotracking',
						type: 'boolean',
						default: false,
						description: 'Whether to enable automatic time tracking',
					},
				],
			},

			// ==========================================
			//          Booking: Update Operation
			// ==========================================
			{
				displayName: 'Update Fields',
				name: 'updateFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['booking'],
						operation: ['update'],
					},
				},
				options: [
					{
						displayName: 'Person ID',
						name: 'personId',
						type: 'number',
						default: 0,
						description: 'The ID of the person to assign this booking to',
						placeholder: 'e.g., 12345',
					},
					{
						displayName: 'Started On',
						name: 'startedOn',
						type: 'dateTime',
						default: '',
						description: 'Start date of the booking',
						placeholder: 'e.g., 2025-10-01',
					},
					{
						displayName: 'Ended On',
						name: 'endedOn',
						type: 'dateTime',
						default: '',
						description: 'End date of the booking',
						placeholder: 'e.g., 2025-10-31',
					},
					{
						displayName: 'Booking Method',
						name: 'bookingMethodId',
						type: 'options',
						options: [
							{
								name: 'Per Day',
								value: 1,
								description: 'Allocate specific hours per day',
							},
							{
								name: 'Percentage',
								value: 2,
								description: 'Allocate percentage of available time',
							},
							{
								name: 'Total Hours',
								value: 3,
								description: 'Specify total hours for entire period',
							},
						],
						default: 1,
						description:
							'How time is allocated. Per Day: specify hours per day. Percentage: allocate % of available time. Total Hours: specify total hours for period.',
					},
					{
						displayName: 'Service ID',
						name: 'serviceId',
						type: 'number',
						default: 0,
						description: 'The service (project task) to allocate time to',
						placeholder: 'e.g., 67890',
					},
					{
						displayName: 'Event ID',
						name: 'eventId',
						type: 'number',
						default: 0,
						description: 'The event type (vacation, sick leave, etc.)',
						placeholder: 'e.g., 11223',
					},
					{
						displayName: 'Time (Minutes per Day)',
						name: 'time',
						type: 'number',
						default: 480,
						typeOptions: {
							minValue: 0,
						},
						description: 'Minutes to allocate per day (e.g., 480 = 8 hours)',
						placeholder: 'e.g., 480',
					},
					{
						displayName: 'Percentage',
						name: 'percentage',
						type: 'number',
						default: 100,
						typeOptions: {
							minValue: 0,
							maxValue: 100,
						},
						description: 'Percentage of available time to allocate (0-100)',
						placeholder: 'e.g., 50',
					},
					{
						displayName: 'Total Time (Minutes)',
						name: 'totalTime',
						type: 'number',
						default: 0,
						typeOptions: {
							minValue: 0,
						},
						description: 'Total minutes for the entire booking period',
						placeholder: 'e.g., 9600',
					},
					{
						displayName: 'Note',
						name: 'note',
						type: 'string',
						typeOptions: {
							rows: 4,
						},
						default: '',
						description: 'Notes about this booking',
						placeholder: 'e.g., Annual leave - Family vacation',
					},
					{
						displayName: 'Draft',
						name: 'draft',
						type: 'boolean',
						default: false,
						description: 'Whether this booking is a draft (tentative)',
					},
					{
						displayName: 'Autotracking',
						name: 'autotracking',
						type: 'boolean',
						default: false,
						description: 'Whether to enable automatic time tracking',
					},
				],
			},

			// ==========================================
			//               Person Operations
			// ==========================================
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['person'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a new person',
						action: 'Create a person',
						routing: {
							request: {
								method: 'POST',
								url: '/api/v2/people',
							},
							send: {
								preSend: [
									async function (this, requestOptions) {
										const firstName = this.getNodeParameter('firstName', 0) as string;
										const email = this.getNodeParameter('email', 0) as string;
										const additionalFields = this.getNodeParameter('additionalFields', 0, {}) as any;

										const attributes: any = {
											first_name: firstName,
											email,
										};

										// Add optional fields
										if (additionalFields.lastName) {
											attributes.last_name = additionalFields.lastName;
										}
										if (additionalFields.roleId !== undefined) {
											attributes.role_id = additionalFields.roleId;
										}
										if (additionalFields.personType !== undefined) {
											attributes.person_type = additionalFields.personType;
										}
										if (additionalFields.tagList) {
											attributes.tag_list = additionalFields.tagList;
										}
										if (additionalFields.title) {
											attributes.title = additionalFields.title;
										}
										if (additionalFields.companyId !== undefined) {
											attributes.company_id = additionalFields.companyId;
										}

										requestOptions.body = {
											data: {
												type: 'people',
												attributes,
											},
										};

										return requestOptions;
									},
								],
							},
						},
					},
					{
						name: 'Delete',
						value: 'delete',
						description: 'Delete a person',
						action: 'Delete a person',
						routing: {
							request: {
								method: 'DELETE',
								url: '=/api/v2/people/{{$parameter["personId"]}}',
							},
							output: {
								postReceive: [
									{
										type: 'set',
										properties: {
											value: '={{ { "success": true } }}',
										},
									},
								],
							},
						},
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a person by ID',
						action: 'Get a person',
						routing: {
							request: {
								method: 'GET',
								url: '=/api/v2/people/{{$parameter["personId"]}}',
							},
						},
					},
					{
						name: 'List',
						value: 'list',
						description: 'List all people',
						action: 'List people',
						routing: {
							request: {
								method: 'GET',
								url: '/api/v2/people',
							},
							send: {
								paginate: '={{$parameter["returnAll"]}}',
							},
							operations: {
								pagination: {
									type: 'generic',
									properties: {
										continue: '={{ $response.body?.links?.next !== undefined }}',
										request: {
											url: '={{ $response.body.links.next }}',
										},
									},
								},
							},
						},
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update a person',
						action: 'Update a person',
						routing: {
							request: {
								method: 'PATCH',
								url: '=/api/v2/people/{{$parameter["personId"]}}',
							},
							send: {
								preSend: [
									async function (this, requestOptions) {
										const updateFields = this.getNodeParameter('updateFields', 0, {}) as any;
										const attributes: any = {};

										// Map camelCase to snake_case for API
										if (updateFields.firstName) {
											attributes.first_name = updateFields.firstName;
										}
										if (updateFields.lastName) {
											attributes.last_name = updateFields.lastName;
										}
										if (updateFields.email) {
											attributes.email = updateFields.email;
										}
										if (updateFields.roleId !== undefined) {
											attributes.role_id = updateFields.roleId;
										}
										if (updateFields.personType !== undefined) {
											attributes.person_type = updateFields.personType;
										}
										if (updateFields.tagList) {
											attributes.tag_list = updateFields.tagList;
										}
										if (updateFields.title) {
											attributes.title = updateFields.title;
										}
										if (updateFields.companyId !== undefined) {
											attributes.company_id = updateFields.companyId;
										}

										requestOptions.body = {
											data: {
												type: 'people',
												attributes,
											},
										};

										return requestOptions;
									},
								],
							},
						},
					},
				],
				default: 'list',
			},

			// ==========================================
			//          Person: List Operation
			// ==========================================
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				displayOptions: {
					show: {
						resource: ['person'],
						operation: ['list'],
					},
				},
				default: false,
				description: 'Whether to return all results or only up to a given limit',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: {
					show: {
						resource: ['person'],
						operation: ['list'],
						returnAll: [false],
					},
				},
				typeOptions: {
					minValue: 1,
					maxValue: 200,
				},
				default: 50,
				description: 'Max number of results to return',
				routing: {
					send: {
						type: 'query',
						property: 'page[size]',
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['person'],
						operation: ['list'],
					},
				},
				options: [
					{
						displayName: 'Email',
						name: 'email',
						type: 'string',
						default: '',
						description: 'Filter by email address',
						placeholder: 'e.g., john.doe@example.com',
						routing: {
							send: {
								type: 'query',
								property: 'filter[email]',
							},
						},
					},
					{
						displayName: 'Status',
						name: 'status',
						type: 'options',
						options: [
							{ name: 'Active', value: 'active' },
							{ name: 'Deactivated', value: 'deactivated' },
						],
						default: '',
						description: 'Filter by person status',
						routing: {
							send: {
								type: 'query',
								property: 'filter[status]',
							},
						},
					},
					{
						displayName: 'Person Type',
						name: 'personType',
						type: 'options',
						options: [
							{ name: 'User', value: 1 },
							{ name: 'Contact', value: 2 },
							{ name: 'Placeholder', value: 3 },
						],
						default: '',
						description: 'Filter by person type',
						routing: {
							send: {
								type: 'query',
								property: 'filter[person_type]',
							},
						},
					},
					{
						displayName: 'Role ID',
						name: 'roleId',
						type: 'number',
						default: 0,
						description: 'Filter by role ID',
						placeholder: 'e.g., 123',
						routing: {
							send: {
								type: 'query',
								property: 'filter[role_id]',
							},
						},
					},
					{
						displayName: 'Company ID',
						name: 'companyId',
						type: 'number',
						default: 0,
						description: 'Filter by company ID',
						placeholder: 'e.g., 456',
						routing: {
							send: {
								type: 'query',
								property: 'filter[company_id]',
							},
						},
					},
					{
						displayName: 'Tags',
						name: 'tags',
						type: 'string',
						default: '',
						description: 'Filter by tags (comma-separated)',
						placeholder: 'e.g., developer,senior',
						routing: {
							send: {
								type: 'query',
								property: 'filter[tags]',
							},
						},
					},
					{
						displayName: 'Query',
						name: 'query',
						type: 'string',
						default: '',
						description: 'Search query to filter people',
						placeholder: 'e.g., John Doe',
						routing: {
							send: {
								type: 'query',
								property: 'filter[query]',
							},
						},
					},
					{
						displayName: 'Project ID',
						name: 'projectId',
						type: 'number',
						default: 0,
						description: 'Filter by project ID',
						placeholder: 'e.g., 789',
						routing: {
							send: {
								type: 'query',
								property: 'filter[project_id]',
							},
						},
					},
					{
						displayName: 'Team',
						name: 'team',
						type: 'string',
						default: '',
						description: 'Filter by team',
						placeholder: 'e.g., Engineering',
						routing: {
							send: {
								type: 'query',
								property: 'filter[team]',
							},
						},
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						options: [
							{ name: 'Name (Ascending)', value: 'name' },
							{ name: 'Name (Descending)', value: '-name' },
							{ name: 'Email (Ascending)', value: 'email' },
							{ name: 'Email (Descending)', value: '-email' },
							{ name: 'Title (Ascending)', value: 'title' },
							{ name: 'Title (Descending)', value: '-title' },
							{ name: 'Last Seen (Ascending)', value: 'last_seen_at' },
							{ name: 'Last Seen (Descending)', value: '-last_seen_at' },
							{ name: 'Joined (Ascending)', value: 'joined_at' },
							{ name: 'Joined (Descending)', value: '-joined_at' },
							{ name: 'Role ID (Ascending)', value: 'role_id' },
							{ name: 'Role ID (Descending)', value: '-role_id' },
							{ name: 'Company Name (Ascending)', value: 'company_name' },
							{ name: 'Company Name (Descending)', value: '-company_name' },
							{ name: 'Custom Role (Ascending)', value: 'custom_role' },
							{ name: 'Custom Role (Descending)', value: '-custom_role' },
						],
						default: 'name',
						description: 'Sort order for results',
						routing: {
							send: {
								type: 'query',
								property: 'sort',
							},
						},
					},
					{
						displayName: 'Include',
						name: 'include',
						type: 'multiOptions',
						default: [],
						description: 'Related resources to include in the response',
						placeholder: 'Select relationships to include',
						options: [
							{ name: 'Organization', value: 'organization' },
							{ name: 'Manager', value: 'manager' },
							{ name: 'Company', value: 'company' },
							{ name: 'Subsidiary', value: 'subsidiary' },
							{ name: 'Teams', value: 'teams' },
						],
						routing: {
							send: {
								type: 'query',
								property: 'include',
								value: '={{ $value.join(",") }}',
							},
						},
					},
				],
			},

			// ==========================================
			//          Person: Get Operation
			// ==========================================
			{
				displayName: 'Person ID',
				name: 'personId',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['person'],
						operation: ['get', 'delete', 'update'],
					},
				},
				default: '',
				description: 'The ID of the person',
				placeholder: 'e.g., 12345',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['person'],
						operation: ['get'],
					},
				},
				options: [
					{
						displayName: 'Include',
						name: 'include',
						type: 'string',
						default: '',
						description:
							'Comma-separated list of related resources to include. Example: organization,manager,company,teams',
						placeholder: 'e.g., organization,manager',
						routing: {
							send: {
								type: 'query',
								property: 'include',
							},
						},
					},
				],
			},

			// ==========================================
			//          Person: Create Operation
			// ==========================================
			{
				displayName: 'First Name',
				name: 'firstName',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['person'],
						operation: ['create'],
					},
				},
				default: '',
				description: 'First name of the person',
				placeholder: 'e.g., John',
			},
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['person'],
						operation: ['create'],
					},
				},
				default: '',
				description: 'Email address of the person',
				placeholder: 'e.g., john.doe@example.com',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['person'],
						operation: ['create'],
					},
				},
				options: [
					{
						displayName: 'Last Name',
						name: 'lastName',
						type: 'string',
						default: '',
						description: 'Last name of the person',
						placeholder: 'e.g., Doe',
					},
					{
						displayName: 'Role ID',
						name: 'roleId',
						type: 'number',
						default: 0,
						description: 'The ID of the role to assign',
						placeholder: 'e.g., 123',
					},
					{
						displayName: 'Person Type',
						name: 'personType',
						type: 'options',
						options: [
							{ name: 'User', value: 1 },
							{ name: 'Contact', value: 2 },
							{ name: 'Placeholder', value: 3 },
						],
						default: 1,
						description: 'Type of person',
					},
					{
						displayName: 'Tag List',
						name: 'tagList',
						type: 'string',
						default: '',
						description: 'Tags for the person (comma-separated)',
						placeholder: 'e.g., developer,senior',
					},
					{
						displayName: 'Title',
						name: 'title',
						type: 'string',
						default: '',
						description: 'Job title of the person',
						placeholder: 'e.g., Senior Developer',
					},
					{
						displayName: 'Company ID',
						name: 'companyId',
						type: 'number',
						default: 0,
						description: 'The ID of the company',
						placeholder: 'e.g., 456',
					},
				],
			},

			// ==========================================
			//          Person: Update Operation
			// ==========================================
			{
				displayName: 'Update Fields',
				name: 'updateFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['person'],
						operation: ['update'],
					},
				},
				options: [
					{
						displayName: 'First Name',
						name: 'firstName',
						type: 'string',
						default: '',
						description: 'First name of the person',
						placeholder: 'e.g., John',
					},
					{
						displayName: 'Last Name',
						name: 'lastName',
						type: 'string',
						default: '',
						description: 'Last name of the person',
						placeholder: 'e.g., Doe',
					},
					{
						displayName: 'Email',
						name: 'email',
						type: 'string',
						default: '',
						description: 'Email address of the person',
						placeholder: 'e.g., john.doe@example.com',
					},
					{
						displayName: 'Role ID',
						name: 'roleId',
						type: 'number',
						default: 0,
						description: 'The ID of the role to assign',
						placeholder: 'e.g., 123',
					},
					{
						displayName: 'Person Type',
						name: 'personType',
						type: 'options',
						options: [
							{ name: 'User', value: 1 },
							{ name: 'Contact', value: 2 },
							{ name: 'Placeholder', value: 3 },
						],
						default: 1,
						description: 'Type of person',
					},
					{
						displayName: 'Tag List',
						name: 'tagList',
						type: 'string',
						default: '',
						description: 'Tags for the person (comma-separated)',
						placeholder: 'e.g., developer,senior',
					},
					{
						displayName: 'Title',
						name: 'title',
						type: 'string',
						default: '',
						description: 'Job title of the person',
						placeholder: 'e.g., Senior Developer',
					},
					{
						displayName: 'Company ID',
						name: 'companyId',
						type: 'number',
						default: 0,
						description: 'The ID of the company',
						placeholder: 'e.g., 456',
					},
				],
			},


		// ==========================================
		//               Company Operations
		// ==========================================
		{
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: {
				show: {
					resource: ['company'],
				},
			},
			options: [
				{
					name: 'Archive',
					value: 'archive',
					description: 'Archive a company',
					action: 'Archive a company',
					routing: {
						request: {
							method: 'PATCH',
							url: '=/api/v2/companies/{{$parameter["companyId"]}}/archive',
						},
						output: {
							postReceive: [
								{
									type: 'set',
									properties: {
										value: '={{ { "success": true } }}',
									},
								},
							],
						},
					},
				},
				{
					name: 'Create',
					value: 'create',
					description: 'Create a new company',
					action: 'Create a company',
					routing: {
						request: {
							method: 'POST',
							url: '/api/v2/companies',
						},
						send: {
							preSend: [
								async function (this, requestOptions) {
									const name = this.getNodeParameter('name', 0) as string;
									const additionalFields = this.getNodeParameter('additionalFields', 0, {}) as any;

									const attributes: any = {
										name,
									};

									// Add optional fields
									if (additionalFields.billingName) {
										attributes.billing_name = additionalFields.billingName;
									}
									if (additionalFields.vat) {
										attributes.vat = additionalFields.vat;
									}
									if (additionalFields.defaultCurrency) {
										attributes.default_currency = additionalFields.defaultCurrency;
									}
									if (additionalFields.companyCode) {
										attributes.company_code = additionalFields.companyCode;
									}
									if (additionalFields.domain) {
										attributes.domain = additionalFields.domain;
									}
									if (additionalFields.tagList) {
										attributes.tag_list = additionalFields.tagList;
									}

									requestOptions.body = {
										data: {
											type: 'companies',
											attributes,
										},
									};

									return requestOptions;
								},
							],
						},
					},
				},
				{
					name: 'Delete',
					value: 'delete',
					description: 'Delete a company',
					action: 'Delete a company',
					routing: {
						request: {
							method: 'DELETE',
							url: '=/api/v2/companies/{{$parameter["companyId"]}}',
						},
						output: {
							postReceive: [
								{
									type: 'set',
									properties: {
										value: '={{ { "success": true } }}',
									},
								},
							],
						},
					},
				},
				{
					name: 'Get',
					value: 'get',
					description: 'Get a company by ID',
					action: 'Get a company',
					routing: {
						request: {
							method: 'GET',
							url: '=/api/v2/companies/{{$parameter["companyId"]}}',
						},
					},
				},
				{
					name: 'List',
					value: 'list',
					description: 'List all companies',
					action: 'List companies',
					routing: {
						request: {
							method: 'GET',
							url: '/api/v2/companies',
						},
						send: {
							paginate: '={{$parameter["returnAll"]}}',
						},
						operations: {
							pagination: {
								type: 'generic',
								properties: {
									continue: '={{ $response.body?.links?.next !== undefined }}',
									request: {
										url: '={{ $response.body.links.next }}',
									},
								},
							},
						},
					},
				},
				{
					name: 'Restore',
					value: 'restore',
					description: 'Restore an archived company',
					action: 'Restore a company',
					routing: {
						request: {
							method: 'PATCH',
							url: '=/api/v2/companies/{{$parameter["companyId"]}}/restore',
						},
						output: {
							postReceive: [
								{
									type: 'set',
									properties: {
										value: '={{ { "success": true } }}',
									},
								},
							],
						},
					},
				},
				{
					name: 'Update',
					value: 'update',
					description: 'Update a company',
					action: 'Update a company',
					routing: {
						request: {
							method: 'PATCH',
							url: '=/api/v2/companies/{{$parameter["companyId"]}}',
						},
						send: {
							preSend: [
								async function (this, requestOptions) {
									const updateFields = this.getNodeParameter('updateFields', 0, {}) as any;
									const attributes: any = {};

									// Map camelCase to snake_case for API
									if (updateFields.name) {
										attributes.name = updateFields.name;
									}
									if (updateFields.billingName) {
										attributes.billing_name = updateFields.billingName;
									}
									if (updateFields.vat !== undefined) {
										attributes.vat = updateFields.vat;
									}
									if (updateFields.defaultCurrency) {
										attributes.default_currency = updateFields.defaultCurrency;
									}
									if (updateFields.companyCode) {
										attributes.company_code = updateFields.companyCode;
									}
									if (updateFields.domain !== undefined) {
										attributes.domain = updateFields.domain;
									}
									if (updateFields.tagList !== undefined) {
										attributes.tag_list = updateFields.tagList;
									}

									requestOptions.body = {
										data: {
											type: 'companies',
											attributes,
										},
									};

									return requestOptions;
								},
							],
						},
					},
				},
			],
			default: 'list',
		},

		// ==========================================
		//          Company: List Operation
		// ==========================================
		{
			displayName: 'Return All',
			name: 'returnAll',
			type: 'boolean',
			displayOptions: {
				show: {
					resource: ['company'],
					operation: ['list'],
				},
			},
			default: false,
			description: 'Whether to return all results or only up to a given limit',
		},
		{
			displayName: 'Limit',
			name: 'limit',
			type: 'number',
			displayOptions: {
				show: {
					resource: ['company'],
					operation: ['list'],
					returnAll: [false],
				},
			},
			typeOptions: {
				minValue: 1,
				maxValue: 200,
			},
			default: 50,
			description: 'Max number of results to return',
			routing: {
				send: {
					type: 'query',
					property: 'page[size]',
				},
			},
		},
		{
			displayName: 'Additional Fields',
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['company'],
					operation: ['list'],
				},
			},
			options: [
				{
					displayName: 'Name',
					name: 'name',
					type: 'string',
					default: '',
					description: 'Filter by company name',
					placeholder: 'e.g., Acme Corp',
					routing: {
						send: {
							type: 'query',
							property: 'filter[name]',
						},
					},
				},
				{
					displayName: 'Company Code',
					name: 'companyCode',
					type: 'string',
					default: '',
					description: 'Filter by company code',
					placeholder: 'e.g., ACME001',
					routing: {
						send: {
							type: 'query',
							property: 'filter[company_code]',
						},
					},
				},
				{
					displayName: 'Default Currency',
					name: 'defaultCurrency',
					type: 'string',
					default: '',
					description: 'Filter by default currency code',
					placeholder: 'e.g., USD',
					routing: {
						send: {
							type: 'query',
							property: 'filter[default_currency]',
						},
					},
				},
				{
					displayName: 'Domain',
					name: 'domain',
					type: 'string',
					default: '',
					description: 'Filter by company domain',
					placeholder: 'e.g., acme.com',
					routing: {
						send: {
							type: 'query',
							property: 'filter[domain]',
						},
					},
				},
				{
					displayName: 'Status',
					name: 'status',
					type: 'options',
					options: [
						{ name: 'Active', value: 1 },
						{ name: 'Archived', value: 2 },
					],
					default: '',
					description: 'Filter by company status',
					routing: {
						send: {
							type: 'query',
							property: 'filter[status]',
						},
					},
				},
				{
					displayName: 'Tags',
					name: 'tags',
					type: 'string',
					default: '',
					description: 'Filter by tags (comma-separated)',
					placeholder: 'e.g., client,enterprise',
					routing: {
						send: {
							type: 'query',
							property: 'filter[tags]',
						},
					},
				},
				{
					displayName: 'Sort',
					name: 'sort',
					type: 'options',
					options: [
						{ name: 'Name (Ascending)', value: 'name' },
						{ name: 'Name (Descending)', value: '-name' },
						{ name: 'Created At (Ascending)', value: 'created_at' },
						{ name: 'Created At (Descending)', value: '-created_at' },
						{ name: 'Last Activity (Ascending)', value: 'last_activity_at' },
						{ name: 'Last Activity (Descending)', value: '-last_activity_at' },
					],
					default: 'name',
					description: 'Sort order for results',
					routing: {
						send: {
							type: 'query',
							property: 'sort',
						},
					},
				},
				{
					displayName: 'Include',
					name: 'include',
					type: 'multiOptions',
					default: [],
					description: 'Related resources to include in the response',
					placeholder: 'Select relationships to include',
					options: [
						{ name: 'Organization', value: 'organization' },
						{ name: 'Default Subsidiary', value: 'default_subsidiary' },
						{ name: 'Default Tax Rate', value: 'default_tax_rate' },
					],
					routing: {
						send: {
							type: 'query',
							property: 'include',
							value: '={{ $value.join(",") }}',
						},
					},
				},
			],
		},

		// ==========================================
		//          Company: Get Operation
		// ==========================================
		{
			displayName: 'Company ID',
			name: 'companyId',
			type: 'string',
			required: true,
			displayOptions: {
				show: {
					resource: ['company'],
					operation: ['get', 'update', 'delete', 'archive', 'restore'],
				},
			},
			default: '',
			description: 'The ID of the company',
			placeholder: 'e.g., 12345',
		},
		{
			displayName: 'Additional Fields',
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['company'],
					operation: ['get'],
				},
			},
			options: [
				{
					displayName: 'Include',
					name: 'include',
					type: 'multiOptions',
					default: [],
					description: 'Related resources to include in the response',
					placeholder: 'Select relationships to include',
					options: [
						{ name: 'Organization', value: 'organization' },
						{ name: 'Default Subsidiary', value: 'default_subsidiary' },
						{ name: 'Default Tax Rate', value: 'default_tax_rate' },
					],
					routing: {
						send: {
							type: 'query',
							property: 'include',
							value: '={{ $value.join(",") }}',
						},
					},
				},
			],
		},

		// ==========================================
		//          Company: Create Operation
		// ==========================================
		{
			displayName: 'Name',
			name: 'name',
			type: 'string',
			required: true,
			displayOptions: {
				show: {
					resource: ['company'],
					operation: ['create'],
				},
			},
			default: '',
			description: 'The name of the company',
			placeholder: 'e.g., Acme Corporation',
		},
		{
			displayName: 'Additional Fields',
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['company'],
					operation: ['create'],
				},
			},
			options: [
				{
					displayName: 'Billing Name',
					name: 'billingName',
					type: 'string',
					default: '',
					description: 'The billing name for the company',
					placeholder: 'e.g., Acme Corp Billing',
				},
				{
					displayName: 'VAT',
					name: 'vat',
					type: 'string',
					default: '',
					description: 'VAT number for the company',
					placeholder: 'e.g., GB123456789',
				},
				{
					displayName: 'Default Currency',
					name: 'defaultCurrency',
					type: 'string',
					default: '',
					description: 'Default currency code for the company',
					placeholder: 'e.g., USD',
				},
				{
					displayName: 'Company Code',
					name: 'companyCode',
					type: 'string',
					default: '',
					description: 'Unique company code',
					placeholder: 'e.g., ACME001',
				},
				{
					displayName: 'Domain',
					name: 'domain',
					type: 'string',
					default: '',
					description: 'Company domain',
					placeholder: 'e.g., acme.com',
				},
				{
					displayName: 'Tag List',
					name: 'tagList',
					type: 'string',
					default: '',
					description: 'Tags for the company (comma-separated)',
					placeholder: 'e.g., client,enterprise',
				},
			],
		},

		// ==========================================
		//          Company: Update Operation
		// ==========================================
		{
			displayName: 'Update Fields',
			name: 'updateFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['company'],
					operation: ['update'],
				},
			},
			options: [
				{
					displayName: 'Name',
					name: 'name',
					type: 'string',
					default: '',
					description: 'The name of the company',
					placeholder: 'e.g., Acme Corporation',
				},
				{
					displayName: 'Billing Name',
					name: 'billingName',
					type: 'string',
					default: '',
					description: 'The billing name for the company',
					placeholder: 'e.g., Acme Corp Billing',
				},
				{
					displayName: 'VAT',
					name: 'vat',
					type: 'string',
					default: '',
					description: 'VAT number for the company',
					placeholder: 'e.g., GB123456789',
				},
				{
					displayName: 'Default Currency',
					name: 'defaultCurrency',
					type: 'string',
					default: '',
					description: 'Default currency code for the company',
					placeholder: 'e.g., USD',
				},
				{
					displayName: 'Company Code',
					name: 'companyCode',
					type: 'string',
					default: '',
					description: 'Unique company code',
					placeholder: 'e.g., ACME001',
				},
				{
					displayName: 'Domain',
					name: 'domain',
					type: 'string',
					default: '',
					description: 'Company domain',
					placeholder: 'e.g., acme.com',
				},
				{
					displayName: 'Tag List',
					name: 'tagList',
					type: 'string',
					default: '',
					description: 'Tags for the company (comma-separated)',
					placeholder: 'e.g., client,enterprise',
				},
			],
		},


			// ==========================================
			//               Event Operations
			// ==========================================
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['event'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get an event by ID',
						action: 'Get an event',
						routing: {
							request: {
								method: 'GET',
								url: '=/api/v2/events/{{$parameter["eventId"]}}',
							},
						},
					},
					{
						name: 'List',
						value: 'list',
						description: 'List all events',
						action: 'List events',
						routing: {
							request: {
								method: 'GET',
								url: '/api/v2/events',
							},
							send: {
								paginate: '={{$parameter["returnAll"]}}',
							},
							operations: {
								pagination: {
									type: 'generic',
									properties: {
										continue: '={{ $response.body?.links?.next !== undefined }}',
										request: {
											url: '={{ $response.body.links.next }}',
										},
									},
								},
							},
						},
					},
				],
				default: 'list',
			},

			// ==========================================
			//          Event: List Operation
			// ==========================================
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				displayOptions: {
					show: {
						resource: ['event'],
						operation: ['list'],
					},
				},
				default: false,
				description: 'Whether to return all results or only up to a given limit',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: {
					show: {
						resource: ['event'],
						operation: ['list'],
						returnAll: [false],
					},
				},
				typeOptions: {
					minValue: 1,
					maxValue: 200,
				},
				default: 50,
				description: 'Max number of results to return',
				routing: {
					send: {
						type: 'query',
						property: 'page[size]',
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['event'],
						operation: ['list'],
					},
				},
				options: [
					{
						displayName: 'ID',
						name: 'id',
						type: 'string',
						default: '',
						description: 'Filter by event IDs (comma-separated)',
						placeholder: 'e.g., 123,456',
						routing: {
							send: {
								type: 'query',
								property: 'filter[id][]',
								propertyInDotNotation: false,
								value: '={{$value.split(",").map(id => id.trim())}}',
							},
						},
					},
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
						description: 'Filter by event name',
						placeholder: 'e.g., Vacation',
						routing: {
							send: {
								type: 'query',
								property: 'filter[name]',
							},
						},
					},
					{
						displayName: 'Event Type',
						name: 'eventType',
						type: 'options',
						options: [
							{ name: 'Time Off', value: 'time_off' },
							{ name: 'Remote Work', value: 'remote_work' },
						],
						default: '',
						description: 'Filter by event type',
						routing: {
							send: {
								type: 'query',
								property: 'filter[event_type]',
							},
						},
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						options: [
							{ name: 'Name (Ascending)', value: 'name' },
							{ name: 'Name (Descending)', value: '-name' },
						],
						default: 'name',
						description: 'Sort order for results',
						routing: {
							send: {
								type: 'query',
								property: 'sort',
							},
						},
					},
					{
						displayName: 'Include',
						name: 'include',
						type: 'multiOptions',
						default: [],
						description: 'Related resources to include in the response',
						placeholder: 'Select relationships to include',
						options: [
							{ name: 'Organization', value: 'organization' },
						],
						routing: {
							send: {
								type: 'query',
								property: 'include',
								value: '={{ $value.join(",") }}',
							},
						},
					},
				],
			},

			// ==========================================
			//          Event: Get Operation
			// ==========================================
			{
				displayName: 'Event ID',
				name: 'eventId',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['event'],
						operation: ['get'],
					},
				},
				default: '',
				description: 'The ID of the event',
				placeholder: 'e.g., 12345',
			},

			// ==========================================
			//               Service Operations
			// ==========================================
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['service'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get a service by ID',
						action: 'Get a service',
						routing: {
							request: {
								method: 'GET',
								url: '=/api/v2/services/{{$parameter["serviceId"]}}',
							},
						},
					},
					{
						name: 'List',
						value: 'list',
						description: 'List all services',
						action: 'List services',
						routing: {
							request: {
								method: 'GET',
								url: '/api/v2/services',
							},
							send: {
								paginate: '={{$parameter["returnAll"]}}',
							},
							operations: {
								pagination: {
									type: 'generic',
									properties: {
										continue: '={{ $response.body?.links?.next !== undefined }}',
										request: {
											url: '={{ $response.body.links.next }}',
										},
									},
								},
							},
						},
					},
				],
				default: 'list',
			},

			// ==========================================
			//          Service: List Operation
			// ==========================================
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				displayOptions: {
					show: {
						resource: ['service'],
						operation: ['list'],
					},
				},
				default: false,
				description: 'Whether to return all results or only up to a given limit',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: {
					show: {
						resource: ['service'],
						operation: ['list'],
						returnAll: [false],
					},
				},
				typeOptions: {
					minValue: 1,
					maxValue: 200,
				},
				default: 50,
				description: 'Max number of results to return',
				routing: {
					send: {
						type: 'query',
						property: 'page[size]',
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['service'],
						operation: ['list'],
					},
				},
				options: [
					{
						displayName: 'ID',
						name: 'id',
						type: 'string',
						default: '',
						description: 'Filter by service IDs (comma-separated)',
						placeholder: 'e.g., 123,456',
						routing: {
							send: {
								type: 'query',
								property: 'filter[id][]',
								propertyInDotNotation: false,
								value: '={{$value.split(",").map(id => id.trim())}}',
							},
						},
					},
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
						description: 'Filter by service name',
						placeholder: 'e.g., Development',
						routing: {
							send: {
								type: 'query',
								property: 'filter[name]',
							},
						},
					},
					{
						displayName: 'Project ID',
						name: 'projectId',
						type: 'number',
						default: 0,
						description: 'Filter by project ID',
						placeholder: 'e.g., 789',
						routing: {
							send: {
								type: 'query',
								property: 'filter[project_id]',
							},
						},
					},
					{
						displayName: 'Active',
						name: 'active',
						type: 'boolean',
						default: true,
						description: 'Whether to filter for active services only',
						routing: {
							send: {
								type: 'query',
								property: 'filter[active]',
							},
						},
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						options: [
							{ name: 'Name (Ascending)', value: 'name' },
							{ name: 'Name (Descending)', value: '-name' },
						],
						default: 'name',
						description: 'Sort order for results',
						routing: {
							send: {
								type: 'query',
								property: 'sort',
							},
						},
					},
					{
						displayName: 'Include',
						name: 'include',
						type: 'multiOptions',
						default: [],
						description: 'Related resources to include in the response',
						placeholder: 'Select relationships to include',
						options: [
							{ name: 'Project', value: 'project' },
							{ name: 'Deal', value: 'deal' },
							{ name: 'Organization', value: 'organization' },
						],
						routing: {
							send: {
								type: 'query',
								property: 'include',
								value: '={{ $value.join(",") }}',
							},
						},
					},
				],
			},

			// ==========================================
			//          Service: Get Operation
			// ==========================================
			{
				displayName: 'Service ID',
				name: 'serviceId',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['service'],
						operation: ['get'],
					},
				},
				default: '',
				description: 'The ID of the service',
				placeholder: 'e.g., 12345',
			},

			// ==========================================
			//               Project Operations
			// ==========================================
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['project'],
					},
				},
				options: [
					{
						name: 'Archive',
						value: 'archive',
						description: 'Archive a project',
						action: 'Archive a project',
						routing: {
							request: {
								method: 'PATCH',
								url: '=/api/v2/projects/{{$parameter["projectId"]}}/archive',
							},
							output: {
								postReceive: [
									{
										type: 'set',
										properties: {
											value: '={{ { "success": true } }}',
										},
									},
								],
							},
						},
					},
					{
						name: 'Create',
						value: 'create',
						description: 'Create a new project',
						action: 'Create a project',
						routing: {
							request: {
								method: 'POST',
								url: '/api/v2/projects',
							},
							send: {
								preSend: [
									async function (this, requestOptions) {
										const name = this.getNodeParameter('name', 0) as string;
										const additionalFields = this.getNodeParameter('additionalFields', 0, {}) as any;

										const attributes: any = {
											name,
										};

										const relationships: any = {};

										// Add optional attributes
										if (additionalFields.projectTypeId !== undefined) {
											attributes.project_type_id = additionalFields.projectTypeId;
										}
										if (additionalFields.companyId !== undefined) {
											attributes.company_id = additionalFields.companyId;
										}
										if (additionalFields.projectColorId !== undefined) {
											attributes.project_color_id = additionalFields.projectColorId;
										}

										// Add relationships
										if (additionalFields.projectManagerId !== undefined) {
											relationships.project_manager = {
												data: {
													type: 'people',
													id: additionalFields.projectManagerId.toString(),
												},
											};
										}
										if (additionalFields.workflowId !== undefined) {
											relationships.workflow = {
												data: {
													type: 'workflows',
													id: additionalFields.workflowId.toString(),
												},
											};
										}

										requestOptions.body = {
											data: {
												type: 'projects',
												attributes,
												...(Object.keys(relationships).length > 0 && { relationships }),
											},
										};

										return requestOptions;
									},
								],
							},
						},
					},
					{
						name: 'Delete',
						value: 'delete',
						description: 'Delete a project',
						action: 'Delete a project',
						routing: {
							request: {
								method: 'DELETE',
								url: '=/api/v2/projects/{{$parameter["projectId"]}}',
							},
							output: {
								postReceive: [
									{
										type: 'set',
										properties: {
											value: '={{ { "success": true } }}',
										},
									},
								],
							},
						},
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a project by ID',
						action: 'Get a project',
						routing: {
							request: {
								method: 'GET',
								url: '=/api/v2/projects/{{$parameter["projectId"]}}',
							},
						},
					},
					{
						name: 'List',
						value: 'list',
						description: 'List all projects',
						action: 'List projects',
						routing: {
							request: {
								method: 'GET',
								url: '/api/v2/projects',
							},
							send: {
								paginate: '={{$parameter["returnAll"]}}',
							},
							operations: {
								pagination: {
									type: 'generic',
									properties: {
										continue: '={{ $response.body?.links?.next !== undefined }}',
										request: {
											url: '={{ $response.body.links.next }}',
										},
									},
								},
							},
						},
					},
					{
						name: 'Restore',
						value: 'restore',
						description: 'Restore an archived project',
						action: 'Restore a project',
						routing: {
							request: {
								method: 'PATCH',
								url: '=/api/v2/projects/{{$parameter["projectId"]}}/restore',
							},
							output: {
								postReceive: [
									{
										type: 'set',
										properties: {
											value: '={{ { "success": true } }}',
										},
									},
								],
							},
						},
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update a project',
						action: 'Update a project',
						routing: {
							request: {
								method: 'PATCH',
								url: '=/api/v2/projects/{{$parameter["projectId"]}}',
							},
							send: {
								preSend: [
									async function (this, requestOptions) {
										const updateFields = this.getNodeParameter('updateFields', 0, {}) as any;
										const attributes: any = {};
										const relationships: any = {};

										// Map camelCase to snake_case for API
										if (updateFields.name) {
											attributes.name = updateFields.name;
										}
										if (updateFields.projectTypeId !== undefined) {
											attributes.project_type_id = updateFields.projectTypeId;
										}
										if (updateFields.companyId !== undefined) {
											attributes.company_id = updateFields.companyId;
										}
										if (updateFields.projectColorId !== undefined) {
											attributes.project_color_id = updateFields.projectColorId;
										}

										// Add relationships
										if (updateFields.projectManagerId !== undefined) {
											relationships.project_manager = {
												data: {
													type: 'people',
													id: updateFields.projectManagerId.toString(),
												},
											};
										}
										if (updateFields.workflowId !== undefined) {
											relationships.workflow = {
												data: {
													type: 'workflows',
													id: updateFields.workflowId.toString(),
												},
											};
										}

										requestOptions.body = {
											data: {
												type: 'projects',
												attributes,
												...(Object.keys(relationships).length > 0 && { relationships }),
											},
										};

										return requestOptions;
									},
								],
							},
						},
					},
				],
				default: 'list',
			},

			// ==========================================
			//          Project: List Operation
			// ==========================================
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['list'],
					},
				},
				default: false,
				description: 'Whether to return all results or only up to a given limit',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['list'],
						returnAll: [false],
					},
				},
				typeOptions: {
					minValue: 1,
					maxValue: 200,
				},
				default: 50,
				description: 'Max number of results to return',
				routing: {
					send: {
						type: 'query',
						property: 'page[size]',
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['list'],
					},
				},
				options: [
					{
						displayName: 'Project Type',
						name: 'projectType',
						type: 'options',
						options: [
							{ name: 'Internal', value: 1 },
							{ name: 'Client', value: 2 },
						],
						default: '',
						description: 'Filter by project type',
						routing: {
							send: {
								type: 'query',
								property: 'filter[project_type]',
							},
						},
					},
					{
						displayName: 'Company ID',
						name: 'companyId',
						type: 'number',
						default: 0,
						description: 'Filter by company ID',
						placeholder: 'e.g., 123',
						routing: {
							send: {
								type: 'query',
								property: 'filter[company_id]',
							},
						},
					},
					{
						displayName: 'Responsible ID',
						name: 'responsibleId',
						type: 'number',
						default: 0,
						description: 'Filter by responsible person ID',
						placeholder: 'e.g., 456',
						routing: {
							send: {
								type: 'query',
								property: 'filter[responsible_id]',
							},
						},
					},
					{
						displayName: 'Person ID',
						name: 'personId',
						type: 'number',
						default: 0,
						description: 'Filter by person ID (team member)',
						placeholder: 'e.g., 789',
						routing: {
							send: {
								type: 'query',
								property: 'filter[person_id]',
							},
						},
					},
					{
						displayName: 'Status',
						name: 'status',
						type: 'options',
						options: [
							{ name: 'Active', value: 1 },
							{ name: 'Archived', value: 2 },
						],
						default: '',
						description: 'Filter by project status',
						routing: {
							send: {
								type: 'query',
								property: 'filter[status]',
							},
						},
					},
					{
						displayName: 'Query',
						name: 'query',
						type: 'string',
						default: '',
						description: 'Search query to filter projects',
						placeholder: 'e.g., Website Redesign',
						routing: {
							send: {
								type: 'query',
								property: 'filter[query]',
							},
						},
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						options: [
							{ name: 'Name (Ascending)', value: 'name' },
							{ name: 'Name (Descending)', value: '-name' },
							{ name: 'Created At (Ascending)', value: 'created_at' },
							{ name: 'Created At (Descending)', value: '-created_at' },
							{ name: 'Last Activity (Ascending)', value: 'last_activity_at' },
							{ name: 'Last Activity (Descending)', value: '-last_activity_at' },
						],
						default: 'name',
						description: 'Sort order for results',
						routing: {
							send: {
								type: 'query',
								property: 'sort',
							},
						},
					},
					{
						displayName: 'Include',
						name: 'include',
						type: 'multiOptions',
						default: [],
						description: 'Related resources to include in the response',
						placeholder: 'Select relationships to include',
						options: [
							{ name: 'Company', value: 'company' },
							{ name: 'Project Manager', value: 'project_manager' },
							{ name: 'Workflow', value: 'workflow' },
							{ name: 'Organization', value: 'organization' },
						],
						routing: {
							send: {
								type: 'query',
								property: 'include',
								value: '={{ $value.join(",") }}',
							},
						},
					},
				],
			},

			// ==========================================
			//          Project: Get Operation
			// ==========================================
			{
				displayName: 'Project ID',
				name: 'projectId',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['get', 'delete', 'update', 'archive', 'restore'],
					},
				},
				default: '',
				description: 'The ID of the project',
				placeholder: 'e.g., 12345',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['get'],
					},
				},
				options: [
					{
						displayName: 'Include',
						name: 'include',
						type: 'string',
						default: '',
						description:
							'Comma-separated list of related resources to include. Example: company,project_manager,workflow',
						placeholder: 'e.g., company,project_manager',
						routing: {
							send: {
								type: 'query',
								property: 'include',
							},
						},
					},
				],
			},

			// ==========================================
			//          Project: Create Operation
			// ==========================================
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['create'],
					},
				},
				default: '',
				description: 'Name of the project',
				placeholder: 'e.g., Website Redesign',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['create'],
					},
				},
				options: [
					{
						displayName: 'Project Type',
						name: 'projectTypeId',
						type: 'options',
						options: [
							{ name: 'Internal', value: 1 },
							{ name: 'Client', value: 2 },
						],
						default: 1,
						description: 'Type of project',
					},
					{
						displayName: 'Company ID',
						name: 'companyId',
						type: 'number',
						default: 0,
						description: 'The ID of the company this project belongs to',
						placeholder: 'e.g., 123',
					},
					{
						displayName: 'Project Color ID',
						name: 'projectColorId',
						type: 'number',
						default: 0,
						description: 'The ID of the color for this project',
						placeholder: 'e.g., 5',
					},
					{
						displayName: 'Project Manager ID',
						name: 'projectManagerId',
						type: 'number',
						default: 0,
						description: 'The ID of the person who will manage this project',
						placeholder: 'e.g., 456',
					},
					{
						displayName: 'Workflow ID',
						name: 'workflowId',
						type: 'number',
						default: 0,
						description: 'The ID of the workflow to use for this project',
						placeholder: 'e.g., 789',
					},
				],
			},

			// ==========================================
			//          Project: Update Operation
			// ==========================================
			{
				displayName: 'Update Fields',
				name: 'updateFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['update'],
					},
				},
				options: [
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
						description: 'Name of the project',
						placeholder: 'e.g., Website Redesign',
					},
					{
						displayName: 'Project Type',
						name: 'projectTypeId',
						type: 'options',
						options: [
							{ name: 'Internal', value: 1 },
							{ name: 'Client', value: 2 },
						],
						default: 1,
						description: 'Type of project',
					},
					{
						displayName: 'Company ID',
						name: 'companyId',
						type: 'number',
						default: 0,
						description: 'The ID of the company this project belongs to',
						placeholder: 'e.g., 123',
					},
					{
						displayName: 'Project Color ID',
						name: 'projectColorId',
						type: 'number',
						default: 0,
						description: 'The ID of the color for this project',
						placeholder: 'e.g., 5',
					},
					{
						displayName: 'Project Manager ID',
						name: 'projectManagerId',
						type: 'number',
						default: 0,
						description: 'The ID of the person who will manage this project',
						placeholder: 'e.g., 456',
					},
					{
						displayName: 'Workflow ID',
						name: 'workflowId',
						type: 'number',
						default: 0,
						description: 'The ID of the workflow to use for this project',
						placeholder: 'e.g., 789',
					},
				],
			},

			// ==========================================
			//               Task Operations
			// ==========================================
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['task'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a new task',
						action: 'Create a task',
						routing: {
							request: {
								method: 'POST',
								url: '/api/v2/tasks',
							},
							send: {
								preSend: [
									async function (this, requestOptions) {
										const title = this.getNodeParameter('title', 0) as string;
										const projectId = this.getNodeParameter('projectId', 0) as number;
										const additionalFields = this.getNodeParameter('additionalFields', 0, {}) as any;

										const attributes: any = {
											title,
										};

										const relationships: any = {
											project: {
												data: {
													type: 'projects',
													id: projectId.toString(),
												},
											},
										};

										// Add optional attributes
										if (additionalFields.description) {
											attributes.description = additionalFields.description;
										}
										if (additionalFields.dueDate) {
											attributes.due_date = additionalFields.dueDate.split('T')[0];
										}
										if (additionalFields.startDate) {
											attributes.start_date = additionalFields.startDate.split('T')[0];
										}
										if (additionalFields.initialEstimate !== undefined) {
											attributes.initial_estimate = additionalFields.initialEstimate;
										}
										if (additionalFields.remainingTime !== undefined) {
											attributes.remaining_time = additionalFields.remainingTime;
										}
										if (additionalFields.private !== undefined) {
											attributes.private = additionalFields.private;
										}
										if (additionalFields.tagList) {
											attributes.tag_list = additionalFields.tagList;
										}

										// Add relationships
										if (additionalFields.assigneeId !== undefined) {
											relationships.assignee = {
												data: {
													type: 'people',
													id: additionalFields.assigneeId.toString(),
												},
											};
										}
										if (additionalFields.taskListId !== undefined) {
											relationships.task_list = {
												data: {
													type: 'task_lists',
													id: additionalFields.taskListId.toString(),
												},
											};
										}
										if (additionalFields.workflowStatusId !== undefined) {
											relationships.workflow_status = {
												data: {
													type: 'workflow_statuses',
													id: additionalFields.workflowStatusId.toString(),
												},
											};
										}

										requestOptions.body = {
											data: {
												type: 'tasks',
												attributes,
												relationships,
											},
										};

										return requestOptions;
									},
								],
							},
						},
					},
					{
						name: 'Delete',
						value: 'delete',
						description: 'Delete a task',
						action: 'Delete a task',
						routing: {
							request: {
								method: 'DELETE',
								url: '=/api/v2/tasks/{{$parameter["taskId"]}}',
							},
							output: {
								postReceive: [
									{
										type: 'set',
										properties: {
											value: '={{ { "success": true } }}',
										},
									},
								],
							},
						},
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a task by ID',
						action: 'Get a task',
						routing: {
							request: {
								method: 'GET',
								url: '=/api/v2/tasks/{{$parameter["taskId"]}}',
							},
						},
					},
					{
						name: 'List',
						value: 'list',
						description: 'List all tasks',
						action: 'List tasks',
						routing: {
							request: {
								method: 'GET',
								url: '/api/v2/tasks',
							},
							send: {
								paginate: '={{$parameter["returnAll"]}}',
							},
							operations: {
								pagination: {
									type: 'generic',
									properties: {
										continue: '={{ $response.body?.links?.next !== undefined }}',
										request: {
											url: '={{ $response.body.links.next }}',
										},
									},
								},
							},
						},
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update a task',
						action: 'Update a task',
						routing: {
							request: {
								method: 'PATCH',
								url: '=/api/v2/tasks/{{$parameter["taskId"]}}',
							},
							send: {
								preSend: [
									async function (this, requestOptions) {
										const updateFields = this.getNodeParameter('updateFields', 0, {}) as any;
										const attributes: any = {};
										const relationships: any = {};

										// Map camelCase to snake_case for API
										if (updateFields.title) {
											attributes.title = updateFields.title;
										}
										if (updateFields.description !== undefined) {
											attributes.description = updateFields.description;
										}
										if (updateFields.dueDate) {
											attributes.due_date = updateFields.dueDate.split('T')[0];
										}
										if (updateFields.startDate) {
											attributes.start_date = updateFields.startDate.split('T')[0];
										}
										if (updateFields.initialEstimate !== undefined) {
											attributes.initial_estimate = updateFields.initialEstimate;
										}
										if (updateFields.remainingTime !== undefined) {
											attributes.remaining_time = updateFields.remainingTime;
										}
										if (updateFields.private !== undefined) {
											attributes.private = updateFields.private;
										}
										if (updateFields.tagList !== undefined) {
											attributes.tag_list = updateFields.tagList;
										}

										// Add relationships
										if (updateFields.projectId !== undefined) {
											relationships.project = {
												data: {
													type: 'projects',
													id: updateFields.projectId.toString(),
												},
											};
										}
										if (updateFields.assigneeId !== undefined) {
											relationships.assignee = {
												data: {
													type: 'people',
													id: updateFields.assigneeId.toString(),
												},
											};
										}
										if (updateFields.taskListId !== undefined) {
											relationships.task_list = {
												data: {
													type: 'task_lists',
													id: updateFields.taskListId.toString(),
												},
											};
										}
										if (updateFields.workflowStatusId !== undefined) {
											relationships.workflow_status = {
												data: {
													type: 'workflow_statuses',
													id: updateFields.workflowStatusId.toString(),
												},
											};
										}

										requestOptions.body = {
											data: {
												type: 'tasks',
												attributes,
												...(Object.keys(relationships).length > 0 && { relationships }),
											},
										};

										return requestOptions;
									},
								],
							},
						},
					},
				],
				default: 'list',
			},

			// ==========================================
			//          Task: List Operation
			// ==========================================
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				displayOptions: {
					show: {
						resource: ['task'],
						operation: ['list'],
					},
				},
				default: false,
				description: 'Whether to return all results or only up to a given limit',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: {
					show: {
						resource: ['task'],
						operation: ['list'],
						returnAll: [false],
					},
				},
				typeOptions: {
					minValue: 1,
					maxValue: 200,
				},
				default: 50,
				description: 'Max number of results to return',
				routing: {
					send: {
						type: 'query',
						property: 'page[size]',
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['task'],
						operation: ['list'],
					},
				},
				options: [
					{
						displayName: 'Project ID',
						name: 'projectId',
						type: 'number',
						default: 0,
						description: 'Filter by project ID',
						placeholder: 'e.g., 123',
						routing: {
							send: {
								type: 'query',
								property: 'filter[project_id]',
							},
						},
					},
					{
						displayName: 'Assignee ID',
						name: 'assigneeId',
						type: 'number',
						default: 0,
						description: 'Filter by assignee ID',
						placeholder: 'e.g., 456',
						routing: {
							send: {
								type: 'query',
								property: 'filter[assignee_id]',
							},
						},
					},
					{
						displayName: 'Workflow Status ID',
						name: 'workflowStatusId',
						type: 'number',
						default: 0,
						description: 'Filter by workflow status ID',
						placeholder: 'e.g., 789',
						routing: {
							send: {
								type: 'query',
								property: 'filter[workflow_status_id]',
							},
						},
					},
					{
						displayName: 'Task List ID',
						name: 'taskListId',
						type: 'number',
						default: 0,
						description: 'Filter by task list ID',
						placeholder: 'e.g., 101',
						routing: {
							send: {
								type: 'query',
								property: 'filter[task_list_id]',
							},
						},
					},
					{
						displayName: 'Due Date',
						name: 'dueDate',
						type: 'dateTime',
						default: '',
						description: 'Filter by due date',
						placeholder: 'e.g., 2025-10-15',
						routing: {
							send: {
								type: 'query',
								property: 'filter[due_date]',
								value: '={{$value.split("T")[0]}}',
							},
						},
					},
					{
						displayName: 'Start Date',
						name: 'startDate',
						type: 'dateTime',
						default: '',
						description: 'Filter by start date',
						placeholder: 'e.g., 2025-10-01',
						routing: {
							send: {
								type: 'query',
								property: 'filter[start_date]',
								value: '={{$value.split("T")[0]}}',
							},
						},
					},
					{
						displayName: 'Status',
						name: 'status',
						type: 'options',
						options: [
							{ name: 'Open', value: 'open' },
							{ name: 'Closed', value: 'closed' },
						],
						default: '',
						description: 'Filter by task status',
						routing: {
							send: {
								type: 'query',
								property: 'filter[status]',
							},
						},
					},
					{
						displayName: 'Tags',
						name: 'tags',
						type: 'string',
						default: '',
						description: 'Filter by tags (comma-separated)',
						placeholder: 'e.g., urgent,frontend',
						routing: {
							send: {
								type: 'query',
								property: 'filter[tags]',
							},
						},
					},
					{
						displayName: 'Private',
						name: 'private',
						type: 'boolean',
						default: false,
						description: 'Whether to filter for private tasks only',
						routing: {
							send: {
								type: 'query',
								property: 'filter[private]',
							},
						},
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						options: [
							{ name: 'Assignee Name (Ascending)', value: 'assignee_name' },
							{ name: 'Assignee Name (Descending)', value: '-assignee_name' },
							{ name: 'Due Date (Ascending)', value: 'due_date' },
							{ name: 'Due Date (Descending)', value: '-due_date' },
							{ name: 'Created At (Ascending)', value: 'created_at' },
							{ name: 'Created At (Descending)', value: '-created_at' },
							{ name: 'Title (Ascending)', value: 'title' },
							{ name: 'Title (Descending)', value: '-title' },
							{ name: 'Workflow Status (Ascending)', value: 'workflow_status_name' },
							{ name: 'Workflow Status (Descending)', value: '-workflow_status_name' },
						],
						default: 'created_at',
						description: 'Sort order for results',
						routing: {
							send: {
								type: 'query',
								property: 'sort',
							},
						},
					},
					{
						displayName: 'Include',
						name: 'include',
						type: 'multiOptions',
						default: [],
						description: 'Related resources to include in the response',
						placeholder: 'Select relationships to include',
						options: [
							{ name: 'Project', value: 'project' },
							{ name: 'Assignee', value: 'assignee' },
							{ name: 'Creator', value: 'creator' },
							{ name: 'Task List', value: 'task_list' },
							{ name: 'Workflow Status', value: 'workflow_status' },
						],
						routing: {
							send: {
								type: 'query',
								property: 'include',
								value: '={{ $value.join(",") }}',
							},
						},
					},
				],
			},

			// ==========================================
			//          Task: Get Operation
			// ==========================================
			{
				displayName: 'Task ID',
				name: 'taskId',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['task'],
						operation: ['get', 'delete', 'update'],
					},
				},
				default: '',
				description: 'The ID of the task',
				placeholder: 'e.g., 12345',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['task'],
						operation: ['get'],
					},
				},
				options: [
					{
						displayName: 'Include',
						name: 'include',
						type: 'string',
						default: '',
						description:
							'Comma-separated list of related resources to include. Example: project,assignee,task_list,workflow_status',
						placeholder: 'e.g., project,assignee',
						routing: {
							send: {
								type: 'query',
								property: 'include',
							},
						},
					},
				],
			},

			// ==========================================
			//          Task: Create Operation
			// ==========================================
			{
				displayName: 'Title',
				name: 'title',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['task'],
						operation: ['create'],
					},
				},
				default: '',
				description: 'Title of the task',
				placeholder: 'e.g., Design homepage mockup',
			},
			{
				displayName: 'Project ID',
				name: 'projectId',
				type: 'number',
				required: true,
				displayOptions: {
					show: {
						resource: ['task'],
						operation: ['create'],
					},
				},
				default: 0,
				description: 'The ID of the project this task belongs to',
				placeholder: 'e.g., 123',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['task'],
						operation: ['create'],
					},
				},
				options: [
					{
						displayName: 'Description',
						name: 'description',
						type: 'string',
						typeOptions: {
							rows: 4,
						},
						default: '',
						description: 'Description of the task',
						placeholder: 'e.g., Create wireframes and high-fidelity mockups',
					},
					{
						displayName: 'Due Date',
						name: 'dueDate',
						type: 'dateTime',
						default: '',
						description: 'Due date for the task',
						placeholder: 'e.g., 2025-10-15',
					},
					{
						displayName: 'Start Date',
						name: 'startDate',
						type: 'dateTime',
						default: '',
						description: 'Start date for the task',
						placeholder: 'e.g., 2025-10-01',
					},
					{
						displayName: 'Assignee ID',
						name: 'assigneeId',
						type: 'number',
						default: 0,
						description: 'The ID of the person to assign this task to',
						placeholder: 'e.g., 456',
					},
					{
						displayName: 'Task List ID',
						name: 'taskListId',
						type: 'number',
						default: 0,
						description: 'The ID of the task list this task belongs to',
						placeholder: 'e.g., 789',
					},
					{
						displayName: 'Workflow Status ID',
						name: 'workflowStatusId',
						type: 'number',
						default: 0,
						description: 'The ID of the workflow status',
						placeholder: 'e.g., 101',
					},
					{
						displayName: 'Initial Estimate (Minutes)',
						name: 'initialEstimate',
						type: 'number',
						default: 0,
						typeOptions: {
							minValue: 0,
						},
						description: 'Initial time estimate in minutes',
						placeholder: 'e.g., 480',
					},
					{
						displayName: 'Remaining Time (Minutes)',
						name: 'remainingTime',
						type: 'number',
						default: 0,
						typeOptions: {
							minValue: 0,
						},
						description: 'Remaining time in minutes',
						placeholder: 'e.g., 240',
					},
					{
						displayName: 'Private',
						name: 'private',
						type: 'boolean',
						default: false,
						description: 'Whether this task is private',
					},
					{
						displayName: 'Tag List',
						name: 'tagList',
						type: 'string',
						default: '',
						description: 'Tags for the task (comma-separated)',
						placeholder: 'e.g., urgent,frontend',
					},
				],
			},

			// ==========================================
			//          Task: Update Operation
			// ==========================================
			{
				displayName: 'Update Fields',
				name: 'updateFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['task'],
						operation: ['update'],
					},
				},
				options: [
					{
						displayName: 'Title',
						name: 'title',
						type: 'string',
						default: '',
						description: 'Title of the task',
						placeholder: 'e.g., Design homepage mockup',
					},
					{
						displayName: 'Description',
						name: 'description',
						type: 'string',
						typeOptions: {
							rows: 4,
						},
						default: '',
						description: 'Description of the task',
						placeholder: 'e.g., Create wireframes and high-fidelity mockups',
					},
					{
						displayName: 'Due Date',
						name: 'dueDate',
						type: 'dateTime',
						default: '',
						description: 'Due date for the task',
						placeholder: 'e.g., 2025-10-15',
					},
					{
						displayName: 'Start Date',
						name: 'startDate',
						type: 'dateTime',
						default: '',
						description: 'Start date for the task',
						placeholder: 'e.g., 2025-10-01',
					},
					{
						displayName: 'Project ID',
						name: 'projectId',
						type: 'number',
						default: 0,
						description: 'The ID of the project this task belongs to',
						placeholder: 'e.g., 123',
					},
					{
						displayName: 'Assignee ID',
						name: 'assigneeId',
						type: 'number',
						default: 0,
						description: 'The ID of the person to assign this task to',
						placeholder: 'e.g., 456',
					},
					{
						displayName: 'Task List ID',
						name: 'taskListId',
						type: 'number',
						default: 0,
						description: 'The ID of the task list this task belongs to',
						placeholder: 'e.g., 789',
					},
					{
						displayName: 'Workflow Status ID',
						name: 'workflowStatusId',
						type: 'number',
						default: 0,
						description: 'The ID of the workflow status',
						placeholder: 'e.g., 101',
					},
					{
						displayName: 'Initial Estimate (Minutes)',
						name: 'initialEstimate',
						type: 'number',
						default: 0,
						typeOptions: {
							minValue: 0,
						},
						description: 'Initial time estimate in minutes',
						placeholder: 'e.g., 480',
					},
					{
						displayName: 'Remaining Time (Minutes)',
						name: 'remainingTime',
						type: 'number',
						default: 0,
						typeOptions: {
							minValue: 0,
						},
						description: 'Remaining time in minutes',
						placeholder: 'e.g., 240',
					},
					{
						displayName: 'Private',
						name: 'private',
						type: 'boolean',
						default: false,
						description: 'Whether this task is private',
					},
					{
						displayName: 'Tag List',
						name: 'tagList',
						type: 'string',
						default: '',
						description: 'Tags for the task (comma-separated)',
						placeholder: 'e.g., urgent,frontend',
					},
				],
			},

		// ==========================================
		//             Task List Operations
		// ==========================================
		{
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: {
				show: {
					resource: ['taskList'],
				},
			},
			options: [
				{
					name: 'Archive',
					value: 'archive',
					description: 'Archive a task list',
					action: 'Archive a task list',
					routing: {
						request: {
							method: 'PATCH',
							url: '=/api/v2/task_lists/{{$parameter["taskListId"]}}/archive',
						},
						output: {
							postReceive: [
								{
									type: 'set',
									properties: {
										value: '={{ { "success": true } }}',
									},
								},
							],
						},
					},
				},
				{
					name: 'Create',
					value: 'create',
					description: 'Create a new task list',
					action: 'Create a task list',
					routing: {
						request: {
							method: 'POST',
							url: '/api/v2/task_lists',
						},
						send: {
							preSend: [
								async function (this, requestOptions) {
									const name = this.getNodeParameter('name', 0) as string;
									const projectId = this.getNodeParameter('projectId', 0) as number;
									const boardId = this.getNodeParameter('boardId', 0) as number;
									const additionalFields = this.getNodeParameter('additionalFields', 0, {}) as any;

									const attributes: any = {
										name,
									};

									const relationships: any = {
										project: {
											data: {
												type: 'projects',
												id: projectId.toString(),
											},
										},
										board: {
											data: {
												type: 'boards',
												id: boardId.toString(),
											},
										},
									};

									if (additionalFields.position !== undefined) {
										attributes.position = additionalFields.position;
									}

									requestOptions.body = {
										data: {
											type: 'task_lists',
											attributes,
											relationships,
										},
									};

									return requestOptions;
								},
							],
						},
					},
				},
				{
					name: 'Delete',
					value: 'delete',
					description: 'Delete a task list',
					action: 'Delete a task list',
					routing: {
						request: {
							method: 'DELETE',
							url: '=/api/v2/task_lists/{{$parameter["taskListId"]}}',
						},
						output: {
							postReceive: [
								{
									type: 'set',
									properties: {
										value: '={{ { "success": true } }}',
									},
								},
							],
						},
					},
				},
				{
					name: 'Get',
					value: 'get',
					description: 'Get a task list by ID',
					action: 'Get a task list',
					routing: {
						request: {
							method: 'GET',
							url: '=/api/v2/task_lists/{{$parameter["taskListId"]}}',
						},
					},
				},
				{
					name: 'List',
					value: 'list',
					description: 'List all task lists',
					action: 'List task lists',
					routing: {
						request: {
							method: 'GET',
							url: '/api/v2/task_lists',
						},
						send: {
							paginate: '={{$parameter["returnAll"]}}',
						},
						operations: {
							pagination: {
								type: 'generic',
								properties: {
									continue: '={{ $response.body?.links?.next !== undefined }}',
									request: {
										url: '={{ $response.body.links.next }}',
									},
								},
							},
						},
					},
				},
				{
					name: 'Restore',
					value: 'restore',
					description: 'Restore an archived task list',
					action: 'Restore a task list',
					routing: {
						request: {
							method: 'PATCH',
							url: '=/api/v2/task_lists/{{$parameter["taskListId"]}}/restore',
						},
						output: {
							postReceive: [
								{
									type: 'set',
									properties: {
										value: '={{ { "success": true } }}',
									},
								},
							],
						},
					},
				},
				{
					name: 'Update',
					value: 'update',
					description: 'Update a task list',
					action: 'Update a task list',
					routing: {
						request: {
							method: 'PATCH',
							url: '=/api/v2/task_lists/{{$parameter["taskListId"]}}',
						},
						send: {
							preSend: [
								async function (this, requestOptions) {
									const updateFields = this.getNodeParameter('updateFields', 0, {}) as any;
									const attributes: any = {};
									const relationships: any = {};

									if (updateFields.name) {
										attributes.name = updateFields.name;
									}
									if (updateFields.position !== undefined) {
										attributes.position = updateFields.position;
									}
									if (updateFields.projectId !== undefined) {
										relationships.project = {
											data: {
												type: 'projects',
												id: updateFields.projectId.toString(),
											},
										};
									}
									if (updateFields.boardId !== undefined) {
										relationships.board = {
											data: {
												type: 'boards',
												id: updateFields.boardId.toString(),
											},
										};
									}

									requestOptions.body = {
										data: {
											type: 'task_lists',
											attributes,
											...(Object.keys(relationships).length > 0 && { relationships }),
										},
									};

									return requestOptions;
								},
							],
						},
					},
				},
			],
			default: 'list',
		},

		// ==========================================
		//          Task List: List Operation
		// ==========================================
		{
			displayName: 'Return All',
			name: 'returnAll',
			type: 'boolean',
			displayOptions: {
				show: {
					resource: ['taskList'],
					operation: ['list'],
				},
			},
			default: false,
			description: 'Whether to return all results or only up to a given limit',
		},
		{
			displayName: 'Limit',
			name: 'limit',
			type: 'number',
			displayOptions: {
				show: {
					resource: ['taskList'],
					operation: ['list'],
					returnAll: [false],
				},
			},
			typeOptions: {
				minValue: 1,
				maxValue: 200,
			},
			default: 50,
			description: 'Max number of results to return',
			routing: {
				send: {
					type: 'query',
					property: 'page[size]',
				},
			},
		},
		{
			displayName: 'Additional Fields',
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['taskList'],
					operation: ['list'],
				},
			},
			options: [
				{
					displayName: 'Project ID',
					name: 'projectId',
					type: 'number',
					default: 0,
					description: 'Filter by project ID',
					placeholder: 'e.g., 12345',
					routing: {
						send: {
							type: 'query',
							property: 'filter[project_id]',
						},
					},
				},
				{
					displayName: 'Board ID',
					name: 'boardId',
					type: 'number',
					default: 0,
					description: 'Filter by board ID',
					placeholder: 'e.g., 67890',
					routing: {
						send: {
							type: 'query',
							property: 'filter[board_id]',
						},
					},
				},
				{
					displayName: 'Status',
					name: 'status',
					type: 'options',
					options: [
						{ name: 'Active', value: 1 },
						{ name: 'Archived', value: 2 },
					],
					default: '',
					description: 'Filter by task list status',
					routing: {
						send: {
							type: 'query',
							property: 'filter[status]',
						},
					},
				},
				{
					displayName: 'Sort',
					name: 'sort',
					type: 'options',
					options: [
						{ name: 'Name (Ascending)', value: 'name' },
						{ name: 'Name (Descending)', value: '-name' },
						{ name: 'Position (Ascending)', value: 'position' },
						{ name: 'Position (Descending)', value: '-position' },
					],
					default: 'name',
					description: 'Sort order for results',
					routing: {
						send: {
							type: 'query',
							property: 'sort',
						},
					},
				},
				{
					displayName: 'Include',
					name: 'include',
					type: 'multiOptions',
					default: [],
					description: 'Related resources to include in the response',
					placeholder: 'Select relationships to include',
					options: [
						{ name: 'Project', value: 'project' },
						{ name: 'Board', value: 'board' },
					],
					routing: {
						send: {
							type: 'query',
							property: 'include',
							value: '={{ $value.join(",") }}',
						},
					},
				},
			],
		},

		// ==========================================
		//          Task List: Get Operation
		// ==========================================
		{
			displayName: 'Task List ID',
			name: 'taskListId',
			type: 'string',
			required: true,
			displayOptions: {
				show: {
					resource: ['taskList'],
					operation: ['get', 'update', 'delete', 'archive', 'restore'],
				},
			},
			default: '',
			description: 'The ID of the task list',
			placeholder: 'e.g., 12345',
		},
		{
			displayName: 'Additional Fields',
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['taskList'],
					operation: ['get'],
				},
			},
			options: [
				{
					displayName: 'Include',
					name: 'include',
					type: 'multiOptions',
					default: [],
					description: 'Related resources to include in the response',
					placeholder: 'Select relationships to include',
					options: [
						{ name: 'Project', value: 'project' },
						{ name: 'Board', value: 'board' },
					],
					routing: {
						send: {
							type: 'query',
							property: 'include',
							value: '={{ $value.join(",") }}',
						},
					},
				},
			],
		},

		// ==========================================
		//          Task List: Create Operation
		// ==========================================
		{
			displayName: 'Name',
			name: 'name',
			type: 'string',
			required: true,
			displayOptions: {
				show: {
					resource: ['taskList'],
					operation: ['create'],
				},
			},
			default: '',
			description: 'The name of the task list',
			placeholder: 'e.g., Sprint Tasks',
		},
		{
			displayName: 'Project ID',
			name: 'projectId',
			type: 'number',
			required: true,
			displayOptions: {
				show: {
					resource: ['taskList'],
					operation: ['create'],
				},
			},
			default: 0,
			description: 'The ID of the project',
			placeholder: 'e.g., 12345',
		},
		{
			displayName: 'Board ID',
			name: 'boardId',
			type: 'number',
			required: true,
			displayOptions: {
				show: {
					resource: ['taskList'],
					operation: ['create'],
				},
			},
			default: 0,
			description: 'The ID of the board',
			placeholder: 'e.g., 67890',
		},
		{
			displayName: 'Additional Fields',
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['taskList'],
					operation: ['create'],
				},
			},
			options: [
				{
					displayName: 'Position',
					name: 'position',
					type: 'number',
					default: 0,
					description: 'Position of the task list',
					placeholder: 'e.g., 1',
				},
			],
		},

		// ==========================================
		//          Task List: Update Operation
		// ==========================================
		{
			displayName: 'Update Fields',
			name: 'updateFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['taskList'],
					operation: ['update'],
				},
			},
			options: [
				{
					displayName: 'Name',
					name: 'name',
					type: 'string',
					default: '',
					description: 'The name of the task list',
					placeholder: 'e.g., Sprint Tasks',
				},
				{
					displayName: 'Position',
					name: 'position',
					type: 'number',
					default: 0,
					description: 'Position of the task list',
					placeholder: 'e.g., 1',
				},
				{
					displayName: 'Project ID',
					name: 'projectId',
					type: 'number',
					default: 0,
					description: 'The ID of the project',
					placeholder: 'e.g., 12345',
				},
				{
					displayName: 'Board ID',
					name: 'boardId',
					type: 'number',
					default: 0,
					description: 'The ID of the board',
					placeholder: 'e.g., 67890',
				},
			],
		},



		// ==========================================
		//            Time Entry Operations
		// ==========================================
		{
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: {
				show: {
					resource: ['timeEntry'],
				},
			},
			options: [
				{
					name: 'Approve',
					value: 'approve',
					description: 'Approve a time entry',
					action: 'Approve a time entry',
					routing: {
						request: {
							method: 'PATCH',
							url: '=/api/v2/time_entries/{{$parameter["timeEntryId"]}}/approve',
						},
						output: {
							postReceive: [
								{
									type: 'set',
									properties: {
										value: '={{ { "success": true } }}',
									},
								},
							],
						},
					},
				},
				{
					name: 'Create',
					value: 'create',
					description: 'Create a new time entry',
					action: 'Create a time entry',
					routing: {
						request: {
							method: 'POST',
							url: '/api/v2/time_entries',
						},
						send: {
							preSend: [
								async function (this, requestOptions) {
									const date = this.getNodeParameter('date', 0) as string;
									const time = this.getNodeParameter('time', 0) as number;
									const personId = this.getNodeParameter('personId', 0) as number;
									const serviceId = this.getNodeParameter('serviceId', 0) as number;
									const additionalFields = this.getNodeParameter('additionalFields', 0, {}) as any;

									const attributes: any = {
										date: date.split('T')[0],
										time,
									};

									const relationships: any = {
										person: {
											data: {
												type: 'people',
												id: personId.toString(),
											},
										},
										service: {
											data: {
												type: 'services',
												id: serviceId.toString(),
											},
										},
									};

									if (additionalFields.note) {
										attributes.note = additionalFields.note;
									}
									if (additionalFields.billableTime !== undefined) {
										attributes.billable_time = additionalFields.billableTime;
									}
									if (additionalFields.taskId !== undefined) {
										relationships.task = {
											data: {
												type: 'tasks',
												id: additionalFields.taskId.toString(),
											},
										};
									}

									requestOptions.body = {
										data: {
											type: 'time_entries',
											attributes,
											relationships,
										},
									};

									return requestOptions;
								},
							],
						},
					},
				},
				{
					name: 'Delete',
					value: 'delete',
					description: 'Delete a time entry',
					action: 'Delete a time entry',
					routing: {
						request: {
							method: 'DELETE',
							url: '=/api/v2/time_entries/{{$parameter["timeEntryId"]}}',
						},
						output: {
							postReceive: [
								{
									type: 'set',
									properties: {
										value: '={{ { "success": true } }}',
									},
								},
							],
						},
					},
				},
				{
					name: 'Get',
					value: 'get',
					description: 'Get a time entry by ID',
					action: 'Get a time entry',
					routing: {
						request: {
							method: 'GET',
							url: '=/api/v2/time_entries/{{$parameter["timeEntryId"]}}',
						},
					},
				},
				{
					name: 'List',
					value: 'list',
					description: 'List all time entries',
					action: 'List time entries',
					routing: {
						request: {
							method: 'GET',
							url: '/api/v2/time_entries',
						},
						send: {
							paginate: '={{$parameter["returnAll"]}}',
						},
						operations: {
							pagination: {
								type: 'generic',
								properties: {
									continue: '={{ $response.body?.links?.next !== undefined }}',
									request: {
										url: '={{ $response.body.links.next }}',
									},
								},
							},
						},
					},
				},
				{
					name: 'Update',
					value: 'update',
					description: 'Update a time entry',
					action: 'Update a time entry',
					routing: {
						request: {
							method: 'PATCH',
							url: '=/api/v2/time_entries/{{$parameter["timeEntryId"]}}',
						},
						send: {
							preSend: [
								async function (this, requestOptions) {
									const updateFields = this.getNodeParameter('updateFields', 0, {}) as any;
									const attributes: any = {};
									const relationships: any = {};

									if (updateFields.date) {
										attributes.date = updateFields.date.split('T')[0];
									}
									if (updateFields.time !== undefined) {
										attributes.time = updateFields.time;
									}
									if (updateFields.note !== undefined) {
										attributes.note = updateFields.note;
									}
									if (updateFields.billableTime !== undefined) {
										attributes.billable_time = updateFields.billableTime;
									}
									if (updateFields.personId !== undefined) {
										relationships.person = {
											data: {
												type: 'people',
												id: updateFields.personId.toString(),
											},
										};
									}
									if (updateFields.serviceId !== undefined) {
										relationships.service = {
											data: {
												type: 'services',
												id: updateFields.serviceId.toString(),
											},
										};
									}
									if (updateFields.taskId !== undefined) {
										relationships.task = {
											data: {
												type: 'tasks',
												id: updateFields.taskId.toString(),
											},
										};
									}

									requestOptions.body = {
										data: {
											type: 'time_entries',
											attributes,
											...(Object.keys(relationships).length > 0 && { relationships }),
										},
									};

									return requestOptions;
								},
							],
						},
					},
				},
			],
			default: 'list',
		},

		// ==========================================
		//          Time Entry: List Operation
		// ==========================================
		{
			displayName: 'Return All',
			name: 'returnAll',
			type: 'boolean',
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['list'],
				},
			},
			default: false,
			description: 'Whether to return all results or only up to a given limit',
		},
		{
			displayName: 'Limit',
			name: 'limit',
			type: 'number',
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['list'],
					returnAll: [false],
				},
			},
			typeOptions: {
				minValue: 1,
				maxValue: 200,
			},
			default: 50,
			description: 'Max number of results to return',
			routing: {
				send: {
					type: 'query',
					property: 'page[size]',
				},
			},
		},
		{
			displayName: 'Additional Fields',
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['list'],
				},
			},
			options: [
				{
					displayName: 'Date',
					name: 'date',
					type: 'dateTime',
					default: '',
					description: 'Filter by date',
					placeholder: 'e.g., 2025-10-08',
					routing: {
						send: {
							type: 'query',
							property: 'filter[date]',
							value: '={{$value.split("T")[0]}}',
						},
					},
				},
				{
					displayName: 'Person ID',
					name: 'personId',
					type: 'number',
					default: 0,
					description: 'Filter by person ID',
					placeholder: 'e.g., 12345',
					routing: {
						send: {
							type: 'query',
							property: 'filter[person_id]',
						},
					},
				},
				{
					displayName: 'Project ID',
					name: 'projectId',
					type: 'number',
					default: 0,
					description: 'Filter by project ID',
					placeholder: 'e.g., 67890',
					routing: {
						send: {
							type: 'query',
							property: 'filter[project_id]',
						},
					},
				},
				{
					displayName: 'Service ID',
					name: 'serviceId',
					type: 'number',
					default: 0,
					description: 'Filter by service ID',
					placeholder: 'e.g., 11111',
					routing: {
						send: {
							type: 'query',
							property: 'filter[service_id]',
						},
					},
				},
				{
					displayName: 'Task ID',
					name: 'taskId',
					type: 'number',
					default: 0,
					description: 'Filter by task ID',
					placeholder: 'e.g., 22222',
					routing: {
						send: {
							type: 'query',
							property: 'filter[task_id]',
						},
					},
				},
				{
					displayName: 'Status',
					name: 'status',
					type: 'options',
					options: [
						{ name: 'Approved', value: 'approved' },
						{ name: 'Unapproved', value: 'unapproved' },
						{ name: 'Rejected', value: 'rejected' },
					],
					default: '',
					description: 'Filter by approval status',
					routing: {
						send: {
							type: 'query',
							property: 'filter[status]',
						},
					},
				},
				{
					displayName: 'Billing Type',
					name: 'billingType',
					type: 'options',
					options: [
						{ name: 'Fixed', value: 1 },
						{ name: 'Actuals', value: 2 },
						{ name: 'None', value: 3 },
					],
					default: '',
					description: 'Filter by billing type',
					routing: {
						send: {
							type: 'query',
							property: 'filter[billing_type]',
						},
					},
				},
				{
					displayName: 'Invoicing Status',
					name: 'invoicingStatus',
					type: 'string',
					default: '',
					description: 'Filter by invoicing status',
					placeholder: 'e.g., invoiced',
					routing: {
						send: {
							type: 'query',
							property: 'filter[invoicing_status]',
						},
					},
				},
				{
					displayName: 'Sort',
					name: 'sort',
					type: 'options',
					options: [
						{ name: 'Date (Ascending)', value: 'date' },
						{ name: 'Date (Descending)', value: '-date' },
						{ name: 'Created At (Ascending)', value: 'created_at' },
						{ name: 'Created At (Descending)', value: '-created_at' },
						{ name: 'Time (Ascending)', value: 'time' },
						{ name: 'Time (Descending)', value: '-time' },
					],
					default: '-date',
					description: 'Sort order for results',
					routing: {
						send: {
							type: 'query',
							property: 'sort',
						},
					},
				},
				{
					displayName: 'Include',
					name: 'include',
					type: 'multiOptions',
					default: [],
					description: 'Related resources to include in the response',
					placeholder: 'Select relationships to include',
					options: [
						{ name: 'Person', value: 'person' },
						{ name: 'Service', value: 'service' },
						{ name: 'Task', value: 'task' },
						{ name: 'Creator', value: 'creator' },
						{ name: 'Approver', value: 'approver' },
						{ name: 'Project', value: 'project' },
					],
					routing: {
						send: {
							type: 'query',
							property: 'include',
							value: '={{ $value.join(",") }}',
						},
					},
				},
			],
		},

		// ==========================================
		//          Time Entry: Get Operation
		// ==========================================
		{
			displayName: 'Time Entry ID',
			name: 'timeEntryId',
			type: 'string',
			required: true,
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['get', 'update', 'delete', 'approve'],
				},
			},
			default: '',
			description: 'The ID of the time entry',
			placeholder: 'e.g., 12345',
		},
		{
			displayName: 'Additional Fields',
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['get'],
				},
			},
			options: [
				{
					displayName: 'Include',
					name: 'include',
					type: 'multiOptions',
					default: [],
					description: 'Related resources to include in the response',
					placeholder: 'Select relationships to include',
					options: [
						{ name: 'Person', value: 'person' },
						{ name: 'Service', value: 'service' },
						{ name: 'Task', value: 'task' },
						{ name: 'Creator', value: 'creator' },
						{ name: 'Approver', value: 'approver' },
						{ name: 'Project', value: 'project' },
					],
					routing: {
						send: {
							type: 'query',
							property: 'include',
							value: '={{ $value.join(",") }}',
						},
					},
				},
			],
		},

		// ==========================================
		//          Time Entry: Create Operation
		// ==========================================
		{
			displayName: 'Date',
			name: 'date',
			type: 'dateTime',
			required: true,
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['create'],
				},
			},
			default: '',
			description: 'The date of the time entry',
			placeholder: 'e.g., 2025-10-08',
		},
		{
			displayName: 'Time',
			name: 'time',
			type: 'number',
			required: true,
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['create'],
				},
			},
			default: 0,
			typeOptions: {
				minValue: 0,
			},
			description: 'Time in minutes',
			placeholder: 'e.g., 480',
		},
		{
			displayName: 'Person ID',
			name: 'personId',
			type: 'number',
			required: true,
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['create'],
				},
			},
			default: 0,
			description: 'The ID of the person',
			placeholder: 'e.g., 12345',
		},
		{
			displayName: 'Service ID',
			name: 'serviceId',
			type: 'number',
			required: true,
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['create'],
				},
			},
			default: 0,
			description: 'The ID of the service',
			placeholder: 'e.g., 67890',
		},
		{
			displayName: 'Additional Fields',
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['create'],
				},
			},
			options: [
				{
					displayName: 'Note',
					name: 'note',
					type: 'string',
					default: '',
					description: 'Note for the time entry',
					placeholder: 'e.g., Development work on feature X',
				},
				{
					displayName: 'Billable Time',
					name: 'billableTime',
					type: 'number',
					default: 0,
					typeOptions: {
						minValue: 0,
					},
					description: 'Billable time in minutes',
					placeholder: 'e.g., 480',
				},
				{
					displayName: 'Task ID',
					name: 'taskId',
					type: 'number',
					default: 0,
					description: 'The ID of the task',
					placeholder: 'e.g., 11111',
				},
			],
		},

		// ==========================================
		//          Time Entry: Update Operation
		// ==========================================
		{
			displayName: 'Update Fields',
			name: 'updateFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: {
				show: {
					resource: ['timeEntry'],
					operation: ['update'],
				},
			},
			options: [
				{
					displayName: 'Date',
					name: 'date',
					type: 'dateTime',
					default: '',
					description: 'The date of the time entry',
					placeholder: 'e.g., 2025-10-08',
				},
				{
					displayName: 'Time',
					name: 'time',
					type: 'number',
					default: 0,
					typeOptions: {
						minValue: 0,
					},
					description: 'Time in minutes',
					placeholder: 'e.g., 480',
				},
				{
					displayName: 'Note',
					name: 'note',
					type: 'string',
					default: '',
					description: 'Note for the time entry',
					placeholder: 'e.g., Development work on feature X',
				},
				{
					displayName: 'Billable Time',
					name: 'billableTime',
					type: 'number',
					default: 0,
					typeOptions: {
						minValue: 0,
					},
					description: 'Billable time in minutes',
					placeholder: 'e.g., 480',
				},
				{
					displayName: 'Person ID',
					name: 'personId',
					type: 'number',
					default: 0,
					description: 'The ID of the person',
					placeholder: 'e.g., 12345',
				},
				{
					displayName: 'Service ID',
					name: 'serviceId',
					type: 'number',
					default: 0,
					description: 'The ID of the service',
					placeholder: 'e.g., 67890',
				},
				{
					displayName: 'Task ID',
					name: 'taskId',
					type: 'number',
					default: 0,
					description: 'The ID of the task',
					placeholder: 'e.g., 11111',
				},
			],
		},


		],
	};
}