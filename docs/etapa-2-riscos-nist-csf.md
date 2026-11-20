# Etapa 2 — Análise, Priorização e Tratamento de Riscos com o NIST CSF 2.0

**Programa:** Pós-Graduação em Ciência da Computação (PPGCO) — FACOM / Universidade Federal de Uberlândia (UFU)  
**Disciplina:** PGC308F — Engenharia de Software Seguro (2026)  
**Sistema Analisado:** PwnShop (E-Commerce Multi-Vendor Marketplace)  
**Repositório Oficial:** [https://github.com/vinicio-silva/pwnshop-mestrado.git](https://github.com/vinicio-silva/pwnshop-mestrado.git)  

---

## 👥 Integrantes do Grupo

* **Vinicio Bernardes Silva** (Engenharia de Software / DevSecOps & Infraestrutura)
* **Victor Guimarães Silva** (Engenharia de Software / Segurança de Aplicações - AppSec)
* **Alessandro Ferreira Antônio** (Engenharia de Software / Governança, Finanças & AI Security)

---

## 10. Contexto e Continuidade do Projeto

O presente documento constitui a entrega formal da **Etapa 2** da disciplina, dando continuidade direta à modelagem de ameaças e especificação de casos de abuso desenvolvida na [Etapa 1 (docs/etapa-1-ameacas-stride.md)](etapa-1-ameacas-stride.md).

O objetivo desta etapa é transformar as 20 ameaças STRIDE (**T01 a T20**) e os 10 Casos de Abuso (**CA01 a CA10**) em **eventos de risco mensuráveis, comparáveis e priorizáveis**. A partir dessa quantificação, estabelece-se um plano de tratamento estratégico e técnico estruturado sob as funções do **NIST Cybersecurity Framework (CSF) 2.0**, acompanhado da definição de responsáveis, métricas de verificação e estimativa fundamentada do risco residual.

Conforme as diretrizes acadêmicas e de engenharia:
1. Mantém-se a rastreabilidade estrita com o sistema, ativos, arquitetura e fluxos de dados mapeados na Etapa 1.
2. Nenhum controle ou salvaguarda é considerado implementado nesta etapa; todos os cálculos residuais são projeções que demandarão comprovação empírica nas etapas subsequentes (SAST, DAST, Hardening e DevSecOps).
3. Adota-se uma estratégia de governança híbrida e abrangente: **Reduzir** para vulnerabilidades internas de código e arquitetura (SSTI, SQLi, XSS, RBAC); **Evitar** para dependências externas inseguras (descontinuando e banindo a utilização operacional do gateway vulnerável VulnBank); **Compartilhar** para a recarga financeira da carteira, transferindo a captura de cartões e a liquidação bancária para processadores de pagamento homologados e certificados (PCI-DSS); e **Reduzir com Guardrails** para mitigar riscos de abuso na API de IA (Groq Cloud).

---

## 11. Rastreabilidade com os Ativos da Etapa 1

Os riscos avaliados impactam diretamente os ativos críticos identificados no inventário da organização:

| ID Ativo | Categoria | Ativo | Relevância para a Gestão de Riscos |
| :--- | :--- | :--- | :--- |
| **AT01** | Dados / Financeiro | Saldos da Carteira e Transações | Alvo de ataques de manipulação de concorrência e fraude contábil. |
| **AT02** | Dados / PII | Dados Pessoais dos Clientes (LGPD) | Sujeito a vazamento via IDOR, SQLi e SSRF, acarretando penalidades legais. |
| **AT03** | Credenciais | Senhas, Hashes e Segredos de Sessão | Vetor para sequestro de contas de compradores, lojistas e administradores. |
| **AT04** | Integridade / Negócio | Catálogo, Comissões e Cupons | Exposição a adulteração de regras comerciais e injeção de código malicioso. |
| **AT05** | Auditoria | Trilhas de Auditoria (Audit Log) | Risco de repúdio e incapacidade de reconstituição forense de incidentes. |
| **AT06** | Infraestrutura | Container Docker / Processo Node.js | Risco de RCE, negação de serviço e evasão de container com acesso root. |
| **AT07** | Serviços Externos | Tokens de API (Groq LLM e VulnBank) | Risco de custos indevidos, exaustão de quota e comprometimento de canais externos. |

---

## 12. Critérios de Avaliação de Risco

### 12.1 Critérios de Probabilidade
A probabilidade reflete a facilidade técnica de exploração, a frequência esperada de tentativas e os pré-requisitos necessários para que a ameaça se concretize no contexto operacional do PwnShop.

| Valor | Classificação | Critério Aplicado ao PwnShop |
| :---: | :--- | :--- |
| **1** | **Baixa** | O evento depende de condições incomuns, acesso local privilegiado, encadeamento de falhas improváveis ou esforço técnico extraordinário (ex: fuga de container sem privilégios adicionais). |
| **2** | **Média-baixa** | O evento é viável, mas depende de circunstâncias pontuais, temporização estrita ou parâmetros restritos a perfis com baixa tração (ex: exploração de Prototype Pollution sem cadeia imediata de RCE). |
| **3** | **Média-alta** | O evento é plausível no tráfego normal de comércio eletrônico, emprega ferramentas automatizadas acessíveis (Burp Suite, scripts Python) e explora falhas comuns da web. |
| **4** | **Alta** | O evento pode ser explorado trivialmente via navegador ou requisições HTTP básicas, sem necessidade de ferramentas especializadas, ou ocorre de maneira previsível devido à ausência de controles fundamentais (ex: SQLi direto em barra de busca, OTP fraco sem limite de tentativas). |

### 12.2 Critérios de Impacto
O impacto dimensiona as perdas tangíveis e intangíveis geradas caso a vulnerabilidade seja explorada com sucesso.

| Valor | Classificação | Critério Aplicado ao PwnShop |
| :---: | :--- | :--- |
| **1** | **Baixo** | Inconveniência superficial; erro cosmético de interface; impacto nulo ou negligenciável nas operações comerciais e sem exposição de dados sensíveis. |
| **2** | **Moderado** | Interrupção temporária de funcionalidade não essencial; alteração de dados estéticos de loja; consumo moderado de créditos de API de terceiros com recuperação rápida. |
| **3** | **Alto** | Vazamento parcial de dados pessoais (PII) sob regulação LGPD; adulteração de pedidos de clientes individuais; bypass de autenticação de usuários comuns; negação de serviço parcial. |
| **4** | **Muito Alto** | Comprometimento total da confidencialidade, integridade ou disponibilidade; Execução Remota de Código (RCE) no servidor; esvaziamento de carteiras financeiras; vazamento massivo do banco de dados; comprometimento total da conta de administrador. |

### 12.3 Fórmula de Cálculo e Escala de Classificação

Conforme a metodologia de risco adotada:

$$\text{Pontuação de Risco} = \text{Probabilidade} \times \text{Impacto}$$

Os valores resultantes variam de **1 a 16**, sendo categorizados nas seguintes faixas:

| Intervalo de Pontuação | Nível de Risco | Ação Recomendada pela Governança |
| :---: | :---: | :--- |
| **1 a 3** | **Baixo** | Monitoramento periódico; tratamento em melhorias de rotina ou aceitação justificada. |
| **4 a 7** | **Médio** | Tratamento planejado no ciclo regular de desenvolvimento; controles compensatórios. |
| **8 a 11** | **Alto** | Tratamento prioritário; inclusão obrigatória nas próximas sprints de segurança. |
| **12 a 16** | **Crítico** | Ação emergencial; risco inaceitável que demanda bloqueio imediato e controles em múltiplas camadas. |

#### Matriz Gráfica de Calor (4x4)

| Probabilidade \ Impacto | 1 (Baixo) | 2 (Moderado) | 3 (Alto) | 4 (Muito Alto) |
| :---: | :---: | :---: | :---: | :---: |
| **4 (Alta)** | 4 (Médio) | 8 (Alto) | 12 (Crítico) | 16 (Crítico) |
| **3 (Média-alta)** | 3 (Baixo) | 6 (Médio) | 9 (Alto) | 12 (Crítico) |
| **2 (Média-baixa)**| 2 (Baixo) | 4 (Médio) | 6 (Médio) | 8 (Alto) |
| **1 (Baixa)** | 1 (Baixo) | 2 (Baixo) | 3 (Baixo) | 4 (Médio) |

---

## 13. Registro e Avaliação dos Riscos (R01 a R20)

> **Nota de Rastreabilidade e Evolução (Etapa 1 → Etapa 2):** Em conformidade com a continuidade metodológica do trabalho, cada evento de risco (`R01–R20`) referencia explicitamente os identificadores reais da modelagem STRIDE (`T01–T20`) e dos Casos de Abuso (`CA01–CA10`) da Etapa 1. Seis riscos representam refinamentos técnicos incorporados na Etapa 2 após inspeção detalhada do comportamento da aplicação (`R05`: concorrência na carteira desdobrada de `T19`; `R12`: stack traces desdobrada de `T09`; `R15`: ReDoS em P2; `R16`: DoS por payload/taxa; `R19`: enforcement de RBAC em `/admin` desdobrado de `T18`; `R20`: execução como `root` no container desdobrada de `T03` sobre o ativo `AT06`). As ameaças `T06` (HPP em cupons) e `T07` (CSV Injection) permanecem catalogadas na Etapa 1 como ameaças de integridade tratáveis por validação e sanitização de entrada, fora do conjunto dos 20 riscos priorizados nesta iteração.

A tabela abaixo consolida os 20 eventos de risco derivados da modelagem STRIDE da Etapa 1:

| ID | Origem STRIDE | Evento de Risco | Vulnerabilidade / Condição no PwnShop | P | I | Pontuação | Nível |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **R01** | T15 / CA08 (DoS / Spoofing) | Bypass do 2FA e sequestro de contas legítimas via força bruta em OTP | Código OTP de 6 dígitos gerado com `Math.random()` (PRNG não criptográfico), validade excessiva (10 min) e ausência total de rate limit ou bloqueio por tentativas (lockout) | 4 | 4 | **16** | **Crítico** |
| **R02** | T02, T09 / CA06 (Spoofing / Info Disclosure) | Forja de cookies de sessão administrativa (Account Takeover sem credenciais) | Segredo de assinatura estático e fraco (`weak-secret-123`) versionado no código-fonte | 3 | 4 | **12** | **Crítico** |
| **R03** | T14 / CA09 (Info Disclosure / Tampering) | Impersonação do assistente e extração de instruções internas do sistema (Prompt Injection) | Falta de delimitação estrita de contexto e ausência de sanitização na entrada do usuário para o Groq LLM | 3 | 2 | **6** | **Médio** |
| **R04** | T20 (Elevation of Privilege / Tampering) | Modificação indevida de permissões e comportamento global da aplicação via Prototype Pollution | Função utilitária de merge recursivo sem sanitização de propriedades reservadas (`__proto__`, `constructor`) | 2 | 4 | **8** | **Alto** |
| **R05** | T19 / CA10 + Refinamento Etapa 2 (Tampering / EoP) | Manipulação e multiplicação indevida de saldo de carteira digital (Race Condition / TOCTOU) | Operações de débito e crédito sem isolamento transacional (`SELECT FOR UPDATE`) e sem idempotência | 3 | 4 | **12** | **Crítico** |
| **R06** | T05, T12 / CA07 (Tampering / Info Disclosure) | Sobrescrita de arquivos do sistema ou upload de Web Shell executável | Validação de extensão de arquivo puramente cosmética no cliente e concatenação insegura no disco | 3 | 4 | **12** | **Crítico** |
| **R07** | T01, T04 / CA02, CA03 (Spoofing / Tampering) | Extração irrestrita da base de dados e bypass de regras de negócio via SQL Injection | Interpolação direta de parâmetros de busca e filtros em queries SQL sem prepared statements | 4 | 4 | **16** | **Crítico** |
| **R08** | T08, T10 (Repudiation / Info Disclosure) | Impossibilidade de investigar fraudes ou responsabilizar autores de transações críticas | Inexistência de trilha de auditoria estruturada, imutável e centralizada para eventos sensíveis | 4 | 3 | **12** | **Crítico** |
| **R09** | T08, T17 (Repudiation / DoS) | Negação de compra realizada ou exclusão maliciosa de histórico de pedidos e avaliações | Deleção física direta no banco sem retenção de histórico (`soft delete`) ou recibo digital com hash | 3 | 2 | **6** | **Médio** |
| **R10** | T03 / CA04 (Tampering / EoP) | Execução Remota de Código (RCE) no servidor via Server-Side Template Injection (SSTI) | Compilação e renderização dinâmica de código EJS fornecido diretamente por vendedores na vitrine da loja | 4 | 4 | **16** | **Crítico** |
| **R11** | T11, T12 / CA05 (Info Disclosure) | Vazamento massivo de faturas comerciais e dados pessoais (PII) de clientes via IDOR | Endpoint `/invoice/:id` e rotas de pedido acessíveis por qualquer usuário autenticado baseado apenas em chave primária sequencial | 4 | 3 | **12** | **Crítico** |
| **R12** | T09 + Refinamento Etapa 2 (Info Disclosure) | Revelação de credenciais e topologia de código em stack traces de erros não tratados | Configuração de ambiente sem desativação de mensagens detalhadas de debug em respostas de erro HTTP | 3 | 3 | **9** | **Alto** |
| **R13** | T05 / CA07, CA09 (Tampering / Info Disclosure) | Roubo de credenciais de sessão e defacement persistente via Stored XSS | Armazenamento e renderização de avaliações e comentários sem sanitização de tags HTML | 3 | 3 | **9** | **Alto** |
| **R14** | T13 (Info Disclosure) | Varredura de serviços da rede interna ou metadados de nuvem via SSRF | Mecanismo de importação/rastreamento que aceita URLs arbitrárias sem lista de permissões ou bloqueio de loopback | 3 | 3 | **9** | **Alto** |
| **R15** | Refinamento Etapa 2 — P2 (Denial of Service) | Travamento do Event Loop e congelamento do servidor web via ReDoS | Expressões regulares vulneráveis com backtracking catastrófico em validadores de entrada de texto | 3 | 2 | **6** | **Médio** |
| **R16** | Refinamento Etapa 2 — P1–P4 (Denial of Service) | Indisponibilidade do serviço por exaustão de conexões ou envio de payloads massivos | Ausência de limites de tamanho no `body-parser` e falta de limitação global de requisições por IP | 3 | 3 | **9** | **Alto** |
| **R17** | T16 (Denial of Service) | Esgotamento de créditos ou bloqueio da conta da API Groq Cloud por requisições abusivas | Inexistência de limitação de tokens consumidos e ausência de rate limiting no endpoint do assistente de IA | 4 | 2 | **8** | **Alto** |
| **R18** | T18 / CA01 (Elevation of Privilege) | Promoção não autorizada para o perfil Administrador via Mass Assignment no perfil | Mapeamento direto de todo o corpo da requisição (`req.body`) sobre o registro do usuário no banco | 3 | 4 | **12** | **Crítico** |
| **R19** | T18 + Refinamento Etapa 2 (Elevation of Privilege) | Acesso direto a rotas e ações administrativas por usuários não autorizados | Falha no encadeamento de middlewares de controle de acesso baseado em papéis (RBAC) nas rotas `/admin` | 3 | 4 | **12** | **Crítico** |
| **R20** | T03 + Refinamento Etapa 2 — AT06 (Elevation of Privilege) | Escalação para o sistema operacional hospedeiro e comprometimento do host Docker | Execução do serviço Node.js com privilégios de superusuário (`root`) dentro do container sem restrições de kernel | 2 | 4 | **8** | **Alto** |

---

## 14. Justificativa Detalhada das Avaliações

A seguir, apresenta-se a fundamentação técnica e situacional de cada avaliação:

### R01 — Bypass de 2FA via Força Bruta em OTP (Crítico: P=4, I=4, Pontos=16)
* **Por que Probabilidade 4:** Embora o código OTP do PwnMail utilize 6 dígitos, a função `generateResetToken()` emprega `Math.random()` (gerador pseudoaleatório linear não criptográfico, passível de predição estatística), associada a uma janela longa de validade (10 minutos) e à ausência total de rate limit ou bloqueio (*lockout*) em `/verify-otp`, permitindo scripts concorrentes de força bruta contra o segundo fator.
* **Por que Impacto 4:** O 2FA é a última barreira que protege contas privilegiadas e de clientes. O bypass permite sequestro total de contas (*Account Takeover*), viabilizando fraudes e acesso a dados confidenciais.
* **Afetados:** Todos os usuários cadastrados (Compradores, Vendedores e Administradores) e o ativo AT03.

### R02 — Forja de Sessão Administrativa por Chave Secreta Fraca (Crítico: P=3, I=4, Pontos=12)
* **Por que Probabilidade 3:** A string `weak-secret-123` é um segredo de dicionário comum que pode ser descoberto por ferramentas de quebra offline de tokens JWT/Cookie ou inspecionando o repositório.
* **Por que Impacto 4:** Permite que qualquer atacante forje um cookie com o perfil `admin` sem precisar conhecer as credenciais do administrador legítimo, assumindo governança total da plataforma.
* **Afetados:** Integridade de todo o sistema e ativos AT03, AT05 e AT06.

### R03 — Impersonação de Assistente e Jailbreak de LLM (Médio: P=3, I=2, Pontos=6)
* **Por que Probabilidade 3:** Técnicas de injeção de prompt (*Jailbreak*) são amplamente documentadas e podem ser executadas diretamente na caixa de chat da loja.
* **Por que Impacto 2:** O assistente tem acesso restrito a perguntas sobre o catálogo; não executa transações bancárias diretas nem altera o banco. As perdas limitam-se à reputação da marca e respostas desinformativas.
* **Afetados:** Reputação da plataforma e ativo AT07.

### R04 — Poluição de Protótipo JavaScript (Alto: P=2, I=4, Pontos=8)
* **Por que Probabilidade 2:** Exige que o atacante descubra um ponto de entrada que invoque a função `merge` vulnerável com propriedades especiais (`__proto__`), requerendo conhecimento da estrutura interna de código.
* **Por que Impacto 4:** Uma vez poluído o protótipo global do Node.js, o atacante pode injetar propriedades como `isAdmin: true` em todos os objetos subsequentes da aplicação ou causar negação de serviço geral.
* **Afetados:** Integridade do processo Node.js e ativos AT04 e AT06.

### R05 — Manipulação de Saldo via Race Condition na Carteira (Crítico: P=3, I=4, Pontos=12)
* **Por que Probabilidade 3:** O uso de ferramentas como o *Turbo Intruder* do Burp Suite permite disparar dezenas de requisições simultâneas em uma janela de milissegundos durante o recarregamento ou pagamento.
* **Por que Impacto 4:** Causa prejuízo financeiro irreversível à plataforma por criação de moeda virtual do nada (*infinite money glitch*) e insolvência contábil.
* **Afetados:** Finanças da organização e ativos AT01 e AT05.

### R06 — Upload de Web Shell e Path Traversal (Crítico: P=3, I=4, Pontos=12)
* **Por que Probabilidade 3:** O formulário de cadastro de produtos aceita uploads de arquivos e sua validação não verifica a assinatura mágica dos bytes (*magic numbers*), permitindo renomear scripts maliciosos.
* **Por que Impacto 4:** O atacante pode gravar arquivos executáveis dentro de diretórios públicos ou sobrescrever arquivos de configuração do Node.js, conquistando controle do sistema.
* **Afetados:** Integridade dos servidores de arquivo e ativo AT06.

### R07 — SQL Injection no Catálogo e Checkout (Crítico: P=4, I=4, Pontos=16)
* **Por que Probabilidade 4:** Parâmetros de pesquisa via query string (`?q=`) são interpolados diretamente nas instruções SQL sem parametrização, permitindo exploração trivial via navegador.
* **Por que Impacto 4:** Permite leitura total da tabela de usuários, hashes de senhas, despejo completo da base de dados e eventual escrita de arquivos se as permissões do banco permitirem.
* **Afetados:** Confidencialidade e integridade da base MySQL e ativos AT01, AT02, AT03 e AT04.

### R08 — Ausência de Trilhas de Auditoria em Eventos Críticos (Crítico: P=4, I=3, Pontos=12)
* **Por que Probabilidade 4:** Como o sistema atualmente não possui um módulo formal de logs auditáveis, a condição de falta de rastreio ocorre em 100% das transações normais e fraudulentas.
* **Por que Impacto 3:** Impossibilita perícia forense após fraudes financeiras, impede identificação do ponto de entrada do invasor e compromete o cumprimento de requisitos legais (LGPD e Marco Civil).
* **Afetados:** Governança corporativa, conformidade legal e ativo AT05.

### R09 — Repúdio de Transações por Deleção Destrutiva (Médio: P=3, I=2, Pontos=6)
* **Por que Probabilidade 3:** A exclusão física de registros de compras e comentários pelo usuário é permitida diretamente pelo fluxo normal da aplicação.
* **Por que Impacto 2:** Afeta a confiabilidade das métricas de vendas e disputas de compradores, mas não compromete a infraestrutura ou o saldo global.
* **Afetados:** Lojistas, suporte ao cliente e ativo AT04.

### R10 — RCE via SSTI em Customização de Vitrine (Crítico: P=4, I=4, Pontos=16)
* **Por que Probabilidade 4:** Lojistas podem customizar o HTML da vitrine, e a aplicação passa o código diretamente para o motor de templates EJS sem sanitização nem sandbox restritiva.
* **Por que Impacto 4:** Permite ao atacante invocar `require('child_process').execSync()` diretamente dentro da engine de renderização, executando qualquer comando do sistema operacional como dono do processo.
* **Afetados:** Toda a infraestrutura do PwnShop e ativos AT01 a AT07.

### R11 — Exposição de PII e Invoices via IDOR (Crítico: P=4, I=3, Pontos=12)
* **Por que Probabilidade 4:** O endpoint `/invoice/:id` utiliza números inteiros sequenciais (1, 2, 3...) e não valida se o solicitante é o comprador ou o vendedor titular do pedido.
* **Por que Impacto 3:** Exposição em massa de endereços residenciais, telefones, valores pagos e históricos de compra de todos os clientes da loja, gerando passivo de multas regulatórias severas perante a ANPD.
* **Afetados:** Privacidade de todos os clientes e ativo AT02.

### R12 — Vazamento de Informações Sensíveis em Stack Traces (Alto: P=3, I=3, Pontos=9)
* **Por que Probabilidade 3:** Falhas de validação de rota devolvem o erro interno do Express diretamente ao cliente no corpo da resposta HTTP.
* **Por que Impacto 3:** Expõe caminhos internos de arquivos no servidor, nomes de tabelas, versões de bibliotecas e linhas exatas de código, fornecendo munição precisa para ataques mirados.
* **Afetados:** Confidencialidade da arquitetura de software e ativo AT06.

### R13 — Roubo de Sessões via Stored XSS em Avaliações (Alto: P=3, I=3, Pontos=9)
* **Por que Probabilidade 3:** Qualquer usuário comprador pode postar avaliações de produtos contendo payloads JavaScript sem filtragem de tags perigosas.
* **Por que Impacto 3:** Toda vez que outros clientes ou o administrador visualizarem a página do produto, o script malicioso executa no contexto do navegador deles, permitindo roubo de cookies ou redirecionamento fraudulento.
* **Afetados:** Sessões de clientes, administradores e ativo AT03.

### R14 — Varredura e Exfiltração via SSRF (Alto: P=3, I=3, Pontos=9)
* **Por que Probabilidade 3:** O módulo de rastreamento de pacotes ou busca de imagens remotas recebe uma URL do cliente e o backend dispara uma requisição HTTP sem validação de endereço.
* **Por que Impacto 3:** Permite alcançar serviços internos da rede privada (como portas administrativas do banco ou metadados de nuvem 169.254.169.254) inacessíveis pela Internet pública.
* **Afetados:** Isolamento de rede interna e ativos AT06 e AT07.

### R15 — Travamento de Servidor via ReDoS (Médio: P=3, I=2, Pontos=6)
* **Por que Probabilidade 3:** Envio de cadeias de caracteres longas e ambíguas contra campos de busca ou validação que utilizam expressões regulares complexas.
* **Por que Impacto 2:** Como o Node.js possui arquitetura de Event Loop de thread única, o travamento do cálculo da regex bloqueia o atendimento a todos os demais usuários, embora o processo possa se recuperar após timeout.
* **Afetados:** Disponibilidade temporária da loja e ativo AT06.

### R16 — Esgotamento de Recursos por Payloads Massivos (Alto: P=3, I=3, Pontos=9)
* **Por que Probabilidade 3:** Qualquer atacante pode disparar requisições HTTP POST com payloads JSON de centenas de megabytes repetidamente.
* **Por que Impacto 3:** Esgota a memória RAM do container Node.js, provocando encerramento forçado do processo (*Out of Memory - OOM*) e indisponibilidade prolongada.
* **Afetados:** Disponibilidade global e ativo AT06.

### R17 — DoS Financeiro e Exaustão de Quota do LLM (Alto: P=4, I=2, Pontos=8)
* **Por que Probabilidade 4:** O endpoint do chatbot não exige autenticação obrigatória e não restringe o número de requisições por segundo.
* **Por que Impacto 2:** Esgota os créditos da conta Groq Cloud rapidamente, desabilitando o assistente para clientes legítimos e gerando custos extras inesperados.
* **Afetados:** Continuidade do serviço de inteligência artificial e ativo AT07.

### R18 — Elevação de Privilégios via Mass Assignment (Crítico: P=3, I=4, Pontos=12)
* **Por que Probabilidade 3:** Basta que o atacante adicione o campo `"role": "admin"` no corpo JSON ao salvar seus dados no endpoint `/profile`.
* **Por que Impacto 4:** Concede privilégios irrestritos de administrador do marketplace a qualquer conta comum recém-criada, quebrando todo o modelo de segurança.
* **Afetados:** Controle de acesso da plataforma e ativos AT01 a AT06.

### R19 — Quebra de Autorização em Endpoints Administrativos (Crítico: P=3, I=4, Pontos=12)
* **Por que Probabilidade 3:** Navegação direta para URLs como `/admin/delete-user` sem validação rigorosa de sessão no middleware da rota.
* **Por que Impacto 4:** Permite que atacantes executem rotinas administrativas destrutivas, exclusão de usuários e manipulação de pedidos sem passar por telas de login.
* **Afetados:** Governança administrativa e ativos AT01 a AT05.

### R20 — Escalação de Privilégios no Host via Container Root (Alto: P=2, I=4, Pontos=8)
* **Por que Probabilidade 2:** Depende da exploração prévia de um RCE dentro do container combinada com vulnerabilidade do kernel Linux hospedeiro ou montagem insegura do docker socket.
* **Por que Impacto 4:** Se o invasor quebrar o isolamento do container operando como root, ele assume controle do servidor hospedeiro físico ou virtual subjacente.
* **Afetados:** Infraestrutura do servidor host e ativo AT06.

---

## 15. Priorização dos Riscos

Seguindo a filosofia **Exploit Severity First** definida pelo grupo, os riscos foram ordenados priorizando aqueles que conferem controle direto do servidor (*Remote Code Execution*) e comprometimento massivo dos dados (*SQL Injection*), seguidos por quebras de autenticação e perdas financeiras irreversíveis:

| Ordem | ID | Risco | Pontuação | Nível | Justificativa da Posição na Fila de Tratamento |
| :---: | :--- | :--- | :---: | :---: | :--- |
| **1º** | **R10** | RCE via SSTI em Vitrines | 16 | **Crítico** | Permite execução de comandos no sistema operacional hospedeiro com acesso irrestrito ao container. |
| **2º** | **R07** | SQL Injection no Catálogo | 16 | **Crítico** | Permite despejo de credenciais, dados pessoais e manipulação de qualquer tabela do banco MySQL. |
| **3º** | **R01** | Bypass de 2FA via Força Bruta | 16 | **Crítico** | Falha de autenticação trivial de explorar que viabiliza o sequestro de qualquer conta de usuário ou admin. |
| **4º** | **R05** | Race Condition na Carteira Digital | 12 | **Crítico** | Provoca dano financeiro direto e fraude contábil com multiplicação indevida de saldo da plataforma. |
| **5º** | **R06** | Upload Malicioso e Web Shell | 12 | **Crítico** | Vetor alternativo de escrita arbitrária em disco que pode resultar em execução remota persistente. |
| **6º** | **R18** | Mass Assignment para Perfil Admin | 12 | **Crítico** | Concede direitos administrativos completos a usuários maliciosos com uma única requisição HTTP alterada. |
| **7º** | **R19** | Falha de RBAC em Rotas Admin | 12 | **Crítico** | Permite a invasores não autorizados acionar rotinas destrutivas sem autenticação de administrador. |
| **8º** | **R02** | Segredo Fraco de Sessão | 12 | **Crítico** | Permite forja de identidade administrativa offline sem tocar no banco de dados da aplicação. |
| **9º** | **R11** | IDOR em Faturas e Dados Pessoais | 12 | **Crítico** | Exposição massiva de dados privados de clientes (PII) gerando severas penalidades legais (LGPD). |
| **10º**| **R08** | Falta de Trilhas de Auditoria | 12 | **Crítico** | Ausência de logs impede a detecção tempestiva de invasões e a responsabilização legal/forense. |
| **11º**| **R13** | Stored XSS em Avaliações | 9 | **Alto** | Vetor de sequestro de sessões ativas no navegador dos usuários e clientes legítimos. |
| **12º**| **R14** | SSRF em Módulos de Rede | 9 | **Alto** | Permite pivotar o ataque para a rede interna e acessar serviços privados e metadados de nuvem. |
| **13º**| **R16** | Negação de Serviço por Body Massivo | 9 | **Alto** | Esgota recursos de hardware (memória RAM/CPU) derrubando o marketplace para todos os compradores. |
| **14º**| **R12** | Vazamento em Stack Traces de Erro | 9 | **Alto** | Revela dados estruturais internos facilitando o sucesso de outros ataques direcionados. |
| **15º**| **R04** | Poluição de Protótipo JavaScript | 8 | **Alto** | Altera o comportamento do runtime do Node.js, podendo abrir brechas de autenticação transversais. |
| **16º**| **R20** | Escalação para o Host via Root | 8 | **Alto** | Risco de evasão de container em caso de RCE bem-sucedido. |
| **17º**| **R17** | Esgotamento de Cotas de IA (LLM DoS) | 8 | **Alto** | Causa custos operacionais imprevistos e indisponibilidade do assistente de catálogo. |
| **18º**| **R03** | Injeção de Prompt no Assistente | 6 | **Médio** | Impacto restrito à reputação do chatbot sem afetar o banco transacional. |
| **19º**| **R15** | Travamento do Event Loop via ReDoS | 6 | **Médio** | Degrada o desempenho sob cargas atípicas, mas mitigável com timeouts de requisição. |
| **20º**| **R09** | Repúdio de Compras por Exclusão | 6 | **Médio** | Prejuízo pontual na gestão de disputas de loja sem comprometer a estabilidade do sistema. |

---

## 16. Estratégias de Tratamento dos Riscos

O grupo adotou uma abordagem estratégica híbrida e fundamentada:

1. **Reduzir (Mitigate):** Estratégia predominante adotada para vulnerabilidades internas de código, arquitetura de software e governança interna (19 riscos, incluindo os 2 riscos de IA tratados com guardrails locais). O grupo desenvolverá e aplicará controles técnicos de validação, sanitização, controle de acesso e logging. Adicionalmente, o risco `R05` combina **Reduzir / Evitar / Compartilhar** (controle transacional interno + abandono do VulnBank + gateway PCI-DSS).
2. **Evitar (Avoid):** Estratégia adotada para o gateway externo **VulnBank**. Como o VulnBank é uma aplicação externa intencionalmente vulnerável com falhas severas de segurança e ausência de controles bancários reais, a decisão de governança do PwnShop é **evitar completamente o uso e a integração operacional com esse gateway**. Ao eliminar essa dependência externa insegura, a plataforma extirpa na raiz o risco de contaminação por vulnerabilidades de terceiros na cadeia de suprimentos (*Third-Party Supply Chain Risk*).
3. **Compartilhar / Transferir (Transfer/Share):** Estratégia adotada para a **recarga financeira (depósito de saldo)** da carteira digital interna. Como a injeção de dinheiro real na plataforma exige transações bancárias e processamento de cartões de crédito/Pix, o PwnShop delega essa operação a um gateway de mercado devidamente auditado e homologado com certificação **PCI-DSS Level 1** (e.g., Stripe, Pagar.me, Adyen). Toda a custódia e risco de transação de dados de cartão de crédito ficam a cargo da instituição financeira parceira, comunicando a aprovação do crédito ao PwnShop por meio de Webhooks assinados criptograficamente com HMAC.
4. **Reduzir com Guardrails Locais (AI Security):** Para o assistente de IA integrado à API externa da Groq, adotou-se a redução por meio de filtros de entrada (*input/output sanitization*), pré-prompting defensivo e limites estritos de taxa por sessão.
5. **Aceitar (Accept):** Não há aceitação incondicional ou passiva de riscos nesta etapa. Quaisquer resíduos operacionais aceitos no futuro exigirão assinatura formal do Responsável Técnico de Governança, monitoramento contínuo por telemetria e reavaliação periódica semestral.

---

## 17. Apresentação das Funções do NIST CSF 2.0

O **NIST Cybersecurity Framework (CSF) 2.0** organiza os resultados de segurança em seis funções essenciais e interdependentes:

* **Govern (GV):** Estabelece a governança, políticas corporativas, alinhamento legal e priorização de recursos para gestão de riscos no PwnShop.
* **Identify (ID):** Compreende o ecossistema, catalogando ativos críticos, fluxos de dados, vulnerabilidades de software e dependências de terceiros.
* **Protect (PR):** Constrói salvaguardas preventivas para conter ou mitigar ameaças, como autenticação robusta, criptografia, sanitização de entrada e restrição de privilégios.
* **Detect (DE):** Desenvolve mecanismos para identificar anomalias, violações de integridade e atividades maliciosas em tempo real antes que se propaguem.
* **Respond (RS):** Executa planos de contenção, comunicação e mitigação de impactos assim que um incidente de segurança é confirmado.
* **Recover (RC):** Restaura a integridade operacional, recupera dados a partir de backups e implementa lições aprendidas para evitar reincidências.

---

## 18. Mapeamento dos Riscos para as Funções do NIST CSF 2.0

A matriz abaixo estabelece a correlação objetiva entre cada risco e as funções do NIST CSF 2.0 que fornecem salvaguardas essenciais para o seu ciclo de vida:

| ID | Risco | Govern | Identify | Protect | Detect | Respond | Recover |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **R01** | Bypass de 2FA via Força Bruta | | | X | X | X | |
| **R02** | Forja de Sessão por Chave Fraca | X | X | X | | | |
| **R03** | Injeção de Prompt no Assistente de IA | | | X | X | | |
| **R04** | Poluição de Protótipo JavaScript | | X | X | | | |
| **R05** | Race Condition na Carteira Digital | | | X | X | X | X |
| **R06** | Upload Malicioso e Web Shell | | | X | X | X | X |
| **R07** | SQL Injection no Catálogo | | X | X | X | | X |
| **R08** | Falta de Trilhas de Auditoria | X | | X | X | X | |
| **R09** | Repúdio de Compras por Exclusão | X | | X | | | X |
| **R10** | RCE via SSTI em Vitrines | | X | X | X | X | X |
| **R11** | IDOR em Faturas e Dados Pessoais | X | X | X | X | | |
| **R12** | Vazamento em Stack Traces de Erro | | | X | X | | |
| **R13** | Stored XSS em Avaliações | | | X | X | | |
| **R14** | SSRF em Módulos de Rede | | X | X | X | | |
| **R15** | Travamento do Event Loop via ReDoS | | X | X | X | | |
| **R16** | Negação de Serviço por Body Massivo | | | X | X | | |
| **R17** | Esgotamento de Cotas de IA (LLM DoS) | X | | X | X | | |
| **R18** | Mass Assignment para Perfil Admin | | | X | X | X | |
| **R19** | Falha de RBAC em Rotas Admin | X | | X | X | X | |
| **R20** | Escalação para o Host via Root | X | X | X | | X | X |

---

## 19. Plano de Tratamento de Riscos

O plano a seguir define controles de segurança concretos, observáveis e auditáveis.

A atribuição de papéis adota os padrões de mercado combinados com a designação nominal balanceada entre os três integrantes do grupo, organizando os domínios lógicos de responsabilidade (na implementação atual do repositório, concentrados principalmente no roteador principal `src/app.js`, nas views `src/views/*.ejs` e na infraestrutura `Dockerfile`):

* **Vinicio Bernardes Silva:** DevSecOps, Infraestrutura, Autenticação e Configurações Centrais (`src/app.js` — auth/sessão/middlewares, `Dockerfile` e configurações de ambiente).
* **Victor Guimarães Silva:** AppSec, Proteção de Código, Sanitização de Dados e Blindagem contra Injeções/RCE (módulos lógicos de vitrine, produtos, busca, avaliações, upload e utilitários de merge).
* **Alessandro Ferreira Antônio:** Governança de Dados, Auditoria, Segurança Financeira e IA Generativa (módulos lógicos de carteira, pedidos, faturas, chat IA, serviço de auditoria e política de descontinuação do VulnBank).

| Risco | Estratégia | Controles Propostos (Específicos e Observáveis) | Funções NIST | Responsáveis Designados | Evidências e Formas de Verificação |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R01** | Reduzir | Gerar OTP de 6 dígitos via CSPRNG (`crypto.randomInt`), reduzindo a validade de 10 para 5 minutos e impondo limite de 3 tentativas com lockout temporário de 15 minutos. | PR, DE, RS | **Vinicio Bernardes Silva** (DevSecOps / Auth) | Testes unitários com simulação de força bruta; logs de lockout gerados e verificação de expiração de token. |
| **R02** | Reduzir | Migrar `SESSION_SECRET` para variável de ambiente carregada de cofre de segredos; gerar chave pseudoaleatória de 256 bits com `crypto.randomBytes`; invalidar segredos estáticos no código. | GV, ID, PR | **Vinicio Bernardes Silva** (DevSecOps / Config) | Inspeção de SAST (Gitleaks / Semgrep); verificação de ausência de segredos estáticos no repositório. |
| **R03** | Reduzir | Implementar delimitadores formais de sistema no prompt do LLM; aplicar sanitização contra injeções de prompt conhecidas; instruir a IA a recusar ordens de alteração de persona. | PR, DE | **Alessandro Ferreira Antônio** (AI Security / AppSec) | Bateria de testes com prompts adversariais documentados; verificação de respostas padronizadas da IA. |
| **R04** | Reduzir | Utilizar `Object.create(null)` para objetos de mesclagem; bloquear explicitamente as chaves `__proto__`, `constructor` e `prototype` no utilitário recursivo `merge`. | ID, PR | **Victor Guimarães Silva** (AppSec / Core) | Testes unitários de injeção de propriedades globais no protótipo verificando que não afetam outros objetos. |
| **R05** | Reduzir / Evitar / Compartilhar | **Evitar** o gateway vulnerável VulnBank descontinuando sua integração; **Compartilhar** a captura de recargas com gateway de mercado homologado PCI-DSS via webhooks assinados com HMAC; e **Reduzir** falhas de saldo interno envolvendo operações financeiras em transações ACID no MySQL com `START TRANSACTION`, aplicando `SELECT ... FOR UPDATE` na carteira e validando tokens de idempotência por operação. | PR, DE, RS, RC | **Alessandro Ferreira Antônio** (AppSec / Finanças) | Teste de carga concorrente (*Race Condition test*) com 50 requisições simultâneas sem duplicidade de saldo; validação de assinatura HMAC em webhooks de recarga; confirmação de desativação de chamadas para o VulnBank. |
| **R06** | Reduzir | Validar o tipo MIME real inspecionando números mágicos dos arquivos no backend; sanitizar nomes removendo caminhos relativos (`path.basename`); armazenar uploads em diretório externo sem permissão de execução. | PR, DE, RS, RC | **Victor Guimarães Silva** (AppSec / Storage) | Tentativas de upload de scripts com extensão dupla e inspeção de cabeçalhos de execução no servidor web. |
| **R07** | Reduzir | Substituir todas as concatenações manuais de strings em consultas SQL por Prepared Statements com placeholders parametrizados (`mysql2` com `?`). | ID, PR, DE, RC | **Victor Guimarães Silva** (AppSec / Database) | Varredura estática de código com Semgrep; testes de injeção SQL automatizados via sqlmap sem sucesso. |
| **R08** | Reduzir | Criar tabela e middleware de auditoria imutável registrando timestamp UTC, ID do usuário, IP de origem, ação executada e hash de integridade para todas as operações críticas. | GV, PR, DE, RS | **Alessandro Ferreira Antônio** (Governança / DPO) | Verificação de integridade dos registros de auditoria e testes de não-repúdio em transações financeiras. |
| **R09** | Reduzir | Substituir a exclusão física (`DELETE`) por exclusão lógica (`soft delete` via coluna `deleted_at`); gerar comprovante criptográfico em SHA-256 no momento da conclusão do pedido. | GV, PR, RC | **Alessandro Ferreira Antônio** (Governança / Compliance) | Inspeção da tabela no banco de dados confirmando permanência do registro histórico após ação do usuário. |
| **R10** | Reduzir | Banir compilação dinâmica de código arbitrário pelo EJS nas vitrines; restringir a customização de lojas a variáveis de estilo CSS e parâmetros de paleta previamente validados em JSON Schema. | ID, PR, DE, RS, RC | **Victor Guimarães Silva** (AppSec / Frontend Engine) | Tentativa de submissão de payloads maliciosos de EJS/Node.js com verificação de bloqueio e erro seguro. |
| **R11** | Reduzir | Validar obrigatoriamente se o `userId` da sessão ativa é o legítimo proprietário da fatura solicitada antes de emitir o PDF; substituir IDs sequenciais simples por UUIDs v4 não enumeráveis. | GV, ID, PR, DE | **Alessandro Ferreira Antônio** (AppSec / Privacidade) | Testes funcionais com usuários distintos tentando acessar faturas alheias, obtendo resposta HTTP 403 Forbidden. |
| **R12** | Reduzir | Configurar middleware de tratamento global de exceções ocultando stack traces quando `NODE_ENV=production`; registrar detalhes completos apenas em logs internos de segurança. | PR, DE | **Vinicio Bernardes Silva** (DevSecOps / Server) | Disparo de requisições com dados corrompidos para acionar exceções e conferência do payload retornado (JSON genérico). |
| **R13** | Reduzir | Aplicar codificação contextual HTML em todas as variáveis renderizadas nas views EJS; adotar a biblioteca DOMPurify para sanitizar inputs ricos; configurar cabeçalho CSP estrito. | PR, DE | **Victor Guimarães Silva** (AppSec / Frontend) | Inserção de tags maliciosas `<script>alert(1)</script>` em avaliações e verificação de neutralização no DOM. |
| **R14** | Reduzir | Implementar lista de permissões estrita de domínios permitidos para importação/rastreio; bloquear requisições para IPs privados (RFC 1918), loopback (`127.0.0.1`) e metadados (`169.254.169.254`). | ID, PR, DE | **Victor Guimarães Silva** (AppSec / Network) | Testes automatizados tentando submeter URLs de loopback interno com verificação de rejeição imediata. |
| **R15** | Reduzir | Auditar e reescrever expressões regulares vulneráveis eliminando quantificadores aninhados ambíguos; implementar timeout estrito de execução em validadores de string. | ID, PR, DE | **Vinicio Bernardes Silva** (AppSec / Quality) | Execução de testes de estresse com cadeias maliciosas sem ocorrência de bloqueio do Event Loop do Node.js. |
| **R16** | Reduzir | Configurar limite de tamanho no corpo das requisições (`express.json({ limit: '100kb' })`); aplicar rate limiting global (`express-rate-limit`) com teto de requisições por janela de tempo por IP. | PR, DE | **Vinicio Bernardes Silva** (DevSecOps / Gateway) | Testes com ferramenta de benchmark (ex: `autocannon`) confirmando retorno de código HTTP 429 Too Many Requests. |
| **R17** | Reduzir | Definir limitação de taxa estrita para o endpoint do chatbot; fixar parâmetros máximos de tokens gerados na chamada da API Groq; exigir captcha em caso de uso repetitivo. | GV, PR, DE | **Alessandro Ferreira Antônio** (AI Security / Custos) | Simulação de chamadas massivas ao chatbot com validação de bloqueio no limite definido de tokens/minuto. |
| **R18** | Reduzir | Adotar lista explícita de campos permitidos (*DTO / Whitelisting*) na atualização de perfil; rejeitar e logar qualquer tentativa de enviar parâmetros administrativos como `role` ou `is_admin`. | PR, DE, RS | **Victor Guimarães Silva** (AppSec / Controllers) | Envio de payload JSON contendo `"role": "admin"` via PUT/POST no perfil e confirmação de que o banco não é alterado. |
| **R19** | Reduzir | Padronizar middleware centralizado de autorização RBAC aplicado recursivamente em todas as rotas filhas de `/admin`; adotar princípio do menor privilégio. | GV, PR, DE, RS | **Vinicio Bernardes Silva** (AppSec / Middleware) | Bateria de testes de permissão com perfil `buyer` e `guest` tentando acessar todas as rotas administrativas. |
| **R20** | Reduzir | Modificar o `Dockerfile` para criar e utilizar usuário de sistema desprovido de privilégios (`USER node`); descartar capabilities desnecessárias do kernel (`cap_drop: [ALL]`) no Compose. | GV, ID, PR, RS, RC | **Vinicio Bernardes Silva** (DevSecOps / Containers) | Execução do comando `id` e `whoami` dentro do container ativo, comprovando execução como usuário não-root. |

---

## 20. Ordem Inicial de Implementação dos Controles

Com base no princípio **Exploit Severity First** e na análise de dependências técnicas da aplicação, a implementação dos controles de tratamento foi organizada em quatro ondas sucessivas de desenvolvimento:

```
[Onda 1: Bloqueio de Vetores Críticos de RCE e Injeção]
  ├── R10 (SSTI / RCE em Vitrines)
  ├── R07 (SQL Injection Parametrizado)
  └── R06 (Upload Seguro e Web Shells)
        │
        ▼
[Onda 2: Blindagem de Autenticação, Sessões e Carteira Financeira]
  ├── R01 (Fortalecimento e Rate Limit de OTP/2FA)
  ├── R02 (Segredos Criptográficos de Sessão)
  ├── R18 & R19 (RBAC e Prevenção de Mass Assignment)
  └── R05 (Transações Concorrentes ACID na Carteira)
        │
        ▼
[Onda 3: Proteção de Dados PII, APIs e Salvaguardas de IA]
  ├── R11 (Correção de IDOR em Faturas e PII)
  ├── R13 & R14 (Sanitização XSS e Bloqueio de SSRF)
  ├── R04 (Defesa contra Prototype Pollution)
  └── R03 & R17 (Guardrails e Limites do Chatbot de IA)
        │
        ▼
[Onda 4: Hardening de Infraestrutura, Resiliência a DoS e Auditoria]
  ├── R20 (Container sem Privilégios Root / Non-Root User)
  ├── R15 & R16 (Rate Limiting Global e Defesa contra ReDoS/Payloads)
  ├── R08 & R09 (Módulo de Auditoria Imutável e Soft Deletes)
  └── R12 (Supressão de Stack Traces em Produção)
```

### Justificativa das Ondas:
1. **Onda 1 (Vulnerabilidades de Domínio Total):** Falhas como RCE (SSTI) e SQL Injection anulam qualquer outra salvaguarda, pois permitem que um invasor tome controle do sistema operacional e leia diretamente a base de dados.
2. **Onda 2 (Fronteiras de Identidade e Dinheiro):** Garante a legitimidade do login de usuários, a inviolabilidade das sessões administrativas e a integridade contábil das transações da carteira virtual.
3. **Onda 3 (Privacidade do Usuário e Canais Externos):** Assegura a conformidade legal com a LGPD contra vazamentos de dados pessoais, protege o navegador dos clientes contra XSS e resguarda as integrações de rede e IA.
4. **Onda 4 (Resiliência Operacional e Forense):** Implementa o princípio do menor privilégio no ambiente de execução conteinerizado, previne ataques de negação de serviço e consolida a rastreabilidade imutável para auditoria contínua.

---

## 21. Estimativa do Risco Residual

A tabela a seguir apresenta a projeção técnica do risco residual esperado após a implementação completa e satisfatória dos controles propostos no plano de tratamento.

> **Nota Metodológica de Transparência:** Os valores residuais abaixo constituem **estimativas de projeto**. Conforme preconizado pelo enunciado da disciplina, nenhum risco pode ser considerado mitigado de fato sem a realização de testes empíricos, validação de código e evidências que serão coletadas nas etapas seguintes de SAST, DAST e Hardening.

| Risco | Nível Inicial | Pontos Iniciais | Nível Residual Estimado | Pontos Residuais | Condição Mandatória para Aceitação do Risco Residual |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **R01** (Bypass de 2FA / OTP) | Crítico | 16 | **Baixo** | 2 (P=1, I=2) | O lockout de tentativas deve bloquear 100% dos testes de força bruta sem exceções. |
| **R02** (Forja de Sessão por Chave Fraca) | Crítico | 12 | **Baixo** | 2 (P=1, I=2) | O segredo de 256 bits deve ser gerenciado fora do repositório por variáveis protegidas. |
| **R03** (Injeção de Prompt no LLM) | Médio | 6 | **Baixo** | 2 (P=1, I=2) | Monitoramento semanal de prompts adversariais e testes regulares de jailbreak. |
| **R04** (Poluição de Protótipo JS) | Alto | 8 | **Baixo** | 2 (P=1, I=2) | Validação formal de testes unitários cobrindo chaves especiais na função de merge. |
| **R05** (Race Condition na Carteira) | Crítico | 12 | **Baixo** | 3 (P=1, I=3) | Teste de carga com 50 threads concorrentes comprovando atomicidade do saldo. |
| **R06** (Upload Malicioso / Web Shell) | Crítico | 12 | **Médio** | 4 (P=1, I=4) | Diretório de uploads deve possuir montagem `noexec` e validação estrita de magic bytes. |
| **R07** (SQL Injection no Catálogo) | Crítico | 16 | **Baixo** | 3 (P=1, I=3) | Cobertura de 100% de queries parametrizadas auditadas por ferramentas SAST. |
| **R08** (Falta de Trilhas de Auditoria) | Crítico | 12 | **Baixo** | 2 (P=1, I=2) | Logs armazenados em tabela append-only e sincronizados com monitoramento externo. |
| **R09** (Repúdio de Compras por Exclusão)| Médio | 6 | **Baixo** | 2 (P=1, I=2) | Recibos digitais assinados entregues ao cliente no ato da conclusão do pedido. |
| **R10** (RCE via SSTI em Vitrines) | Crítico | 16 | **Baixo** | 3 (P=1, I=3) | Eliminação total da compilação dinâmica de código fornecido por lojistas. |
| **R11** (IDOR em Faturas e PII) | Crítico | 12 | **Baixo** | 2 (P=1, I=2) | Verificação de autorização em camada de serviço validando posse do token e UUID. |
| **R12** (Vazamento em Stack Traces) | Alto | 9 | **Baixo** | 2 (P=1, I=2) | Inspeção de testes de penetração assegurando mensagens de erro genéricas e sanitizadas. |
| **R13** (Stored XSS em Avaliações) | Alto | 9 | **Baixo** | 2 (P=1, I=2) | Aplicação estrita de codificação no template e política de Content Security Policy (CSP). |
| **R14** (SSRF em Módulos de Rede) | Alto | 9 | **Baixo** | 3 (P=1, I=3) | Firewall local bloqueando conexões do container para faixas de IP de loopback e rede privada. |
| **R15** (Travamento de Event Loop ReDoS) | Médio | 6 | **Baixo** | 2 (P=1, I=2) | Validador de expressões regulares garantindo complexidade linear em todas as entradas. |
| **R16** (DoS por Payloads Massivos) | Alto | 9 | **Baixo** | 3 (P=1, I=3) | Middleware de rate limit e body parser limitando estritamente tamanho de dados recebidos. |
| **R17** (Esgotamento de Cotas de IA) | Alto | 8 | **Baixo** | 2 (P=1, I=2) | Mecanismo de quota diária de tokens com alerta prévio ao atingir 80% do consumo. |
| **R18** (Mass Assignment para Admin) | Crítico | 12 | **Baixo** | 2 (P=1, I=2) | Uso estrito de DTOs descartando propriedades fora do schema permitido de usuário comum. |
| **R19** (Falha de RBAC em Rotas Admin) | Crítico | 12 | **Baixo** | 2 (P=1, I=2) | Testes funcionais automatizados em pipeline de CI validando barreira em rotas `/admin`. |
| **R20** (Escalação para o Host via Root) | Alto | 8 | **Baixo** | 3 (P=1, I=3) | Processo Node.js rodando comprovadamente sob usuário restrito sem permissão sudo. |

---

## 22. Considerações Finais da Etapa 2

A análise desenvolvida nesta Etapa 2 permitiu transformar o panorama teórico de vulnerabilidades do **PwnShop** em um plano de ação tático, estruturado e quantificável.

### Principais Conclusões:
1. **Predominância de Riscos Críticos Estruturais:** Dos 20 riscos registrados, **10 foram classificados como Críticos** e **7 como Altos**. Essa distribuição decorre da natureza do sistema como laboratório de segurança, contendo vulnerabilidades graves de execução de código (SSTI), injeção de dados (SQLi) e quebra de autorização (RBAC/IDOR/Mass Assignment).
2. **Centralidade das Funções Protect e Detect do NIST:** O mapeamento confirmou que, para o contexto de um marketplace online, as funções **Protect (PR)** e **Detect (DE)** são as mais demandadas. Proteger as fronteiras de entrada de dados e detectar anomalias transacionais constituem as duas maiores barreiras contra fraude financeira e vazamento de PII.
3. **Eficácia da Estratégia Híbrida de Tratamento:** A decisão de **Reduzir** os riscos internos através de código defensivo e transações ACID, combinada com a decisão de **Evitar** o uso do gateway vulnerável **VulnBank** (eliminando completamente a exposição a vulnerabilidades externas herdadas de terceiros), garante um modelo operacional sustentável, reduz a superfície de ataque e fortalece a postura de segurança do ecossistema.
4. **Governança Nominal e Trabalho em Equipe:** A partilha equilibrada de responsabilidades entre os três integrantes (**Vinicio, Victor e Alessandro**), agrupada pela similaridade dos arquivos e módulos da aplicação, assegura rastreabilidade técnica clara e cobertura contínua durante todas as etapas do ciclo DevSecOps.
5. **Dificuldades Encontradas:** A principal complexidade metodológica consistiu em calibrar as estimativas de probabilidade e impacto de forma objetiva, evitando generalismos e mantendo a fidelidade estrita às particularidades técnicas do código-fonte e do runtime do Node.js/Express e MySQL.
6. **Limitações da Avaliação:** A matriz de pontuação ($P \times I$) e as estimativas de risco residual baseiam-se em inspeção qualitativa e semi-quantitativa de um ambiente de laboratório executado localmente, sem dados históricos de telemetria de produção, perfis reais de tráfego ou volumetria financeira de usuários reais. Além disso, eventuais dependências transitivas e rotas secundárias não priorizadas permanecem sujeitas à verificação empírica via SAST, DAST e testes de intrusão.
7. **Encaminhamento para as Próximas Etapas:** Os controles propostos e priorizados neste documento servirão como especificação direta para o design da arquitetura segura (**Etapa 3**), guia para os testes de código estático e dinâmico (**Etapas 4 e 5**) e parâmetros de telemetria para o pipeline DevSecOps (**Etapas 6 e 7**).

