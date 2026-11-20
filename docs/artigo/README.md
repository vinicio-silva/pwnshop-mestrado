# Artigo Científico — PwnShop (Template SBC Reviews 2025)

Esta pasta reúne os arquivos-fonte em LaTeX do artigo final da disciplina **PGC308F — Engenharia de Software Seguro (PPGCO / FACOM / UFU — 2026)**, baseado na classe oficial **SBC Reviews 2025** (`sbcreviews-2025.cls`).

---

## Estrutura dos Arquivos

* [`Artigo_PwnShop.tex`](Artigo_PwnShop.tex) — Documento principal com metadados, resumos e estrutura real das 10 seções (com esqueletos de tabelas, figuras e comentários `% TODO:` orientadores).
* [`refs.bib`](refs.bib) — Base bibliográfica real do trabalho (Shostack, Sindre & Opdahl, NIST CSF 2.0, OWASP Top 10, ASVS, Cheat Sheets, LLM Top 10, ZAP, MITRE CWE e repositório do grupo).
* `sbcreviews-2025.cls`, `aas_macros.sty`, `sectsty.sty`, `apalike-sol.bst` — Arquivos da classe e estilo bibliográfico da SBC.
* `figuras/` — Figuras em alta resolução prontas para importação no LaTeX:
  * [`fig-arquitetura-segura.png`](figuras/fig-arquitetura-segura.png) (`2336×1060`)
  * [`fig-pipeline-devsecops.png`](figuras/fig-pipeline-devsecops.png) (`2336×1060`)
  * [`fig-evidencia-403.png`](figuras/fig-evidencia-403.png)
  * [`fig-evidencia-otp-lockout.png`](figuras/fig-evidencia-otp-lockout.png)
  * [`fig-evidencia-zap-alertas.png`](figuras/fig-evidencia-zap-alertas.png)

---

## Como Compilar e Sincronizar no Overleaf

1. **Compilador obrigatório:** No Overleaf, acesse **Menu → Settings → Compiler** e selecione **XeLaTeX** (ou **LuaLaTeX**). A classe `sbcreviews-2025.cls` utiliza `fontspec` e não aceita `pdfLaTeX`.
2. **Primeiro envio ao projeto do Overleaf:**
   * Envie ou substitua no Overleaf os arquivos `Artigo_PwnShop.tex`, `refs.bib` e toda a pasta `figuras/` (caso a pasta `figuras/` ainda não exista lá, ela pode ser criada e preenchida uma única vez, ou enviada via `.zip` desta pasta).
3. **Iterações seguintes:**
   * Enquanto as figuras estiverem estáveis no Overleaf, basta atualizar o conteúdo de `Artigo_PwnShop.tex` (e `refs.bib` quando houver novas referências), mantendo este repositório Git como fonte única versionada.
4. **Pendências de metadados:** Preencher os ORCIDs reais dos três autores na seção `\author[...]{...}` de `Artigo_PwnShop.tex` antes da entrega final.

---

## Checklist de Redação Incremental por Seção

- [x] Estrutura de pastas, classe SBC limpa, referências reais (`refs.bib`) e figuras exportadas em alta resolução.
- [x] Título, filiação, palavras-chave e resumos PT/EN revisados (sem placeholders do template).
- [ ] **Seção 1:** Introdução.
- [ ] **Seção 2:** Sistema Estudado e Metodologia (PwnShop, ativos `AT01–AT07`, fronteiras `TB1–TB3` e 3 eixos).
- [ ] **Seção 3:** Modelagem de Ameaças (`STRIDE-per-Element`, `T01–T20`) e Casos de Abuso (`CA01–CA10`).
- [ ] **Seção 4:** Análise, Priorização e Tratamento de Riscos (`NIST CSF 2.0`, matriz 4×4 e estratégia híbrida).
- [ ] **Seção 5:** Projeto de Arquitetura Segura (`RS01–RS09`, `D01–D09` e Figura 1).
- [ ] **Seção 6:** Código Seguro e Testes de Segurança (`TS01–TS10` e atualização eventual do backlog AppSec `RS01–RS03`).
- [ ] **Seção 7:** Verificação Automatizada de Vulnerabilidades (`OWASP ZAP`, achados `A01–A03` e triagem/limitações).
- [ ] **Seção 8:** Monitoramento, Detecção de Intrusões (`RD01–RD03`) e Pipeline DevSecOps (Figura 5).
- [ ] **Seções 9 e 10:** Discussão, Limitações, Lições Aprendidas e Conclusão.
- [ ] Revisão final das declarações (`contributions`, `aitools`) e preenchimento dos ORCIDs.
