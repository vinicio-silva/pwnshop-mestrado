01 - Requisitos Funcionais:
---------------------------

| ID   | Requisito funcional                                                                                         | Ator                |
| ---- | ----------------------------------------------------------------------------------------------------------- | ------------------- |
| RF01 | O sistema deve permitir que visitantes naveguem pelas categorias de produtos.                               | Visitante           |
| RF02 | O sistema deve permitir que visitantes visualizem os detalhes de um produto.                                | Visitante           |
| RF03 | O sistema deve permitir a busca de produtos no catálogo.                                                    | Visitante/Comprador |
| RF04 | O sistema deve permitir o rastreamento de encomendas por meio de código de rastreamento.                    | Visitante/Comprador |
| RF05 | O sistema deve permitir o cadastro de usuários.                                                             | Visitante           |
| RF06 | O sistema deve permitir que usuários realizem autenticação.                                                 | Usuário             |
| RF07 | O sistema deve permitir o gerenciamento dos dados do perfil do usuário.                                     | Comprador           |
| RF08 | O sistema deve permitir o gerenciamento do endereço de entrega, telefone e avatar.                          | Comprador           |
| RF09 | O sistema deve permitir que o comprador mantenha saldo em uma carteira virtual.                             | Comprador           |
| RF10 | O sistema deve permitir a utilização de carteira virtual ou cartão virtual como forma de pagamento.         | Comprador           |
| RF11 | O sistema deve permitir a aplicação de cupons promocionais.                                                 | Comprador           |
| RF12 | O sistema deve permitir que o comprador gerencie uma lista de desejos.                                      | Comprador           |
| RF13 | O sistema deve permitir que compradores avaliem produtos adquiridos.                                        | Comprador           |
| RF14 | O sistema deve permitir que compradores publiquem comentários sobre produtos.                               | Comprador           |
| RF15 | O sistema deve permitir autenticação de dois fatores.                                                       | Comprador           |
| RF16 | O sistema deve permitir o acesso à caixa postal interna PwnMail.                                            | Comprador           |
| RF17 | O sistema deve permitir que usuários interajam com o assistente virtual.                                    | Comprador           |
| RF18 | O sistema deve permitir a criação de pedidos.                                                               | Comprador           |
| RF19 | O sistema deve permitir o acompanhamento dos pedidos realizados.                                            | Comprador           |
| RF20 | O sistema deve permitir que usuários solicitem sua promoção a vendedor/lojista.                             | Usuário             |
| RF21 | O sistema deve permitir que vendedores cadastrem produtos.                                                  | Vendedor            |
| RF22 | O sistema deve permitir que vendedores editem produtos.                                                     | Vendedor            |
| RF23 | O sistema deve permitir que vendedores excluam produtos.                                                    | Vendedor            |
| RF24 | O sistema deve permitir que vendedores definam preços e estoque dos produtos.                               | Vendedor            |
| RF25 | O sistema deve permitir que vendedores realizem upload de imagens dos produtos.                             | Vendedor            |
| RF26 | O sistema deve permitir que vendedores personalizem a página de sua loja.                                   | Vendedor            |
| RF27 | O sistema deve permitir que vendedores visualizem uma prévia da personalização da loja.                     | Vendedor            |
| RF28 | O sistema deve permitir que vendedores consultem informações financeiras de suas vendas.                    | Vendedor            |
| RF29 | O sistema deve permitir que administradores gerenciem contas de usuários.                                   | Administrador       |
| RF30 | O sistema deve permitir que administradores promovam usuários a vendedores.                                 | Administrador       |
| RF31 | O sistema deve permitir que administradores desativem contas.                                               | Administrador       |
| RF32 | O sistema deve permitir que administradores ajustem saldos de usuários.                                     | Administrador       |
| RF33 | O sistema deve permitir que administradores moderem produtos do catálogo.                                   | Administrador       |
| RF34 | O sistema deve permitir que administradores gerenciem cupons globais.                                       | Administrador       |
| RF35 | O sistema deve permitir que administradores consultem os registros de auditoria do sistema.                 | Administrador       |
| RF36 | O sistema deve permitir que administradores consultem métricas de vendas da plataforma.                     | Administrador       |
| RF37 | O sistema deve permitir a geração/exportação de relatórios de pedidos.                                      | Administrador       |
| RF38 | O sistema deve permitir o acesso às informações de notas fiscais/invoices associadas aos pedidos.           | Usuário             |
| RF39 | O sistema deve permitir o upload e armazenamento de arquivos relacionados às funcionalidades da plataforma. | Usuário/Vendedor    |


02 - Requisitos Não Funcionais:
-------------------------------

| ID    | Categoria        | Requisito                                                                                                                              |
| ----- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Segurança        | O sistema deve garantir que somente usuários autenticados tenham acesso às funcionalidades que exigem autenticação.                    |
| RNF02 | Segurança        | O sistema deve controlar o acesso às funcionalidades de acordo com o perfil do usuário.                                                |
| RNF03 | Segurança        | O sistema deve proteger as credenciais dos usuários contra armazenamento e exposição indevidos.                                        |
| RNF04 | Segurança        | O sistema deve validar e sanitizar dados fornecidos pelos usuários antes de utilizá-los em operações de processamento ou persistência. |
| RNF05 | Segurança        | O sistema deve proteger as operações que alteram dados contra requisições não autorizadas.                                             |
| RNF06 | Segurança        | O sistema deve impedir que usuários acessem ou alterem recursos pertencentes a outros usuários sem autorização.                        |
| RNF07 | Segurança        | O sistema deve registrar eventos relevantes para fins de auditoria e rastreabilidade.                                                  |
| RNF08 | Segurança        | O sistema deve proteger informações sensíveis contra acesso ou divulgação não autorizados.                                             |
| RNF09 | Disponibilidade  | O sistema deve permanecer disponível para utilização durante o período de operação definido.                                           |
| RNF10 | Desempenho       | O sistema deve responder às solicitações dos usuários dentro de um tempo aceitável para as operações previstas.                        |
| RNF11 | Usabilidade      | O sistema deve apresentar mensagens claras ao usuário quando uma operação não puder ser concluída.                                     |
| RNF12 | Manutenibilidade | O sistema deve possuir uma arquitetura que permita a manutenção e evolução de seus componentes.                                        |
