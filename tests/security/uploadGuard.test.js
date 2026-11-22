const path = require('path');
const {
    sanitizeFilename,
    isAllowedImageBuffer,
    assertSafeUpload
} = require('../../src/security/uploadGuard');

// Minimal valid PNG (1x1) — magic bytes only, not an exploit.
const PNG_1X1 = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
);

describe('P3 / R06 / RS03 — upload guard (defensive)', () => {
    test('TS-R06-01: PNG magic bytes accepted and filename sanitized', () => {
        expect(isAllowedImageBuffer(PNG_1X1)).toBe(true);

        const result = assertSafeUpload('product.png', PNG_1X1);
        expect(result.ok).toBe(true);
        expect(result.filename).toBeDefined();
        expect(result.filename).toMatch(/product\.png$/);
        expect(result.filename).not.toContain('..');
        expect(result.filename).not.toMatch(/[/\\]/);

        const name = sanitizeFilename('foto.png');
        expect(name).toMatch(/foto\.png$/);
        expect(name).not.toContain('..');
    });

    test('TS-R06-02: non-image content and path-like names are rejected', () => {
        const fakeImage = Buffer.from('not-an-image-payload');
        const byContent = assertSafeUpload('shell.php.jpg', fakeImage);
        expect(byContent.ok).toBe(false);
        expect(isAllowedImageBuffer(fakeImage)).toBe(false);

        const sneakyName = sanitizeFilename('../../x.js');
        expect(sneakyName).not.toContain('..');
        expect(sneakyName).not.toMatch(/[/\\]/);
        expect(sneakyName).toMatch(/x\.js$/);
    });
});
