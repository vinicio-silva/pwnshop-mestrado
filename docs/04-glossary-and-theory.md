# 04 - Glossário e Dicionário Conceitual de Segurança de Software

**Programa:** Pós-Graduação em Ciência da Computação / Informática — Mestrado  
**Disciplina:** Tópicos Especiais em Segurança de Software  
**Objetivo:** Guia de referência teórica, metodológica, siglas, conceitos arquiteturais e métodos de cálculo adotados no trabalho prático sobre a plataforma **PwnShop**.

---

## 1. Metodologias e Modelagens de Ameaças

### STRIDE
* **Definição:** Mnemônico criado pela Microsoft (Kohnfelder & Garg, 1999; Shostack, 2014) para classificação sistemática de ameaças à segurança da informação em softwares.
* **As 6 Categorias:**
  * **S - Spoofing (Falsificação de Identidade):** Violação do princípio de **Autenticidade**. Ocorre quando um ator finge ser outro usuário ou componente legítimo (e.g., bypass de autenticação, forjamento de token/cookie de sessão).
  * **T - Tampering (Adulteração de Dados):** Violação do princípio de **Integridade**. Ocorre quando dados em trânsito ou em repouso são modificados sem autorização (e.g., SQL Injection, manipulação de parâmetros, SSTI).
  * **R - Repudiation (Repúdio):** Violação do princípio de **Não-Repúdio e Auditabilidade**. Ocorre quando um ator executa uma ação e o sistema é incapaz de provar sua autoria de forma incontestável (e.g., ausência de logs ou logs com IPs forjados).
  * **I - Information Disclosure (Divulgação de Informação):** Violação do princípio de **Confidencialidade**. Exposição não autorizada de dados confidenciais a partes não autorizadas (e.g., endpoints de debug expostos, vazamento de senhas em logs, IDOR).
  * **D - Denial of Service (Negação de Serviço):** Violação do princípio de **Disponibilidade**. Degradação ou interrupção do acesso aos recursos do sistema para usuários legítimos (e.g., força bruta massiva, exaustão de conexões, ReDoS).
  * **E - Elevation of Privilege (Elevação de Privilégio):** Violação do princípio de **Autorização**. Obtenção de capacidades ou papéis superiores aos concedidos inicialmente (e.g., usuário comum se tornando administrador via Mass Assignment).
* **STRIDE-per-Element:** Variante que correlaciona as categorias aos elementos do Diagrama de Fluxo de Dados (DFD):
  * *Processos:* Sujeitos a todas as 6 categorias (S, T, R, I, D, E).
  * *Depósitos de Dados (Data Stores):* T, R (em caso de logs), I, D.
  * *Fluxos de Dados (Data Flows):* T, I, D.
  * *Entidades Externas (External Entities):* S, R.

---

### DFD (Data Flow Diagram / Diagrama de Fluxo de Dados)
* **Definição:** Notação gráfica utilizada para mapear como os dados transitam por um sistema de software, quem interage com eles e onde são processados ou persistidos.
* **Componentes Principais:**
  * **Processos (Circles/Rounded Rectangles):** Funções, controladores ou rotas que manipulam ou transformam dados (e.g., Express Controllers).
  * **Depósitos de Dados / Data Stores (Parallel Lines):** Locais onde dados residem de forma persistente ou temporária (e.g., MySQL, Redis, Sistema de Arquivos).
  * **Entidades Externas / External Entities (Rectangles):** Atores, navegadores ou APIs de terceiros fora do controle direto da fronteira analisada.
  * **Fluxos de Dados / Data Flows (Arrows):** Canais de comunicação em que os dados viajam (e.g., requisições HTTP, queries SQL).
  * **Fronteiras de Confiança / Trust Boundaries (Dashed Lines):** Linhas conceituais onde os níveis de privilégio, controle ou autenticação mudam (cruzar uma fronteira de confiança exige validação estrita).

---

### Casos de Abuso (Abuse Cases / Misuse Cases)
* **Definição:** Conceito introduzido por Sindre & Opdahl (2000/2005) como uma extensão orientada à segurança da modelagem de Casos de Uso (UML Use Cases). Enquanto um Caso de Uso descreve o comportamento desejado entre um ator legítimo e o sistema, o Caso de Abuso formaliza o comportamento não desejado induzido por um ator antagônico (*Attacker*).
* **Relacionamentos Especiais:**
  * **`<<threatens>>`:** Indica que a execução bem-sucedida do caso de abuso viola o valor ou a premissa de um caso de uso de negócio.
  * **`<<mitigates>>`:** Indica que um caso de uso defensivo ou controle de segurança previne, atenua ou detecta a ameaça modelada.

---

## 2. Gestão de Riscos e Frameworks de Governança

### NIST CSF 2.0 (Cybersecurity Framework 2.0)
* **Definição:** Framework de referência internacional publicado pelo *National Institute of Standards and Technology* (EUA) para gerenciar e reduzir riscos de segurança cibernética em organizações.
* **As 6 Funções Essenciais (CSF 2.0 Core):**
  1. **Govern (GV - Governar):** Estabelece a estratégia, políticas, liderança, priorização de investimentos e governança de conformidade legal/regulatória.
  2. **Identify (ID - Identificar):** Compreende o contexto operacional, catalogando ativos físicos/lógicos, fluxos de dados, vulnerabilidades de software e dependências da cadeia de suprimentos.
  3. **Protect (PR - Proteger):** Desenvolve e implementa salvaguardas defensivas para conter impactos (autenticação multifator, criptografia, sanitização de entradas, controle de privilégios).
  4. **Detect (DE - Detectar):** Constrói capacidades de monitoramento contínuo para descobrir anomalias, violações de integridade e invasões ativas.
  5. **Respond (RS - Responder):** Define ações coordenadas para conter, isolar, mitigar e comunicar incidentes de segurança confirmados.
  6. **Recover (RC - Recuperar):** Restaura as operações normais do negócio, reconstitui dados a partir de backups e implementa melhorias contínuas pós-incidente.

---

### Risco Inerente vs. Risco Residual
* **Risco Inerente (Inherent Risk):** O nível de risco identificado no estado bruto do sistema, antes da aplicação de quaisquer controles, salvaguardas ou contramedidas mitigatórias. No PwnShop, falhas como SSTI e SQL Injection apresentam risco inerente **Crítico (16)**.
* **Risco Residual (Residual Risk):** O nível de risco remanescente após o desenho e implementação efetiva dos controles de segurança. Nenhum sistema atinge risco zero; o residual deve ser suficientemente baixo para ser tolerado dentro do apetite a risco da organização.
* **Condição de Aceitação:** A aceitação formal do risco residual requer aprovação documentada pela governança, monitoramento contínuo e comprovação empírica por meio de testes.

---

### Estratégias de Tratamento de Risco (ISO 27005 / NIST)
* **Reduzir (Mitigate):** Implementar controles técnicos ou operacionais para diminuir a probabilidade de ocorrência ou o impacto do evento (e.g., usar Prepared Statements para mitigar SQLi).
* **Evitar (Avoid):** Eliminar completamente a atividade, funcionalidade ou condição que dá origem ao risco (e.g., não custodiar dados de cartão de crédito no servidor do e-commerce).
* **Compartilhar / Transferir (Transfer/Share):** Atribuir parte da operação, da responsabilidade financeira ou das consequências a terceiros especializados (e.g., terceirizar a liquidação bancária para gateways certificados PCI-DSS ou contratar apólices de seguro cibernético).
* **Aceitar (Accept):** Reconhecer conscientemente a existência do risco residual quando seu tratamento for inviável financeiramente ou desproporcional ao valor do ativo, mantendo monitoramento e plano de contingência.

---

### DREAD (Modelo Quantitativo de Risco)
* **Definição:** Modelo quantitativo desenvolvido pela Microsoft para priorização e ranqueamento de ameaças STRIDE.
* **Dimensões Avaliadas (Notas de 1 a 10 para cada dimensão):**
  1. **D - Damage Potential (Potencial de Dano):** Severidade do estrago caso o exploit tenha sucesso.
  2. **R - Reproducibility (Reprodutibilidade):** Consistência com que o exploit funciona.
  3. **E - Exploitability (Facilidade de Exploração):** Esforço e conhecimento técnico exigidos do atacante.
  4. **A - Affected Users (Usuários Afetados):** Proporção de clientes e administradores atingidos.
  5. **D - Discoverability (Facilidade de Descoberta):** Visibilidade e facilidade de encontrar a falha.
* **Fórmula de Cálculo:**
  $$\text{DREAD Score} = \frac{D + R + E + A + D}{5}$$

---

### CVSS (Common Vulnerability Scoring System)
* **Definição:** Padrão aberto da indústria gerenciado pelo FIRST (*Forum of Incident Response and Security Teams*) para mensurar numericamente a severidade de vulnerabilidades de software em uma escala padronizada de 0.0 a 10.0.
* **Métricas Principais:**
  * **Base Metrics:** Características intrínsecas da falha (Vetor de Ataque, Complexidade, Privilégios Exigidos, Interação do Usuário, Escopo e Impactos na Tríade CIA).
  * **Temporal Metrics:** Disponibilidade de exploits públicos e maturidade do patch de correção.
  * **Environmental Metrics:** Contexto específico da infraestrutura organizacional onde o software está implantado.

---

### Tríade CIA / AIC
* **C - Confidentiality (Confidencialidade):** Garantia de que a informação é acessível exclusivamente por entidades autorizadas.
* **I - Integrity (Integridade):** Garantia de que sistemas e dados são mantidos exatos, completos e protegidos contra modificações não autorizadas.
* **A - Availability (Disponibilidade):** Garantia de que serviços e dados permanecem acessíveis e funcionais quando demandados por usuários legítimos.

---

## 3. Vulnerabilidades, Vetores de Ataque e Siglas Técnicas

### SSTI (Server-Side Template Injection / Injeção de Template no Servidor)
* **Definição:** Ocorre quando uma aplicação web concatena entradas não confiáveis fornecidas por usuários diretamente na string do template antes da compilação pelo motor de renderização (e.g., EJS, Pug, Handlebars, Jinja2, Twig), em vez de passar os dados isolados como variáveis de contexto.
* **Mecanismo no PwnShop:** No módulo de customização de vitrine de vendedores, a plataforma renderiza templates fornecidos pelo usuário via `ejs.render(userTemplate, context)`.
* **Vetor de Exploração:** Em motores JavaScript/Node.js, a injeção permite invocar funções do runtime nativo, alcançando a quebra do sandbox e execução de comandos de sistema:
  ```ejs
  <%= process.mainModule.require('child_process').execSync('whoami').toString() %>
  ```
* **Impacto:** Conduz quase invariavelmente a **RCE (Remote Code Execution)** total no servidor.

---

### RCE (Remote Code Execution / Execução Remota de Código)
* **Definição:** É a classe mais severa de vulnerabilidade em aplicações web. Ocorre quando uma falha no software permite que um atacante remoto injete e execute instruções arbitrárias no interpretador da linguagem hospedeira (Node.js, Python, PHP) ou no shell do sistema operacional (bash, sh, PowerShell).
* **Consequências:** Controle completo do servidor web, roubo de variáveis de ambiente, instalação de backdoors, extração da base de dados e pivoting para a rede interna.

---

### Race Condition / TOCTOU (Time-of-Check to Time-of-Use)
* **Definição:** Falha de concorrência onde a aplicação verifica uma condição (ex: checar se o usuário possui saldo suficiente na carteira) e, antes de executar a ação subsequente (debitar o valor e despachar o pedido), outra requisição concorrente é processada no intervalo de tempo milimétrico entre a verificação e o uso.
* **Impacto no PwnShop:** Permite multiplicação indevida de saldo (*infinite money glitch*) ou compras simultâneas debitando o mesmo saldo duas vezes, provocando fraude financeira e déficit patrimonial.
* **Salvaguarda Técnica:** Transações de banco de dados ACID com bloqueio pessimista (`SELECT ... FOR UPDATE`), serialização de transações ou mecanismos atômicos via Redis.

---

### SQLi (SQL Injection / Injeção SQL)
* **Definição:** Ocorre quando dados fornecidos pelo usuário são concatenados diretamente em comandos SQL sem uso de consultas preparadas (*Prepared Statements*), alterando a sintaxe e a lógica da instrução enviada ao SGBD.
* **Subtipos no Projeto:**
  * **In-Band / Union-Based SQLi:** O atacante utiliza o operador `UNION SELECT` para anexar registros de tabelas sensíveis (e.g., `users`, `invoices`) diretamente na resposta visível na interface.
  * **Authentication Bypass SQLi:** Injeção de operadores booleanos ou caracteres de comentário (`admin' -- `) para burlar a validação de senhas no login.
  * **Second-Order SQLi:** A entrada maliciosa é gravada de forma persistente no banco e executada de maneira vulnerável em consultas SQL posteriores.

---

### IDOR (Insecure Direct Object Reference / Referência Insegura Direta a Objetos)
* **Definição:** Subtipo de falha de controle de acesso (BOLA - *Broken Object Level Authorization*). Ocorre quando a aplicação utiliza identificadores diretos fornecidos pelo cliente (e.g., `/invoice/:id`, `/track?orderId=1024`) para carregar recursos sem validar se o usuário autenticado da sessão possui permissão de posse (*ownership*) sobre aquele registro.
* **Exemplo no PwnShop:** Acesso sequencial a faturas de outros clientes (`/invoice/1`, `/invoice/2`), expondo dados de endereço, nome e produtos comprados.
* **Mitigação:** Validação estrita de autorização no backend vinculando o ID do recurso à identidade da sessão (`req.session.userId`), associada ao uso de identificadores não enumeráveis (UUIDv4).

---

### XSS (Cross-Site Scripting)
* **Definição:** Injeção de scripts maliciosos (geralmente JavaScript) que são executados no navegador de outros clientes que acessam a aplicação.
* **Subtipos:**
  * **Stored XSS (Persistente):** O payload é gravado no banco de dados ou no disco (e.g., campo de avaliação/review de produto) e executado toda vez que qualquer usuário visualiza aquela tela.
  * **Reflected XSS (Refletido):** O payload é enviado na requisição (URL/parâmetros) e refletido imediatamente no corpo da resposta HTTP.
  * **DOM-based XSS:** A execução ocorre inteiramente no frontend, quando scripts da página manipulam dados não sanitizados (e.g., respostas de API inseridas via `element.innerHTML`).

---

### SSRF (Server-Side Request Forgery / Falsificação de Requisição no Lado do Servidor)
* **Definição:** Ocorre quando o servidor web é induzido a disparar conexões de rede de saída para destinos arbitrários definidos pelo cliente.
* **Impacto:** Permite a atacantes varrer portas da rede interna privada (RFC 1918), acessar o endpoint de loopback (`127.0.0.1`) ou coletar credenciais de instâncias em nuvem via API de metadados (`http://169.254.169.254/latest/meta-data/`).

---

### ReDoS (Regular Expression Denial of Service)
* **Definição:** Negação de serviço decorrente do processamento de expressões regulares que possuem quantificadores aninhados ambíguos (e.g., `(a+)+$`). Quando submetidas a cadeias maliciosas (*evil strings*), os motores de regex baseados em NFA entram em *backtracking catastrófico* de complexidade exponencial $O(2^n)$.
* **Impacto no Node.js:** Como o Node.js possui uma arquitetura de thread única baseada no **Event Loop**, a thread de execução fica 100% ocupada calculando a regex, paralisando o atendimento a todas as outras conexões da loja.

---

### Node.js Event Loop Block
* **Definição:** Condição crítica na qual uma operação síncrona intensiva em CPU (como parsing de JSONs gigantescos, execução de regex catastrófica ou chamadas com `Sync` na biblioteca padrão) retém a thread principal do Node.js.
* **Consequência:** Nenhuma outra requisição HTTP, callback de banco de dados ou evento de temporizador pode ser processado enquanto a operação síncrona não terminar, degradando a disponibilidade global.

---

### Prototype Pollution (Poluição de Protótipo)
* **Definição:** Vulnerabilidade exclusiva de linguagens baseadas em protótipos como JavaScript. Ocorre quando funções recursivas de fusão profunda (*deep merge*) ou clonagem copiam propriedades especiais (`__proto__`, `constructor`, `prototype`) de objetos controlados pelo usuário sem a devida sanitização.
* **Consequência:** Modifica as propriedades de `Object.prototype`, fazendo com que todos os objetos subsequentes instanciados na aplicação herdem os valores injetados, podendo burlar validações de permissões ou causar exceções fatais.

---

### Mass Assignment (Atribuição em Massa)
* **Definição:** Falha na qual objetos enviados pelo cliente em requisições POST/PUT são mapeados diretamente para estruturas de banco de dados sem uma camada de filtragem de propriedades autorizadas.
* **Exemplo no PwnShop:** Um usuário comum envia `{"role": "admin"}` no corpo da requisição de atualização de perfil `/profile`, promovendo-se a administrador do sistema.
* **Mitigação:** Uso obrigatório de **DTOs (Data Transfer Objects)** e listas brancas (*allowlists*) de propriedades.

---

### Path Traversal / Directory Traversal
* **Definição:** Vulnerabilidade em manipulação de sistemas de arquivos onde sequências de navegação relativa (`../` ou `..\\`) em nomes de arquivos fornecidos pelo usuário não são tratadas pelo backend.
* **Impacto:** Permite ler arquivos sensíveis fora do diretório de uploads (como o `/etc/passwd` ou o arquivo `.env`) ou salvar arquivos executáveis em locais arbitrários do disco.

---

### Magic Bytes / Numbers (MIME Sniffing Defensivo)
* **Definição:** Sequência estrita de bytes nos primeiros blocos de um arquivo que define de maneira fidedigna seu formato real de dados (e.g., `0xFF 0xD8 0xFF` para JPEG; `0x89 0x50 0x4E 0x47` para PNG; `0x25 0x50 0x44 0x46` para PDF).
* **Importância:** Validar apenas a extensão declarada no nome (`.jpg`) ou o cabeçalho HTTP `Content-Type` é insuficiente, pois ambos são forjáveis pelo cliente. A inspeção dos *Magic Bytes* impede o envio de scripts executáveis camuflados como fotos.

---

### RBAC (Role-Based Access Control / Controle de Acesso Baseado em Papéis)
* **Definição:** Abordagem arquitetural de controle de autorização onde os privilégios de acesso ao sistema são vinculados a funções corporativas bem delimitadas (no PwnShop: `guest`, `buyer`, `seller`, `admin`), em vez de serem atribuídos diretamente aos usuários individuais.
* **Princípio:** Aplicação do Princípio do Menor Privilégio (*Principle of Least Privilege*), garantindo que um usuário acesse apenas os recursos indispensáveis para suas atribuições.

---

### DTO (Data Transfer Object)
* **Definição:** Padrão de projeto de software que encapsula dados e controla rigorosamente os atributos que trafegam entre subsistemas da aplicação (e.g., da requisição HTTP para o serviço de banco de dados).
* **Função Defensiva:** Funciona como barreira explícita contra *Mass Assignment*, garantindo que apenas campos explicitamente mapeados sejam aceitos e processados.

---

### Soft Delete (Exclusão Lógica)
* **Definição:** Prática de persistência de dados onde registros "deletados" não são removidos fisicamente do banco com o comando `DELETE`. Em vez disso, a tupla recebe um carimbo de data/hora em uma coluna como `deleted_at` e tem seu status alterado para inativo.
* **Importância de Segurança:** Preserva a rastreabilidade histórica, assegura o não-repúdio de transações financeiras e viabiliza a recuperação de dados diante de exclusões fraudulentas ou acidentais.

---

### OTP (One-Time Password) & 2FA/MFA
* **Definição:** Mecanismo de autenticação de dois fatores no qual uma senha descartável de vida útil curta (segundos a poucos minutos) é gerada e encaminhada por canal secundário (e-mail, SMS, app autenticador).
* **Requisitos de Robustez:** Mínimo de 6 dígitos numéricos gerados por fontes de entropia criptograficamente seguras (`crypto.randomInt`), com limitação de taxa (máximo de 3 a 5 tentativas) e bloqueio temporário (*lockout*) para inviabilizar ataques de força bruta.

---

### CSP (Content Security Policy)
* **Definição:** Cabeçalho HTTP defensivo (`Content-Security-Policy`) configurado pelo servidor web que instrui o navegador a carregar scripts, folhas de estilo e recursos exclusivamente de fontes confiáveis declaradas em lista branca, bloqueando scripts embutidos (*inline*) não autorizados e mitigatedores de **XSS**.

---

## 4. Legislação, Normas e Conformidade

### LGPD (Lei Geral de Proteção de Dados - Lei Federal nº 13.709/2018)
* **Definição:** Legislação brasileira que disciplina o tratamento de dados pessoais de indivíduos por pessoas físicas e jurídicas de direito público ou privado.
* **Conexão com o PwnShop:** A aplicação coleta Dados Pessoais Identificáveis (**PII** - *Personally Identifiable Information*), tais como nomes, CPFs/documentos, telefones, endereços de entrega e históricos de compra.
* **Implicações de Segurança:** Falhas como IDOR em `/invoice/:id` ou SQL Injection que exponham dados de clientes configuram incidentes de segurança passíveis de notificação compulsória à ANPD (*Autoridade Nacional de Proteção de Dados*) e aplicação de sanções administrativas e financeiras graves.

---

### PCI-DSS (Payment Card Industry Data Security Standard)
* **Definição:** Conjunto abrangente de padrões internacionais de segurança técnica e operacional estabelecido pelas principais bandeiras de cartão de pagamento (Visa, MasterCard, American Express, etc.) para todas as entidades que processam, transmitem ou armazenam dados de cartão de crédito.
* **Decisão Arquitetural no PwnShop:** O PwnShop adota uma postura combinada:
  1. **Evitar (*Avoid*):** Como o gateway de testes padrão (**VulnBank**) é uma aplicação deliberadamente vulnerável e insegura, o sistema descontinua e evita o uso e a integração operacional com ele, eliminando o risco de contaminação por vulnerabilidades externas na cadeia de suprimentos (*Supply Chain Risk*).
  2. **Compartilhar (*Transfer/Share*):** Para a recarga de dinheiro na carteira digital interna, o marketplace adota a estratégia de delegar a captura e processamento de cartões e liquidação bancária a um gateway de mercado devidamente certificado **PCI-DSS Level 1** (e.g., Stripe, Pagar.me, Adyen). Dessa forma, o PwnShop compartilha/transfere a responsabilidade regulatória e a custódia de dados de pagamento para a instituição bancária especializada, recebendo apenas webhooks autenticados com HMAC para creditar a carteira local.

---

## 5. Segurança em Inteligência Artificial (OWASP LLM Top 10)

### Prompt Injection (Direto e Indireto)
* **Direto (Jailbreak / System Prompt Extraction):** O usuário envia comandos na interface de chat estruturados para forçar o LLM a ignorar seu *System Prompt* e diretrizes de segurança originais, instruindo o assistente a adotar comportamentos maliciosos ou vazar dados internos da loja.
* **Indireto:** O modelo de linguagem consome dados de fontes externas de dados (e.g., descrições de produtos cadastradas por terceiros ou conteúdos de páginas web) que contêm instruções adversárias ocultas que sequestram a linha de raciocínio da IA quando ela processa esses dados para outros usuários.

---

### Insecure Output Handling (Manipulação Insegura de Saídas)
* **Definição:** Falha na qual a aplicação confia cegamente no texto ou código gerado por um modelo de inteligência artificial generativa, renderizando o retorno diretamente no navegador dos clientes via `innerHTML` sem escape ou utilizando-o na construção de comandos de sistema ou queries de banco de dados.
* **Impacto:** Conduz a vulnerabilidades como **XSS**, **SSRF** ou até **RCE**, transferindo a entrada maliciosa processada pelo LLM para camadas sensíveis da aplicação.

---

### LLM Denial of Service (LLM DoS / Esgotamento de Recursos)
* **Definição:** Ataque de negação de serviço focado em esgotar a cota de processamento, limites de requisições por minuto (RPM) ou saldo financeiro de tokens de APIs de modelos fundacionais em nuvem (e.g., Groq Cloud API, OpenAI).
* **Impacto:** Provoca custos financeiros inesperados e indisponibilidade do assistente inteligente para clientes legítimos através do disparo em massa de prompts longos e complexos.

