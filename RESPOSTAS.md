# Respostas — Recuperação de Frameworks Front-End

- **Nome:** Miguel Viana Laube
- **RA:** 26180746
- **Tema:** Receitas
- **Repositório (GitHub):** https://github.com/MiguuelLaube/recuperacao-frameworks-vue
- **Site (Vercel):** https://recuperacao-frameworks-vue.vercel.app

---

## Parte 1 — Teórica

### Questão 1 — computed
**Explicação:**
Um `computed` é um valor calculado a partir de outros dados reativos. O Vue guarda o
resultado em cache e só recalcula quando algum dado usado dentro dele muda. No meu
projeto, a lista filtrada depende do tipo escolhido no `<select>` e da lista da store.
Se eu guardasse o resultado em outra `ref`, teria que lembrar de atualizá-la em todo
lugar que muda a lista (filtro trocado, receita nova, favorita alternada). Se esquecer
um desses lugares, a tela fica desatualizada. Com o `computed` isso é automático e não
existe uma segunda cópia dos dados para ficar fora de sincronia.

**No meu projeto:** `src/views/ListaView.vue` — `receitasFiltradas` devolve todas as
receitas quando o filtro é "Todos" ou só as do tipo escolhido. O texto "Mostrando X de
Y itens" e o `v-for` usam esse computed.

```vue
// Lista filtrada: recalcula sozinha quando muda o filtro ou a lista da store
const receitasFiltradas = computed(() => {
  if (tipoSelecionado.value === 'Todos') {
    return store.receitas
  }
  return store.receitas.filter((r) => r.tipo === tipoSelecionado.value)
})
```

```vue
<p>Mostrando {{ receitasFiltradas.length }} de {{ store.receitas.length }} itens</p>
```

### Questão 2 — props e eventos
**Explicação:**
"Props descem, eventos sobem": o componente pai passa os dados para o filho por props,
e o filho avisa o pai por eventos quando algo precisa mudar. No meu projeto a
`ListaView` (pai) passa cada receita para o `CardItem` (filho) pela prop `item`. Quando
clico em "Marcar como favorita", o card não altera a prop: ele emite `alternar` com o
id, e o pai chama a ação da store. A prop pertence ao pai; se o filho alterasse,
o Vue avisa no console, e ficaria difícil saber quem mudou o dado. Mantendo um único
dono (a store), todas as telas continuam iguais.

**No meu projeto:** `src/components/CardItem.vue` — `defineProps` com `type` e
`required`, e `defineEmits` emitindo o id da receita:

```vue
const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['alternar'])

// O card não muda a prop: só avisa o pai qual receita deve ser alternada
function pedirAlternar() {
  emit('alternar', props.item.id)
}
```

`src/views/ListaView.vue` — o pai escuta o evento com `@alternar` e quem muda o dado é
a store:

```vue
<CardItem :item="receita" @alternar="alternarFavorita" />
```

```vue
// O pai trata o evento emitido pelo CardItem
function alternarFavorita(id) {
  store.alternar(id)
}
```

### Questão 3 — Pinia
**Explicação:**
A lista de receitas é usada em várias páginas. Se ela fosse uma `ref` dentro da
`ListaView`, a página `/novo` não teria como adicionar uma receita que aparecesse na
lista, e a página `/item/:id` não teria como achar a receita. Além disso, a `ref` some
quando a página é desmontada ao trocar de rota. A store Pinia guarda a lista em um lugar
só, que continua existindo enquanto o app está aberto, e todas as páginas leem e alteram
os mesmos dados. Usam a store: `App.vue` (chama `carregar`), `ListaView.vue` (lista,
filtro e alternar), `NovoView.vue` (adicionar) e `DetalheView.vue` (buscar por id e
alternar). Uma `ref` local basta para o filtro `tipoSelecionado` e para os campos do
formulário (`nome`, `erroNome`): só uma página usa esses valores.

**No meu projeto:** `src/stores/receitas.js` — estado e ações da store:

```js
export const useReceitasStore = defineStore('receitas', () => {
  const receitas = ref([])
  const carregando = ref(false)
  const erro = ref('')
```

```js
  // Cria uma receita nova com o próximo id livre
  function adicionar(receita) {
    const maiorId = Math.max(0, ...receitas.value.map((r) => r.id))
    receitas.value.push({ id: maiorId + 1, ...receita })
  }

  // Inverte o campo sim/não (favorita) da receita com esse id
  function alternar(id) {
    const receita = receitas.value.find((r) => r.id === id)
    if (receita) {
      receita.favorita = !receita.favorita
    }
  }
```

`src/views/ListaView.vue` — exemplo de `ref` local suficiente:

```js
// Valor escolhido no <select>; só esta página usa, então uma ref local basta
const tipoSelecionado = ref('Todos')
```

### Questão 4 — rotas e publicação
**Explicação:**
`/item/2`: o router cai na rota `/item/:id` com `id = "2"`; a `DetalheView` procura a
receita de id 2 na store e mostra "Lasanha à bolonhesa". `/item/999`: cai na mesma rota,
mas nenhuma receita tem esse id, então aparece "Item não encontrado". `/abc`: não bate
com nenhuma rota e cai na rota curinga `/:pathMatch(.*)*`, que mostra a página 404.
O `vercel.json` é necessário porque o site publicado só tem um `index.html`. Sem ele, ao
digitar `/item/2` a Vercel procura um arquivo `/item/2`, não acha e devolve o 404 dela,
e o Vue nem chega a carregar. O `rewrite` manda qualquer endereço para o `index.html`,
e o Vue Router lê a URL e mostra a página certa.

**No meu projeto:** `src/router/index.js` — as rotas, incluindo a 404:

```js
const routes = [
  { path: '/', name: 'lista', component: ListaView },
  { path: '/novo', name: 'novo', component: NovoView },
  { path: '/item/:id', name: 'detalhe', component: DetalheView },
  { path: '/parte3', name: 'parte3', component: MuralAdocao },
  // Qualquer outro endereço cai na página 404
  { path: '/:pathMatch(.*)*', name: 'nao-encontrado', component: NaoEncontradoView },
]
```

`src/views/DetalheView.vue` — encontra o item a partir do endereço:

```js
// O id vem do endereço (/item/2 -> "2") como texto; por isso o Number()
const receita = computed(() =>
  store.receitas.find((r) => r.id === Number(route.params.id))
)
```

```vue
  <section v-else>
    <h1>Item não encontrado</h1>
```

`vercel.json`:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### Questão 5 — fetch e estados da tela
**Explicação:**
O `fetch` e o `resposta.json()` devolvem Promises, porque demoram (rede e leitura do
corpo). O `await` pausa a função `carregar` até a Promise terminar e entrega o valor
pronto. Se eu tirasse o `await` de `resposta.json()`, `dados` seria uma Promise, não um
array. `receitas.value` viraria essa Promise e a `ListaView` quebraria ao chamar
`.filter` e `.map`, com o erro "... is not a function" no console (foi exatamente o
problema da linha 11 da Parte 3). Para os estados da tela, a store tem `carregando` e
`erro`: a tela mostra "Carregando..." enquanto busca e a mensagem de erro se o fetch
falhar. O `finally` desliga o carregando nos dois casos.

**No meu projeto:** `src/stores/receitas.js`:

```js
  // Busca public/dados.json e guarda a lista na store
  async function carregar() {
    carregando.value = true
    erro.value = ''
    try {
      const resposta = await fetch('/dados.json')
      if (!resposta.ok) {
        throw new Error(`Erro HTTP ${resposta.status}`)
      }
      const dados = await resposta.json()
      receitas.value = dados
    } catch (e) {
      erro.value = 'Não foi possível carregar as receitas. Tente recarregar a página.'
      console.error(e)
    } finally {
      carregando.value = false
    }
  }
```

`src/views/ListaView.vue`:

```vue
  <p v-if="store.carregando">Carregando...</p>
  <p v-else-if="store.erro" class="erro" role="alert">{{ store.erro }}</p>
```

---

## Parte 3 — Código pronto

Corrigi um problema por vez, rodando o projeto e olhando a tela e o console (F12) depois
de cada correção. Cada correção está em um commit separado. A ordem abaixo é a ordem em
que os problemas apareceram (um erro escondia o outro). As linhas são as do arquivo
original.

### Problema 1
- **Linha:** 42
- **O que observei** (tela e console): a tela de `/parte3` ficou em branco (só o menu
  aparecia). No console:
  `[Vue warn]: Property "animal" was accessed during render but is not defined on instance.`
  e `TypeError: Cannot read properties of undefined (reading 'disponivel')`.
- **Causa:** `v-for` e `v-if` no mesmo elemento. No Vue 3 o `v-if` é avaliado antes do
  `v-for`, então a variável `animal` ainda não existe quando o `v-if` roda. O filtro de
  disponível deve ficar no `computed`.
- **Correção:** tirei o `v-if` do `<li>` e coloquei `.filter(a => a.disponivel)` no
  `computed` `filtrados`.

```vue
const filtrados = computed(() =>
  animais.value
    .filter(a => a.disponivel)
    ...
)
```

```vue
<li v-for="animal in filtrados" :key="animal.id">
```

### Problema 2
- **Linha:** 11
- **O que observei** (tela e console): depois da correção anterior a tela apareceu, mas
  mostrava "Mostrando 0 de animais" e nenhum animal. No console:
  `TypeError: animais.value.filter is not a function`.
- **Causa:** faltava `await` em `resposta.json()`. Sem ele, `dados` é uma Promise, e
  Promise não tem `.filter`.
- **Correção:**

```js
const dados = await resposta.json()
```

### Problema 3
- **Linha:** 18
- **O que observei** (tela e console): sem erro no console. Ao escolher "Gato", o Thor
  (que é cachorro) passou a aparecer como "Thor (Gato)". Ao voltar para "Todas", ele
  continuava "Gato": o dado foi alterado.
- **Causa:** `a.especie = especie.value` é uma **atribuição**, não uma comparação. Ela
  troca a espécie de todos os animais e sempre retorna um texto (verdadeiro), então
  nenhum animal é filtrado.
- **Correção:** usar comparação estrita `===`.

```js
.filter(a => especie.value === 'Todas' || a.especie === especie.value)
```

### Problema 4
- **Linha:** 22
- **O que observei** (tela e console): o texto aparecia "Mostrando 3 de animais", sem o
  total. Nenhum erro no console.
- **Causa:** `animais` é uma `ref`; dentro do `<script>` o array fica em `animais.value`.
  `animais.length` é `undefined`, e o template mostra vazio.
- **Correção:**

```js
const total = computed(() => animais.value.length)
```

Resultado: "Mostrando 3 de 4 animais" (3 disponíveis de 4 no arquivo).

### Problema 5
- **Linha:** 29
- **O que observei** (tela e console): digitando "lu" no campo de busca a lista não
  mudava (continuava com os 3 animais). Nenhum erro no console.
- **Causa:** `:value` só liga o dado para o campo (mão única). O texto digitado não volta
  para a `ref` `busca`, então o filtro sempre usa texto vazio.
- **Correção:** `v-model` faz a ligação nos dois sentidos.

```vue
<input id="busca" v-model="busca" />
```

Resultado: digitando "lu" aparece só "Luna (Gato)" — "Mostrando 1 de 4 animais".

---

## Declaração de uso de IA

- **Ferramentas usadas:** Claude (Anthropic), pelo Claude Code.
- **Para quê:** gerar a estrutura do projeto e o código da Parte 2, testar as telas e as
  rotas no navegador, localizar e corrigir os problemas da Parte 3 (registrando as
  mensagens do console) e redigir uma primeira versão destas respostas.
- **O que eu conferi ou mudei no que a IA gerou:**
  - Testei todas as telas no navegador: lista, filtro por tipo, botão de favorita,
    cadastro (inclusive com o nome vazio), detalhe, página 404 e `/parte3`.
  - Conferi as respostas das Partes 1 e 3 geradas pela IA, comparando cada trecho citado
    com o código do repositório.
  - Configurei o repositório no GitHub e deixei ele público.
  - Fiz a publicação na Vercel, importando o repositório, e conferi o site publicado.
  - Fiz as conexões entre as ferramentas (GitHub, Vercel e o Claude Code) e pesquisei
    skills que pudessem ajudar no trabalho.
