<script setup>
import { onMounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { useReceitasStore } from './stores/receitas'

const store = useReceitasStore()

// Carrega os dados uma vez, quando o app abre (vale para qualquer rota)
onMounted(() => {
  store.carregar()
})
</script>

<template>
  <header class="topo">
    <p class="marca">Receitas</p>
    <nav aria-label="Menu principal">
      <RouterLink to="/">Lista</RouterLink>
      <RouterLink to="/novo">Nova receita</RouterLink>
      <RouterLink to="/parte3">Parte 3</RouterLink>
    </nav>
  </header>

  <main class="conteudo">
    <RouterView />
  </main>
</template>
