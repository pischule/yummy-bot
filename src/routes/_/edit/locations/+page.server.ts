import { fail } from '@sveltejs/kit';
import { authenticateAdmin } from '#lib/server/auth.js';
import {
	addLocation,
	deleteLocation,
	getLocationByChatId,
	updateLocation
} from '#lib/server/location.js';
import type { Actions } from './$types';

export const actions = {
	addLocation: async ({ cookies, request }) => {
		await authenticateAdmin(cookies);
		const data = await request.formData();
		const name = (data.get('name') as string)?.trim();
		const chatId = (data.get('chatId') as string)?.trim();

		if (!name) {
			return fail(400, { type: 'addLocation', error: 'Название обязательно' });
		}

		const id = crypto.randomUUID();
		if (!chatId || !/^-?\d+$/.test(chatId)) {
			return fail(400, { type: 'addLocation', error: 'ID чата должен быть числом' });
		}
		if (await getLocationByChatId(chatId)) {
			return fail(409, { type: 'addLocation', error: 'Чат с таким ID уже существует' });
		}
		await addLocation({ id, name, chatId });

		return { type: 'addLocation', location: { id, name, chatId } };
	},

	updateLocation: async ({ request, cookies }) => {
		await authenticateAdmin(cookies);
		const data = await request.formData();
		const id = data.get('id') as string;
		const name = (data.get('name') as string)?.trim();
		const chatId = (data.get('chatId') as string)?.trim();

		if (!id || !name) {
			return fail(400, { type: 'updateLocation', error: 'ID и название обязательны' });
		}

		if (!chatId || !/^-?\d+$/.test(chatId)) {
			return fail(400, { type: 'updateLocation', error: 'ID чата должен быть числом' });
		}
		const existing = await getLocationByChatId(chatId);
		if (existing && existing.id !== id) {
			return fail(409, { type: 'updateLocation', error: 'Чат с таким ID уже существует' });
		}
		await updateLocation(id, { name, chatId });
		return { type: 'updateLocation', id, name, chatId };
	},

	deleteLocation: async ({ request, cookies }) => {
		await authenticateAdmin(cookies);
		const data = await request.formData();
		const id = data.get('id') as string;

		if (!id) {
			return fail(400, { type: 'deleteLocation', error: 'ID обязателен' });
		}

		await deleteLocation(id);
		return { type: 'deleteLocation', id };
	}
} satisfies Actions;
