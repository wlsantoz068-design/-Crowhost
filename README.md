# CrowHost (.rs)

Projeto Cloudflare Pages com frontend estático, Pages Functions e banco D1.

## O que já funciona
- Site responsivo com identidade `.rs`
- Cadastro, login, sessão por cookie HttpOnly
- Painel do cliente e abertura/listagem de pedidos
- Abertura/listagem de chamados de suporte
- Área administrativa protegida por papel `admin`
- Cadastro/edição de planos pelo administrador (começa sem planos)
- API REST em `/api/*`

## O que precisa configurar na Cloudflare
1. Crie um projeto Pages e envie este repositório (ou faça upload pelo método compatível).
2. Crie um banco D1 chamado `crowhost-db`.
3. Copie o ID do banco D1 e substitua `REPLACE_WITH_YOUR_D1_DATABASE_ID` em `wrangler.toml`.
4. Execute `schema.sql` no banco D1 com `npx wrangler d1 execute crowhost-db --remote --file=./schema.sql`.
5. Em Pages > Settings > Functions > D1 database bindings, adicione:
   - Variable name: `DB`
   - Database: `crowhost-db`
6. Faça o deploy. As sessões usam tokens aleatórios, armazenados como hash no D1, e cookie HttpOnly/Secure.

## Tornar sua conta administradora
Cadastre sua conta normalmente no site. Depois, no console D1, execute:
```sql
UPDATE users SET role = 'admin' WHERE email = 'SEU_EMAIL';
```
Não deixe uma conta administrativa exposta ou compartilhe sua senha.

## Planos
A área administrativa permite cadastrar os planos quando você decidir preços e limites. Por padrão, a tabela começa vazia.

## Integrações ainda necessárias para operação comercial completa
- **Pagamento:** conectar um provedor (ex.: Mercado Pago ou Stripe), configurar credenciais e webhook para confirmar pagamentos.
- **Provisionamento:** conectar o provedor real de hospedagem/servidores (API de painel ou cloud) para criar, suspender e cancelar serviços.
- **Domínio e e-mail:** configurar domínio próprio, DNS, SPF/DKIM e e-mail de suporte.
- **Políticas:** publicar termos, privacidade, política de reembolso e dados empresariais aplicáveis.

O fluxo de pedido já registra solicitações no banco, mas **não cobra nem provisiona hospedagem automaticamente** até essas integrações serem configuradas.

## Desenvolvimento local
Use Wrangler com Pages:
```bash
npm install
npx wrangler pages dev public
```
Configure `DB` e `SESSION_SECRET` no ambiente local. Para deploy:
```bash
npx wrangler pages deploy public
```
