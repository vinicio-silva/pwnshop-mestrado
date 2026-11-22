const { buildSearchQuery } = require('../../src/security/searchQuery');

describe('P2 / R07 / RS02 — search SQL (defensive)', () => {
    test('TS-R07-01: normal term uses placeholders and params', () => {
        const { sql, params } = buildSearchQuery('laptop');

        expect(sql).toMatch(/\?/);
        expect(sql.toLowerCase()).toContain('like');
        expect(sql).not.toMatch(/laptop/);
        expect(params).toHaveLength(2);
        expect(params[0]).toContain('laptop');
        expect(params[1]).toContain('laptop');
    });

    test('TS-R07-02: quote/fragment input stays in params, not in SQL string', () => {
        const injectionLike = "'; DROP TABLE products; --";
        const { sql, params } = buildSearchQuery(injectionLike);

        expect(sql).toMatch(/\?/);
        expect(sql).not.toContain(injectionLike);
        expect(sql).not.toMatch(/DROP TABLE/i);
        expect(params.some((p) => String(p).includes("'" ) || String(p).includes('DROP'))).toBe(true);
        expect(params).toHaveLength(2);
    });
});
