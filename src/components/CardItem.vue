<script setup>
import { RouterLink } from 'vue-router'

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
</script>

<template>
  <article class="card">
    <h2>{{ item.nome }}</h2>
    <p>Tipo: {{ item.tipo }}</p>
    <p>Tempo de preparo: {{ item.tempoPreparo }} min</p>
    <p>Favorita: {{ item.favorita ? 'sim' : 'não' }}</p>
    <div class="card-acoes">
      <button type="button" :aria-pressed="item.favorita" @click="pedirAlternar">
        {{ item.favorita ? 'Desmarcar favorita' : 'Marcar como favorita' }}
      </button>
      <RouterLink :to="`/item/${item.id}`">Ver detalhes</RouterLink>
    </div>
  </article>
</template>
