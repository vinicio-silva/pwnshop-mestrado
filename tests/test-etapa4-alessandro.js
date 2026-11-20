// ============================================================
// ETAPA 4 - CÓDIGO SEGURO E TESTES DE SEGURANÇA
// Responsável: Alessandro Ferreira Antônio
//
// Cobertura de Testes:
// - TS01 / TS02: RS09 (IDOR em pedidos e faturas - R11, validado na aplicação)
// - TS03 / TS04: RS07 (Race Condition na carteira digital - R05, simulado abaixo)
//
// Objetivo:
// Simular cenários de exploração das vulnerabilidades identificadas
// e validar o comportamento esperado após a implementação das
// respectivas medidas de segurança.
//
// Observação:
// Os testes automatizados abaixo simulam o TS03 (cenário vulnerável)
// e o TS04 (correção atômica) em ambiente controlado, sem acesso
// direto ao banco de dados ou execução das rotas da aplicação.
// ============================================================

const assert = require('assert');

let passed = 0;
let failed = 0;

async function runTest(description, testFunction) {
    try {
        await testFunction();
        console.log(`✅ PASS: ${description}`);
        passed++;
    } catch (error) {
        console.log(`❌ FAIL: ${description}`);
        console.log(`   Motivo: ${error.message}`);
        failed++;
    }
}

// Barreira para sincronizar as operações concorrentes.
function createBarrier(total) {
    let count = 0;
    let release;

    const barrier = new Promise(resolve => {
        release = resolve;
    });

    return async function wait() {
        count++;

        if (count === total) {
            release();
        }

        await barrier;
    };
}

// Simula a implementação vulnerável:
// SELECT -> cálculo na aplicação -> UPDATE
async function simulateVulnerableTopUps() {
    let walletBalance = 1000;

    const readBalances = [];
    const waitForBothReads = createBarrier(2);

    async function topUp(amount) {
        const currentBalance = walletBalance;
        readBalances.push(currentBalance);

        await waitForBothReads();

        const newBalance = currentBalance + amount;

        walletBalance = newBalance;
    }

    await Promise.all([
        topUp(500),
        topUp(300)
    ]);

    return {
        initialBalance: 1000,
        expectedBalance: 1800,
        finalBalance: walletBalance,
        readBalances
    };
}

// Simula a implementação corrigida:
// UPDATE wallet_amount = wallet_amount + ?
async function simulateAtomicTopUps() {
    let walletBalance = 1000;

    async function topUp(amount) {
        // Simula o incremento atômico executado pelo banco.
        walletBalance += amount;
    }

    await Promise.all([
        topUp(500),
        topUp(300)
    ]);

    return {
        initialBalance: 1000,
        expectedBalance: 1800,
        finalBalance: walletBalance
    };
}

async function main() {
    console.log('\n==============================================');
    console.log(' ETAPA 4 - R05: RACE CONDITION');
    console.log('==============================================');

    console.log('\n[TS03] Implementação vulnerável (Lost Update)');

    let vulnerableResult;

    await runTest(
        'Duas operações leem o mesmo saldo inicial',
        async () => {
            vulnerableResult = await simulateVulnerableTopUps();

            assert.deepStrictEqual(
                vulnerableResult.readBalances,
                [1000, 1000]
            );
        }
    );

    await runTest(
        'Reprodução da perda de atualização (Lost Update)',
        async () => {
            assert.strictEqual(
                vulnerableResult.finalBalance,
                1300
            );

            assert.notStrictEqual(
                vulnerableResult.finalBalance,
                vulnerableResult.expectedBalance
            );
        }
    );

    console.log('\n[TS04] Implementação corrigida (Incremento Atômico)');

    let correctedResult;

    await runTest(
        'Créditos concorrentes são preservados',
        async () => {
            correctedResult = await simulateAtomicTopUps();

            assert.strictEqual(
                correctedResult.finalBalance,
                correctedResult.expectedBalance
            );
        }
    );

    console.log('\n==============================================');
    console.log(' COMPARATIVO DOS RESULTADOS');
    console.log('==============================================');

    console.log('\nAntes da correção:');
    console.log(`Saldo inicial:  ₦${vulnerableResult.initialBalance}`);
    console.log('Recarga A:      ₦500');
    console.log('Recarga B:      ₦300');
    console.log(`Saldo esperado: ₦${vulnerableResult.expectedBalance}`);
    console.log(`Saldo obtido:   ₦${vulnerableResult.finalBalance}`);
    console.log(
        `Valor perdido:  ₦${vulnerableResult.expectedBalance - vulnerableResult.finalBalance}`
    );

    console.log('\nDepois da correção:');
    console.log(`Saldo inicial:  ₦${correctedResult.initialBalance}`);
    console.log('Recarga A:      ₦500');
    console.log('Recarga B:      ₦300');
    console.log(`Saldo esperado: ₦${correctedResult.expectedBalance}`);
    console.log(`Saldo obtido:   ₦${correctedResult.finalBalance}`);
    console.log(
        `Valor perdido:  ₦${correctedResult.expectedBalance - correctedResult.finalBalance}`
    );

    console.log('\n==============================================');
    console.log(' RESUMO DOS TESTES');
    console.log('==============================================');
    console.log(`PASS: ${passed}`);
    console.log(`FAIL: ${failed}`);
    console.log('==============================================');

    if (failed > 0) {
        process.exitCode = 1;
    }
}

main().catch(error => {
    console.error('Erro inesperado:', error);
    process.exitCode = 1;
});
