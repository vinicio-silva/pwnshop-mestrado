# 04 - Glossário e Dicionário Conceitual de Segurança de Software

**Disciplina:** Tópicos Especiais em Segurança de Software (Mestrado)  
**Objetivo:** Guia de referência teórica, metodológica, siglas e métodos de cálculo adotados no trabalho  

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

## 2. Métodos de Cálculo e Avaliação Quantitativa de Risco

### DREAD (Modelo Quantitativo de Risco)
* **Definição:** Modelo desenvolvido pela Microsoft para priorização e ranqueamento quantitativo de ameaças identificadas na modelagem STRIDE.
* **Dimensões Avaliadas (Notas de 1 a 10 para cada dimensão):**
  1. **D - Damage Potential (Potencial de Dano):** Qual a severidade do dano caso a vulnerabilidade seja explorada? (1 = Dano insignificante; 10 = Comprometimento total da infraestrutura ou falência de dados).
  2. **R - Reproducibility (Reprodutibilidade):** Quão confiável e consistente é a execução do exploit? (1 = Raro, depende de condições quase impossíveis; 10 = Funciona sempre em 100% das requisições).
  3. **E - Exploitability (Facilidade de Exploração):** Qual o esforço e qualificação técnica requerida do atacante? (1 = Exige ferramentas avançadas, semanas de engenharia reversa; 10 = Basta um navegador web ou comando curl simples).
  4. **A - Affected Users (Usuários Afetados):** Quantos usuários ou componentes sofrem o impacto? (1 = Usuário individual isolado; 10 = Todos os usuários, administradores e dados da aplicação).
  5. **D - Discoverability (Facilidade de Descoberta):** Quão fácil é para um atacante encontrar essa falha? (1 = Código obscuro, sem pistas externas; 10 = Parâmetro explícito na URL ou endpoint de debug público).
* **Fórmula de Cálculo:**
  $$\text{DREAD Score} = \frac{D + R + E + A + D}{5}$$
* **Faixas de Classificação:**
  * **Crítico:** $9.0 \le \text{Score} \le 10.0$
  * **Alto:** $7.0 \le \text{Score} \le 8.9$
  * **Médio:** $4.0 \le \text{Score} \le 6.9$
  * **Baixo:** $\text{Score} < 4.0$

---

### Tríade CIA / AIC
* **C - Confidentiality (Confidencialidade):** Garantia de que a informação é acessível exclusivamente por entidades autorizadas.
* **I - Integrity (Integridade):** Garantia de que a informação e os sistemas são mantidos exatos, completos e protegidos contra alterações espúrias.
* **A - Availability (Disponibilidade):** Garantia de que sistemas e dados estão operacionais e acessíveis quando demandados por usuários legítimos.

---

## 3. Vulnerabilidades, Ataques e Siglas Técnicas

### RCE (Remote Code Execution / Execução Remota de Código)
* **Definição:** É a classe mais severa de vulnerabilidade web. Ocorre quando uma falha no software permite que um atacante remoto injete e execute instruções arbitrárias no interpretador da linguagem (e.g., Node.js) ou diretamente no shell do sistema operacional hospedeiro (e.g., bash/sh).
* **Exemplo no PwnShop:** Execução de `child_process.execSync('id')` através do template do vendedor.

### SSTI (Server-Side Template Injection / Injeção de Template no Servidor)
* **Definição:** Ocorre quando uma aplicação web concatena entradas fornecidas pelo usuário diretamente na definição de um template que será compilado pelo motor de templates no servidor (e.g., EJS, Pug, Jinja2, Twig), em vez de passar os dados como variáveis de contexto.
* **Impacto:** Quase invariavelmente leva a **RCE**, pois a maioria das engines de template possui recursos avançados de execução de código na linguagem nativa.

### IDOR (Insecure Direct Object Reference / Referência Insegura Direta a Objetos)
* **Definição:** Subtipo de quebra de controle de acesso (BOLA - *Broken Object Level Authorization*). Ocorre quando a aplicação usa um identificador fornecido diretamente pelo cliente (e.g., `id=45` na URL ou corpo da requisição) para acessar um registro no banco sem verificar se o usuário da sessão corrente tem permissão de posse (*ownership*) sobre aquele objeto.
* **Exemplo no PwnShop:** `/track/1` revelando dados do pedido de outro comprador bastando alterar o número.

### SQLi (SQL Injection / Injeção SQL)
* **Definição:** Ocorre quando dados não confiáveis são concatenados ou interpolados diretamente em comandos SQL sem o devido escape ou uso de consultas preparadas (*Prepared Statements*), alterando a estrutura semântica original da query executada pelo banco de dados.
* **Subtipos no Projeto:**
  * **In-Band / Union-Based SQLi:** O atacante usa o operador `UNION SELECT` para anexar resultados de outras tabelas (e.g., `users`) diretamente na resposta visível da tela.
  * **Authentication Bypass SQLi:** Injeção de comentários (`-- ` ou `/*`) para anular a checagem de senha no comando `SELECT * FROM users WHERE username='...'`.
  * **Second-Order SQLi:** A entrada maliciosa é salva no banco em uma transação e executada perigosamente em uma consulta posterior (e.g., busca em logs).

### XSS (Cross-Site Scripting)
* **Definição:** Injeção de scripts maliciosos (geralmente JavaScript) que são executados no navegador de outros usuários da aplicação.
* **Subtipos:**
  * **Stored XSS (Persistente):** O payload é gravado no banco ou disco (e.g., comentário de produto, arquivo SVG de avatar) e executado sempre que qualquer cliente carrega aquela página.
  * **DOM-based XSS:** A falha ocorre inteiramente no frontend, quando código JavaScript lê uma fonte não confiável (e.g., resposta de chatbot via `innerHTML`) e injeta no DOM sem sanitização.

### CSRF (Cross-Site Request Forgery / Falsificação de Requisição em Sites Cruzados)
* **Definição:** Ataque que força o navegador de uma vítima autenticada a submeter requisições HTTP não intencionais contra uma aplicação vulnerável na qual ela possui sessão ativa, aproveitando-se do envio automático de cookies pelo browser.
* **Exemplo no PwnShop:** Submissão oculta de formulário para `/delete-account` sem validação de tokens anti-CSRF.

### SSRF (Server-Side Request Forgery / Falsificação de Requisição no Lado do Servidor)
* **Definição:** Ocorre quando o servidor é induzido a realizar uma conexão de rede originada de dentro de sua própria infraestrutura para uma URL fornecida pelo cliente.
* **Impacto:** Permite alcançar redes locais privadas (intranet, loopback `127.0.0.1`), contornar firewalls e acessar serviços de metadados de provedores cloud (`169.254.169.254`).

### Mass Assignment (Atribuição em Massa)
* **Definição:** Ocorre quando o framework ou aplicação pega um objeto inteiro enviado pelo cliente HTTP e o vincula diretamente ao modelo de dados ou à query de inserção no banco de dados sem aplicar uma lista branca (*allowlist*) de propriedades modificáveis.
* **Exemplo no PwnShop:** Passar `role=admin` no cadastro de usuário.

### HPP (HTTP Parameter Pollution / Poluição de Parâmetros HTTP)
* **Definição:** Ocorre quando múltiplos parâmetros com o mesmo nome são passados em uma única requisição (e.g., `?cat=Tech&cat=Clothes`). Frameworks interpretam isso de formas distintas (o Express converte para um Array `['Tech', 'Clothes']`), o que pode quebrar premissas de validação que esperavam strings únicas.

### Prototype Pollution (Poluição de Protótipo)
* **Definição:** Vulnerabilidade específica de JavaScript/Node.js onde operações inseguras de fusão recursiva de objetos (e.g., funções `_.merge()` ou `cloneDeep()` em versões antigas como Lodash 4.17.4) permitem injetar propriedades diretamente em `Object.prototype`. Como todos os objetos em JavaScript herdam desse protótipo, a alteração afeta a aplicação globalmente, podendo causar DoS ou RCE.

### CSV Injection / Formula Injection
* **Definição:** Inserção de fórmulas maliciosas em campos de texto (`=cmd|...`, `@SUM...`) que, ao serem exportados para relatórios CSV e abertos em softwares como Excel ou Calc, são interpretadas e executadas no computador da vítima.

---

## 4. Segurança em Inteligência Artificial (OWASP LLM Top 10)

### Prompt Injection (Direto e Indireto)
* **Direto (Jailbreak / System Prompt Extraction):** O usuário envia instruções na conversa visando sobrepor o alinhamento e regras do sistema para extrair instruções restritas.
* **Indireto:** O modelo de IA consome dados de fontes externas (e.g., banco de dados contendo descrição de produto cadastrada por terceiros) que contêm instruções adversárias camufladas, sequestrando o comportamento da resposta para outros usuários.

### Insecure Output Handling (Manipulação Insegura de Saídas)
* **Definição:** Falha ao confiar cegamente no texto gerado por um modelo de linguagem, inserindo-o diretamente no navegador via `innerHTML` ou em comandos de sistema sem a sanitização requerida para dados não confiáveis.
