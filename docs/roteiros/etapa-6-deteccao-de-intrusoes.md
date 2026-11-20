# Etapa 6 — Monitoramento e Detecção de Intrusões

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

## 1. Introdução

A detecção de intrusões consiste no monitoramento contínuo das atividades de um sistema com o objetivo de identificar comportamentos suspeitos, tentativas de exploração de vulnerabilidades e possíveis violações de segurança.

Diferentemente dos mecanismos de prevenção, que procuram impedir a ocorrência de ataques, os mecanismos de detecção buscam identificar atividades potencialmente maliciosas durante ou após sua execução, permitindo uma resposta adequada a incidentes.

No contexto da aplicação PwnShop, o monitoramento deverá considerar eventos relacionados à autenticação, ao controle de acesso e às operações financeiras realizadas pelos usuários.

## 2. Eventos que devem ser registrados

Para permitir a identificação de comportamentos suspeitos, recomenda-se registrar os seguintes eventos (alinhados aos registros já adotados na tabela `audit_log` da aplicação, como `LOGIN_FAILED`, `OTP_FAILED`, `OTP_LOCKOUT_TRIGGERED`, `OTP_LOCKOUT_BLOCKED`, `UNAUTHORIZED_ADMIN_ACCESS`, `WALLET_TOPUP_*` e `SQLI_ATTEMPT`):

- **Autenticação:** tentativas de login bem-sucedidas e malsucedidas (`LOGIN_FAILED`), falhas e bloqueios de OTP (`OTP_FAILED`, `OTP_LOCKOUT_TRIGGERED`, `OTP_LOCKOUT_BLOCKED`), identificação do usuário, endereço IP e horário da tentativa.
- **Controle de acesso:** tentativas de acesso a recursos protegidos, incluindo respostas de acesso negado (`UNAUTHORIZED_ADMIN_ACCESS`, HTTP `403`) e identificação do usuário envolvido.
- **Operações financeiras:** movimentações da carteira (`WALLET_TOPUP_*`), valores envolvidos, usuário responsável, horário e identificador da operação.
- **Erros e exceções:** falhas inesperadas, erros de processamento, tentativas de injeção (`SQLI_ATTEMPT`) e respostas HTTP relacionadas a operações suspeitas.
- **Alterações de privilégios:** mudanças de perfil, permissões e atribuições de funções aos usuários.

Os registros devem permitir a correlação dos eventos sem armazenar informações sensíveis, como senhas, tokens de autenticação (`OTP`) ou dados confidenciais de pagamento.

## 3. Regras de detecção

### Regra RD01 - Tentativas excessivas de autenticação e força bruta em OTP

| Campo | Descrição |
|---|---|
| Risco observado | **R01** — Bypass de 2FA e sequestro de contas legítimas por força bruta em OTP e tentativas excessivas de login |
| Fonte de dados | Logs de autenticação (`audit_log`: `LOGIN_FAILED`, `OTP_FAILED`, `OTP_LOCKOUT_TRIGGERED`, `OTP_LOCKOUT_BLOCKED`), contendo usuário, endereço IP, horário UTC e resultado da tentativa |
| Condição de alerta | Identificação de **5 ou mais tentativas malsucedidas de login (`LOGIN_FAILED`)** para a mesma conta em um intervalo de 5 minutos, **OU** disparo imediato do evento `OTP_LOCKOUT_TRIGGERED` (após 3 falhas consecutivas em `/verify-otp`, conforme **RS04**) / persistência de requisições bloqueadas (`OTP_LOCKOUT_BLOCKED`) |
| Resposta inicial | Gerar alerta para a equipe responsável, registrar o endereço IP de origem, manter o bloqueio temporário de 15 minutos no segundo fator (`RS04`) e avaliar extensão da restrição caso o atacante alterne contas ou IPs |

### Regra RD02 - Tentativas de acesso indevido a recursos

| Campo | Descrição |
|---|---|
| Risco observado | **R11** — Exposição de faturas e dados pessoais por IDOR (Insecure Direct Object Reference), com acesso não autorizado a pedidos ou faturas de outros usuários |
| Fonte de dados | Logs de requisições e eventos de autorização, contendo usuário autenticado, recurso solicitado e resultado da verificação de acesso (incluindo respostas `HTTP 403`) |
| Condição de alerta | Identificação de 3 ou mais tentativas de acesso negado a recursos pertencentes a outros usuários, em um intervalo de 5 minutos |
| Resposta inicial | Gerar alerta de possível tentativa de exploração de IDOR, registrar as requisições envolvidas e encaminhar o evento para análise da equipe de segurança |

### Regra RD03 - Atividade financeira suspeita

| Campo | Descrição |
|---|---|
| Risco observado | **R05** — Manipulação ou multiplicação indevida do saldo da carteira por condição de corrida (Race Condition) |
| Fonte de dados | Logs de movimentações financeiras e histórico de transações, contendo identificador da carteira e da operação (ou chave de idempotência), valor, horário UTC, resultado do processamento e saldo após a operação |
| Condição de alerta | Gerar alerta se a mesma operação ou chave de idempotência resultar em mais de um débito ou crédito confirmado para a mesma carteira, ou se, após uma movimentação confirmada, o saldo registrado divergir do saldo calculado a partir do histórico de transações. Correlacionar operações da mesma carteira ocorridas na mesma janela de 1 minuto para investigar possíveis concorrências |
| Resposta inicial | Gerar alerta, preservar os registros das operações envolvidas e encaminhar o caso para triagem da equipe responsável. O alerta, por si só, não confirma fraude. Se a triagem confirmar uma inconsistência financeira, aplicar a medida prevista na política de segurança, como suspender temporariamente novas movimentações da carteira enquanto o caso é investigado |

## 4. Procedimento após a geração de um alerta

Após a identificação de um comportamento suspeito, recomenda-se seguir um fluxo inicial de resposta a incidentes:

1. **Registro:** armazenar o alerta e os eventos relacionados, preservando os dados necessários para investigação.
2. **Análise:** verificar a origem, a frequência e o contexto das atividades identificadas, avaliando se representam uma ameaça real ou um comportamento legítimo.
3. **Contenção:** quando houver indícios de atividade maliciosa, aplicar medidas proporcionais para limitar o impacto, como bloqueio temporário de requisições ou suspensão de operações específicas.
4. **Investigação:** identificar os recursos afetados, os usuários envolvidos e a possível extensão do incidente.
5. **Correção e acompanhamento:** aplicar as medidas corretivas necessárias e continuar monitorando o sistema para verificar se o comportamento suspeito foi eliminado.

## 5. Conclusão

O monitoramento e a detecção de intrusões complementam os mecanismos de prevenção implementados na aplicação, permitindo identificar comportamentos suspeitos que eventualmente ultrapassem as barreiras de segurança existentes.

As três regras propostas (**RD01–RD03**) estão relacionadas a riscos previamente identificados no PwnShop, contemplando autenticação, controle de acesso e operações financeiras.

Dessa forma, a adoção de registros adequados, regras de detecção e procedimentos de resposta contribui para aumentar a capacidade de identificar incidentes, reduzir seus possíveis impactos e fortalecer a segurança da aplicação durante sua operação.