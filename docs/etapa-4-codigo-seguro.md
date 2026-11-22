# Etapa 4 — Código Seguro e Testes de Segurança

**Programa:** Pós-Graduação em Ciência da Computação (PPGCO) — FACOM / Universidade Federal de Uberlândia (UFU)  
**Disciplina:** PGC308F — Engenharia de Software Seguro (2026)  
**Sistema Analisado:** PwnShop (E-Commerce Multi-Vendor Marketplace)  
**Repositório Oficial:** [https://github.com/vinicio-silva/pwnshop-mestrado.git](https://github.com/vinicio-silva/pwnshop-mestrado.git)  

---

## Integrantes do Grupo

* **Vinicio Bernardes Silva** (Engenharia de Software / DevSecOps, Autenticação & Infraestrutura)
* **Victor Guimarães Silva** (Engenharia de Software / Segurança de Aplicações - AppSec)
* **Alessandro Ferreira Antônio** (Engenharia de Software / Governança, Finanças & AI Security)

---

## Contexto

Esta etapa tem como objetivo demonstrar a aplicação prática dos princípios de desenvolvimento seguro de software no **PwnShop**, transformando os riscos identificados na [Etapa 2 (docs/etapa-2-riscos-nist-csf.md)](etapa-2-riscos-nist-csf.md) e os requisitos de segurança e decisões arquiteturais formulados na [Etapa 3 (docs/etapa-3-arquitetura-segura.md)](etapa-3-arquitetura-segura.md) em implementações concretas e verificáveis.

Para assegurar a governança e a distribuição equilibrada de atividades entre os integrantes do grupo, as práticas de código seguro estão organizadas de acordo com os respectivos eixos de responsabilidade:

1. **Eixo Governança, Finanças & AI Security (Alessandro Ferreira Antônio):**
   * **Prática 1:** Controle de autorização server-side no acesso a faturas e pedidos (**RS09 / R11 / D09** — testes **TS01** e **TS02**).
   * **Prática 2:** Controle de concorrência nas operações da carteira digital (**RS07 / R05 / D07** — testes **TS03** e **TS04**).
2. **Eixo DevSecOps, Autenticação & Infraestrutura (Vinicio Bernardes Silva):**
   * **Prática 3:** Fortalecimento de Autenticação Multifator (2FA) e Rate Limiting contra Força Bruta em OTP (**RS04 / R01 / D04** — testes **TS05** e **TS06**).
   * **Prática 4:** Controle de Acesso Baseado em Papéis (RBAC) Centralizado em Rotas Administrativas com Negação por Padrão (*Deny-by-Default*) (**RS06 / R19 / D06** — testes **TS07** e **TS08**).
   * **Prática 5 (Hardening Complementar):** Gestão Criptográfica de Chaves de Sessão e Hardening de Cookies HTTP (**RS05 / R02 / D05** — testes **TS09** e **TS10**).
3. **Eixo AppSec — Segurança de Aplicações (Victor Guimarães Silva):**
   * **Prática 6:** Eliminação de SSTI/RCE em customização de vitrine (**RS01 / R10 / D01** — testes **TS11** e **TS12**).
   * **Prática 7:** Parametrização universal de consultas SQL (**RS02 / R07 / D02** — testes **TS13** e **TS14**).
   * **Prática 8:** Upload seguro com magic bytes e `path.basename` (**RS03 / R06 / D03** — testes **TS15** e **TS16**).

> **Nota de Escopo:** Embora o enunciado exija no mínimo duas práticas de código seguro, o grupo implementou e documentou **oito práticas** completas nos três eixos (Governança/Finanças, DevSecOps/Autenticação e AppSec). As práticas **RS01–RS03** foram implementadas, testadas (`tests/test-etapa4-victor.js`, **6/6 PASS**) e documentadas nesta etapa.

Cada prática é documentada rigorosamente com base no padrão da disciplina:
* Risco e requisito relacionados;
* Referência formal aos catálogos CWE e guias de boas práticas da **OWASP** (*Cheat Sheet Series* e *ASVS*);
* Dois testes de segurança definidos **antes** da implementação (um caso de uso válido e um caso malicioso/inválido);
* Apresentação da implementação no código-fonte da aplicação;
* Descrição dos resultados esperados e evidências de validação.

---

## Eixo 1 — Governança, Finanças & AI Security (Alessandro Ferreira Antônio)

### Prática 1: Controle de Autorização de Acesso a Faturas e Pedidos

**Rastreabilidade:**
* **Risco de Origem:** **R11** — Vazamento massivo de faturas comerciais e dados pessoais (PII) de clientes via IDOR.
* **Requisito de Segurança:** **RS09** — O backend deverá validar a autorização do usuário autenticado sobre a fatura solicitada antes de recuperar seus dados, não confiando exclusivamente no identificador fornecido pelo cliente.
* **Vulnerabilidade Catalogada:** **CWE-639** (*Authorization Bypass Through User-Controlled Key*) e **OWASP Top 10 A01:2021 — Broken Access Control**.
* **Decisão Arquitetural:** **D09** — Autorização Server-Side de Faturas e Pedidos.
* **Referência OWASP:** *OWASP Cheat Sheet Series — Insecure Direct Object Reference Prevention Cheat Sheet* e *OWASP ASVS V4 (Access Control Verification Standard)*.

#### Testes de Segurança (Definidos Antes da Implementação)

| Teste | Entrada ou Ação | Resultado Esperado |
| :--- | :--- | :--- |
| **TS01 — Acesso Autorizado** | Um usuário autenticado solicita uma fatura/pedido pertencente à sua própria conta (`o.user_id = req.session.user.id`). | A solicitação é autorizada pelo backend e o sistema retorna o conteúdo da fatura com status **HTTP 200 OK**. |
| **TS02 — Tentativa de IDOR** | Um usuário autenticado altera o identificador do pedido na URL (`/order/:id`) para acessar um pedido pertencente a outro usuário. | O backend identifica a divergência de titularidade, bloqueia o acesso e retorna status **HTTP 403 Forbidden** renderizando a página `403.ejs`, sem expor dados de terceiros. |

#### Fase 1 — Aplicação Vulnerável (Antes da Correção)

* **TS01 — Acesso Autorizado:**
  O usuário "Alessandro" criou um pedido e, ao acessar seu perfil, o registro aparece em "My Orders":
  ![My Orders](evidencias/etapa-4/RS09/image.png)

  Ao clicar em "View Details", a aplicação exibe os detalhes do pedido associado ao identificador `24` na rota `/order/24`:
  ![Order Details](evidencias/etapa-4/RS09/image-1.png)

* **TS02 — Tentativa de Acesso Indevido (IDOR):**
  Em outra janela, realizou-se o login com o usuário "João Carlos", que não possui nenhum pedido cadastrado:
  ![User João Carlos](evidencias/etapa-4/RS09/image-2.png)

  Para reproduzir a falha de IDOR, o usuário "João Carlos" navega diretamente para o pedido `24` pertencente a outro cliente (`http://localhost:3000/order/24`):
  ![Acesso direto ao ID 24](evidencias/etapa-4/RS09/image-3.png)

  Na aplicação vulnerável, o sistema exibia os dados confidenciais do pedido alheio com código **HTTP 200 OK**:
  ![Vazamento de Pedido](evidencias/etapa-4/RS09/image-4.png)
  ![Status 200 Vulnerável](evidencias/etapa-4/RS09/image-5.png)

#### Fase 2 — Implementação Segura

A consulta ao banco de dados foi corrigida para exigir compulsoriamente o identificador do usuário autenticado da sessão (`o.user_id = ?`), retornando HTTP 403 Forbidden caso o registro não pertença ao solicitante:

```javascript
// src/app.js - Correção de IDOR em /order/:id
app.get('/order/:id', (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const orderId = req.params.id;
    const userId = req.session.user.id;

    db.query(
        `SELECT o.*, u.inbox_token FROM orders o
         LEFT JOIN users u ON o.user_id = u.id
         WHERE o.id = ? AND o.user_id = ?`,
        [orderId, userId],
        (err, orders) => {
            if (err) return res.send('Database error');

            // Pedido inexistente ou pertencente a outro usuário: bloqueio 403
            if (!orders.length) {
                return res.status(403).render('403', { user: req.session.user });
            }

            db.query(
                `SELECT oi.*, p.name FROM order_items oi
                 JOIN products p ON oi.product_id = p.id
                 WHERE oi.order_id = ?`,
                [orderId],
                (err, items) => {
                    if (err) return res.send('Database error');
                    res.render('order-details', {
                        user: req.session.user,
                        order: orders[0],
                        items
                    });
                }
            );
        }
    );
});
```
#### Fase 3 — Aplicação (Após a Correção)

* **TS01 — Acesso Autorizado:**
![Acesso autorizado após correção](evidencias/etapa-4/RS09/acesso_autorizado.png)
Após aplicar a correção, o cliente que é dono do pedido continua acessando normalmente seu pedido.

* **TS02 — Tentativa de Acesso Indevido (IDOR):**
![Acesso negado após correção](evidencias/etapa-4/RS09/acesso_negado.png)
![Status 403](evidencias/etapa-4/RS09/acesso_negado_status.png)

Após a correção, ao tentar acessar o pedido de outro cliente, a aplicação retorna o código HTTP 403 Forbidden e redireciona o usuário para uma página específica de erro. 

> **Escopo da Implementação:** A correção aplicada e as evidências visuais acima cobrem diretamente o controle de propriedade em `/order/:id`. No endpoint complementar `/invoice`, a consulta SQL já incorpora o filtro de titularidade (`WHERE o.id = ? AND o.user_id = ?`), enquanto o hardening adicional contra *Path Traversal* na leitura de arquivos permanece fora do escopo desta prática.

### Prática 2: Controle de Concorrência nas Operações da Carteira Digital

**Rastreabilidade:**

- **Risco de Origem:** **R05** — Race Condition na carteira digital, permitindo inconsistências no saldo devido à execução concorrente de operações de crédito.
- **Requisito de Segurança:** **RS07** — O backend deverá garantir a integridade das operações de atualização do saldo da carteira, assegurando que operações financeiras concorrentes sejam processadas de forma atômica, sem perda ou duplicidade de créditos.
- **Vulnerabilidade Catalogada:** **CWE-362** (*Concurrent Execution using Shared Resource with Improper Synchronization*), relacionada à condição de corrida no acesso e atualização de recursos compartilhados.
- **Decisão Arquitetural:** **D07** — Controle de Concorrência nas Operações da Carteira Digital.
- **Referência OWASP:** *OWASP Cheat Sheet Series — Transaction Authorization Cheat Sheet* e *OWASP ASVS — V4: Access Control Verification Requirements*, como referências complementares de segurança das operações. 

#### Testes de Segurança (Definidos Antes da Implementação)

| Teste | Entrada ou Ação | Resultado Esperado |
| :--- | :--- | :--- |
| **TS03 — Cenário Vulnerável vs. Recarga Válida (Lost Update)** | Execução de recarga individual autorizada e simulação controlada de duas recargas concorrentes (`₦500` e `₦300` sobre saldo `₦1.000`) usando leitura + escrita não atômicas. | Na versão vulnerável ocorre *Lost Update* (saldo cai para `₦1.300`, perdendo `₦500`), caracterizando a falha; após a correção, uma recarga válida e operações concorrentes não devem perder atualizações. |
| **TS04 — Recargas Simultâneas com Incremento Atômico** | Um usuário autenticado realiza duas operações de recarga simultâneas (`₦500` e `₦300` sobre saldo `₦1.000`) na própria carteira com atualização atômica no banco. | O backend processa ambas as operações sem perda de atualização. O saldo final corresponde ao saldo inicial acrescido da soma dos dois créditos (**₦1.800**). |

#### Fase 1 — Cenário Vulnerável (Antes da Correção)

Na versão original do PwnShop, a rota `POST /wallet/topup/vulnbank` realiza a atualização do saldo da carteira digital por meio de duas operações independentes no banco de dados, sem controle transacional de concorrência:

1. **Leitura e Atualização Não Atômicas do Saldo:** A implementação consulta o saldo atual do usuário por meio de um `SELECT` e, posteriormente, calcula o novo saldo na aplicação antes de executar um `UPDATE`. Essa separação cria uma janela de concorrência (*Race Condition*), permitindo que duas requisições simultâneas leiam o mesmo saldo e sobrescrevam as atualizações uma da outra.

   ```javascript
   // VULNERÁVEL: SELECT e UPDATE executados separadamente
   db.query(
       'SELECT wallet_amount FROM users WHERE id = ?',
       [userId],
       (selErr, selRows) => {
           if (selErr || !selRows.length) {
               return res.redirect('/profile?wallet_error=Database error');
           }

           const currentBalance = parseFloat(selRows[0].wallet_amount || 0);
           const newBalance = currentBalance + creditedAmount;

           db.query(
               'UPDATE users SET wallet_amount = ? WHERE id = ?',
               [newBalance, userId],
               (updErr) => {
                   if (updErr) {
                       return res.redirect('/profile?wallet_error=Database error');
                   }

                   // Prossegue com o processamento da recarga...
               }
           );
       }
   );
   ```

2. **Ausência de Sincronização entre Operações Concorrentes:** Não existe mecanismo de bloqueio do registro da carteira ou controle transacional que coordene as atualizações simultâneas. Dessa forma, duas operações podem consultar o mesmo saldo inicial e calcular valores independentes, ocasionando a perda de uma das atualizações (*Lost Update*).

3. **Possibilidade de Inconsistência Financeira:** Considerando um saldo inicial de ₦1.000 e duas recargas simultâneas de ₦500 e ₦300, o saldo correto deveria ser ₦1.800. Entretanto, se ambas as requisições consultarem o saldo antes de qualquer atualização, poderão calcular, respectivamente, ₦1.500 e ₦1.300. A última atualização sobrescreverá a anterior, fazendo com que o saldo final fique incorreto.

Essa falha caracteriza uma condição de corrida no acesso a um recurso compartilhado, podendo provocar inconsistências financeiras e perda de atualizações em operações concorrentes.

A vulnerabilidade está relacionada à **CWE-362 — Concurrent Execution using Shared Resource with Improper Synchronization** e ao risco **R05 — Race Condition na carteira digital**.

#### Fase 2 — Implementação Segura

Para corrigir a vulnerabilidade R05 — Race Condition na carteira digital, foi alterada a lógica de atualização do saldo na rota `POST /wallet/topup/vulnbank`.

A implementação original realizava a leitura do saldo por meio de uma instrução `SELECT`, calculava o novo valor na aplicação e, posteriormente, executava um `UPDATE` para gravar o resultado. Essa sequência permitia que duas requisições concorrentes lessem o mesmo saldo inicial e sobrescrevessem as atualizações uma da outra, ocasionando a perda de créditos (*Lost Update*).

**1. Substituição da operação não atômica por atualização atômica:**

Foi removida a consulta prévia do saldo e o cálculo do novo valor na aplicação. Em seu lugar, foi implementada uma atualização diretamente no banco de dados, utilizando uma operação de incremento sobre o valor atual da carteira:

```javascript
const doCredit = () => {
    db.query(
        'UPDATE users SET wallet_amount = wallet_amount + ? WHERE id = ?',
        [creditedAmount, userId],
        (updErr, updResult) => {
            if (updErr || updResult.affectedRows === 0) {
                return res.redirect('/profile?wallet_error=' + encodeURIComponent('Database error while funding wallet'));
            }

            db.query('INSERT INTO vulnbank_tx_log (user_id, reference, amount, flow) VALUES (?, ?, ?, ?)',
                [userId, ref, creditedAmount, 'wallet_topup'], () => {});

            db.query('SELECT * FROM users WHERE id = ?', [userId], (uErr, rows) => {
                if (!uErr && rows.length) req.session.user = rows[0];
                auditLog(userId, 'WALLET_TOPUP_VULNBANK',
                    `ref: ${ref} | requested: ${amount.toFixed(2)} | credited: ${creditedAmount.toFixed(2)}`,
                    req);
                res.redirect('/profile?wallet_success=' + encodeURIComponent('Wallet funded with Vulnbank: ₦' + creditedAmount.toFixed(2)));
            });
        }
    );
};
```

**2. Funcionamento da correção:**

A instrução `UPDATE users SET wallet_amount = wallet_amount + ? WHERE id = ?` realiza o incremento diretamente sobre o valor atual da coluna no banco de dados.

Dessa forma, o cálculo do novo saldo deixa de depender de uma leitura anterior realizada pela aplicação. Quando duas recargas são processadas simultaneamente, cada atualização é aplicada sobre o saldo vigente da carteira, evitando que uma operação sobrescreva o crédito realizado pela outra.

**3. Preservação do fluxo original da aplicação:**

A alteração ficou restrita à operação de atualização do saldo. As demais funcionalidades foram mantidas, incluindo:

- Registro da transação na tabela `vulnbank_tx_log`;
- Consulta dos dados atualizados do usuário para atualização da sessão;
- Registro da operação por meio de `auditLog()`;
- Redirecionamento com mensagem de sucesso ou erro.

Com essa implementação, o requisito RS07 é atendido no aspecto de atualização atômica do saldo, em alinhamento com a decisão arquitetural D07, reduzindo o risco de inconsistência financeira decorrente de operações concorrentes.

> **Alinhamento Arquitetural (VulnBank e Idempotência):** A demonstração acima foi aplicada diretamente sobre a rota de recarga existente no laboratório (`POST /wallet/topup/vulnbank`) exclusivamente para comprovar a neutralização da condição de corrida (*Lost Update*) via incremento atômico em SQL. Essa intervenção pontual de código não altera a decisão estratégica das Etapas 2 e 3 de descontinuar o VulnBank em produção (*Evitar*) e exigir chaves de idempotência associadas a webhooks HMAC em um gateway homologado PCI-DSS (*Compartilhar*).

#### Fase 3 — Resultados Esperados e Validação

- **Validação do TS03 e TS04:** A atualização do saldo utiliza uma operação atômica diretamente no banco de dados (`wallet_amount = wallet_amount + ?`), eliminando a necessidade de consultar previamente o saldo e calcular o novo valor na aplicação. Dessa forma, o cenário de *Lost Update* observado no **TS03** é eliminado e cada crédito no **TS04** é aplicado sobre o valor atual da carteira.

Foi criado um arquivo de teste automatizado que simula o comportamento da recarga da carteira antes e depois da correção. O arquivo encontra-se em [`tests/test-etapa4-alessandro.js`](../tests/test-etapa4-alessandro.js).

A execução da suíte pode ser reproduzida diretamente no terminal:

```bash
node tests/test-etapa4-alessandro.js
```

### Evidência de Execução dos Testes:

```text
==============================================
 ETAPA 4 - R05: RACE CONDITION
==============================================

[TS03] Implementação vulnerável (Lost Update)
✅ PASS: Duas operações leem o mesmo saldo inicial
✅ PASS: Reprodução da perda de atualização (Lost Update)

[TS04] Implementação corrigida (Incremento Atômico)
✅ PASS: Créditos concorrentes são preservados

==============================================
 COMPARATIVO DOS RESULTADOS
==============================================

Antes da correção:
Saldo inicial:  ₦1000
Recarga A:      ₦500
Recarga B:      ₦300
Saldo esperado: ₦1800
Saldo obtido:   ₦1300
Valor perdido:  ₦500

Depois da correção:
Saldo inicial:  ₦1000
Recarga A:      ₦500
Recarga B:      ₦300
Saldo esperado: ₦1800
Saldo obtido:   ₦1800
Valor perdido:  ₦0

==============================================
 RESUMO DOS TESTES
==============================================
PASS: 3
FAIL: 0
==============================================
```

- **Detalhamento dos cenários validados:** Conforme demonstrado pela suíte automatizada em [`tests/test-etapa4-alessandro.js`](../tests/test-etapa4-alessandro.js):
  - Saldo inicial de ₦1.000;
  - Primeira operação de crédito de ₦500;
  - Segunda operação de crédito de ₦300;
  - Ambas as operações são executadas concorrentemente;
  - O saldo esperado após as duas operações é de **₦1.800**, preservando integralmente os créditos realizados.

- **Comparação dos resultados antes e depois da correção:**
  - **Antes da correção (TS03):** as duas operações leem o saldo inicial de ₦1.000 e calculam seus respectivos novos valores. A última atualização sobrescreve a anterior, resultando em saldo de ₦1.300 e perda de ₦500.
  - **Depois da correção (TS04):** as operações utilizam incremento atômico sobre o saldo atual, resultando em ₦1.800, sem perda dos créditos.

**Obs.:** Os testes TS03 e TS04 utilizam simulações controladas para representar o comportamento das operações de crédito da carteira digital antes e depois da correção. As simulações reproduzem a lógica de leitura e atualização do saldo, incluindo a concorrência entre duas operações, sem realizar chamadas ao endpoint da aplicação ou operações reais no banco de dados. Dessa forma, os resultados demonstram o efeito esperado da alteração da estratégia de atualização, não constituindo testes de integração com o MySQL.

---

## Eixo 2 — DevSecOps, Autenticação & Infraestrutura (Vinicio Bernardes Silva)

### Prática 3: Fortalecimento de Autenticação Multifator (2FA) e Rate Limiting contra Força Bruta em OTP

**Rastreabilidade:**
* **Risco de Origem:** **R01** — Bypass do 2FA e sequestro de contas legítimas via força bruta em OTP.
* **Requisito de Segurança:** **RS04** — O mecanismo de segundo fator (2FA/OTP) deverá gerar tokens numéricos de 6 dígitos via gerador pseudoaleatório criptograficamente seguro (CSPRNG), com validade máxima de 5 minutos e limitação de taxa (*rate limiting*) com bloqueio temporário (*lockout*) de 15 minutos após 3 tentativas incorretas consecutivas.
* **Vulnerabilidade Catalogada:** **CWE-307** (*Improper Restriction of Excessive Authentication Attempts*), **CWE-287** (*Improper Authentication*) e **OWASP Top 10 A07:2021 — Identification and Authentication Failures**.
* **Decisão Arquitetural:** **D04** — Fortalecimento do OTP e Proteção Anti-Força-Bruta.
* **Referência OWASP:** *OWASP Cheat Sheet Series — Authentication Cheat Sheet* e *Credential Stuffing and Automated Threats / Multi-Factor Authentication Cheat Sheet*.

#### Testes de Segurança (Definidos Antes da Implementação)

| Teste | Entrada ou Ação | Resultado Esperado |
| :--- | :--- | :--- |
| **TS05 — Autenticação Válida com OTP** | O usuário informa credenciais válidas e submete o código OTP de 6 dígitos correto gerado no canal seguro dentro da janela de validade de 5 minutos. | O backend valida o código, descarta o token após uso único, emite a sessão definitiva e redireciona o usuário autenticado com status **HTTP 302** para a página inicial ou rota de destino. |
| **TS06 — Tentativa de Força Bruta em OTP (Lockout)** | Um atacante ou script automatizado dispara submissões sucessivas de códigos incorretos no endpoint `POST /verify-otp` para adivinhar o token. | Ao registrar a 3ª tentativa incorreta consecutiva, o sistema dispara lockout automático de 15 minutos. A partir da 4ª requisição, o acesso é sumariamente rejeitado com status **HTTP 429 Too Many Requests**, informando o tempo restante de bloqueio e gravando alerta no log de auditoria. |

#### Fase 1 — Cenário Vulnerável (Antes da Correção)

Na versão original do PwnShop:
1. **Entropia Insegura:** A função `generateResetToken()` utilizava `Math.random()`, um gerador determinístico linear vulnerável a reconstrução de estado e predição estatística:
   ```javascript
   // VULNERÁVEL: Math.random não é CSPRNG
   function generateResetToken() {
       return Math.floor(100000 + Math.random() * 900000).toString();
   }
   ```
2. **Tempo de Expiração Excessivo:** Os códigos eram gerados com janela de 10 minutos (`Date.now() + 600000`), concedendo tempo excessivo para exploração.
3. **Ausência Total de Rate Limiting:** O endpoint `POST /verify-otp` não contabilizava falhas e não aplicava lockout. Um atacante utilizando ferramentas como Burp Intruder ou scripts Python conseguia testar centenas de combinações por segundo até encontrar o código ativo, conquistando controle da conta (Account Takeover).

#### Fase 2 — Implementação Segura

A correção foi implementada em [`src/app.js`](../src/app.js) atuando em três frentes:

1. **Geração Criptográfica Forte (CSPRNG):** Substituição de `Math.random()` por `crypto.randomInt`:
   ```javascript
   // RS04: Gerador de OTP criptograficamente seguro (CSPRNG) com 6 dígitos
   function generateResetToken() {
       return crypto.randomInt(100000, 1000000).toString();
   }
   ```
2. **Redução da Janela de Vida:** Redução do TTL do token para 5 minutos (`Date.now() + 300000`) nas rotas de login de usuário e administrador.
3. **Mecanismo de Lockout e Limitação de Taxa em Memória:**
   ```javascript
   // RS04: Rastreador de tentativas falhas de OTP e lockout de 15 minutos
   const otpFailedAttempts = new Map();

   function checkOtpLockout(key) {
       const record = otpFailedAttempts.get(key);
       if (!record) return { locked: false };
       const now = Date.now();
       if (record.lockedUntil && now < record.lockedUntil) {
           const remainingMinutes = Math.ceil((record.lockedUntil - now) / (60 * 1000));
           return { locked: true, remainingMinutes };
       }
       if (record.lockedUntil && now >= record.lockedUntil) {
           otpFailedAttempts.delete(key);
           return { locked: false };
       }
       return { locked: false, count: record.count || 0 };
   }

   function recordOtpFailure(key) {
       const now = Date.now();
       const record = otpFailedAttempts.get(key) || { count: 0, lockedUntil: 0 };
       record.count++;
       if (record.count >= 3) {
           record.lockedUntil = now + (15 * 60 * 1000); // 15 minutos de lockout
       }
       otpFailedAttempts.set(key, record);
       return record;
   }

   function clearOtpFailures(key) {
       otpFailedAttempts.delete(key);
   }
   ```
4. **Aplicação no Endpoint `/verify-otp`:**
   ```javascript
   app.post('/verify-otp', (req, res) => {
       if (req.session.user) return res.redirect('/');
       if (!req.session.pendingUserId) return res.redirect('/login');

       const { otp }  = req.body;
       const userId   = req.session.pendingUserId;
       const nextUrl  = req.session.pendingNext || '';
       const clientIp = (req.headers['x-forwarded-for'] || req.ip || '').toString().split(',')[0].trim();
       const lockoutKey = `user:${userId}:ip:${clientIp}`;

       // RS04: Validação de lockout ativo (HTTP 429)
       const lockoutStatus = checkOtpLockout(lockoutKey);
       if (lockoutStatus.locked) {
           auditLog(userId, 'OTP_LOCKOUT_BLOCKED', `Blocked attempt during lockout for user_id: ${userId} | remaining: ${lockoutStatus.remainingMinutes}m`, req);
           return res.status(429).render('verify-otp', {
               error: `Conta temporariamente bloqueada por excesso de tentativas incorretas. Tente novamente em ${lockoutStatus.remainingMinutes} minutos.`,
               inboxToken: req.session.pendingInboxToken || ''
           });
       }

       db.query(
           'SELECT * FROM otp_codes WHERE user_id = ? AND code = ? AND used = FALSE AND expires_at > NOW()',
           [userId, otp],
           (err, results) => {
               if (err || !results.length) {
                   const failRecord = recordOtpFailure(lockoutKey);
                   auditLog(userId, 'OTP_FAILED', `user_id: ${userId} | failedAttempts: ${failRecord.count}`, req);

                   if (failRecord.lockedUntil) {
                       auditLog(userId, 'OTP_LOCKOUT_TRIGGERED', `Lockout triggered for user_id: ${userId} after 3 failed attempts`, req);
                       return res.status(429).render('verify-otp', {
                           error: 'Você excedeu o limite de 3 tentativas incorretas. O acesso foi bloqueado por 15 minutos.',
                           inboxToken: req.session.pendingInboxToken || ''
                       });
                   }

                   const attemptsLeft = 3 - failRecord.count;
                   return res.render('verify-otp', {
                       error: `Código incorreto ou expirado. Você possui mais ${attemptsLeft} tentativa(s) antes do bloqueio da conta.`,
                       inboxToken: req.session.pendingInboxToken || ''
                   });
               }

               // Sucesso: limpar falhas e consumir token
               clearOtpFailures(lockoutKey);
               db.query('UPDATE otp_codes SET used = TRUE WHERE id = ?', [results[0].id]);
               // Prossegue com autenticação definitiva...
           }
       );
   });
   ```

#### Fase 3 — Resultados Esperados e Validação

* **Validação do TS05:** Códigos gerados por `crypto.randomInt` mantêm entropia uniforme no intervalo $[100000, 999999]$. Ao submeter o token correto, a sessão pendente é promovida a usuário ativo e os contadores de falha são zerados.
* **Validação do TS06:** Conforme comprovado pela suíte automatizada em [`tests/test-etapa4-vinicio.js`](../tests/test-etapa4-vinicio.js):
  * Falha 1 $\rightarrow$ Permite nova tentativa informando "restam 2 tentativas";
  * Falha 2 $\rightarrow$ Permite nova tentativa informando "resta 1 tentativa";
  * Falha 3 $\rightarrow$ Ativa `lockedUntil = now + 15 min`, retorna status **HTTP 429** e grava `OTP_LOCKOUT_TRIGGERED` na trilha de auditoria;
  * Falha 4+ $\rightarrow$ Rejeição imediata sem consulta ao MySQL, retornando **HTTP 429** e inviabilizando força bruta online.

---

### Prática 4: Controle de Acesso Baseado em Papéis (RBAC) Centralizado em Rotas Administrativas com Negação por Padrão

**Rastreabilidade:**
* **Risco de Origem:** **R19** — Quebra de autorização e acesso indevido a painéis e endpoints administrativos por falha de controle de acesso.
* **Requisito de Segurança:** **RS06** — Todas as rotas administrativas sob o prefixo `/admin` e endpoints associados a ações privilegiadas deverão ser protegidos por middleware centralizado de autorização baseado em papéis (RBAC), aplicando a política de negação por padrão (*deny-by-default*). A checagem do papel (`role === 'admin'`) deverá ser validada no lado do servidor antes de qualquer rota ser despachada.
* **Vulnerabilidade Catalogada:** **CWE-862** (*Missing Authorization*), **CWE-285** (*Improper Authorization*) e **OWASP Top 10 A01:2021 — Broken Access Control**.
* **Decisão Arquitetural:** **D06** — Middleware RBAC Centralizado com Negação por Padrão.
* **Referência OWASP:** *OWASP Cheat Sheet Series — Authorization Cheat Sheet* e *OWASP ASVS V4 (Access Control Verification Standard)*.

#### Testes de Segurança (Definidos Antes da Implementação)

| Teste | Entrada ou Ação | Resultado Esperado |
| :--- | :--- | :--- |
| **TS07 — Acesso Administrativo Autorizado** | Um usuário devidamente autenticado com o papel `admin` (`role === 'admin'`) acessa rotas protegidas como `/admin/users`, `/admin/coupons` ou `/admin/products`. | O middleware valida a identidade e a função no servidor, concedendo acesso com status **HTTP 200 OK** e exibindo o painel de governança. |
| **TS08 — Tentativa de Escalação por Navegação Direta** | Um usuário autenticado com perfil não administrativo (`role === 'buyer'` ou `role === 'seller'`) ou usuário anônimo tenta acessar endpoints administrativos ou disparar ações privilegiadas (ex.: `POST /admin/delete-user`). | O middleware centralizado intercepta a requisição antes do controlador, barra a execução com status **HTTP 403 Forbidden**, renderiza a página de erro `403.ejs` e grava evento `UNAUTHORIZED_ADMIN_ACCESS` no log de auditoria. |

#### Fase 1 — Cenário Vulnerável (Antes da Correção)

Na arquitetura original:
1. **Ausência de Negação por Padrão:** A proteção dependia exclusivamente da função `requireAdmin` anexada manualmente em cada rota individual (`app.get('/admin/users', requireAdmin, ...)`). Se um desenvolvedor criasse um novo endpoint sob `/admin` e esquecesse de incluir o middleware, a rota ficava exposta.
2. **Falta de Semântica de Erro HTTP 403:** A função realizava apenas um redirecionamento silencioso para `/admin/login`:
   ```javascript
   // VULNERÁVEL: Redirecionamento sem código semântico de negação (403)
   function requireAdmin(req, res, next) {
       if (!req.session.user || req.session.user.role !== 'admin') return res.redirect('/admin/login');
       next();
   }
   ```
3. **Ausência de Registro Forense:** Tentativas de acesso forçado por clientes autenticados não eram tratadas como violações de integridade, impedindo o SOC/DevSecOps de detectar reconhecimento malicioso.

#### Fase 2 — Implementação Segura

A proteção foi centralizada no roteador Express através de um middleware em nível de rota no prefixo `/admin`, complementado pela redefinição estrita de `requireAdmin` em [`src/app.js`](../src/app.js):

```javascript
// ==========================================
// RS06: Middleware Centralizado de Autorização RBAC para /admin (Deny-by-Default)
// ==========================================
app.use('/admin', (req, res, next) => {
    // Permitir acesso estritamente à rota pública de login administrativo
    if (req.path === '/login' || req.path === '/login/') return next();

    // Caso não autenticado: redireciona para a tela de autenticação
    if (!req.session || !req.session.user) {
        return res.redirect('/admin/login');
    }

    // Caso autenticado mas papel NÃO seja 'admin': BLOQUEIO MANDATÓRIO COM 403 FORBIDDEN
    if (req.session.user.role !== 'admin') {
        auditLog(
            req.session.user.id,
            'UNAUTHORIZED_ADMIN_ACCESS',
            `Acesso administrativo negado para ${req.originalUrl} - usuário: ${req.session.user.username} (role: ${req.session.user.role})`,
            req
        );
        return res.status(403).render('403', { user: req.session.user });
    }

    next();
});

// Dupla checagem para defesa em profundidade nas rotas específicas
function requireAdmin(req, res, next) {
    if (!req.session || !req.session.user) return res.redirect('/admin/login');
    if (req.session.user.role !== 'admin') {
        return res.status(403).render('403', { user: req.session.user });
    }
    next();
}
```

#### Fase 3 — Resultados Esperados e Validação

* **Validação do TS07:** Administradores legítimos com `role === 'admin'` transitam livremente pelas rotas filhas de `/admin`, com `next()` despachando para as telas administrativas.
* **Validação do TS08:** Conforme atestado no teste automatizado:
  * Um usuário com perfil `buyer` que tente acessar `/admin/users` ou submeter um formulário destrutivo para `/admin/delete-user` é sumariamente interceptado antes do controlador;
  * O servidor responde imediatamente com **HTTP 403 Forbidden** e renderiza a tela segura [`src/views/403.ejs`](../src/views/403.ejs);
  * Uma entrada de auditoria `UNAUTHORIZED_ADMIN_ACCESS` é gravada no banco contendo IP, ID do usuário e URL atacada.

---

### Prática 5: Gestão Criptográfica de Chaves de Sessão e Hardening de Cookies HTTP

**Rastreabilidade:**
* **Risco de Origem:** **R02** — Forja de sessão administrativa e Account Takeover por chave secreta fraca.
* **Requisito de Segurança:** **RS05** — O segredo de assinatura de sessão (`SESSION_SECRET`) deverá ter entropia mínima de 256 bits, ser injetado exclusivamente em tempo de execução via variáveis de ambiente carregadas de cofre de segredos, e emitir cookies com os sinalizadores `HttpOnly`, `SameSite=Strict` e `Secure`.
* **Vulnerabilidade Catalogada:** **CWE-798** (*Use of Hard-coded Credentials*), **CWE-321** (*Use of Hard-coded Cryptographic Key*), **CWE-384** (*Session Fixation*) e **OWASP Top 10 A02:2021 — Cryptographic Failures**.
* **Decisão Arquitetural:** **D05** — Gestão Criptográfica de Chaves de Sessão e Hardening de Cookies.
* **Referência OWASP:** *OWASP Cheat Sheet Series — Session Management Cheat Sheet*.

#### Testes de Segurança (Definidos Antes da Implementação)

| Teste | Entrada ou Ação | Resultado Esperado |
| :--- | :--- | :--- |
| **TS09 — Entropia da Chave de Assinatura** | Inspeção da inicialização do middleware de sessão do Express no carregamento do servidor. | O segredo de assinatura possui no mínimo 256 bits (32 bytes) gerados por CSPRNG ou cofre de ambiente, sem valores fixos ou fracos no repositório. |
| **TS10 — Sinalizadores Defensivos de Cookie** | Inspecionar os cabeçalhos de resposta HTTP `Set-Cookie` emitidos pelo servidor web após autenticação. | O cookie de sessão contém obrigatoriamente as diretivas `HttpOnly` (bloqueando roubo via JavaScript/XSS), `SameSite=Strict` (mitigando CSRF) e tempo de vida controlado. |

#### Fase 1 — Cenário Vulnerável (Antes da Correção)

Na configuração original do PwnShop em `src/app.js`:
```javascript
// VULNERÁVEL: Segredo estático de dicionário e cookies desprovidos de flags defensivas
app.use(session({
    secret: 'weak-secret-123',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
}));
```
Qualquer atacante que clonasse o repositório ou inspecionasse o código conseguia assinar tokens de sessão forjados offline (ex.: `{ user: { id: 1, role: 'admin' } }`) e apresentá-los no cabeçalho `Cookie`, conquistando acesso administrativo irrestrito sem credenciais.

#### Fase 2 — Implementação Segura

A configuração em [`src/app.js`](../src/app.js) foi ajustada para:

```javascript
// RS05: Chave de alta entropia (256 bits) e hardening de cookies de sessão
const SESSION_SECRET = process.env.SESSION_SECRET || (process.env.NODE_ENV === 'production'
    ? (() => { throw new Error('FATAL: A variável de ambiente SESSION_SECRET é obrigatória em produção.'); })()
    : crypto.randomBytes(32).toString('hex'));

app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false, // Previne poluição de sessões anônimas vazias
    cookie: {
        httpOnly: true,                               // Bloqueia leitura de cookies por scripts maliciosos (XSS)
        sameSite: 'strict',                           // Protege contra envio entre sites em ataques CSRF
        secure: process.env.NODE_ENV === 'production',// Exige tráfego HTTPS cifrado em produção
        maxAge: 24 * 60 * 60 * 1000                   // Expiração absoluta de 24 horas
    }
}));
```

#### Fase 3 — Resultados Esperados e Validação

* **Validação do TS09:** Em ambiente local de desenvolvimento, caso não haja `SESSION_SECRET` definido, o runtime gera dinamicamente uma chave pseudoaleatória segura de 256 bits (`crypto.randomBytes(32)`), impedindo que cookies gerados em uma instância sejam forjados offline por terceiros. Em produção, a ausência da variável causa falha imediata na inicialização (*fail-fast*).
* **Validação do TS10:** Os cabeçalhos `Set-Cookie` passam a conter `HttpOnly; SameSite=Strict`, eliminando vetores de sequestro de sessão via XSS e requisições cruzadas não autorizadas.

---

## 21.5 Execução da Bateria de Testes Automatizados

Para garantir a reprodutibilidade e a verificação contínua das práticas implementadas pelo eixo de **DevSecOps e Autenticação**, foi desenvolvido o script de testes automatizado [`tests/test-etapa4-vinicio.js`](../tests/test-etapa4-vinicio.js).

A execução da suíte pode ser reproduzida diretamente no terminal:

```bash
node tests/test-etapa4-vinicio.js
```

### Evidência de Execução dos Testes:

```text
================================================================
Iniciando Bateria de Testes de Seguranca da Etapa 4 (Vinicio)
================================================================

--- Eixo 1: RS04 (Autenticacao 2FA / OTP e Anti-Brute-Force) ---
[PASS] TS05-A: Geracao de OTP via CSPRNG produz tokens numericos de exatamente 6 digitos
[PASS] TS05-B: Validacao de OTP correto dentro da janela de expiracao (5 minutos)
[PASS] TS06: Forca bruta em /verify-otp aciona lockout temporario de 15 minutos apos 3 falhas

--- Eixo 2: RS06 (Controle de Acesso RBAC em Rotas Administrativas) ---
[PASS] TS07: Usuario administrador autenticado tem acesso liberado ao painel /admin
[PASS] TS08: Usuario comum (buyer ou seller) recebe HTTP 403 Forbidden ao tentar acessar /admin

--- Eixo 3: RS05 (Hardening Criptografico de Sessao e Cookies) ---
[PASS] TS09: Geracao de chave de sessao com entropia minima de 256 bits (32 bytes)
[PASS] TS10: Configuracao de cookies de sessao com flags defensivas HttpOnly e SameSite=Strict

================================================================
Resumo dos Testes: 7/7 aprovados com sucesso (100%)
================================================================
```

**Obs.:** Os testes **TS05 a TS10** em [`tests/test-etapa4-vinicio.js`](../tests/test-etapa4-vinicio.js) executam validações unitárias isoladas sobre a lógica dos controles implementados em `src/app.js` (CSPRNG de OTP, máquina de estados do lockout, middleware RBAC e parâmetros criptográficos de sessão), sem dependência direta do banco MySQL em execução, sendo complementados por validação funcional manual na aplicação ativa.

---

## Eixo 3 — AppSec, Segurança de Aplicações (Victor Guimarães Silva)

### Prática 6: Eliminação de SSTI/RCE em Customização de Vitrine

**Rastreabilidade:**
* **Risco de Origem:** **R10** — RCE via SSTI em vitrines de vendedor.
* **Requisito de Segurança:** **RS01** — O sistema não deverá compilar nem renderizar templates EJS fornecidos por vendedores; a customização fica restrita a parâmetros de estilo validados por allowlist.
* **Vulnerabilidade Catalogada:** **CWE-1336** / **CWE-94**; OWASP Top 10 **A03:2021 Injection**.
* **Decisão Arquitetural:** **D01**.
* **Referência OWASP:** *OWASP ASVS V5 (Validation)* e orientação contra renderização dinâmica de templates não confiáveis.

#### Testes de Segurança (Definidos Antes da Implementação)

| Teste | Entrada ou Ação | Resultado Esperado |
| :--- | :--- | :--- |
| **TS11 — Tema válido** | Objeto de tema com cores/tipografia/layout permitidos. | Entrada aceita; preview usa apenas variáveis de estilo controladas pela aplicação. |
| **TS12 — Payload EJS** | String contendo delimitadores EJS (`<%` / `%>`). | Entrada rejeitada; nenhum `ejs.render` sobre conteúdo do vendedor. |

#### Implementação Segura

* Módulo: [`src/security/storefrontTheme.js`](../src/security/storefrontTheme.js) — `processStorefrontInput` / `validateTheme` / `themeToInlineStyle`.
* Rotas: `GET/POST /seller/preview` em [`src/app.js`](../src/app.js).
* Comportamento: proibido `ejs.render` de input do lojista; tema JSON allowlist ou tagline estática com escape HTML.

#### Resultado dos Testes

**Data do reteste:** 2026-11-22

| Teste | Resultado obtido |
| :--- | :--- |
| TS11 | **PASSOU** |
| TS12 | **PASSOU** |

Evidência automatizada: `node tests/test-etapa4-victor.js` → **6/6 PASS** ([`evidencias/etapa-4/05-test-etapa4-victor.txt`](../evidencias/etapa-4/05-test-etapa4-victor.txt)).

---

### Prática 7: Parametrização de Consultas SQL (Prepared Statements)

**Rastreabilidade:**
* **Risco de Origem:** **R07** — SQL Injection no catálogo e autenticação.
* **Requisito de Segurança:** **RS02** — Toda consulta SQL com entrada do usuário deverá usar prepared statements do `mysql2` com placeholders `?`.
* **Vulnerabilidade Catalogada:** **CWE-89**; OWASP Top 10 **A03:2021 Injection**.
* **Decisão Arquitetural:** **D02**.
* **Referência OWASP:** *OWASP Cheat Sheet Series — Query Parameterization*.

#### Testes de Segurança (Definidos Antes da Implementação)

| Teste | Entrada ou Ação | Resultado Esperado |
| :--- | :--- | :--- |
| **TS13 — Busca/login seguros** | Termo comum (`laptop`) e consulta de login com username. | SQL com `?` e parâmetros separados; username/email não interpolados. |
| **TS14 — Payload com aspas** | Fragmento `'; DROP TABLE...` na busca / username malicioso no admin login. | Texto permanece só nos params; a string SQL não incorpora o payload. |

#### Implementação Segura

* Módulo: [`src/security/searchQuery.js`](../src/security/searchQuery.js) — `buildSearchQuery`.
* Rotas corrigidas em [`src/app.js`](../src/app.js):
  * `GET /search` — `LIKE ?` com escape de curingas;
  * `POST /login` — `WHERE (username=? OR email=?)`;
  * `POST /admin/login` — `WHERE username=? AND role='admin'`;
  * `GET /admin/security` — busca de auditoria com `LIKE ?`.
* **Nota sobre ZAP /register:** o `INSERT` de `POST /register` já utilizava placeholders `?`; o alerta alto do ZAP em `/register` foi tratado como falso positivo / ruído de scanner perante o código atual.

#### Resultado dos Testes

**Data do reteste:** 2026-11-22

| Teste | Resultado obtido |
| :--- | :--- |
| TS13 | **PASSOU** |
| TS14 | **PASSOU** |

---

### Prática 8: Upload Seguro com Magic Bytes e Basename

**Rastreabilidade:**
* **Risco de Origem:** **R06** — Upload malicioso / Web Shell.
* **Requisito de Segurança:** **RS03** — Validar tipo real por magic bytes, sanitizar com `path.basename` e rejeitar extensões perigosas (incl. SVG).
* **Vulnerabilidade Catalogada:** **CWE-434** / **CWE-22**; OWASP Top 10 **A04:2021 Insecure Design**.
* **Decisão Arquitetural:** **D03**.
* **Referência OWASP:** *OWASP ASVS V12* e *File Upload Cheat Sheet*.

#### Testes de Segurança (Definidos Antes da Implementação)

| Teste | Entrada ou Ação | Resultado Esperado |
| :--- | :--- | :--- |
| **TS15 — PNG válido** | Buffer com assinatura PNG e nome `product.png`. | Upload aceito; filename sanitizado sem `..` nem separadores de path. |
| **TS16 — Conteúdo/nome abusivo** | Buffer não-imagem, SVG e nome `../../x.js`. | Conteúdo rejeitado; path traversal colapsado via basename; SVG fora do allowlist. |

#### Implementação Segura

* Módulo: [`src/security/uploadGuard.js`](../src/security/uploadGuard.js) — `sanitizeFilename`, `isAllowedImageBuffer`, `assertSafeUpload`.
* Produto: multer com allowlist `.jpg/.jpeg/.png/.gif/.webp` + middleware `validateUploadedImage` em `/add-product` e `/edit-product/:id`.
* Avatar: remoção de SVG do allowlist; validação por magic bytes e renomeação segura após upload.

#### Resultado dos Testes

**Data do reteste:** 2026-11-22

| Teste | Resultado obtido |
| :--- | :--- |
| TS15 | **PASSOU** |
| TS16 | **PASSOU** |

Suite AppSec: [`tests/test-etapa4-victor.js`](../tests/test-etapa4-victor.js) (**TS11–TS16**, **6/6 PASS**). Complemento Jest: `npm test` → 7/7 ([`evidencias/etapa-4/06-jest-appsec-suite-verde.txt`](../evidencias/etapa-4/06-jest-appsec-suite-verde.txt)).

---

## Considerações Finais da Etapa 4

As implementações demonstradas nesta etapa comprovam a passagem direta dos conceitos abstratos da modelagem de ameaças e decisões arquiteturais para a camada de código:

1. **Defesa em Múltiplas Camadas (Defense in Depth):** As práticas cobriram geração criptográfica (CSPRNG e sessões), concorrência financeira (carteira atômica), controle de acesso (IDOR e RBAC), anti-brute-force (OTP lockout) e o eixo AppSec (SSTI, SQL Injection e upload malicioso).

2. **Semântica e Rastreabilidade de Erros:** O sistema abandonou falhas silenciosas ou redirecionamentos ambíguos, adotando códigos de status HTTP corretos (**403 Forbidden** para acessos negados e **429 Too Many Requests** para excesso de requisições), alimentando simultaneamente a trilha de auditoria para fins periciais.

3. **Encaminhamento para a Etapa 5:** O código e as práticas implementadas (incluindo **RS01–RS03**) servem como alvos diretos para a **Etapa 5 (Verificação de Vulnerabilidades)**; achados históricos do ZAP sobre SQLi devem ser relidos à luz das remediações AppSec desta etapa.
