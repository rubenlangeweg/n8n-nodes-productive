import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class ProductiveApi implements ICredentialType {
	name = 'productiveApi';
	displayName = 'Productive API';
	documentationUrl = 'https://developer.productive.io/index.html';
	properties: INodeProperties[] = [
		{
			displayName: 'API Token',
			name: 'apiToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'API token for Productive.io. Generate one in your Productive app under Settings > Integrations > API.',
			placeholder: 'e.g., your-api-token-here',
		},
		{
			displayName: 'Organization ID',
			name: 'organizationId',
			type: 'string',
			default: '',
			required: true,
			description:
				'Your organization ID from Productive.io. Find it in your URL when logged in (e.g., https://app.productive.io/1234-org).',
			placeholder: 'e.g., 12345',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-Auth-Token': '={{$credentials.apiToken}}',
				'X-Organization-Id': '={{$credentials.organizationId}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.productive.io',
			url: '/api/v2/bookings',
			method: 'GET',
			qs: {
				'page[size]': 1,
			},
		},
	};
}