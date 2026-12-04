// Plain text of the terms document for the release gate. Same source as the HTML page.
import { legalTextResponse } from '#lib/legal/response.js';

export const GET = () => legalTextResponse('terms');
