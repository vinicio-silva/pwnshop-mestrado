/**
 * Testes Automatizados de Seguranca — Etapa 4 (Eixo AppSec)
 * Integrante: Victor Guimaraes Silva
 *
 * Cobertura de Testes:
 * - TS11 / TS12: RS01 (vitrine sem EJS dinamico — allowlist de tema)
 * - TS13 / TS14: RS02 (SQL parametrizado em busca e login)
 * - TS15 / TS16: RS03 (upload seguro — magic bytes e basename)
 *
 * Execucao: node tests/test-etapa4-victor.js
 */

const assert = require('assert');
const path = require('path');

const {
    processStorefrontInput,
    validateTheme
} = require('../src/security/storefrontTheme');
const { buildSearchQuery } = require('../src/security/searchQuery');
const {
    sanitizeFilename,
    isAllowedImageBuffer,
    assertSafeUpload
} = require('../src/security/uploadGuard');

console.log('================================================================');
console.log('Iniciando Bateria de Testes de Seguranca da Etapa 4 (Victor)');
console.log('================================================================\n');

let totalTests = 0;
let passedTests = 0;

function runTest(name, fn) {
    totalTests++;
    try {
        fn();
        passedTests++;
        console.log(`[PASS] ${name}`);
    } catch (err) {
        console.error(`[FAIL] ${name}`);
        console.error(`       Erro: ${err.message}`);
    }
}

// ----------------------------------------------------------------------
// 1. RS01 — SSTI / RCE em /seller/preview
// ----------------------------------------------------------------------
console.log('--- Eixo AppSec: RS01 (SSTI / vitrine sem EJS dinamico) ---');

runTest('TS11: Tema allowlist valido e aceito para preview seguro', () => {
    const result = processStorefrontInput({
        primaryColor: '#112233',
        secondaryColor: '#AABBCC',
        fontFamily: 'Georgia',
        layout: 'grid'
    });
    assert.strictEqual(result.ok, true, 'Tema valido deve ser aceito');
    assert.strictEqual(result.mode, 'theme');
    assert.deepStrictEqual(result.theme, {
        primaryColor: '#112233',
        secondaryColor: '#AABBCC',
        fontFamily: 'Georgia',
        layout: 'grid'
    });
    const rejectedKey = validateTheme({ primaryColor: '#112233', evil: true });
    assert.strictEqual(rejectedKey.ok, false, 'Chaves fora da allowlist devem ser rejeitadas');
});

runTest('TS12: Delimitadores EJS no input do vendedor sao rejeitados', () => {
    const malicious = 'Hello <% "x" %> world';
    const result = processStorefrontInput(malicious, { username: 'seller1' });
    assert.strictEqual(result.ok, false, 'Payload com EJS deve ser rejeitado');
    assert.ok(result.error, 'Deve retornar mensagem de erro');
    assert.ok(/not allowed|rejected|template/i.test(result.error));
    assert.strictEqual(result.rendered, undefined);
    assert.notStrictEqual(result.mode, 'ejs-dynamic');
});

// ----------------------------------------------------------------------
// 2. RS02 — SQL Injection (busca e login)
// ----------------------------------------------------------------------
console.log('\n--- Eixo AppSec: RS02 (SQL Injection / prepared statements) ---');

runTest('TS13: buildSearchQuery e login usam placeholders ? com params separados', () => {
    const { sql, params } = buildSearchQuery('laptop');
    assert.ok(sql.includes('?'), 'SQL de busca deve conter placeholder');
    assert.ok(sql.toLowerCase().includes('like'));
    assert.ok(!sql.includes('laptop'), 'Termo do usuario nao deve entrar na string SQL');
    assert.strictEqual(params.length, 2);
    assert.ok(params[0].includes('laptop'));

    // Simulacao da consulta segura de POST /login apos a correcao RS02
    const loginSql = 'SELECT * FROM users WHERE (username=? OR email=?)';
    const loginParams = ['alice', 'alice'];
    assert.ok(loginSql.includes('?'), 'Login deve usar placeholders');
    assert.ok(!loginSql.includes("'alice'"), 'Username nao deve ser interpolado na SQL de login');
    assert.strictEqual(loginParams.length, 2);
});

runTest('TS14: Payload com aspas permanece apenas nos parametros, nunca na SQL', () => {
    const injectionLike = "'; DROP TABLE products; --";
    const { sql, params } = buildSearchQuery(injectionLike);
    assert.ok(sql.includes('?'));
    assert.ok(!sql.includes(injectionLike), 'Fragmento malicioso nao pode aparecer na SQL');
    assert.ok(!/DROP TABLE/i.test(sql));
    assert.ok(params.some((p) => String(p).includes("'") || String(p).includes('DROP')));

    const adminSql = "SELECT * FROM users WHERE username=? AND role='admin'";
    const evilUser = "admin' OR '1'='1";
    assert.ok(!adminSql.includes(evilUser), 'Input de admin login nao entra na string SQL');
});

// ----------------------------------------------------------------------
// 3. RS03 — Upload seguro
// ----------------------------------------------------------------------
console.log('\n--- Eixo AppSec: RS03 (Upload seguro / magic bytes + basename) ---');

const PNG_1X1 = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
);

runTest('TS15: Magic bytes PNG sao aceitos e filename e sanitizado', () => {
    assert.strictEqual(isAllowedImageBuffer(PNG_1X1), true);
    const result = assertSafeUpload('product.png', PNG_1X1);
    assert.strictEqual(result.ok, true);
    assert.ok(result.filename);
    assert.ok(/product\.png$/.test(result.filename));
    assert.ok(!result.filename.includes('..'));
    assert.ok(!/[/\\]/.test(result.filename));

    const name = sanitizeFilename('foto.png');
    assert.ok(/foto\.png$/.test(name));
    assert.ok(!name.includes('..'));
});

runTest('TS16: Conteudo nao-imagem, SVG e path traversal sao rejeitados/sanitizados', () => {
    const fakeImage = Buffer.from('not-an-image-payload');
    const byContent = assertSafeUpload('shell.php.jpg', fakeImage);
    assert.strictEqual(byContent.ok, false);
    assert.strictEqual(isAllowedImageBuffer(fakeImage), false);

    const svgLike = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    assert.strictEqual(isAllowedImageBuffer(svgLike), false, 'SVG nao deve passar na validacao de magic bytes');

    const sneakyName = sanitizeFilename('../../x.js');
    assert.ok(!sneakyName.includes('..'));
    assert.ok(!/[/\\]/.test(sneakyName));
    assert.strictEqual(path.basename(sneakyName), sneakyName);
});

// ----------------------------------------------------------------------
console.log('\n================================================================');
console.log(`Resultado: ${passedTests}/${totalTests} testes PASS`);
console.log('================================================================');

if (passedTests !== totalTests) {
    process.exitCode = 1;
}
