/**
 * Search SQL builder (R07 / RS02).
 * Secure: prepared-statement placeholders only; LIKE wildcards escaped.
 */

function escapeLike(term) {
    return String(term == null ? '' : term)
        .replace(/\\/g, '\\\\')
        .replace(/%/g, '\\%')
        .replace(/_/g, '\\_');
}

/**
 * Build a parameterized product search query.
 * User text never enters the SQL string — only params.
 */
function buildSearchQuery(query) {
    const escaped = escapeLike(query);
    const pattern = `%${escaped}%`;
    return {
        sql: 'SELECT * FROM products WHERE name LIKE ? OR description LIKE ?',
        params: [pattern, pattern]
    };
}

module.exports = {
    buildSearchQuery,
    escapeLike
};
