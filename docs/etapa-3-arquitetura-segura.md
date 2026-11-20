# Etapa 3 — Projeto de uma Arquitetura Segura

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

Esta etapa materializa o projeto de arquitetura segura do **PwnShop**, transformando os riscos críticos e controles estabelecidos na [Etapa 2 (docs/etapa-2-riscos-nist-csf.md)](etapa-2-riscos-nist-csf.md) em requisitos verificáveis e decisões arquiteturais concretas.

Para assegurar uma cobertura técnica abrangente e colaborativa, o grupo organizou o desenho arquitetural em três eixos complementares de responsabilidade:

1. **Eixo AppSec (Victor Guimarães Silva):** Foco na eliminação de vetores de injeção e execução arbitrária no código da aplicação — correspondente à **Onda 1** do plano de tratamento:
   * **R10** (SSTI / RCE em customização de vitrine de vendedor);
   * **R07** (SQL Injection no catálogo e filtros);
   * **R06** (Upload malicioso e Web Shells).
2. **Eixo DevSecOps, Autenticação e Infraestrutura (Vinicio Bernardes Silva):** Foco na blindagem das fronteiras de identidade, integridade de sessões e controle de acesso a privilégios administrativos — correspondente à **Onda 2** do plano de tratamento:
   * **R01 / CA08** (Bypass do Segundo Fator de Autenticação - 2FA via força bruta em OTP);
   * **R02 / CA06** (Forja de sessão administrativa e Account Takeover por chave secreta fraca);
   * **R19** (Quebra de controle de acesso / RBAC em rotas administrativas `/admin`).
3. **Eixo Governança, Finanças & AI Security (Alessandro Ferreira Antônio):** Foco na rastreabilidade de operações, proteção de transações financeiras e controle de acesso a dados sensíveis:
   * **R05** (Race Condition na carteira digital);
   * **R08** (Falta de trilhas de auditoria);
   * **R11** (IDOR em faturas e dados pessoais).

O desenho abaixo reflete o **estado-alvo** da arquitetura segura da plataforma. A implementação prática de código, configurações e testes empíricos de validação serão conduzidos nas etapas seguintes (Etapa 4 em diante).

---

## 18.1 Requisitos de Segurança

A partir dos riscos prioritários selecionados pelos responsáveis, foram formalizados **nove requisitos de segurança específicos e verificáveis**, distribuídos em três requisitos por integrante do grupo:

| ID | Eixo / Responsável | Risco de Origem | Requisito de Segurança | Critério de Verificação |
| :--- | :--- | :--- | :--- | :--- |
| **RS01** | AppSec<br>*(Victor Guimarães)* | **R10** — RCE via SSTI em vitrines | O sistema não deverá compilar nem renderizar templates EJS fornecidos por vendedores. A customização de vitrine ficará restrita a parâmetros de estilo (cores, tipografia, layout) validados por JSON Schema ou allowlist de propriedades CSS. | Submissão de payload EJS (ex.: `<%= process.mainModule.require('child_process').execSync('id') %>`) em `/seller/preview` deverá ser rejeitada; nenhum código arbitrário será executado no processo Node.js. |
| **RS02** | AppSec<br>*(Victor Guimarães)* | **R07** — SQL Injection no catálogo | Toda consulta SQL que incorpore entrada do usuário (busca, login, filtros e afins) deverá utilizar prepared statements do `mysql2` com placeholders `?`. Concatenação manual de strings na query fica estritamente proibida. | Injeção via `?q=` (ou campos equivalentes) não deverá alterar a estrutura sintática da consulta. Varredura SAST e testes com sqlmap nos pontos cobertos não deverão obter sucesso de exploração. |
| **RS03** | AppSec<br>*(Victor Guimarães)* | **R06** — Upload malicioso e web shell | O backend deverá validar o tipo real do arquivo por magic bytes (não só pela extensão), sanitizar o nome com `path.basename` e gravar uploads em diretório montado sem permissão de execução (`noexec` / fora do path interpretado pelo Node). | Upload de script com extensão dupla (ex.: `shell.php.jpg`) ou conteúdo não-imagem deverá ser rejeitado; o arquivo não deverá ser servido como executável nem processado pelo runtime. |
| **RS04** | DevSecOps / Auth<br>*(Vinicio Silva)* | **R01** — Bypass de 2FA via força bruta em OTP | O mecanismo de segundo fator (2FA/OTP) deverá gerar tokens numéricos de 6 dígitos via gerador pseudoaleatório criptograficamente seguro (CSPRNG - `crypto.randomInt`), com validade máxima de 5 minutos e limitação de taxa (*rate limiting*) com bloqueio temporário (*lockout*) de 15 minutos após 3 tentativas incorretas consecutivas. | O envio de mais de 3 códigos incorretos em `/verify-otp` para o mesmo usuário ou IP deverá retornar HTTP 429 Too Many Requests com bloqueio imediato; tokens com tempo de vida superior a 5 minutos deverão ser rejeitados mesmo se o código for correto. |
| **RS05** | DevSecOps / Infra<br>*(Vinicio Silva)* | **R02** — Forja de sessão administrativa por segredo fraco | O segredo de assinatura de sessão (`SESSION_SECRET`) deverá ter entropia mínima de 256 bits, ser injetado exclusivamente em tempo de execução via variáveis de ambiente carregadas de cofre de segredos (sem valores estáticos ou de fallback no código-fonte), e emitir cookies com os sinalizadores `HttpOnly`, `SameSite=Strict` e `Secure`. | Inspeção estática de segredos (SAST / Gitleaks) não deverá acusar segredos estáticos no repositório; cookies forjados offline com chaves conhecidas (como `weak-secret-123`) deverão falhar na verificação de integridade e invalidar a requisição. |
| **RS06** | DevSecOps / Authz<br>*(Vinicio Silva)* | **R19** — Falha de RBAC em rotas `/admin` | Todas as rotas administrativas sob o prefixo `/admin` e endpoints associados a ações privilegiadas deverão ser protegidos por middleware centralizado de autorização baseado em papéis (RBAC), aplicando a política de *negação por padrão* (*deny-by-default*). A checagem do papel (`role === 'admin'`) deverá ser validada no lado do servidor antes de qualquer rota ser despachada. | Tentativa de navegação direta ou submissão de requisições a `/admin/*` por usuários não autenticados (guest) ou comuns (buyer/seller) deverá retornar HTTP 403 Forbidden, gerando evento auditável no log; adulteração de parâmetros no cliente não poderá contornar o middleware. |
| **RS07** | Governança, Finanças & AI Security<br>*(Alessandro Ferreira Antônio)* | **R05** — Race Condition na carteira digital | Operações de débito e crédito da carteira deverão ser executadas de forma atômica, com controle de concorrência e idempotência, impedindo que requisições concorrentes provoquem duplicidade ou inconsistência no saldo. | Testes com múltiplas requisições concorrentes deverão manter o saldo consistente e garantir que uma mesma operação idempotente produza apenas um efeito financeiro. |
| **RS08** | Governança, Finanças & AI Security<br>*(Alessandro Ferreira Antônio)* | **R08** — Falta de trilhas de auditoria | Operações críticas deverão gerar registros de auditoria centralizados, íntegros e rastreáveis, contendo identificação do usuário, timestamp UTC, origem da requisição e ação executada. | A execução de uma operação crítica deverá gerar um registro auditável e o usuário responsável não poderá alterar ou excluir o registro pelas funcionalidades normais da aplicação. |
| **RS09** | Governança, Finanças & AI Security<br>*(Alessandro Ferreira Antônio)* | **R11** — IDOR em faturas e dados pessoais | O backend deverá validar a autorização do usuário autenticado sobre a fatura solicitada antes de recuperar ou disponibilizar seus dados, não confiando exclusivamente no identificador fornecido pelo cliente. | Um usuário autenticado que solicitar uma fatura pertencente a outro usuário deverá receber HTTP 403 Forbidden e não deverá obter dados da fatura protegida. |

---

## 18.2 Vulnerabilidades Catalogadas

Para situar as fraquezas analisadas em catálogos formais de segurança da informação, cada risco prioritário foi mapeado para identificadores das bases **CWE (Common Weakness Enumeration)**, **OWASP Top 10 (2021)** e guias correlatos (**OWASP ASVS** e **Cheat Sheet Series**):

| Risco | Eixo / Owner | Vulnerabilidade ou Categoria | Referência Utilizada | Relação com o PwnShop |
| :--- | :--- | :--- | :--- | :--- |
| **R10** | AppSec<br>*(Victor)* | Server-Side Template Injection / Improper Control of Generation of Code | **CWE-1336** (SSTI), **CWE-94** (Code Injection); OWASP Top 10 **A03:2021 Injection**; OWASP ASVS V5 (Validation) | Em `/seller/preview`, o conteúdo da vitrine passa por `ejs.render`. Um vendedor malicioso consegue injetar expressões EJS e executar comandos no container (RCE). |
| **R07** | AppSec<br>*(Victor)* | SQL Injection | **CWE-89**; OWASP Top 10 **A03:2021 Injection**; OWASP Cheat Sheet Series — *Query Parameterization* | Parâmetros de busca e trechos de autenticação concatenam entrada do usuário na string SQL. Isso abre caminho para leitura e alteração do MySQL, incluindo hashes e dados pessoais (PII). |
| **R06** | AppSec<br>*(Victor)* | Unrestricted Upload of File with Dangerous Type / Path Traversal | **CWE-434**, **CWE-22**; OWASP Top 10 **A04:2021 Insecure Design** / **A03:2021 Injection**; OWASP ASVS V12; Cheat Sheet *File Upload* | O cadastro de produto aceita upload com checagem fraca de extensão. Renomear um web shell ou usar path traversal na gravação permite persistir código no disco e obter RCE. |
| **R05** | Governança, Finanças & AI Security<br>*(Alessandro)* | Concurrent Execution using Shared Resource with Improper Synchronization (Race Condition) | **CWE-362**; OWASP Top 10 **A04:2021 Insecure Design**; OWASP ASVS V11 (Business Logic) | O saldo da carteira é um recurso compartilhado. A ausência de sincronização transacional e de idempotência pode permitir que operações concorrentes produzam efeitos financeiros inconsistentes ou duplicados. |
| **R08** | Governança, Finanças & AI Security<br>*(Alessandro)* | Insufficient Logging | **CWE-778**; OWASP Top 10 **A09:2021 Security Logging and Monitoring Failures**; OWASP ASVS V7; Cheat Sheet *Logging* | A ausência de registros suficientes para eventos críticos dificulta a reconstrução de operações, a investigação de fraudes e a responsabilização dos usuários. |
| **R11** | Governança, Finanças & AI Security<br>*(Alessandro)* | Authorization Bypass Through User-Controlled Key | **CWE-639**; OWASP Top 10 **A01:2021 Broken Access Control**; OWASP ASVS V4; Cheat Sheet *Insecure Direct Object Reference Prevention* | A API pode utilizar um identificador de fatura controlado pelo usuário sem validar se o recurso pertence ao solicitante, permitindo acesso indevido a dados de terceiros. |
| **R01** | DevSecOps<br>*(Vinicio)* | Improper Authentication / Missing Rate Limiting on Sensitive Operation | **CWE-307** (Improper Restriction of Excessive Authentication Attempts), **CWE-287** (Improper Authentication); OWASP Top 10 **A07:2021 Identification and Authentication Failures**; OWASP ASVS V2; Cheat Sheet *Authentication* | O endpoint `/verify-otp` gera tokens de 6 dígitos com `Math.random()` (PRNG não criptográfico), validade de 10 minutos e ausência de rate limit ou lockout, permitindo ataques automatizados de força bruta e predição de tokens durante a janela ativa, resultando em Account Takeover. |
| **R02** | DevSecOps<br>*(Vinicio)* | Use of Hard-coded Cryptographic Key / Insufficient Session Expiration | **CWE-798** (Hard-coded Credentials), **CWE-321** (Hard-coded Cryptographic Key), **CWE-384** (Session Fixation); OWASP Top 10 **A02:2021 Cryptographic Failures**; OWASP ASVS V3; Cheat Sheet *Session Management* | A configuração do Express define `SESSION_SECRET='weak-secret-123'` no repositório. Atacantes conseguem assinar cookies arbitrários contendo perfil `admin` offline, sequestrando a administração sem credenciais válidas. |
| **R19** | DevSecOps<br>*(Vinicio)* | Missing Authorization / Broken Access Control | **CWE-862** (Missing Authorization), **CWE-285** (Improper Authorization); OWASP Top 10 **A01:2021 Broken Access Control**; OWASP ASVS V4 (Access Control); Cheat Sheet *Authorization* | Endpoints como `/admin/delete-user` e `/admin/products` não validam o papel administrativo de forma estrita e uniforme, permitindo que compradores e vendedores acessem rotas privilegiadas via navegação forçada. |

---

## 18.3 Diagrama da Arquitetura Segura

O diagrama a seguir sintetiza a organização estrutural do **PwnShop** no estado-alvo e representa os nove requisitos dos três eixos: **AppSec** (RS01–RS03), **DevSecOps e Autenticação** (RS04–RS06) e **Governança, Finanças & AI Security** (RS07–RS09), incluindo operações transacionais da carteira, auditoria e autorização de faturas.

Conforme definido na estratégia de governança da Etapa 2, o gateway vulnerável **VulnBank** foi descontinuado da arquitetura (*Evitar*), substituído por um processador homologado **PCI-DSS Level 1** para recarga da carteira com webhooks autenticados via HMAC (*Compartilhar*).

![Arquitetura Segura do PwnShop — Etapa 3](images/etapa3_arquitetura_segura.svg)

<details>
<summary><b>Ver código-fonte Mermaid do diagrama</b></summary>

```mermaid
flowchart TB
  classDef entity fill:#e0e7ff,stroke:#4338ca,stroke-width:1.5px
  classDef process fill:#f3e8ff,stroke:#7e22ce,stroke-width:1.5px
  classDef control fill:#fef3c7,stroke:#b45309,stroke-width:1.5px
  classDef datastore fill:#ecfdf5,stroke:#047857,stroke-width:1.5px
  classDef external fill:#fce7f3,stroke:#be185d,stroke-width:1.5px

  subgraph Users["Usuarios"]
    Buyer["Comprador"]:::entity
    Seller["Vendedor"]:::entity
    Admin["Administrador"]:::entity
  end

  subgraph App["Aplicacao PwnShop - Express / EJS (Node.js)"]
    UI["Interface Web EJS"]:::process
    Auth["Servico de Autenticacao\nOTP 6 digitos + Rate Limit (RS04)\nSessao Segura 256-bit (RS05)"]:::control
    Authz["Regras de Autorizacao\nMiddleware RBAC Centralizado\nDeny-by-default /admin (RS06)"]:::control
    Vitrine["Vitrines do Vendedor\nSomente CSS / JSON Schema\nSem ejs.render dinamico (RS01)"]:::control
    DAL["Camada de Acesso a Dados\nPrepared Statements mysql2 (RS02)"]:::control
    Upload["Storage de Uploads\nMagic bytes + basename\nDiretorio noexec (RS03)"]:::control
    Wallet["Servico de Carteira\nTransacoes ACID + idempotencia (R05 / RS07)"]:::control
    Audit["Logs e Monitoramento\nAudit Log append-only (R08 / RS08)"]:::datastore
    Invoice["Servico de Faturas\nAutorizacao por usuario (R11 / RS09)"]:::control
  end

  DB[("Banco MySQL")]:::datastore
  FS[("Arquivos / Volume\nuploads noexec")]:::datastore

  subgraph Ext["Servicos Externos"]
    Groq["Groq LLM\nGuardrails + rate limit"]:::external
    Pay["Gateway PCI-DSS\nWebhooks HMAC\nVulnBank descontinuado"]:::external
  end

  Buyer --> UI
  Seller --> UI
  Admin --> UI

  UI --> Auth
  UI --> Authz
  Authz --> Vitrine
  Authz --> DAL
  Authz --> Upload
  Auth --> DAL
  DAL --> DB
  Upload --> FS
  Auth --> Audit
  Authz --> Audit
  DAL --> Audit
  Upload --> Audit
  Authz --> Wallet
  Wallet -->|"Transacao ACID + idempotencia"| DB
  Wallet -->|"Eventos financeiros"| Audit
  Authz --> Invoice
  Invoice -->|"Somente apos autorizacao"| DB
  Invoice -->|"Acesso a fatura"| Audit
  UI --> Groq
  UI --> Pay
```

</details>

### Leitura Rápida dos Controles no Diagrama

| Componente | Controle Principal | Risco Tratado | Eixo / Responsável |
| :--- | :--- | :--- | :--- |
| **Vitrines do Vendedor** | Eliminação do `ejs.render` dinâmico; suporte restrito a parâmetros validados por JSON Schema | R10 / RS01 | AppSec (Victor) |
| **Camada de Dados (DAL)** | Prepared statements universais com placeholders `?` no driver `mysql2` | R07 / RS02 | AppSec (Victor) |
| **Storage de Uploads** | Inspeção de magic bytes, sanitização com `path.basename` e volume `noexec` | R06 / RS03 | AppSec (Victor) |
| **Serviço de Autenticação** | OTP de 6 dígitos com CSPRNG, rate limiting (3 tentativas), lockout de 15 min e sessão forte de 256 bits | R01, R02 / RS04, RS05 | DevSecOps (Vinicio) |
| **Middleware RBAC** | Interceptação centralizada de rotas `/admin/*` com negação por padrão | R19 / RS06 | DevSecOps (Vinicio) |
| **Serviço de Carteira** | Transações ACID com controle de concorrência e idempotência | R05 / RS07 | Governança, Finanças & AI Security (Alessandro) |
| **Audit Log** | Registro estruturado, íntegro e append-only de eventos críticos | R08 / RS08 | Governança, Finanças & AI Security (Alessandro) |
| **Serviço de Faturas** | Verificação de autorização no backend antes de recuperar ou disponibilizar faturas | R11 / RS09 | Governança, Finanças & AI Security (Alessandro) |
| **Gateway PCI-DSS** | Substitui o VulnBank; recarga da carteira via webhooks assinados criptograficamente com HMAC | Estratégia Evitar/Compartilhar | Governança (Alessandro) |

> **Arquivos do Diagrama:** O código-fonte está disponível em [`docs/images/etapa3_arquitetura_segura.mmd`](images/etapa3_arquitetura_segura.mmd), a imagem vetorial original em [`docs/images/etapa3_arquitetura_segura.svg`](images/etapa3_arquitetura_segura.svg) e a versão horizontal panorâmica para apresentação em [`docs/images/etapa3_arquitetura_segura_horizontal.svg`](images/etapa3_arquitetura_segura_horizontal.svg).

---

## 18.4 Decisões de Arquitetura

O grupo consolidou **nove decisões arquiteturais estruturantes**, distribuídas entre os três eixos de atuação:

| ID | Eixo / Responsável | Decisão | Risco Tratado | Justificativa Sintética |
| :--- | :--- | :--- | :--- | :--- |
| **D01** | AppSec<br>*(Victor)* | Eliminar a compilação dinâmica de templates nas vitrines; restringir a customização a parâmetros de estilo validados | **R10** | Enquanto o lojista puder enviar EJS para `ejs.render`, o servidor interpreta entrada não confiável como código. Esconder o campo na interface não impede a exploração direta da rota. |
| **D02** | AppSec<br>*(Victor)* | Centralizar o acesso ao MySQL em uma camada que só admita prepared statements | **R07** | A concatenação esparsa em rotas torna a mitigação inconsistente. Com uma camada única (DAL), a premissa "dado de usuário nunca vira SQL" torna-se auditável e verificável por SAST. |
| **D03** | AppSec<br>*(Victor)* | Validar uploads no servidor por conteúdo (magic bytes), sanitizar nomes de arquivos e armazenar em volume sem permissão de execução | **R06** | Checagem de extensão no cliente não impede renomeação de scripts maliciosos. Sem `path.basename` e volume `noexec`, ataques de path traversal e web shells permanecem viáveis. |
| **D04** | DevSecOps<br>*(Vinicio)* | Gerar tokens OTP de 6 dígitos via CSPRNG (`crypto.randomInt`), reduzir validade para 5 minutos e impor rate limiting com lockout de 15 minutos | **R01** | Tokens gerados com `Math.random()` são previsíveis e, sem limite de tentativas ou bloqueio na janela de 10 minutos, permitem força bruta automatizada. O uso de CSPRNG, validade de 5 min e lockout após 3 falhas inviabilizam ataques online. |
| **D05** | DevSecOps<br>*(Vinicio)* | Externalizar o segredo de sessão para cofre de variáveis de ambiente com entropia de 256 bits e impor flags seguras de cookie | **R02** | Segredos estáticos como `weak-secret-123` permitem forja offline de sessões administrativas. A geração de alta entropia e flags `HttpOnly`/`SameSite=Strict`/`Secure` barram forjas e mitigam vazamentos via XSS. |
| **D06** | DevSecOps<br>*(Vinicio)* | Implementar middleware de autorização baseado em papéis (RBAC) centralizado em nível de roteador com política de *deny-by-default* | **R19** | Controles dispersos em controladores individuais induzem a falhas por esquecimento em novos endpoints. A interceptação no prefixo `/admin` garante que nenhuma ação sensível seja executada sem autorização prévia comprovada no servidor. |
| **D07** | Governança, Finanças & AI Security<br>*(Alessandro)* | Centralizar as operações da carteira em uma camada transacional com controle de concorrência e idempotência | **R05** | O saldo é um recurso financeiro compartilhado. Transações, bloqueio apropriado e idempotência evitam múltiplos efeitos sobre a mesma operação. |
| **D08** | Governança, Finanças & AI Security<br>*(Alessandro)* | Centralizar a auditoria de operações críticas em mecanismo append-only com registros íntegros e rastreáveis | **R08** | Uma trilha única e estruturada reduz lacunas de registro e fornece evidências para investigação e reconstrução de eventos. |
| **D09** | Governança, Finanças & AI Security<br>*(Alessandro)* | Aplicar autorização de recursos no backend antes da recuperação de faturas e dados protegidos | **R11** | O identificador enviado pelo cliente não comprova autorização. A verificação server-side da relação entre usuário e recurso impede acesso a dados de terceiros. |

---

### Detalhamento das Decisões

#### D01 — Vitrines sem Código Dinâmico (Victor Guimarães)
* **Problema:** R10 (SSTI → RCE) na customização de loja de vendedor em `/seller/preview`.
* **Decisão:** Banir o uso de `ejs.render` sobre strings originadas de usuários; persistir apenas paletas de cores, fontes e classes CSS homologadas.
* **Componente Afetado:** Módulo de Vendedor e motor de renderização da vitrine.
* **Resultado Esperado:** Payloads maliciosos não são interpretados pelo runtime do Node.js; a vulnerabilidade de injeção de template é eliminada na raiz.

#### D02 — Camada de Acesso a Dados com SQL Parametrizado (Victor Guimarães)
* **Problema:** R07 (SQL Injection) em rotas de busca, catálogo e autenticação.
* **Decisão:** Isolar as consultas do banco em uma camada de acesso a dados (DAL) padronizada que utilize exclusivamente prepared statements com marcadores `?` via biblioteca `mysql2`.
* **Componente Afetado:** Conexões com o MySQL e controladores de busca (`/search`) e autenticação.
* **Resultado Esperado:** Os dados de entrada são tratados pelo SGBD estritamente como parâmetros literais, impossibilitando a alteração da árvore sintática da query.

#### D03 — Storage de Uploads com Validação por Magic Bytes e Volume Noexec (Victor Guimarães)
* **Problema:** R06 (Upload malicioso / Web Shell e Path Traversal).
* **Decisão:** Inspecionar a assinatura binária real dos arquivos no backend (magic bytes para JPEG, PNG, etc.), aplicar `path.basename` para sanear o nome de destino e isolar o diretório `public/uploads` em volume montado sem atributos de execução.
* **Componente Afetado:** Middleware Multer e rotas de cadastro de produtos.
* **Resultado Esperado:** Arquivos maliciosos camuflados são rejeitados de imediato; nenhum arquivo gravado pode ser executado diretamente pelo servidor web.

#### D04 — Fortalecimento do OTP e Proteção Anti-Força-Bruta (Vinicio Silva)
* **Problema:** R01 (Bypass de segundo fator e Account Takeover por força bruta em OTP fraco).
* **Decisão:** Substituir `Math.random()` por `crypto.randomInt(100000, 1000000)` (CSPRNG cobrindo 100000 a 999999), reduzir a expiração estrita de 10 para 5 minutos e aplicar rate limiting em memória bloqueando o acesso por 15 minutos após 3 falhas consecutivas.
* **Componente Afetado:** Rota de autenticação `/verify-otp` e gerador de tokens PwnMail.
* **Resultado Esperado:** Tokens tornam-se criptograficamente imprevisíveis ($10^{-6}$ por tentativa) e o limite máximo de 3 tentativas com lockout de 15 minutos inviabiliza ataques de força bruta online.

#### D05 — Gestão Criptográfica de Chaves de Sessão e Hardening de Cookies (Vinicio Silva)
* **Problema:** R02 (Forja de sessão administrativa offline por vazamento de chave estática fraca).
* **Decisão:** Remover qualquer valor de fallback como `SESSION_SECRET=weak-secret-123` do código-fonte; exigir chave criptográfica de 256 bits gerada via CSPRNG e carregada via `.env`/segredos de container; configurar cookies com `httpOnly: true`, `sameSite: 'strict'` e `secure: process.env.NODE_ENV === 'production'`.
* **Componente Afetado:** Inicialização do Express Session em `server.js` / `src/app.js`.
* **Resultado Esperado:** Impossibilidade de forjar assinaturas de cookies de sessão offline; proteção contra roubo de tokens de sessão via JavaScript malicioso (XSS).

#### D06 — Middleware RBAC Centralizado com Negação por Padrão (Vinicio Silva)
* **Problema:** R19 (Acesso indevido a painéis e endpoints administrativos por falha de autorização).
* **Decisão:** Implementar um middleware reutilizável `requireRole('admin')` associado ao roteador Express de `/admin`, interceptando hierarquicamente todas as rotas filhas antes de acionar qualquer controlador, adotando a postura *deny-by-default*.
* **Componente Afetado:** Módulo de rotas administrativas (`routes/admin.js`).
* **Resultado Esperado:** Usuários não autenticados ou desprovidos de privilégios explícitos de administrador são sumariamente bloqueados com HTTP 403, sem execução de qualquer rotina destrutiva.

---

#### D07 — Operações da Carteira com Controle de Concorrência e Idempotência (Alessandro Ferreira Antônio)
* **Problema:** R05 (Race Condition / TOCTOU na manipulação do saldo da carteira digital).
* **Decisão:** concentrar as operações de crédito e débito em uma camada transacional, utilizando transações ACID, mecanismo de bloqueio adequado no registro da carteira e tokens de idempotência.
* **Componente Afetado:** serviço de carteira e persistência MySQL.
* **Resultado Esperado:** operações concorrentes não deverão produzir saldo incorreto e uma mesma operação idempotente deverá produzir apenas um efeito financeiro.

#### D08 — Auditoria Centralizada e Íntegra (Alessandro Ferreira Antônio)
* **Problema:** R08 (impossibilidade de investigar fraudes ou responsabilizar autores de transações críticas).
* **Decisão:** centralizar o registro de operações críticas em mecanismo de auditoria estruturado, append-only e protegido contra alterações pelas funcionalidades normais da aplicação.
* **Componente Afetado:** camada de serviços e armazenamento de Audit Log.
* **Resultado Esperado:** cada operação crítica deverá produzir evidência suficiente para reconstrução do evento.

#### D09 — Autorização Server-Side de Faturas (Alessandro Ferreira Antônio)
* **Problema:** R11 (IDOR em faturas e dados pessoais).
* **Decisão:** validar no backend a identidade do usuário autenticado e sua autorização sobre a fatura antes de consultar ou retornar o recurso.
* **Componente Afetado:** serviço de faturas e camada de autorização.
* **Resultado Esperado:** a manipulação do identificador da fatura deverá resultar em acesso negado quando o recurso não pertencer ao usuário solicitante.

---

## Encaminhamento para a Etapa 4

Os nove requisitos de segurança (**RS01 a RS09**) e as nove decisões arquiteturais (**D01 a D09**) estabelecem a especificação técnica formal para a **Etapa 4 (Código Seguro e Testes de Segurança)**.

Nas fases seguintes, o grupo implementará os trechos de código e configurações correspondentes, submetendo o sistema a testes estáticos (SAST) e dinâmicos (DAST) para comprovar a redução efetiva dos riscos e validar as estimativas de risco residual formuladas na Etapa 2.
