# Etapa 5 — Verificação Automatizada de Vulnerabilidades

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


Esta etapa tem como objetivo realizar a verificação de segurança do **PwnShop**, utilizando ferramentas de análise de vulnerabilidades para identificar possíveis falhas, configurações inseguras e comportamentos que possam comprometer a segurança da aplicação.

A atividade utiliza o **OWASP ZAP (Zed Attack Proxy)** para analisar as requisições HTTP e os componentes da aplicação, permitindo identificar alertas de segurança, avaliar seus possíveis impactos e relacioná-los aos riscos e requisitos de segurança definidos nas etapas anteriores.

A análise será realizada em ambiente local e controlado, respeitando os limites de autorização estabelecidos para a atividade. Os resultados serão documentados por meio de evidências da execução, análise de até três achados relevantes e propostas de correção fundamentadas em boas práticas de desenvolvimento seguro, referências OWASP e CWE.

---

### 1. Verificação de Vulnerabilidades

**Sistema testado:** PwnShop  
**Ambiente:** Aplicação executada localmente em `http://localhost:3000` (Docker / Node.js)  
**Ferramenta:** OWASP ZAP `2.17.0`  
**Data da execução:** `03/11/2026`  
**Tipo de verificação:** Análise automatizada de segurança web (DAST — *Dynamic Application Security Testing*).

**Configuração:** Foi realizada uma única sessão de verificação automatizada utilizando o OWASP ZAP no modo padrão (*Spider* tradicional + *Active Scan* + *Passive Scan*) **sem autenticação prévia** sobre a superfície pública acessível a partir de `http://localhost:3000`. A varredura mapeou **59 endpoints** (91% GET e 8% POST) e registrou **11 tipos de alerta** distintos (1 Alto, 4 Médios, 3 Baixos e 3 Informativos).

**Objetivo:** Identificar possíveis falhas de segurança e configurações inseguras, interpretar os alertas apresentados pela ferramenta considerando seus riscos e limitações (incluindo falsos positivos) e propor medidas de correção.

## 2. Seleção dos três achados

| **ID** | **Alerta ou achado** | **Riscos Relacionados** | **Relação com OWASP** |
| ------ | -------------------- | ----------------------- | --------------------- |
| A01 | Ausência de Content Security Policy | **R13** (Stored XSS em avaliações) / **T14** | OWASP A05:2021 — Security Misconfiguration |
| A02 | Ausência de proteção contra clickjacking | **T17** (Ações não intencionais / CSRF) | OWASP A05:2021 — Security Misconfiguration |
| A03 | Ausência de X-Content-Type-Options | **R06 / T05** (Upload malicioso / MIME sniffing) | OWASP A05:2021 — Security Misconfiguration |

## 3. Análise dos achados

| **ID** | **Alerta ou achado** | **Evidência** | **Possível impacto** | **OWASP / CWE** | **Correção proposta** |
| ------ | -------------------- | ------------- | -------------------- | --------------- | --------------------- |
| A01 | CSP Header Not Set | Relatório do ZAP (`GET /category/all`, Risco Médio / Confiança Alta) | Maior exposição a ataques de injeção de conteúdo, incluindo XSS (`R13`), facilitando execução de scripts não autorizados | OWASP A05:2021 / CWE-693 | Implementar cabeçalho `Content-Security-Policy` adequado às origens utilizadas pela aplicação (ex.: via middleware `helmet`). |
| A02 | Missing Anti-clickjacking Header | Relatório do ZAP (`GET /`, Risco Médio / Confiança Média) | Possibilidade de incorporação da aplicação em páginas maliciosas por meio de `<iframe>`, induzindo ações sem consentimento | OWASP A05:2021 / CWE-1021 | Configurar `X-Frame-Options: SAMEORIGIN` (ou `DENY`) e a diretiva `frame-ancestors 'self'` na CSP. |
| A03 | X-Content-Type-Options Missing | Relatório do ZAP (`GET /category/fashion`, Risco Baixo / Confiança Média) | Possibilidade de interpretação incorreta do tipo de conteúdo (*MIME sniffing*) pelo navegador ao servir uploads ou páginas (`R06`) | OWASP A05:2021 / CWE-693 | Configurar o cabeçalho `X-Content-Type-Options: nosniff` globalmente em todas as respostas HTTP do Express. |

## 3.1 Triagem dos Demais Alertas, Relação com os Riscos e Limitações (Falsos Positivos)

Embora o relatório completo do OWASP ZAP ([05-relatorio-zap-completo.pdf](evidencias/etapa-5/05-relatorio-zap-completo.pdf)) tenha identificado **11 tipos de alerta**, o grupo selecionou os achados **A01–A03** como recorte focado no **hardening transversal de cabeçalhos HTTP (`OWASP A05`)**, cuja mitigação pode ser aplicada de forma centralizada no Express (via `helmet`) beneficiando toda a aplicação. Os demais 8 alertas foram triados conforme a análise abaixo:

* **Alerta de Risco Alto — Injeção SQL (`POST /register`, CWE-89, Confiança Média, Active Scanner):** Este achado correlacionava o risco crítico **`R07`** e o requisito **`RS02`** (Eixo AppSec). A falha não foi selecionada entre os três achados desta etapa porque pertence ao eixo AppSec e já estava catalogada nas Etapas 1–3. Na **Etapa 4**, o eixo AppSec parametrizou busca e logins com *Prepared Statements* (`mysql2` com `?`); o `INSERT` de `/register` já usava placeholders, de modo que o alerta do ZAP foi reinterpretado como falso positivo / ruído de scanner perante o código remediado.
* **Demais Alertas de Risco Médio (2 alertas):**
  * *Ausência de tokens Anti-CSRF* (`CWE-352`): relaciona-se à ameaça **`T17`** (CSRF em exclusão de conta e formulários POST) e já conta com mitigação parcial pelo flag `SameSite=Strict` implementado em `RS05`, demandando complementação com tokens anti-CSRF nas rotas sensíveis.
  * *Sub Resource Integrity (SRI) Attribute Missing* (`CWE-345`): aponta ausência de atributo `integrity` ao referenciar recursos externos, mitigável pela validação de hashes SRI ou hospedagem local estática dos assets.
* **Demais Alertas de Risco Baixo (2 alertas):**
  * *Exposição do cabeçalho `X-Powered-By: Express`* (`CWE-497`): vazamento de tecnologia de servidor, facilmente removível com `app.disable('x-powered-by')` ou `helmet`.
  * *Divulgação de Data e Hora - Unix* (`CWE-497`, Confiança Baixa): alerta típico de ruído heurístico/falso positivo em HTML contendo timestamps numéricos comuns ou identificadores internos, sem impacto direto explorável isoladamente.
* **Alertas Informativos (3 alertas):** *Modern Web Application*, *Solicitação de autenticação identificada* (`POST /login`) e *User Controllable HTML Element Attribute (Potential XSS)* (`CWE-20`, Confiança Baixa) foram classificados como informativos ou dependentes de verificação manual complementar antes de qualquer afirmação de explorabilidade.

**Limitações da Varredura e Falsos Positivos Observados:**
1. **Cobertura sem autenticação (91% de respostas 4xx):** Conforme a própria seção *Insights* do relatório PDF do ZAP, **91% das respostas recebidas durante a sessão retornaram código HTTP `4xx`** (com apenas 4% de respostas `2xx`), pois a varredura ocorreu sem sessão autenticada e sem superação do fluxo 2FA (`/verify-otp`). Como consequência, rotas internas e autenticadas críticas — como `/admin/*`, `/order/:id`, `/seller/preview` e `/wallet/*` — não receberam varredura ativa profunda nesta execução.
2. **Ocorrência de alertas passivos em rotas inexistentes (`HTTP 404`):** No detalhamento do alerta **A01 (CSP Header Not Set)**, o relatório do ZAP listou inclusive a URL `http://localhost:3000/sitemap.xml` com resposta `HTTP 404 Not Found`. Esse comportamento evidencia que alertas de cabeçalho disparam até em páginas padrão de erro e reforça a necessidade de interpretação crítica antes de tratar todos os apontamentos como falhas de aplicação.

## 4. Evidências

Esta seção apresenta as evidências coletadas durante a execução da ferramenta OWASP ZAP na aplicação PwnShop, em ambiente local e controlado.

**Visão geral dos alertas identificados pelo OWASP ZAP**
  ![Visão geral](evidencias/etapa-5/01-zap-sessao-geral.png)

A imagem apresenta o resultado geral da varredura realizada na aplicação, na qual foram identificados 11 alertas de segurança. Esses resultados foram utilizados como base para a seleção dos três achados analisados nesta etapa.

**A01 – Alerta de ausência do cabeçalho Content Security Policy (CSP)**
![Ausência de cabeçalho CSP](evidencias/etapa-5/02-csp-header-not-set.png)

A ferramenta OWASP ZAP identificou a ausência do cabeçalho HTTP `Content-Security-Policy` na resposta da aplicação, utilizando análise passiva. O alerta foi identificado na URL `/category/all`, com classificação de risco médio e confiança alta.

A ausência dessa política reduz a capacidade do navegador de restringir as origens de conteúdo que podem ser carregadas pela aplicação, aumentando a exposição a determinados ataques de injeção de conteúdo, como Cross-Site Scripting (XSS).

Como correção, recomenda-se configurar uma política CSP adequada à aplicação, definindo explicitamente as origens permitidas para carregamento de scripts, estilos, imagens e demais recursos.

**A02 – Alerta de ausência de proteção contra Clickjacking**
![Ausência de proteção contra Clickjacking](evidencias/etapa-5/03-anti-clickjacking-header.png)

A ferramenta OWASP ZAP identificou a ausência de mecanismos de proteção contra ataques de Clickjacking em diferentes páginas da aplicação, incluindo a página inicial (`/`), páginas de categorias e a página de login. O alerta apresentou classificação de risco médio e confiança média.

Essa configuração permite que a aplicação possa ser incorporada em páginas externas por meio de elementos iframe, possibilitando que um usuário seja induzido a interagir com elementos da aplicação sem perceber o contexto real da interação.

Como correção, recomenda-se configurar o cabeçalho HTTP `X-Frame-Options`, utilizando valores como `SAMEORIGIN` ou `DENY`, conforme a necessidade da aplicação. Alternativamente, pode-se utilizar a diretiva `frame-ancestors` do cabeçalho `Content-Security-Policy`.

**A03 – Alerta de ausência do cabeçalho X-Content-Type-Options**
![Ausência de cabeçalho](evidencias/etapa-5/04-x-content-type-options.png)

A ferramenta OWASP ZAP identificou a ausência do cabeçalho HTTP `X-Content-Type-Options` em diferentes páginas da aplicação, incluindo páginas de categorias de produtos e a página de login. O alerta foi identificado por meio de análise passiva.

A ausência desse cabeçalho pode permitir que navegadores realizem a identificação automática do tipo de conteúdo (MIME Sniffing), interpretando uma resposta de maneira diferente daquela declarada pelo servidor. Esse comportamento pode aumentar a exposição a determinados riscos relacionados à interpretação de conteúdo pelo navegador.

Como correção, recomenda-se configurar o cabeçalho HTTP `X-Content-Type-Options` com o valor `nosniff`, garantindo que o navegador respeite o tipo de conteúdo informado pelo servidor.

**Relatório complementar da varredura**

Além das capturas de tela apresentadas nesta seção, foi gerado um relatório em formato PDF pelo OWASP ZAP, contendo os resultados completos da varredura realizada na aplicação. O relatório foi armazenado junto às evidências da etapa e utilizado como material complementar para consulta e rastreabilidade dos alertas identificados.
[Relatório completo zap](evidencias/etapa-5/05-relatorio-zap-completo.pdf)

## 5. Conclusão

A execução da ferramenta OWASP ZAP na aplicação PwnShop permitiu identificar diferentes alertas relacionados à segurança da aplicação web. A partir dos 11 alertas apresentados pela ferramenta, foram selecionados três achados para análise: ausência do cabeçalho Content Security Policy (CSP), ausência de proteção contra Clickjacking e ausência do cabeçalho X-Content-Type-Options.

Os resultados evidenciam a importância da configuração adequada dos mecanismos de segurança HTTP, uma vez que esses recursos contribuem para reduzir a exposição da aplicação a determinados ataques e comportamentos indesejados dos navegadores.

Para cada achado analisado, foram identificados os possíveis impactos e propostas medidas corretivas, como a definição de políticas CSP, a configuração de mecanismos de proteção contra Clickjacking e a utilização do cabeçalho X-Content-Type-Options com o valor `nosniff`.

Por fim, a atividade demonstrou a importância da utilização de ferramentas automatizadas no processo de verificação de segurança, contribuindo para identificar configurações inadequadas e orientar ações de melhoria. Ressalta-se que os alertas apresentados pelo OWASP ZAP devem ser interpretados considerando o contexto da aplicação e que sua identificação, isoladamente, não representa a comprovação da exploração de uma vulnerabilidade.