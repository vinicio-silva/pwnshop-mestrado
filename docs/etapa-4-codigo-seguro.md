# Etapa 4 — Código Seguro e Testes de Segurança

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

Esta etapa tem como objetivo demonstrar a aplicação prática dos princípios de desenvolvimento seguro no **PwnShop**, utilizando como referência os riscos identificados na [Etapa 2 (docs/etapa-2-riscos-nist-csf.md)](etapa-2-riscos-nist-csf.md) e os requisitos de segurança e decisões arquiteturais definidos na [Etapa 3 (docs/etapa-3-arquitetura-segura.md)](etapa-3-arquitetura-segura.md).

Para manter a continuidade com as etapas anteriores e distribuir as atividades entre os integrantes, as contribuições serão organizadas de acordo com os respectivos eixos de responsabilidade definidos na Etapa 3, relacionando cada prática implementada aos riscos, requisitos de segurança e decisões arquiteturais correspondentes.

Cada prática será documentada por meio da contextualização do risco, definição prévia de testes de segurança, apresentação da implementação ou abordagem proposta e descrição dos resultados esperados. Dessa forma, busca-se demonstrar não apenas a identificação das vulnerabilidades, mas também a aplicação de medidas concretas para prevenir ou reduzir sua exploração.

## 21.1 Testes antes da implementação

#### Prática: Controle de autorização de acesso a faturas

**Rastreabilidade:**
- **Risco:** R11 — IDOR em faturas e dados pessoais.
- **Requisito:** RS09 — Autorização de acesso a faturas.
- **Vulnerabilidade:** CWE-639 — Authorization Bypass Through User-Controlled Key.
- **Decisão arquitetural:** D09 — Autorização Server-Side de Faturas.

| **Teste** | **Entrada ou ação** | **Resultado esperado** |
|---|---|---|
| **TS01 — Acesso autorizado** | Um usuário autenticado solicita uma fatura que pertence à sua própria conta, utilizando um identificador válido. | A solicitação é autorizada e o sistema retorna o conteúdo da fatura solicitada (HTTP 200 OK). |
| **TS02 — Tentativa de acesso indevido (IDOR)** | Um usuário autenticado altera o identificador da fatura na requisição para acessar uma fatura pertencente a outro usuário. | O backend identifica que a fatura não pertence ao solicitante, bloqueia o acesso e retorna HTTP 403 Forbidden, sem disponibilizar qualquer dado da fatura. |

## Fase 1 — Aplicação vulnerável (antes da correção)

**TS01 — Acesso autorizado**:
- Usuário identificado como "Alessandro" criou um pedido e ao acessar seu perfil, o pedido aparece em "My Orders":
![alt text](images/tests/RS09/image.png)

- Ao clicar em "View Details", a aplicação exibe os detalhes do pedido e na barra de endereços, é mostrado a rota e o identificador do pedido cujo valor é 24.
![alt text](images/tests/RS09/image-1.png)

**TS02 — Tentativa de acesso indevido (IDOR)**:

Em outra janela, foi realizado o login com outra conta de usuário.
![alt text](images/tests/RS09/image-2.png)

Esse usuário não possui nenhum pedido. Para reproduzir essa vulnerabilidade, na mesma janela em que o usuário "João Carlos" está autenticado, mas que não é o dono do pedido 24, vamos acessar diretamente pela barra de endereços o pedido que pertence ao outro usuário.

Ex.: http://localhost:3000/order/24
![alt text](images/tests/RS09/image-3.png)

Usuário consegue acessar o pedido do outro usuário:
![alt text](images/tests/RS09/image-4.png)

Além disso, podemos notar através dos logs da aba Rede que a aplicação retorna código http 200, indicando sucesso na operação.
![alt text](images/tests/RS09/image-5.png)

## Fase 2 — Implementação

Atualmente a rota que recebe a requisição para acessar o os pedidos /order/:id verifica apenas se o usuário está autenticado, mas não valida se o usuário realmente possui permissão para acessar o pedido. vamos aplicação uma correção para que seja recuperado também o id do usuário da requisição e ele seja utilizado para verificar se a requisição vem do usuário que é dono do pedido.

