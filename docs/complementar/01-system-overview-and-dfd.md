# 01 - Visão Geral do Sistema e Diagramas de Fluxo de Dados (DFD)

**Disciplina:** Tópicos Especiais em Segurança de Software (Mestrado)  
**Aplicação Alvo:** PwnShop (E-Commerce Web Application)  
**Stack Tecnológica:** Node.js 18 (Express), EJS, MySQL 5.7, Docker  

---

## 1. Contexto e Objetivos

O **PwnShop** é uma aplicação web de comércio eletrônico construída para simular operações completas de compra e venda online, contemplando três perfis de usuários principais:
1. **Comprador (Buyer):** Navegação e busca de produtos, adição ao carrinho, aplicação de cupons promocionais, compras via carteira virtual interna ou gateway externo (VulnBank), avaliação de produtos e caixa postal interna (PwnMail).
2. **Vendedor (Seller):** Criação e edição de anúncios de produtos com upload de imagens, personalização da vitrine da loja com renderização em tempo real e acompanhamento de receita.
3. **Administrador (Admin):** Gestão de usuários, produtos, pedidos, cupons, aprovação de vendedores e visualização de métricas e trilhas de auditoria (Audit Log).

O objetivo desta etapa é realizar a **decomposição arquitetural** e a modelagem do fluxo de dados por meio de **Diagramas de Fluxo de Dados (DFD - Nível 0 e Nível 1)**, estabelecendo as **Fronteiras de Confiança (Trust Boundaries)** necessárias para a aplicação da metodologia **STRIDE**.

---

## 2. Elementos e Fronteiras de Confiança (Trust Boundaries)

Para a modelagem formal de ameaças, identificam-se as seguintes fronteiras de confiança:

* **TB1 (Internet / Client Boundary):** Separa os clientes externos (navegadores web e ferramentas de ataque) da infraestrutura de servidores da aplicação.
* **TB2 (Application / Internal Services Boundary):** Separa o processo da aplicação Express dos recursos de persistência locais e sistemas de arquivos no container.
* **TB3 (Third-Party / External API Boundary):** Separa a aplicação dos serviços terceirizados (e.g., API de IA Groq / LLaMA, API de pagamentos VulnBank).

---

## 3. DFD Nível 0 (Diagrama de Contexto)

O Diagrama de Nível 0 ilustra a aplicação como um único processo central interagindo com entidades externas e fronteiras de confiança.

![DFD Nível 0 - Diagrama de Contexto](../images/01_dfd_level_0.svg)

<details>
<summary><b>Ver código-fonte Mermaid do diagrama</b></summary>

```mermaid
flowchart TD
    classDef boundary fill:#fff5f5,stroke:#dc2626,stroke-width:2px,stroke-dasharray: 5 5;
    classDef entity fill:#e0e7ff,stroke:#4338ca,stroke-width:2px;
    classDef process fill:#f3e8ff,stroke:#7e22ce,stroke-width:2px;
    classDef datastore fill:#ecfdf5,stroke:#047857,stroke-width:2px;

    subgraph TB1["Fronteira Externa (Internet Boundary - TB1)"]
        EE1["EE1: Usuário / Comprador (Browser)"]:::entity
        EE2["EE2: Vendedor (Browser)"]:::entity
        EE3["EE3: Administrador (Browser)"]:::entity
        EE4["EE4: Atacante Externo"]:::entity
    end

    subgraph TB2["Fronteira da Aplicação (PwnShop Host/Container - TB2)"]
        P0["P0: Sistema PwnShop<br/>(Node.js / Express Web App)"]:::process
        DS1[("DS1: Banco de Dados<br/>MySQL")]:::datastore
        DS2[("DS2: Sistema de Arquivos Local<br/>(Uploads, Invoices, Templates)")]:::datastore
    end

    subgraph TB3["Fronteira de Serviços Externos (Third-Party Boundary - TB3)"]
        EE5["EE5: Provedor LLM / Groq API<br/>(LLaMA 3.3)"]:::entity
        EE6["EE6: Gateway VulnBank<br/>(Cartões Virtuais / Cobranças)"]:::entity
    end

    EE1 -->|"DF1: Requisições HTTP (Navegação, Login, Compras)"| P0
    EE2 -->|"DF2: Requisições HTTP (Upload de Produtos, Preview de Loja)"| P0
    EE3 -->|"DF3: Requisições HTTP (Painel Admin, Relatórios)"| P0
    EE4 -->|"DF4: Requisições Maliciosas (Exploits, Injeções, Bypasses)"| P0

    P0 -->|"DF5: Respostas HTTP (HTML rendered via EJS, JSON, Cookies)"| EE1
    P0 -->|"DF5"| EE2
    P0 -->|"DF5"| EE3
    P0 -->|"DF5"| EE4

    P0 <-->|"DF6: Queries SQL & Resultados"| DS1
    P0 <-->|"DF7: Leitura/Escrita de Arquivos (Uploads, PDFs)"| DS2

    P0 <-->|"DF8: Requisições de Chatbot (HTTPS / JSON)"| EE5
    P0 <-->|"DF9: Transações de Pagamento (HTTPS / API Key)"| EE6
```
</details>

---

## 4. DFD Nível 1 (Decomposição Arquitetural)

No Nível 1, o processo central `P0` é decomposto em subsistemas e manipuladores de rotas, expondo os canais internos onde os dados transitam.

![DFD Nível 1 - Decomposição em Processos e Armazenamento](../images/01_dfd_level_1.svg)

<details>
<summary><b>Ver código-fonte Mermaid do diagrama</b></summary>

```mermaid
flowchart TD
    classDef boundary fill:#fff8f8,stroke:#ef4444,stroke-width:2px,stroke-dasharray: 4 4;
    classDef entity fill:#e0e7ff,stroke:#3730a3,stroke-width:1.5px;
    classDef process fill:#f5f3ff,stroke:#6d28d9,stroke-width:1.5px;
    classDef datastore fill:#ecfdf5,stroke:#065f46,stroke-width:1.5px;

    User["Usuário / Atacante"]:::entity

    subgraph "Camada de Entrada & Roteamento (Express Routing & Middlewares)"
        P1["P1: Autenticação & Sessão<br/>(/login, /register, /verify-otp)"]:::process
        P2["P2: Busca & Catálogo de Produtos<br/>(/, /search, /product/:id)"]:::process
        P3["P3: Gestão de Pedidos & Checkout<br/>(/cart, /checkout, /track)"]:::process
        P4["P4: Gestão do Vendedor<br/>(/seller/preview, /add-product)"]:::process
        P5["P5: Painel Administrativo<br/>(/admin/*, /api/v1/events)"]:::process
        P6["P6: Assistente de IA / Chatbot<br/>(/chat, /chat/init)"]:::process
        P7["P7: Gestão de Arquivos & Invoices<br/>(/invoice, /download, /uploads)"]:::process
        P8["P8: Diagnóstico & Depuração<br/>(/debug/info)"]:::process
    end

    subgraph "Armazenamento de Dados (Persistência)"
        DS1[("DS1: Banco de Dados MySQL<br/>(users, products, orders, audit_log)")]:::datastore
        DS2[("DS2: Sessões em Memória / Cookie<br/>(express-session)")]:::datastore
        DS3[("DS3: Sistema de Arquivos<br/>(public/uploads, public/invoices)")]:::datastore
    end

    subgraph "Serviços Externos"
        EXT_AI["API Externa Groq<br/>(LLM Inference)"]:::entity
        EXT_BANK["API Externa VulnBank<br/>(Payment Gateway)"]:::entity
    end

    %% Fluxos de entrada
    User -->|"HTTP POST /login, /register"| P1
    User -->|"HTTP GET /search?q=..."| P2
    User -->|"HTTP POST /checkout, GET /track/:id"| P3
    User -->|"HTTP POST /seller/preview?template=..."| P4
    User -->|"HTTP GET/POST /admin/*"| P5
    User -->|"HTTP POST /chat"| P6
    User -->|"HTTP GET /invoice?order=..."| P7
    User -->|"HTTP GET /debug/info"| P8

    %% Interações com armazenamento
    P1 <-->|"Leitura/Escrita de Credenciais e OTP"| DS1
    P1 <-->|"Manipulação de Cookie de Sessão"| DS2

    P2 <-->|"Consulta de Produtos e Avaliações"| DS1

    P3 <-->|"Criação de Pedidos e Baixa de Saldo"| DS1
    P3 <-->|"Liquidação / Verificação de Cobrança"| EXT_BANK

    P4 <-->|"Inserção/Edição de Produtos"| DS1
    P4 <-->|"Gravação de Imagens (Multer)"| DS3
    P4 -->|"Renderização Dinâmica EJS (SSTI)"| P4

    P5 <-->|"Consulta Global, Modificação de Roles, Logs"| DS1

    P6 <-->|"Injeção de Histórico e Pedidos no Prompt"| DS1
    P6 <-->|"Envio de Prompt e Recebimento de Texto"| EXT_AI

    P7 <-->|"Leitura Direta de Arquivo no Disco"| DS3
    P7 <-->|"Validação de Ordem"| DS1

    P8 -->|"Leitura de Variáveis de Ambiente & Config"| DS2
```
</details>

---

## 5. Inventário dos Elementos para Análise STRIDE

A tabela a seguir padroniza os identificadores de cada elemento para mapeamento formal de ameaças no documento seguinte (`02-stride-threat-model.md`).

| ID do Elemento | Tipo de Elemento | Nome / Descrição | Fronteira Cruzada |
| :--- | :--- | :--- | :--- |
| **EE1** | Entidade Externa | Comprador / Usuário Regular | TB1 |
| **EE2** | Entidade Externa | Vendedor da Loja | TB1 |
| **EE3** | Entidade Externa | Administrador do Sistema | TB1 |
| **EE4** | Entidade Externa | Atacante Malicioso (Anônimo ou Autenticado) | TB1 |
| **EE5** | Entidade Externa | Serviço de IA Groq (LLaMA API) | TB3 |
| **EE6** | Entidade Externa | Gateway Financeiro VulnBank | TB3 |
| **P1** | Processo | Módulo de Autenticação, Registro e Sessão | TB1 $\to$ TB2 |
| **P2** | Processo | Motor de Busca e Catálogo | TB1 $\to$ TB2 |
| **P3** | Processo | Módulo de Checkout, Pedidos e Rastreamento | TB1 $\to$ TB2 |
| **P4** | Processo | Gestão de Produtos e Preview de Loja do Vendedor | TB1 $\to$ TB2 |
| **P5** | Processo | Painel Administrativo e Auditoria | TB1 $\to$ TB2 |
| **P6** | Processo | Orquestrador de Chatbot e Ferramentas de IA | TB2 $\to$ TB3 |
| **P7** | Processo | Gerenciador de Invoices e Uploads | TB1 $\to$ TB2 |
| **P8** | Processo | Endpoint de Depuração e Diagnóstico | TB1 $\to$ TB2 |
| **DS1** | Data Store | Banco de Dados Relacional MySQL | Interno a TB2 |
| **DS2** | Data Store | Armazenamento de Sessão HTTP e Segredo Criptográfico | Interno a TB2 |
| **DS3** | Data Store | Sistema de Arquivos Local (Uploads, Templates, Invoices) | Interno a TB2 |
| **DF1 - DF9** | Data Flow | Fluxos de Requisições HTTP, Consultas SQL e Chamadas REST | Cruzam TB1, TB2 e TB3 |
