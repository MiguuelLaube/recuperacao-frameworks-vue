<script setup>
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useReceitasStore } from '../stores/receitas'

const route = useRoute()
const store = useReceitasStore()

// O id vem do endereço (/item/2 -> "2") como texto; por isso o Number()
const receita = computed(() =>
  store.receitas.find((r) => r.id === Number(route.params.id))
)
</script>

<template>
  <p v-if="store.carregando">Carregando...</p>
  <p v-else-if="store.erro" class="erro" role="alert">{{ store.erro }}</p>

  <section v-else-if="receita" class="detalhe">
    <h1>{{ receita.nome }}</h1>
    <p>Id: {{ receita.id }}</p>
    <p>Tipo: {{ receita.tipo }}</p>
    <p>Tempo de preparo: {{ receita.tempoPreparo }} min</p>
    <p>Favorita: {{ receita.favorita ? 'sim' : 'não' }}</p>
    <button type="button" @click="store.alternar(receita.id)">
      {{ receita.favorita ? 'Desmarcar favorita' : 'Marcar como favorita' }}
    </button>
  </section>

  <section v-else>
    <h1>Item não encontrado</h1>
    <p>Não existe receita com o id {{ route.params.id }}.</p>
  </section>

  <p><RouterLink to="/">Voltar para a lista</RouterLink></p>
</template>
