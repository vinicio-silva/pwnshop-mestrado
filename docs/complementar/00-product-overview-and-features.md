# 00 - Especificação do Produto e Arquitetura da Solução (Perspectiva do Product Owner)

**Produto:** PwnShop E-Commerce Marketplace  
**Versão do Documento:** 1.0  
**Contexto:** Documento de Visão de Negócio, Requisitos Funcionais, Personas e Arquitetura Técnica  
**Autor:** Equipe de Produto e Engenharia de Software  

---

## 1. Visão Geral do Produto e Proposta de Valor

O **PwnShop** é uma plataforma moderna de comércio eletrônico no modelo *Multi-Vendor Marketplace* (semelhante a plataformas como Mercado Livre ou Shopify), permitindo que lojistas independentes publiquem seus catálogos de produtos e que compradores finais descubram itens, façam pedidos, acompanhem entregas e efetuem pagamentos.

### Diferenciais Competitivos da Plataforma:
1. **Assistente de Compras Baseado em Inteligência Artificial:** Um chatbot integrado alimentado por modelos de linguagem de última geração (LLaMA via Groq API) que tira dúvidas em tempo real sobre pedidos em andamento e faz recomendações inteligentes com base no catálogo.
2. **Carteira Digital Integrada (PwnWallet):** Sistema nativo de créditos que permite compras instantâneas com um clique, recargas pré-pagas e integração com gateways de cartão virtual.
3. **Comunicação Direta In-App (PwnMail):** Caixa postal interna para cada usuário, eliminando a dependência de e-mails tradicionais externos para entrega de códigos de verificação em duas etapas (2FA/OTP), notificações de faturamento e comunicados da plataforma.
4. **Customização de Vitrines:** Cada lojista parceiro tem autonomia para desenhar e customizar o layout e o slogan de sua página de loja com visualização prévia em tempo real (*Live Storefront Preview*).

---

## 2. Personas e Papéis de Usuário (User Roles)

![Personas e Papéis de Usuário](../images/00_personas.svg)

<details>
<summary><b>Ver código-fonte Mermaid do diagrama</b></summary>

```mermaid
mindmap
  root((PwnShop Personas))
    Visitante Anônimo
      Navegar na vitrine
      Buscar produtos
      Rastrear encomendas públicas
    Comprador Buyer
      Carrinho e Wishlist
      Checkout via Carteira / Cartão
      Avaliação e comentários
      Acesso ao PwnMail 2FA
      Interação com Chatbot de IA
    Vendedor Seller
      Cadastro de catálogo e fotos
      Edição de preços e estoque
      Design da vitrine da loja
      Extrato financeiro e repasses
    Administrador Admin
      Moderação de usuários
      Auditoria e Logs de sistema
      Gestão de cupons globais
      Aprovação de lojistas
      Métricas de vendas da plataforma
```
</details>

### 2.1 Visitante Não Autenticado (*Guest*)
* Pode navegar pelas categorias de produtos e visualizar páginas de detalhes.
* Pode efetuar buscas textuais no catálogo.
* Pode acompanhar o status simplificado de encomendas através da página de rastreio público com código de rastreamento.

### 2.2 Comprador (*Buyer*)
* **Gestão de Perfil:** Gerencia endereço de entrega, telefone e foto de perfil (avatar).
* **Compras & Carteira:** Mantém saldo em carteira virtual, adiciona cupons promocionais e escolhe entre pagamento por saldo ou cartão virtual.
* **Engajamento:** Cria listas de desejos (*Wishlist*), publica avaliações com nota (1 a 5 estrelas) e comentários nos produtos adquiridos.
* **Segurança:** Utiliza autenticação de dois fatores (2FA) com recebimento de tokens de validação diretamente na caixa postal interna PwnMail.

### 2.3 Vendedor (*Seller*)
* Usuário comum promovido a lojista após cadastro de perfil comercial.
* **Gestão de Catálogo:** Criação, edição e exclusão de anúncios de produtos com upload de fotos, definição de estoque e precificação.
* **Página da Loja:** Customização do slogan, apresentação da marca e visualização em tempo real do layout da loja.
* **Painel Financeiro:** Acompanhamento de vendas brutas (*Gross Sales*), retenção da taxa da plataforma (10%), descontos de frete e liquidação líquida dos recebíveis na sua carteira virtual.

### 2.4 Administrador da Plataforma (*Admin*)
* Acesso exclusivo ao painel `/admin`.
* Gestão de contas (promoção de vendedores, desativação de contas e ajuste de saldos de contingência).
* Moderação de catálogo (ativação/desativação de produtos em desacordo com os termos).
* Gestão de campanhas promocionais e cupons de desconto.
* Trilha de auditoria operacional (*Audit Log*) para controle de eventos críticos da plataforma e exportação de pedidos em CSV.

---

## 3. Mapeamento Detalhado das Funcionalidades (Feature Breakdown)

Abaixo estão descritas as regras de negócio e o funcionamento de cada módulo principal do sistema:

---

### 3.1 Módulo de Onboarding e Autenticação

![Sequência de Onboarding e Autenticação 2FA](../images/00_onboarding_sequence.svg)

<details>
<summary><b>Ver código-fonte Mermaid do diagrama</b></summary>

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Usuário / Comprador
    participant Web as Interface Web (EJS)
    participant Auth as Controlador de Autenticação
    participant Mail as PwnMail Service
    participant DB as Banco de Dados MySQL

    Cliente->>Web: Preenche cadastro (Usuário, E-mail, Senha, Telefone)
    Web->>Auth: POST /register
    Auth->>DB: Cria registro do usuário (Bcrypt hash de 12 rounds)
    Auth->>DB: Inicializa saldo inicial de boas-vindas (N10.000) e token de caixa postal
    Auth-->>Web: Redireciona para tela de Login

    Cliente->>Web: Informa credenciais em POST /login
    Web->>Auth: Valida usuário e senha
    Auth->>Auth: Gera código de verificação temporário (OTP - 6 dígitos)
    Auth->>Mail: Envia mensagem com código OTP para a caixa PwnMail do usuário
    Auth-->>Web: Redireciona para tela /verify-otp
    Cliente->>Web: Informa o código recebido no PwnMail
    Web->>Auth: POST /verify-otp
    Auth->>DB: Valida validade e expiração do OTP
    Auth-->>Web: Cria sessão de usuário autenticado (Cookie de sessão)
```
</details>

* **Recuperação de Acesso:** Fluxo de esqueci minha senha (`/forgot-password`) que envia tokens de redefinição de uso único para a caixa postal segura do usuário.

---

### 3.2 Módulo de Catálogo e Descoberta de Produtos

* **Motor de Busca:** Consulta em tempo real por nome de produto, descrição e categoria (`/search?q=`).
* **Filtro por Categorias:** Navegação direta em categorias comerciais (Eletrônicos, Moda, Casa, Acessórios).
* **Página de Detalhes:** Exibição de especificações do item, identificação do lojista vendedor, fotos ampliadas, estoque disponível e lista cronológica de avaliações de outros compradores.
* **Lista de Desejos (*Wishlist*):** Permite aos compradores salvar itens com um clique para compra futura.

---

### 3.3 Módulo de Checkout, Carteira e Pagamentos

O sistema de checkout suporta dois métodos de liquidação financeira:

![Fluxo de Checkout e Pagamento](../images/00_checkout_flowchart.svg)

<details>
<summary><b>Ver código-fonte Mermaid do diagrama</b></summary>

```mermaid
flowchart TD
    Cart["Carrinho de Compras"] --> Checkout["Tela de Checkout (/checkout)"]
    Checkout --> ApplyCoupon{"Aplicar Cupom?"}
    ApplyCoupon -- Sim --> CalcDiscount["Recalcula Total com Desconto"]
    ApplyCoupon -- Não --> ChoosePayment["Escolha do Método de Pagamento"]
    CalcDiscount --> ChoosePayment

    ChoosePayment -->|Método 1: Saldo em Carteira| CheckWallet{"Saldo Suficiente?"}
    CheckWallet -- Sim --> DebitWallet["Debita Valor da Carteira"]
    CheckWallet -- Não --> ErrWallet["Solicita Recarga de Saldo"]

    ChoosePayment -->|Método 2: Gateway VulnBank| CallGateway["Processa Cobrança no Cartão Virtual"]
    CallGateway --> VerifyPayment{"Pagamento Aprovado?"}
    VerifyPayment -- Sim --> ConfirmOrder["Gera Pedido e Cria Fatura"]
    VerifyPayment -- Não --> ErrPayment["Exibe Erro de Pagamento"]

    DebitWallet --> ConfirmOrder
    ConfirmOrder --> DeliveryTrack["Gera Código e Inicia Rastreamento"]
```
</details>

* **Carteira Digital (PwnWallet):**
  * Saldo próprio em moeda local (₦ - Naira/Créditos da Loja).
  * Recarga em tempo real via cartão de crédito virtual.
* **Divisão de Receitas de Marketplace (Split de Pagamento):**
  * Ao concluir a entrega de um pedido, o sistema calcula a comissão da plataforma (taxa padrão de 10%), deduz o custo de envio fixo e credita o valor líquido na carteira do lojista vendedor.
* **Faturamento (*Invoice Generation*):**
  * Geração automática de comprovante e fatura de compra para download pelo cliente.

---

### 3.4 Módulo de Atendimento ao Cliente com IA (Chatbot)

* **Integração com LLM:** Conexão nativa com a API Groq executando o modelo LLaMA 3.3 70B com latência ultrabaixa.
* **Ferramental Contextual (*Tool Calling / Context Injection*):**
  * O assistente tem acesso a ferramentas de consulta para buscar o status de encomendas ativas do usuário e consultar especificações e preços de produtos do catálogo para recomendar itens correlacionados.
* **Interface Conversacional:** Widget flutuante de chat com histórico de mensagens da sessão.

---

### 3.5 Módulo de Auditoria e Governança Operacional

* **Trilha de Auditoria Contínua (*Audit Trail*):**
  * Todas as operações críticas (tentativas de autenticação, alterações de perfil, exclusão de contas, uploads, compras e eventos administrativos) são registradas com carimbo de tempo (timestamp), identificador de usuário, ação executada e endereço IP de origem.
* **Exportação Corporativa:** Capacidade do administrador exportar a listagem consolidada de transações em formato CSV para conciliação contábil.

---

## 4. Ativos Críticos do Negócio a Proteger (Business Assets)

Do ponto de vista do Dono do Software (*Owner*), o sucesso comercial da plataforma depende da salvaguarda rigorosa dos seguintes ativos:

| Categoria do Ativo | Descrição do Ativo | Por que é Crítico para o Dono do Software? |
| :--- | :--- | :--- |
| **Ativo Financeiro** | Saldos da Carteira Virtual e Registros de Transação | Fraudes ou manipulações de recarga causam prejuízo financeiro direto e insolvência operacional. |
| **Dados Pessoais (PII)** | Endereços de entrega, telefones, e-mails e nomes | Violações expõem clientes a riscos de segurança física/digital e geram multas regulatórias pesadas (LGPD/GDPR). |
| **Integridade de Negócio** | Fórmulas de preço, cálculo de comissões e cupons | Bypasses em cupons de desconto ou manipulação de split geram sangria de margem de lucro. |
| **Reputação e Confiança** | Avaliações de produtos e identidade dos lojistas | Modificação maliciosa de comentários ou avaliações forjadas destroem a credibilidade do marketplace. |
| **Disponibilidade Operacional** | Servidor web, banco de dados e APIs externas | Interrupções de serviço durante picos de tráfego resultam em perda imediata de vendas e abandono de carrinhos. |
| **Segredo Tecnológico** | Chaves de criptografia, segredos de API e prompts do chatbot | Vazamentos de credenciais possibilitam acesso indevido à infraestrutura corporativa. |

---

## 5. Arquitetura da Solução e Componentes Tecnológicos

A plataforma adota uma arquitetura em camadas estruturada em microsserviços conteinerizados via Docker:

![Arquitetura da Solução em Camadas](../images/00_architecture_layers.svg)

<details>
<summary><b>Ver código-fonte Mermaid do diagrama</b></summary>

```mermaid
flowchart TD
    subgraph ClientLayer["Camada de Apresentação (Client Side)"]
        Browser["Navegador do Usuário / Dispositivo Móvel"]
        UI_EJS["Interface Renderizada com Bootstrap 5 & EJS"]
    end

    subgraph ServiceLayer["Camada de Aplicação (Express Framework)"]
        Router["Express Routing & Middlewares"]
        AuthService["Serviço de Autenticação & Sessões"]
        CatalogService["Serviço de Catálogo & Busca"]
        OrderService["Serviço de Pedidos, Checkout & Carteira"]
        SellerService["Serviço de Lojistas & Vitrines"]
        AIService["Orquestrador de IA & Contexto"]
        AuditService["Motor de Trilha de Auditoria"]
    end

    subgraph PersistenceLayer["Camada de Persistência & Storage"]
        DB[(Banco de Dados MySQL 5.7)]
        FileSystem[(Sistema de Arquivos Local / Volumes Docker)]
    end

    subgraph ExternalServices["Serviços Conectados Externos"]
        GroqAPI["Groq Cloud API (LLM Inference)"]
        PaymentAPI["Gateway de Cartões Virtuais VulnBank"]
    end

    Browser <--> UI_EJS
    UI_EJS <--> Router
    Router --> AuthService
    Router --> CatalogService
    Router --> OrderService
    Router --> SellerService
    Router --> AIService
    Router --> AuditService

    AuthService <--> DB
    CatalogService <--> DB
    OrderService <--> DB
    SellerService <--> DB
    SellerService <--> FileSystem
    AuditService <--> DB

    AIService <--> DB
    AIService <--> GroqAPI
    OrderService <--> PaymentAPI
```
</details>

### Detalhamento da Stack:
* **Linguagem & Runtime:** JavaScript / Node.js 18 LTS (garantindo compatibilidade com ecossistema moderno e alta concorrência assíncrona).
* **Framework Web:** Express.js com arquitetura MVC modular (controllers, rotas e views).
* **Engine de Visualização:** EJS (*Embedded JavaScript*), permitindo templates dinâmicos de alta performance no servidor.
* **Banco de Dados:** MySQL 5.7 relacional com pool de conexões otimizado (`mysql2`).
* **Manipulação de Mídias:** Multer para ingestão e controle de armazenamento de fotos de produtos e fotos de perfil.
* **Documentos Fiscais:** PDFKit para compilação programática de faturas em PDF.
* **Empacotamento & Deploy:** Docker Compose orquestrando o container de aplicação e o container do banco de dados relacional com volumes persistentes.

---

## 6. Próximos Passos no Ciclo de Vida de Segurança

Com a especificação funcional e arquitetural do produto claramente consolidada neste documento:
1. O documento [`01-system-overview-and-dfd.md`](01-system-overview-and-dfd.md) mapeia como esses fluxos cruzam as fronteiras de confiança em Diagramas de Fluxo de Dados.
2. O documento [`02-stride-threat-model.md`](02-stride-threat-model.md) analisa como cada elemento e fluxo legítimo pode ser violado segundo a metodologia STRIDE.
3. O documento [`03-abuse-cases.md`](03-abuse-cases.md) especifica os cenários adversários concretos que ameaçam esses ativos de negócio e fundamenta os controles técnicos necessários.
