import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const pages = readdirSync('build', { recursive: true }).filter((file) => file.endsWith('.html'));
assert.ok(pages.length > 0, 'Expected prerendered pages in build/');

for (const page of pages) {
	test(`JSON-LD in ${page}`, () => {
		const html = readFileSync(path.join('build', page), 'utf8');
		const scripts = html.matchAll(
			/<script\b[^>]*\stype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
		);
		let count = 0;
		for (const [, body] of scripts) {
			assert.doesNotMatch(body, /<!--/);
			JSON.parse(body);
			count++;
		}
		assert.ok(count > 0, 'Expected at least one JSON-LD script');
	});
}
