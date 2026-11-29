# Etapa 7 — DevSecOps e Apresentação Final

**Programa:** Pós-Graduação em Ciência da Computação (PPGCO) — FACOM / Universidade Federal de Uberlândia (UFU)  
**Disciplina:** PGC308F — Engenharia de Software Seguro (2026)  
**Sistema analisado:** PwnShop (E-Commerce Multi-Vendor Marketplace)  
**Repositório oficial:** [https://github.com/vinicio-silva/pwnshop-mestrado.git](https://github.com/vinicio-silva/pwnshop-mestrado.git)

---

## Integrantes do grupo

- **Vinicio Bernardes Silva** — DevSecOps, autenticação e infraestrutura
- **Victor Guimarães Silva** — Segurança de aplicações (AppSec)
- **Alessandro Ferreira Antônio** — Governança, finanças e AI Security

## 1. Objetivo e escopo

Esta etapa integra os resultados produzidos ao longo do trabalho e apresenta como a segurança pode acompanhar continuamente o ciclo de desenvolvimento do PwnShop.

O pipeline deste documento é uma **proposta**. Conforme o enunciado, não é necessário implementar uma ferramenta de CI/CD ou executar um pipeline real. As evidências indicadas distinguem os artefatos já documentados das verificações que seriam incorporadas a uma futura automação.

Este roteiro também servirá de base para a apresentação em slides e para a gravação do vídeo final, destacando as decisões principais e a evolução do projeto.

## 2. Pipeline DevSecOps proposto

| Etapa do ciclo | Atividade de segurança | Evidência no projeto ou a produzir | Condição para continuar |
|---|---|---|---|
| **1. Planejamento** | Identificar ativos, fluxos de dados, ameaças STRIDE, casos de abuso e riscos prioritários. | [Etapa 1 — STRIDE e casos de abuso](../etapa-1-ameacas-stride.md) e [Etapa 2 — análise de riscos](../etapa-2-riscos-nist-csf.md). | Riscos prioritários registrados, classificados e atribuídos a responsáveis. |
| **2. Requisitos e arquitetura** | Converter riscos em requisitos verificáveis e decisões de arquitetura segura. | [Etapa 3 — arquitetura segura](../etapa-3-arquitetura-segura.md), com RS01–RS09, D01–D09 e diagrama atualizado. | Requisitos ligados aos riscos e decisões; riscos críticos sem tratamento definido impedem a aprovação do desenho. |
| **3. Implementação segura** | Implementar controles priorizados, revisar as mudanças e evitar a introdução de segredos no código. | [Etapa 4 — código seguro](../etapa-4-codigo-seguro.md), incluindo as práticas demonstradas pelo grupo. | Mudanças revisadas e associadas a requisitos; segredo ou credencial encontrado no código bloqueia a integração. |
| **4. Testes automatizados** | Executar testes funcionais e de segurança para casos válidos, inválidos e não autorizados, incluindo os critérios definidos antes da implementação. | Casos e evidências descritos na Etapa 4; em uma automação futura, resultados de testes associados a cada prática. | Falha em teste de segurança, como acesso indevido a pedido/fatura ou acesso administrativo sem permissão, bloqueia a integração. |
| **5. Análise de código e dependências** | Incorporar análise estática (SAST), busca de segredos e análise de dependências (SCA). Ferramentas como Semgrep, Gitleaks e auditoria das dependências do projeto podem ser avaliadas. | A Etapa 2 propõe verificações como Semgrep e Gitleaks; os resultados dessas análises ainda devem ser produzidos para compor evidência de execução. | Segredo detectado ou vulnerabilidade crítica em dependência sem correção, mitigação ou exceção documentada bloqueia a continuidade. |
| **6. Verificação dinâmica** | Executar DAST ou pentest autorizado em ambiente controlado e analisar os achados. | [Etapa 5 — verificação com OWASP ZAP](../etapa-5-verificacao-vulnerabilidades.md) e evidências em [evidencias/etapa-5/](../evidencias/etapa-5/). | Achado crítico sem análise e tratamento definido bloqueia a implantação. |
| **7. Build e implantação** | Gerar o artefato da versão aprovada e implantá-lo em ambiente controlado; conferir configuração, disponibilidade e controles de segurança após a implantação. | Para uma futura execução: identificação e integridade do artefato, registro da implantação e resultados dos testes de segurança e disponibilidade pós-implantação. | Build malsucedido, configuração insegura ou falha nos testes pós-implantação impede a liberação. |
| **8. Monitoramento e resposta** | Registrar eventos relevantes, avaliar alertas, investigar incidentes e retroalimentar o planejamento de segurança. | [Etapa 6 — monitoramento e detecção](etapa-6-deteccao-de-intrusoes.md), com regras `RD01–RD03` para R01, R11 e R05. | Alertas devem ter responsável, triagem e encaminhamento; incidentes confirmados precisam ser contidos e tratados antes do encerramento. |

### 2.1 Diagrama do pipeline

O fluxo abaixo resume as oito etapas e mostra os pontos em que uma falha interrompe a progressão até que seja corrigida ou formalmente tratada.

![Diagrama do pipeline DevSecOps proposto](../images/etapa7_pipeline_devsecops.png)

[Ver fonte Mermaid do diagrama](../images/etapa7_pipeline_devsecops.mmd) · [Ver diagrama horizontal (16:9) em SVG](../images/etapa7_pipeline_devsecops_horizontal.svg).

As saídas dos losangos que levam aos blocos vermelhos representam reprovação e bloqueio. As setas tracejadas indicam reexecução após correção e o retorno das lições aprendidas ao planejamento.

### 2.2 Condições que bloqueiam a continuidade

As seguintes condições impedem o avanço para a próxima etapa ou a liberação da versão:

1. **Teste de segurança reprovado:** por exemplo, um usuário acessa pedido ou fatura de outra pessoa, ou um perfil comum acessa uma rota administrativa.
2. **Vulnerabilidade crítica sem análise ou tratamento:** achados críticos do SAST, SCA, DAST ou pentest não podem seguir sem correção, mitigação verificada ou exceção formalmente registrada pelo responsável.
3. **Segredo encontrado no repositório:** chaves, senhas, tokens ou credenciais devem ser removidos e tratados; apenas apagar o valor do arquivo não invalida uma credencial já exposta.
4. **Falha em controle de segurança da implantação:** por exemplo, configuração insegura de sessão, autenticação, autorização ou armazenamento de segredos.

Uma exceção deve registrar o risco aceito, justificativa, responsável, controle compensatório e prazo para reavaliação. A exceção não transforma o achado em corrigido.

## 3. Monitoramento e resposta a incidentes

Na operação, as regras de detecção propostas na Etapa 6 geram alertas relacionados a força bruta em OTP (R01), tentativas de IDOR (R11) e inconsistências financeiras ou operações duplicadas na carteira (R05).

O tratamento inicial segue este fluxo:

1. registrar o alerta e preservar os eventos relacionados;
2. encaminhar para triagem e avaliar origem, frequência e contexto;
3. confirmar se há incidente e identificar usuários e recursos afetados;
4. aplicar contenção proporcional conforme a política de segurança;
5. corrigir a causa, verificar a correção e acompanhar novos eventos.

Um alerta isolado não comprova fraude. A suspensão de movimentações financeiras, por exemplo, depende da confirmação de inconsistência e da política aplicável.

## 4. Roteiro da apresentação final e do vídeo

A apresentação foi estruturada em **15 slides** cobrindo integralmente os nove tópicos exigidos pela Seção 32 do enunciado, dividida em **3 blocos de 5 minutos (5 slides por bloco)** com densidade equivalente entre os integrantes (**15 minutos no total**, dentro da janela recomendada de 10 a 15 minutos):

| Bloco / Tempo Total | Apresentador | Slides | Tópicos do Enunciado e Conteúdo Sugerido | Alocação Interna |
| :--- | :---: | :---: | :--- | :--- |
| **Bloco 1 (0:00 – 5:00)**<br>**5 min** | **Alessandro** | **1 a 5** | • **Slide 1 — Abertura:** contexto da disciplina (`PGC308F`), objetivo do trabalho e divisão dos blocos.<br>• **Slide 2 — Sistema escolhido:** PwnShop, perfis, funcionalidades, ativos críticos (`AT01–AT06`) e fronteiras (`TB1–TB3`).<br>• **Slide 3 — Ameaças STRIDE:** metodologia STRIDE-per-Element nos DFDs e panorama das 20 ameaças (`T01–T20`).<br>• **Slide 4 — Casos de abuso:** três cenários de maior impacto (`CA04`, `CA06/CA08`, `CA05/CA10`) e síntese de `CA01–CA10`.<br>• **Slide 5 — Riscos prioritários:** matriz 4×4 (`10` Críticos, `7` Altos, `3` Médios), NIST CSF 2.0 e estratégia híbrida (banimento do VulnBank + PCI-DSS). | Slide 1: `0:30`<br>Slide 2: `1:00`<br>Slide 3: `1:15`<br>Slide 4: `1:00`<br>Slide 5: `1:15` |
| **Bloco 2 (5:00 – 10:00)**<br>**5 min** | **Victor** | **6 a 10** | • **Slide 6 — Requisitos e decisões:** nove requisitos (`RS01–RS09`), nove decisões (`D01–D09`) e mapeamento CWE / OWASP Top 10.<br>• **Slide 7 — Arquitetura segura (página única):** leitura do diagrama horizontal (`TB1–TB3`), controles por eixo e fluxo para MySQL, volume `noexec`, Groq e gateway PCI-DSS.<br>• **Slide 8 — Código seguro (Auth/Sessão/RBAC):** Práticas 3–5 (`RS04`, `RS06`, `RS05`) com `TS05–TS10` (`7/7 PASS`).<br>• **Slide 9 — Código seguro (IDOR/Carteira):** Práticas 1 e 2 (`RS09`, `RS07`), evidência `HTTP 403` em `/order/24` e incremento atômico (`TS03–TS04`, `3/3 PASS`).<br>• **Slide 10 — Código seguro (AppSec):** Práticas 6–8 (`RS01`, `RS02`, `RS03` em `src/security/` e `src/app.js`) com suíte `TS11–TS16` (`6/6 PASS`) e Jest defensivo (`3 suites · 7/7 PASS`). | Slide 6: `1:00`<br>Slide 7: `1:00`<br>Slide 8: `1:00`<br>Slide 9: `1:00`<br>Slide 10: `1:00` |
| **Bloco 3 (10:00 – 15:00)**<br>**5 min** | **Vinicio** | **11 a 15** | • **Slide 11 — Verificação OWASP ZAP:** resumo da varredura (`59` endpoints, `11` alertas), achados `A01–A03` (CSP, Clickjacking, `nosniff`), triagem do alerta Alto de SQLi (`R07/RS02`) e limitação (`91%` HTTP `4xx` sem 2FA).<br>• **Slide 12 — Regras de detecção:** prevenir vs. detectar, regras `RD01–RD03` com eventos de `audit_log` e fluxo pós-alerta em 5 passos.<br>• **Slide 13 — Pipeline DevSecOps (página única):** percurso pelas 8 etapas horizontais, 4 *Security Gates* e retorno contínuo.<br>• **Slide 14 — Critérios de bloqueio e evidências:** 4 condições de parada, política de exceção e distinção entre evidências produzidas (8 práticas, `TS01–16` + Jest) vs. CI proposto.<br>• **Slide 15 — Lições aprendidas e conclusão:** síntese da evolução, limitações conhecidas e encerramento. | Slide 11: `1:15`<br>Slide 12: `1:15`<br>Slide 13: `1:15`<br>Slide 14: `0:45`<br>Slide 15: `0:30` |

## Vídeos apresentação final

Conforme a Seção 32 do enunciado, a apresentação oficial da disciplina é realizada presencialmente com base nos slides finais. Como material complementar de documentação e treinamento, o grupo disponibilizou a apresentação narrada completa (15 slides, 13 min 44 s, legendada em português):

* **Vídeo de documentação da apresentação final (YouTube):** [PwnShop: Da Análise de Ameaças STRIDE ao DevSecOps](https://www.youtube.com/watch?v=5O-8-tFmGWI) *(narração e transcrição produzidas com apoio de IA sobre o roteiro e os slides do grupo; não substitui a apresentação presencial).*

## 5. Organização dos slides

A versão final da apresentação conta com **15 slides** em formato widescreen (`16:9`, `1280×720`), estruturados por blocos equilibrados de apresentação (5 slides por bloco) e com slides de página inteira dedicados à leitura dos diagramas horizontais:

**Bloco 1 — Alessandro (`0:00 – 5:00`)**
1. **Capa:** identificação da disciplina (`PGC308F / FACOM / UFU`), título, integrantes e visão dos 3 blocos de 5 minutos.
2. **Sistema escolhido (PwnShop):** perfis de usuário, funcionalidades centrais, ativos críticos (`AT01–AT06`), fronteiras (`TB1–TB3`) e captura da interface.
3. **Modelagem de ameaças STRIDE:** STRIDE-per-Element aplicada aos DFDs com panorama das 20 ameaças (`T01–T20`).
4. **Casos de abuso (`CA01–CA10`):** destaque para `CA04` (RCE/SSTI), `CA06/CA08` (Account Takeover) e `CA05/CA10` (PII e Fraude) com tabela consolidada.
5. **Priorização de riscos e NIST CSF 2.0:** Matriz de Calor 4×4, estratégia híbrida (*Reduzir*, *Evitar* VulnBank, *Compartilhar* via PCI-DSS) e Top 9 riscos por eixo.

**Bloco 2 — Victor (`5:00 – 10:00`)**
6. **Requisitos (`RS01–RS09`) e decisões (`D01–D09`):** rastreabilidade entre riscos, catálogos CWE / OWASP Top 10 e os três eixos de arquitetura.
7. **Arquitetura segura proposta (página única horizontal):** diagrama vetorial em largura total ([etapa3_arquitetura_segura_horizontal.svg](../images/etapa3_arquitetura_segura_horizontal.svg)).
8. **Código seguro — Autenticação, sessão e RBAC:** Práticas 3–5 (`RS04`, `RS06`, `RS05`) com `TS05–TS10` (`7/7 PASS` em `test-etapa4-vinicio.js`).
9. **Código seguro — Pedidos, carteira e testes:** Práticas 1 e 2 (`RS09`, `RS07`), evidência `403` em `/order/24` e incremento atômico (`TS03–TS04`, `3/3 PASS` em `test-etapa4-alessandro.js`).
10. **Código seguro — AppSec (SSTI, SQLi e Upload):** Práticas 6–8 (`RS01`, `RS02`, `RS03` em `src/security/` e `src/app.js`), evidência de execução e suíte `TS11–TS16` (`6/6 PASS` em `test-etapa4-victor.js`) + Jest (`3 suites · 7/7 PASS`).

**Bloco 3 — Vinicio (`10:00 – 15:00`)**
11. **Verificação automatizada com OWASP ZAP:** achados `A01–A03` e correções, triagem do alerta Alto de SQLi (`POST /register`) e limitações (`91%` `4xx`).
12. **Monitoramento e detecção de intrusões:** eventos do `audit_log`, regras `RD01–RD03` e procedimento padrão pós-alerta em 5 etapas.
13. **Pipeline DevSecOps proposto (página única horizontal):** diagrama vetorial em largura total ([etapa7_pipeline_devsecops_horizontal.svg](../images/etapa7_pipeline_devsecops_horizontal.svg)).
14. **Critérios de bloqueio e evidências do ciclo:** quatro condições de parada dos *Security Gates*, regra de exceção e status produzido (8 práticas, `TS01–16` + Jest) vs. proposto.
15. **Lições aprendidas e encerramento:** síntese prática, ciclo contínuo de engenharia segura e próximos passos técnicos.

## Arquivos da apresentação

* **[Apresentação Final (PDF — 15 slides)](../apresentacao/Apresentação.pdf)**
* **[Código-fonte HTML/CSS da apresentação](../apresentacao/slides.html)**
* **[Backup da versão inicial da apresentação (PDF)](../apresentacao/Apresentação_backup_v1.pdf)**

## 6. Checklist da etapa

- [x] Pipeline DevSecOps documentado com as oito etapas do ciclo e diagrama horizontal legível.
- [x] Evidências existentes diferenciadas das atividades ainda propostas.
- [x] Quatro condições explícitas que bloqueiam o avanço dos *Security Gates*.
- [x] Fluxo de triagem, contenção e resposta relacionado à Etapa 6 (`RD01–RD03`).
- [x] Roteiro da apresentação cobrindo os nove tópicos do enunciado em 3 blocos de 5 minutos (Alessandro, Victor e Vinicio).
- [x] Participação equilibrada dos três blocos planejada.
- [x] Apresentação em PDF revisada página a página quanto à duração, legibilidade e ausência de dados sensíveis.
- [x] Roteiro, diagramas e demais artefatos versionados no repositório.
- [ ] Ensaio final presencial (e eventual gravação complementar opcional) realizado pelo grupo antes da defesa.

## 7. Referências internas

- [Enunciado do trabalho](../enunciado-trabalho.md)
- [Etapa 1 — STRIDE e casos de abuso](../etapa-1-ameacas-stride.md)
- [Etapa 2 — riscos e NIST CSF](../etapa-2-riscos-nist-csf.md)
- [Etapa 3 — arquitetura segura](../etapa-3-arquitetura-segura.md)
- [Etapa 4 — código seguro](../etapa-4-codigo-seguro.md)
- [Etapa 5 — verificação de vulnerabilidades](../etapa-5-verificacao-vulnerabilidades.md)
- [Etapa 6 — detecção de intrusões](etapa-6-deteccao-de-intrusoes.md)
