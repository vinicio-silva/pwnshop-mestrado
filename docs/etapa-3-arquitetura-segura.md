# Etapa 3 — Projeto de uma Arquitetura Segura

**Programa:** Pós-Graduação em Ciência da Computação / Informática — Mestrado  
**Disciplina:** Tópicos Especiais em Segurança de Software  
**Sistema Analisado:** PwnShop (E-Commerce Multi-Vendor Marketplace)  
**Repositório Oficial:** [https://github.com/vinicio-silva/pwnshop-mestrado.git](https://github.com/vinicio-silva/pwnshop-mestrado.git)  

---

## Integrantes do Grupo

* **Vinicio Bernardes Silva** (Engenharia de Software / DevSecOps & Infraestrutura)
* **Victor Guimarães Silva** (Engenharia de Software / Segurança de Aplicações - AppSec)
* **Alessandro Ferreira Antônio** (Engenharia de Software / Governança, Finanças & AI Security)

---

## Contexto

Esta etapa parte dos riscos priorizados na [Etapa 2](etapa-2-riscos-nist-csf.md) e seleciona três riscos críticos sob responsabilidade de AppSec (**Victor Guimarães Silva**), coincidentes com a **Onda 1** do plano de tratamento: **R10** (SSTI/RCE), **R07** (SQL Injection) e **R06** (upload malicioso / web shell).

Os três riscos cobrem a superfície em que o PwnShop hoje interpreta entrada de lojistas e clientes como código, SQL ou arquivo executável. O desenho abaixo é o estado-alvo; implementação e testes ficam para as etapas seguintes.

---

## 18.1 Requisitos de segurança

Foram selecionados três riscos críticos atribuídos ao eixo AppSec na Etapa 2. Cada um originou um requisito específico, alinhado aos controles já registrados no plano de tratamento.

| ID | Risco de origem | Requisito de segurança | Critério de verificação |
| :--- | :--- | :--- | :--- |
| **RS01** | **R10** — RCE via SSTI em vitrines | O sistema não deverá compilar nem renderizar templates EJS fornecidos por vendedores. A customização de vitrine ficará restrita a parâmetros de estilo (cores, tipografia, layout) validados por JSON Schema ou allowlist de propriedades CSS. | Submissão de payload EJS (ex.: `<%= process.mainModule.require('child_process').execSync('id') %>`) em `/seller/preview` deverá ser rejeitada; nenhum código arbitrário será executado no processo Node.js. |
| **RS02** | **R07** — SQL Injection no catálogo | Toda consulta SQL que incorpore entrada do usuário (busca, login, filtros e afins) deverá utilizar prepared statements do `mysql2` com placeholders `?`. Concatenação manual de strings na query fica proibida. | Injeção via `?q=` (ou campos equivalentes) não deverá alterar a estrutura da consulta. Varredura SAST e testes com sqlmap nos pontos cobertos não deverão obter sucesso de exploração. |
| **RS03** | **R06** — Upload malicioso e web shell | O backend deverá validar o tipo real do arquivo por magic bytes (não só pela extensão), sanitizar o nome com `path.basename` e gravar uploads em diretório sem permissão de execução (`noexec` / fora do path interpretado pelo Node). | Upload de script com extensão dupla (ex.: `shell.php.jpg`) ou conteúdo não-imagem deverá ser rejeitado; o arquivo não deverá ser servido nem executado pelo processo da aplicação. |

---

## 18.2 Vulnerabilidades catalogadas

Para cada risco acima, o grupo relacionou a falha observada no PwnShop a categorias reconhecidas (CWE e OWASP), de modo a situar o defeito local em classes de vulnerabilidade já documentadas.

| Risco | Vulnerabilidade ou categoria | Referência utilizada | Relação com o sistema |
| :--- | :--- | :--- | :--- |
| **R10** | Server-Side Template Injection / Improper Control of Generation of Code | **CWE-1336** (SSTI), **CWE-94** (Code Injection); OWASP Top 10 **A03:2021 Injection**; OWASP ASVS V5 (Validation) | Em `/seller/preview`, o conteúdo da vitrine passa por `ejs.render`. Um vendedor malicioso consegue injetar expressões EJS e executar comandos no container (RCE). |
| **R07** | SQL Injection | **CWE-89**; OWASP Top 10 **A03:2021 Injection**; OWASP Cheat Sheet Series — *Query Parameterization Cheat Sheet* | Parâmetros de busca e trechos de autenticação concatenam entrada do usuário na string SQL. Isso abre caminho para leitura (e eventual alteração) do MySQL, incluindo hashes e PII. |
| **R06** | Unrestricted Upload of File with Dangerous Type / Path Traversal | **CWE-434**, **CWE-22**; OWASP Top 10 **A04:2021 Insecure Design** / **A03:2021 Injection**; OWASP ASVS V12 (Files and Resources); Cheat Sheet *File Upload* | O cadastro de produto aceita upload com checagem fraca de extensão. Renomear um web shell ou usar path traversal na gravação permite persistir código no disco e, em cascata, obter RCE. |

---

## 18.3 Diagrama da arquitetura segura

O diagrama a seguir mostra a organização proposta para reduzir R10, R07 e R06. Em relação ao DFD da Etapa 1, a diferença está na posição explícita dos controles de AppSec: bloqueio de SSTI nas vitrines, acesso a dados só via prepared statements, storage de upload sem execução, além de autenticação, RBAC e auditoria como camadas de suporte. O gateway VulnBank deixa de aparecer no desenho-alvo — decisão de *Evitar* já tomada na Etapa 2 — e a recarga financeira passa a um processador homologado PCI-DSS com webhooks assinados (HMAC).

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

  subgraph App["Aplicacao PwnShop - Express / EJS"]
    UI["Interface Web EJS"]:::process
    Auth["Servico de Autenticacao\nSessao + OTP"]:::process
    Authz["Regras de Autorizacao\nMiddleware RBAC /admin"]:::control
    Vitrine["Vitrines do Vendedor\nSomente CSS / JSON Schema\nSem ejs.render dinamico"]:::control
    DAL["Camada de Acesso a Dados\nPrepared Statements mysql2"]:::control
    Upload["Storage de Uploads\nMagic bytes + basename\nDiretorio sem execucao"]:::control
    Audit["Logs e Monitoramento\nAudit Log append-only"]:::datastore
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
  UI --> Groq
  UI --> Pay
```

</details>

### Leitura rápida dos controles no diagrama

| Componente | Controle principal | Risco tratado |
| :--- | :--- | :--- |
| Vitrines do Vendedor | Sem `ejs.render` de conteúdo do usuário; só tema/CSS validado | R10 / RS01 |
| Camada de Acesso a Dados | Prepared statements obrigatórios | R07 / RS02 |
| Storage de Uploads | Magic bytes, `path.basename`, volume sem execução | R06 / RS03 |
| Serviço de Autenticação | Sessão + OTP (componente de fronteira; tratamento detalhado sob Vinicio na Etapa 2) | R01 / R02 (contexto) |
| Middleware RBAC | Checagem de papel no servidor em `/admin` e ações privilegiadas | R18 / R19 (contexto) |
| Audit Log | Registro de uploads rejeitados, alterações de vitrine e consultas anômalas | R08 (apoio a Detect/Respond) |
| Gateway PCI-DSS | Substitui VulnBank; crédito via webhook HMAC | Estratégia Evitar/Compartilhar da Etapa 2 |

Arquivo-fonte do diagrama: [`docs/images/etapa3_arquitetura_segura.mmd`](images/etapa3_arquitetura_segura.mmd). Imagem versionada: [`docs/images/etapa3_arquitetura_segura.svg`](images/etapa3_arquitetura_segura.svg).

---

## 18.4 Decisões de arquitetura

Três decisões foram registradas. Cada uma responde a um risco prioritário do eixo AppSec e aponta o componente afetado no desenho acima.

| ID | Decisão | Risco tratado | Justificativa |
| :--- | :--- | :--- | :--- |
| **D01** | Eliminar a compilação dinâmica de templates nas vitrines; restringir a customização a parâmetros de estilo validados | **R10** | Enquanto o lojista puder enviar EJS para `ejs.render`, o servidor interpreta entrada não confiável como código. Esconder o campo na interface não resolve — a rota `/seller/preview` continua aceitando o payload. |
| **D02** | Centralizar o acesso ao MySQL em uma camada que só admita prepared statements | **R07** | A concatenação esparsa em rotas de busca e login torna a mitigação inconsistente. Com um ponto único (DAL), a regra “entrada do usuário nunca vira SQL” fica verificável por revisão e por SAST. |
| **D03** | Validar uploads no servidor por conteúdo (magic bytes), sanitizar o nome do arquivo e armazenar fora de qualquer path executável | **R06** | Checar só a extensão no cliente (ou no Multer) não impede renomear um web shell. Sem `basename` e sem volume `noexec`, path traversal e execução persistente continuam abertos. |

### Detalhamento

**D01 — Vitrines sem código dinâmico**

* **Problema:** R10 (SSTI → RCE) na customização de loja.
* **Decisão:** Remover `ejs.render` sobre conteúdo fornecido pelo vendedor; persistir apenas paleta/tema validado.
* **Componente afetado:** módulo de lojista / engine de preview (`/seller/preview`).
* **Resultado esperado:** payloads de template deixam de executar no processo Node.js; o risco residual de R10 cai para o nível estimado na Etapa 2 após testes.

**D02 — DAL com SQL parametrizado**

* **Problema:** R07 (SQL Injection) em busca, autenticação e filtros.
* **Decisão:** Toda query com parâmetros externos passa pelo DAL com placeholders `?` do `mysql2`.
* **Componente afetado:** pool MySQL e rotas que hoje montam SQL por concatenação (`/search`, `/login`, correlatos).
* **Resultado esperado:** a entrada do cliente deixa de alterar a árvore da consulta; dump via SQLi deixa de ser trivial.

**D03 — Upload com validação de conteúdo e storage sem execução**

* **Problema:** R06 (web shell / path traversal no upload de produtos e mídias).
* **Decisão:** Inspecionar magic bytes no backend, gravar apenas com `path.basename` e montar o diretório de uploads sem permissão de execução.
* **Componente afetado:** fluxo de upload (Multer / `public/uploads` e rotas de produto do vendedor).
* **Resultado esperado:** arquivos disfarçados de imagem são rejeitados; mesmo um binário que passe por engano não executa no volume da aplicação.

---

## Encaminhamento

Os requisitos **RS01–RS03** e as decisões **D01–D03** alimentam a Etapa 4 (código seguro e testes) no escopo AppSec. Enquanto não houver implementação e evidência empírica, o risco residual permanece o estimado na Etapa 2.
