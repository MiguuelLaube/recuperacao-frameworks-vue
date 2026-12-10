<script setup>
import { ref, computed } from 'vue'
import { useReceitasStore } from '../stores/receitas'
import CardItem from '../components/CardItem.vue'

const store = useReceitasStore()

// Valor escolhido no <select>; só esta página usa, então uma ref local basta
const tipoSelecionado = ref('Todos')

// Lista de tipos sem repetição, para montar as opções do filtro
const tipos = computed(() => [...new Set(store.receitas.map((r) => r.tipo))])

// Lista filtrada: recalcula sozinha quando muda o filtro ou a lista da store
const receitasFiltradas = computed(() => {
  if (tipoSelecionado.value === 'Todos') {
    return store.receitas
  }
  return store.receitas.filter((r) => r.tipo === tipoSelecionado.value)
})

// O pai trata o evento emitido pelo CardItem
function alternarFavorita(id) {
  store.alternar(id)
}
</script>

<template>
  <h1>Lista de receitas</h1>

  <p v-if="store.carregando">Carregando...</p>
  <p v-else-if="store.erro" class="erro" role="alert">{{ store.erro }}</p>

  <template v-else>
    <div class="filtro">
      <label for="filtro-tipo">Filtrar por tipo</label>
      <select id="filtro-tipo" v-model="tipoSelecionado">
        <option>Todos</option>
        <option v-for="tipo in tipos" :key="tipo">{{ tipo }}</option>
      </select>
    </div>

    <p>Mostrando {{ receitasFiltradas.length }} de {{ store.receitas.length }} itens</p>

    <ul class="lista">
      <li v-for="receita in receitasFiltradas" :key="receita.id">
        <CardItem :item="receita" @alternar="alternarFavorita" />
      </li>
    </ul>
  </template>
</template>
