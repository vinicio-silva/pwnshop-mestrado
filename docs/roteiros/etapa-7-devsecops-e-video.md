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

[Ver fonte Mermaid do diagrama](../images/etapa7_pipeline_devsecops.mmd).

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

A apresentação deverá cobrir os nove tópicos do enunciado, priorizando decisões e resultados em vez de tentar demonstrar todas as tabelas. A previsão abaixo totaliza aproximadamente **12 minutos**.

| Tempo | Tópico | Conteúdo sugerido | Apresentador sugerido |
|---:|---|---|---|
| **1 min** | Sistema escolhido | PwnShop, objetivo do projeto, usuários e visão geral do marketplace. | Alessandro |
| **1 min 30 s** | Ameaças e casos de abuso | Mostrar ameaças representativas, como IDOR, força bruta em OTP e abuso financeiro. | Victor |
| **1 min** | Riscos prioritários | Explicar como os riscos foram avaliados e destacar R01, R05, R08, R11 e outros prioritários conforme a análise do grupo. | Alessandro |
| **1 min 30 s** | Decisões de arquitetura | Apresentar RS01–RS09, D01–D09 e o diagrama atualizado, enfatizando os controles mais relevantes. | Victor e Vinicio |
| **2 min** | Práticas de código seguro | Resumir as práticas implementadas, testes definidos e evidências; explicar a contribuição de cada eixo. | Vinicio, Victor e Alessandro |
| **1 min** | Verificação de segurança | Mostrar a execução do ZAP, os três achados selecionados, seus impactos e correções propostas. | Victor |
| **1 min** | Regras de detecção | Apresentar RD01–RD03, riscos associados e fluxo de triagem e resposta. | Alessandro |
| **2 min** | Pipeline DevSecOps | Percorrer as oito etapas do pipeline, apresentar as condições de bloqueio e explicar como os resultados retornam ao planejamento. | Vinicio |
| **1 min** | Aprendizados e encerramento | Resumir aprendizados, limitações e próximos passos; todos os integrantes podem contribuir. | Todos |

## Vídeos apresentação final
==>> Link do vídeos aqui  <<==

O vídeo foi baseado nos slides, destacando as decisões principais e a evolução do software ao longo das etapas.

## 5. Organização dos slides

1. **Abertura:** título, integrantes e sistema.
2. **PwnShop:** visão do sistema e funcionalidades relevantes para a segurança.
3. **Ameaças e casos de abuso:** diagrama e dois ou três exemplos.
4. **Riscos:** método de priorização e riscos selecionados.
5. **Arquitetura segura:** diagrama e requisitos principais, incluindo RS07–RS09.
6. **Código seguro:** práticas, testes e evidências.
7. **Verificação:** resultados relevantes do OWASP ZAP.
8. **Detecção:** regras RD01–RD03 e resposta a alertas.
9. **Pipeline DevSecOps:** oito etapas e gates de segurança.
10. **Aprendizados e conclusão:** contribuição do trabalho e evolução do projeto.

## Apresentação ppt/pdf
==>> Link do arquivo da apresentação aqui  <<==

## 6. Checklist da etapa

- [ ] Pipeline DevSecOps documentado com as oito etapas do ciclo.
- [ ] Evidências existentes diferenciadas das atividades ainda propostas.
- [ ] Pelo menos três condições explícitas que bloqueiam o avanço.
- [ ] Fluxo de triagem, contenção e resposta relacionado à Etapa 6.
- [ ] Roteiro da apresentação cobrindo os nove tópicos do enunciado.
- [ ] Participação dos três integrantes planejada.
- [ ] Apresentação e gravação revisadas para duração, clareza e ausência de dados sensíveis.
- [ ] Roteiro, diagrama e demais artefatos versionados no repositório.

## 7. Referências internas

- [Enunciado do trabalho](../enunciado-trabalho.md)
- [Etapa 1 — STRIDE e casos de abuso](../etapa-1-ameacas-stride.md)
- [Etapa 2 — riscos e NIST CSF](../etapa-2-riscos-nist-csf.md)
- [Etapa 3 — arquitetura segura](../etapa-3-arquitetura-segura.md)
- [Etapa 4 — código seguro](../etapa-4-codigo-seguro.md)
- [Etapa 5 — verificação de vulnerabilidades](../etapa-5-verificacao-vulnerabilidades.md)
- [Etapa 6 — detecção de intrusões](etapa-6-deteccao-de-intrusoes.md)
