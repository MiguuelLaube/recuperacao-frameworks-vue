# Receitas — Recuperação de Frameworks Front-End (Vue.js)

- **Nome:** Miguel Viana Laube
- **RA:** 26180746
- **Tema:** Receitas (último dígito do RA: 6)
- **Repositório (GitHub):** https://github.com/MiguuelLaube/recuperacao-frameworks-vue
- **Site (Vercel):** https://recuperacao-frameworks-vue.vercel.app

Aplicação feita com **Vue 3**, **Vite**, **Vue Router** e **Pinia**. Cada receita tem
`id`, `nome`, `tempoPreparo` (min), `tipo` e `favorita` (sim/não). A lista pode ser
filtrada por `tipo`.

## Rotas

| Rota | O que mostra |
|---|---|
| `/` | Lista de receitas com filtro por tipo |
| `/novo` | Formulário de cadastro |
| `/item/:id` | Detalhe de uma receita (ou "Item não encontrado") |
| `/parte3` | Mural de Adoção corrigido (Parte 3) |
| qualquer outra | Página 404 |

## Como rodar

Pré-requisito: Node.js 20 ou mais novo.

```bash
npm install
npm run dev
```

Abra o endereço que aparece no terminal (normalmente http://localhost:5173).

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Estrutura

```
public/dados.json            receitas iniciais (8 itens)
public/animais.json          dados da Parte 3
src/stores/receitas.js       store Pinia (carregar, adicionar, alternar)
src/components/CardItem.vue  card de uma receita (props + evento)
src/views/ListaView.vue      lista com filtro (computed)
src/views/NovoView.vue       formulário de cadastro
src/views/DetalheView.vue    detalhe /item/:id
src/views/NaoEncontradoView.vue  página 404
src/views/MuralAdocao.vue    Parte 3 corrigida
src/router/index.js          rotas
vercel.json                  redireciona qualquer rota para o index.html
```
