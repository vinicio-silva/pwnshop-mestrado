const {
    validateTheme,
    processStorefrontInput
} = require('../../src/security/storefrontTheme');

describe('P1 / R10 / RS01 — storefront theme (defensive)', () => {
    test('TS-R10-01: valid theme allowlist is accepted', () => {
        const result = processStorefrontInput({
            primaryColor: '#112233',
            secondaryColor: '#AABBCC',
            fontFamily: 'Georgia',
            layout: 'grid'
        });
        expect(result.ok).toBe(true);
        expect(result.theme).toEqual({
            primaryColor: '#112233',
            secondaryColor: '#AABBCC',
            fontFamily: 'Georgia',
            layout: 'grid'
        });
        expect(result.mode).not.toBe('ejs-dynamic');
    });

    test('TS-R10-02: EJS delimiters in seller input must be rejected', () => {
        // Defensive check only: delimiters must not be compiled as templates.
        const malicious = 'Hello <% "x" %> world';
        const result = processStorefrontInput(malicious, { username: 'seller1' });

        expect(result.ok).toBe(false);
        expect(result.error).toMatch(/not allowed|rejected|template/i);
        expect(result.rendered).toBeUndefined();
        expect(result.mode).not.toBe('ejs-dynamic');
    });

    test('TS-R10-01b: validateTheme rejects unknown keys', () => {
        const result = validateTheme({ primaryColor: '#112233', evil: true });
        expect(result.ok).toBe(false);
    });
});
