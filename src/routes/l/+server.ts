import type { RequestHandler } from './$types';
import { logger } from '#lib/server/logger.js';
import { storeSessionToCookie, validateWebAppInitData } from '#lib/server/auth.js';

type Scope = {
	roles: Role[];
	cookiePath: string;
};

function resolveScope(target: string): Scope | null {
	const segments = target.split('/').filter(Boolean);
	if (segments[0] === '_' && segments[1] === 'edit' && segments.length === 2) {
		return { roles: ['admin'], cookiePath: '/_/edit' };
	}
	if (segments[0] === 'order' && segments.length === 2 && segments[1] !== '') {
		return { roles: ['user'], cookiePath: '/order' };
	}
	return null;
}

export const POST: RequestHandler = async ({ request, cookies }) => {
	const scope: Scope = { roles: ['user'], cookiePath: '/order' };
	let initData = '';
	let version = '';
	let platform = '';
	let userAgent = request.headers.get('User-Agent');
	try {
		const body = (await request.json()) as {
			initData?: unknown;
			version: string;
			platform: string;
		};
		initData = typeof body.initData === 'string' ? body.initData : '';
		version = body.version;
		platform = body.platform;
	} catch {
		return Response.json({ ok: false }, { status: 400 });
	}

	if (!initData) {
		return Response.json({ ok: false }, { status: 400 });
	}

	const session = await validateWebAppInitData(initData, scope.roles);
	if (session == null) {
		return Response.json({ ok: false }, { status: 401 });
	}

	storeSessionToCookie(session, cookies, scope.cookiePath);

	logger.info(
		{ userId: session.tgId, roles: scope.roles, version, platform, userAgent },
		'Mini-app login succeeded'
	);

	return Response.json({ ok: true });
};
