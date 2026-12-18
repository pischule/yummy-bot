import type { RequestHandler } from './$types';
import { ordersToTsv } from '#lib/server/parser.js';

export const POST: RequestHandler = async ({ request }) => {
	const { text } = await request.json();
	const tsv = await ordersToTsv(text);
	return Response.json({ data: tsv });
};
