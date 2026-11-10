# 02 - Modelagem de Ameaças STRIDE (STRIDE-per-Element)

**Disciplina:** Tópicos Especiais em Segurança de Software (Mestrado)  
**Aplicação Alvo:** PwnShop  
**Metodologia:** STRIDE-per-Element (Microsoft Threat Modeling Standard)  

---

## 1. Fundamentação da Metodologia STRIDE-per-Element

A modelagem **STRIDE** avalia sistematicamente ameaças à segurança da informação categorizadas por:
* **S - Spoofing (Falsificação de Identidade):** Violação de Autenticidade.
* **T - Tampering (Adulteração de Dados):** Violação de Integridade.
* **R - Repudiation (Repúdio):** Falha no Não-Repúdio e Auditoria.
* **I - Information Disclosure (Divulgação de Informações):** Violação de Confidencialidade.
* **D - Denial of Service (Negação de Serviço):** Violação de Disponibilidade.
* **E - Elevation of Privilege (Elevação de Privilégio):** Violação de Autorização.

Na abordagem **STRIDE-per-Element**, cada elemento arquitetural do DFD possui categorias aplicáveis pré-definidas:

| Elemento DFD | Spoofing | Tampering | Repudiation | Information Disclosure | Denial of Service | Elevation of Privilege |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **External Entity (EE)** | X | | X | | | |
| **Process (P)** | X | X | X | X | X | X |
| **Data Store (DS)** | | X | X (logs) | X | X | |
| **Data Flow (DF)** | | X | | X | X | |

---

## 2. Matriz de Ameaças STRIDE no PwnShop

A tabela a seguir consolida a análise detalhada dos processos, fluxos e depósitos de dados, associando cada ameaça ao ID de vulnerabilidade correspondente do PwnShop.

| ID Ameaça | Elemento DFD | Categoria STRIDE | Descrição da Ameaça no PwnShop | Impacto no Sistema | Vulnerabilidade Relacionada | Severidade |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: |
| **TH-01** | `P1: Autenticação` | **Spoofing** | Bypass de autenticação de usuário comum e admin via injeção SQL nos campos `username` / `email`. | Invasão e sequestro de qualquer conta de usuário ou administrador. | PWN-008 / PWN-009 | **Crítica** |
| **TH-02** | `DS2: Cookie/Sessão` | **Spoofing** | Forjamento de assinatura de cookie de sessão (`connect.sid`) decorrente do segredo fraco e estático exposto. | Assunção completa de sessão de terceiros sem necessidade de credenciais. | PWN-006 / PWN-018 | **Crítica** |
| **TH-03** | `P4: Preview Loja` | **Tampering** | Injeção de código Server-Side Template Injection (SSTI) através da engine EJS no parâmetro `template`. | Execução Remota de Código (RCE) no container com acesso ao Node.js (`child_process`). | PWN-040 | **Crítica** |
| **TH-04** | `P2: Busca & Catálogo` | **Tampering** | Adulteração de queries SQL na busca de produtos (`/search?q=`) permitindo UNION SELECT arbitrário. | Extração e alteração ilegítima do conteúdo do banco de dados relacional. | PWN-010 | **Alta** |
| **TH-05** | `P4: Uploads / Multer` | **Tampering** | Upload de arquivos maliciosos (SVG com scripts embutidos ou arquivos arbitrários) por validação fraca de MIME type. | Stored XSS persistente contra usuários que visualizam avatares e produtos. | PWN-012 / PWN-025 | **Alta** |
| **TH-06** | `P5: Logs & Eventos` | **Repudiation** | Possibilidade de falsificação de IP (`x-forwarded-for`) e ausência de logs assinados digitalmente. | Impossibilidade de rastrear com precisão a autoria forense de um ataque. | PWN-028 | **Média** |
| **TH-07** | `P8: Debug Endpoint` | **Information Disclosure** | O endpoint `/debug/info` expõe publicamente o segredo de sessão, ambiente e host do banco. | Revelação de parâmetros críticos de infraestrutura para viabilizar cadeia de exploits. | PWN-018 | **Crítica** |
| **TH-08** | `P5: Audit Log API` | **Information Disclosure** | A rota `/api/v1/events` é aberta a requisições anônimas e vaza senhas em texto plano submetidas em logins com erro. | Comprometimento massivo de credenciais de usuários e trilhas internas. | PWN-005 / PWN-027 | **Alta** |
| **TH-09** | `P3: Rastreamento` | **Information Disclosure** | Falha de autorização direta em objetos (IDOR) em `/track/:id` e `/wishlist/:id` permitindo ler dados de terceiros. | Exposição de dados pessoais (endereço, telefone, hábitos de consumo). | PWN-002 / PWN-003 | **Alta** |
| **TH-10** | `P7: Download Invoice` | **Information Disclosure** | Path Traversal em `/invoice?order=...` permite navegar diretórios e ler arquivos do servidor. | Leitura de arquivos confidenciais do sistema operacional e do container. | PWN-038 | **Alta** |
| **TH-11** | `P6: Chatbot Groq` | **Information Disclosure** | Injeção indireta de prompts via descrição de produtos leva a exfiltração de dados e DOM XSS via IA. | Exfiltração de histórico confidencial e execução de scripts no navegador do cliente. | PWN-032 / PWN-034 | **Alta** |
| **TH-12** | `P1: Login / OTP` | **Denial of Service** | Ausência de políticas de bloqueio de conta e rate limiting insuficiente em endpoints de geração de OTP. | Esgotamento de recursos e possibilidade de força bruta em códigos curtos (2FA). | PWN-015 / PWN-022 | **Média** |
| **TH-13** | `P6: Chatbot Groq` | **Denial of Service** | Ausência de limitação de taxa (rate limiting) na API de IA permite esgotamento da cota de tokens (Groq API). | Indisponibilidade do recurso de suporte inteligente e custos excessivos. | PWN-036 | **Média** |
| **TH-14** | `P1: Registro de Usuário` | **Elevation of Privilege** | Mass Assignment no formulário de cadastro aceita o parâmetro `role=admin`. | Atacante comum se auto-promove para administrador da plataforma no momento da criação da conta. | PWN-021 | **Alta** |
| **TH-15** | `P3: VulnBank / Carteira` | **Elevation of Privilege / Logic** | Manipulação de parâmetros de recarga (`credited_amount`) e valores negativos permitindo enriquecimento ilícito. | Geração de saldo arbitrário na carteira virtual sem desembolso financeiro correspondente. | PWN-042 / PWN-043 | **Alta** |
| **TH-16** | `P4: Upload / Avatar` | **Information Disclosure / EoP** | Server-Side Request Forgery (SSRF) ao processar URLs de imagem de avatar sem validação de IP interno. | Escaneamento de rede interna privada e acesso a metadados de nuvem. | PWN-029 | **Alta** |
| **TH-17** | `P5: Exportação CSV` | **Tampering** | Injeção de fórmulas de planilha em campos de endereço e nome exportados no relatório de vendas. | Execução de comandos no ambiente de trabalho do administrador que abre a planilha. | PWN-013 | **Alta** |
| **TH-18** | `P1: Conta / Exclusão` | **Tampering / DoS** | Falta de proteção anti-CSRF na rota de auto-exclusão de conta (`POST /delete-account`). | Exclusão involuntária de perfis de compradores e lojas de vendedores. | PWN-026 | **Alta** |
| **TH-19** | `P3: Cupons / Checkout`| **Tampering** | Poluição de parâmetros HTTP (`HPP`) burlorando restrições de categoria de cupons de desconto. | Aplicação indevida de descontos agressivos em categorias proibidas. | PWN-039 / PWN-016 | **Média** |
| **TH-20** | `DS1: Dependências` | **Tampering / Prototype Pollution** | Uso de biblioteca vulnerável (`lodash 4.17.4` - CVE-2019-10744) manipulando `Object.prototype`. | Poluição de protótipos de objetos JavaScript em runtime com potencial RCE/DoS. | PWN-041 | **Alta** |

---

## 3. Priorização de Risco e Rastreabilidade com Casos de Abuso

Para fins de delimitação de escopo acadêmico do trabalho e implementação das mitigações no código, priorizamos as ameaças pelo vetor de impacto:

1. **Prioridade 1 (Críticas):**
   * `TH-01` (SQL Injection em Autenticação - `AC-02`)
   * `TH-02` (Segredo de Sessão Fraco & Forjamento - `AC-06`)
   * `TH-03` (SSTI / RCE em Preview de Loja - `AC-04`)
   * `TH-07` e `TH-08` (Debug e Audit Log Abertos com Segredos e Senhas - `AC-06`, `AC-11`)
2. **Prioridade 2 (Altas):**
   * `TH-14` (Mass Assignment - Admin Privilege Escalation - `AC-01`)
   * `TH-04` (Injeção SQL na Busca de Produtos - `AC-03`)
   * `TH-09` e `TH-10` (IDOR em Pedidos e Path Traversal em Invoices - `AC-05`)
   * `TH-05` (Upload Sem Sanitização / Stored XSS - `AC-07`)
   * `TH-16` (SSRF via URL de Imagem - `AC-12`)
   * `TH-17` (CSV Injection em Pedidos - `AC-13`)
   * `TH-18` (Exclusão Não Consentida via CSRF - `AC-14`)
   * `TH-15` (Falhas de Lógica de Pagamento / Saldo - `AC-10`)
   * `TH-20` (Prototype Pollution via Lodash - `PWN-041`)
3. **Prioridade 3 (Médias/Específicas):**
   * `TH-11` (Prompt Injection e DOM XSS via IA - `AC-09`)
   * `TH-12` (Brute-Force em Token OTP - `AC-08`)
   * `TH-19` (Poluição de Parâmetros em Cupons - `AC-15`)
   * `TH-06` (Falsificação de IP em Logs - `PWN-028`)

Para detalhamento dos cenários de ataque, consulte o documento [`03-abuse-cases.md`](03-abuse-cases.md).
