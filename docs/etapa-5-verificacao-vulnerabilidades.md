# Etapa 5 — Verificação Automatizada de Vulnerabilidades

**Programa:** Pós-Graduação em Ciência da Computação / Informática — Mestrado  
**Disciplina:** Tópicos Especiais em Segurança de Software  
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
**Ambiente:** Aplicação executada localmente em `http://localhost:3000`  
**Ferramenta:** OWASP ZAP  
**Tipo de verificação:** Análise automatizada de segurança web.

**Configuração:** Foi realizada uma sessão de verificação utilizando o OWASP ZAP, com análise das requisições HTTP e identificação de possíveis vulnerabilidades e configurações inseguras da aplicação.

**Objetivo:** Identificar possíveis falhas de segurança, interpretar os alertas apresentados pela ferramenta e propor medidas de correção.

## 2. Seleção dos três achados

| **ID** | **Alerta ou achado** | **Relação com OWASP** |
| ------ | -------------------- | -------------------- |
| A01 | Ausência de Content Security Policy | OWASP A05 — Security Misconfiguration |
| A02 | Ausência de proteção contra clickjacking | OWASP A05 — Security Misconfiguration |
| A03 | Ausência de X-Content-Type-Options | OWASP A05 — Security Misconfiguration |

## 3. Análise dos achados

| **ID** | **Alerta ou achado** | **Evidência** | **Possível impacto** | **OWASP/CWE** | **Correção proposta** |
| ------ | -------------------- | ------------ | -------------------- | ------------- | --------------------- |
| A01 | CSP Header Not Set | Relatório do ZAP | Maior exposição a ataques de injeção de conteúdo, incluindo XSS | OWASP A05:2021 / CWE-693 | Implementar Content Security Policy adequada às origens utilizadas pela aplicação. |
| A02 | Missing Anti-clickjacking Header | Relatório do ZAP | Possibilidade de incorporação da aplicação em páginas maliciosas por meio de iframe | CWE-1021 | Configurar X-Frame-Options ou frame-ancestors na CSP. |
| A03 | X-Content-Type-Options Missing | Relatório do ZAP | Possibilidade de interpretação incorreta do tipo de conteúdo pelo navegador | OWASP A05:2021 / CWE-693 | Configurar o cabeçalho X-Content-Type-Options: nosniff. |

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