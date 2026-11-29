# PwnShop — Segurança de Software (Mestrado)

> **Ambiente Acadêmico de Treinamento e Análise de Segurança de Software**  
> **Programa:** Pós-Graduação em Ciência da Computação (PPGCO) — FACOM / Universidade Federal de Uberlândia (UFU)  
> **Disciplina:** PGC308F — Engenharia de Software Seguro (2026)  
> **Repositório:** [https://github.com/vinicio-silva/pwnshop-mestrado.git](https://github.com/vinicio-silva/pwnshop-mestrado.git)  

---

## 👥 Integrantes do Grupo

* **Vinicio Bernardes Silva**
* **Victor Guimarães Silva**
* **Alessandro Ferreira Antônio**

---

## 📌 Portal de Entregáveis da Disciplina

Conforme as diretrizes oficiais do trabalho da disciplina (detalhadas em [docs/enunciado-trabalho.md](docs/enunciado-trabalho.md)), os artefatos e etapas do projeto estão organizados conforme a tabela abaixo:

| Etapa | Descrição | Status | Documento Principal / Link |
| :---: | :--- | :---: | :--- |
| **Etapa 1** | **Casos de Abuso e Modelagem de Ameaças com STRIDE** | Concluída | 📄 **[docs/etapa-1-ameacas-stride.md](docs/etapa-1-ameacas-stride.md)** |
| **Etapa 2** | **Análise, Priorização e Tratamento de Riscos com o NIST CSF** | Concluída | 📄 **[docs/etapa-2-riscos-nist-csf.md](docs/etapa-2-riscos-nist-csf.md)** |
| **Etapa 3** | **Projeto de uma Arquitetura Segura** | Concluída | 📄 **[docs/etapa-3-arquitetura-segura.md](docs/etapa-3-arquitetura-segura.md)** |
| **Etapa 4** | **Código Seguro e Testes de Segurança** | Concluída | 📄 **[docs/etapa-4-codigo-seguro.md](docs/etapa-4-codigo-seguro.md)** |
| **Etapa 5** | Verificação de Vulnerabilidades | Concluída | 📄 **[docs/etapa-5-verificacao-vulnerabilidades.md](docs/etapa-5-verificacao-vulnerabilidades.md)** |
| **Etapa 6** | Monitoramento e Detecção de Intrusões | Concluída | 📄 **[docs/roteiros/etapa-6-deteccao-de-intrusoes.md](docs/roteiros/etapa-6-deteccao-de-intrusoes.md)** |
| **Etapa 7** | **DevSecOps e Apresentação Final** | Concluída | 📄 **[docs/roteiros/etapa-7-devsecops-e-video.md](docs/roteiros/etapa-7-devsecops-e-video.md)** |
| **Slides** | **Apresentação Final da Disciplina (15 slides · 3×5 min)** | Concluída | 📊 **[Apresentação Final (PDF)](docs/apresentacao/Apresentação.pdf)** · 🎬 [Vídeo complementar (YouTube)](https://www.youtube.com/watch?v=5O-8-tFmGWI) |
| **Artigo** | **Artigo Científico (Template SBC Reviews 2025)** | Concluído | 📄 **[Artigo Final (PDF)](docs/artigo/Artigo_PwnShop.pdf)** · 📝 [Fonte LaTeX](docs/artigo/Artigo_PwnShop.tex) · [Guia Overleaf](docs/artigo/README.md) |

---

## 📚 Documentação Técnica Complementar

Para aprofundamento arquitetural e conceitual, a pasta [`docs/complementar/`](docs/complementar/) reúne estes estudos:

1. **[00-product-overview-and-features.md](docs/complementar/00-product-overview-and-features.md):** Visão do produto, personas, funcionalidades, ativos críticos e arquitetura da solução.
2. **[01-system-overview-and-dfd.md](docs/complementar/01-system-overview-and-dfd.md):** Visão do sistema, Diagramas de Fluxo de Dados (DFD Nível 0 e Nível 1) e fronteiras de confiança.
3. **[02-stride-threat-model.md](docs/complementar/02-stride-threat-model.md):** Modelagem de ameaças do PwnShop com o framework STRIDE.
4. **[03-abuse-cases.md](docs/complementar/03-abuse-cases.md):** Casos de abuso e diagramas de sequência de ataques.
5. **[04-glossary-and-theory.md](docs/complementar/04-glossary-and-theory.md):** Glossário de conceitos, siglas e metodologias de segurança.
6. **[05 - functional-requirements.md](<docs/complementar/05 - functional-requirements.md>):** Requisitos funcionais do sistema.
7. **[Galeria de diagramas](docs/images/):** Diagramas do sistema e da arquitetura segura em formatos editáveis e de imagem.

---

## 🚀 Como Executar o Projeto Localmente

O ambiente de execução da aplicação foi totalmente conteinerizado com **Docker** e **Docker Compose**, garantindo portabilidade entre diferentes sistemas operacionais.

### Pré-requisitos
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) (v20+ com Docker Compose v2+)
* Git

### Passo a Passo

1. **Clonar o repositório:**
   ```bash
   git clone https://github.com/vinicio-silva/pwnshop-mestrado.git
   cd pwnshop-mestrado
   ```

2. **Configurar as variáveis de ambiente:**
   Copie o arquivo de exemplo para gerar o `.env` de execução:
   ```bash
   cp .env.example .env
   ```
   *(Opcional: adicione uma chave `GROQ_API_KEY` válida caso deseje interagir com o assistente inteligente de IA).*

3. **Subir a aplicação com Docker Compose:**
   ```bash
   docker compose up --build
   ```
   O Docker Compose provisionará automaticamente:
   * **Banco de Dados:** MySQL 5.7 na porta `3307` (mapeada no host) com importação automática do schema inicial (`database/init.sql`).
   * **Aplicação Web:** Node.js 18 na porta `3000`.

4. **Acessar a aplicação:**
   * Navegador: [http://localhost:3000](http://localhost:3000)
   * Acesso direto ao MySQL (se necessário para inspeção): `localhost:3307`, usuário `root`, senha `root`, banco `pwnshop`.

---

## 👤 Credenciais e Contas de Teste Padrão

Para fins de validação dos fluxos e reprodução dos casos de estudo, as seguintes contas estão pré-configuradas no banco de dados:

| Papel / Perfil | E-mail / Usuário | Senha | Observações |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@pwnshop.local` | `admin123` | Acesso liberado ao painel administrativo `/admin` |
| **Vendedor (Seller)** | `seller@pwnshop.local` | `seller123` | Acesso ao cadastro de produtos e customização da loja |
| **Comprador (Buyer)** | `buyer@pwnshop.local` | `buyer123` | Possui saldo em carteira e histórico de pedidos |
| **Correio Interno (2FA)** | `http://localhost:3000/pwnmail` | — | Interface para captura de códigos OTP e e-mails simulados |

---

## ⚠️ Aviso de Segurança e Ética (Disclaimer)

> **USO EXCLUSIVAMENTE EDUCACIONAL E DE PESQUISA.**  
> Esta aplicação contém vulnerabilidades intencionais introduzidas para treinamento prático em segurança de software, modelagem de ameaças e testes de intrusão.  
> **Não implante esta aplicação em servidores expostos publicamente à Internet.** Os integrantes deste grupo e os autores originais não se responsabilizam pelo uso indevido das informações ou código contidos neste repositório.
