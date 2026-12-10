<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useReceitasStore } from '../stores/receitas'

const store = useReceitasStore()
const router = useRouter()

const nome = ref('')
const tempoPreparo = ref(30)
const tipo = ref('Doce')
const favorita = ref(false)
const erroNome = ref('')

function salvar() {
  // Nome obrigatório: se estiver vazio, mostra o erro e não salva nada
  if (nome.value.trim() === '') {
    erroNome.value = 'O nome da receita é obrigatório.'
    return
  }
  erroNome.value = ''

  store.adicionar({
    nome: nome.value.trim(),
    tempoPreparo: Number(tempoPreparo.value) || 0,
    tipo: tipo.value,
    favorita: favorita.value,
  })

  // Volta para a lista, onde a receita nova já aparece
  router.push('/')
}
</script>

<template>
  <h1>Nova receita</h1>

  <p v-if="store.carregando">Carregando...</p>

  <form v-else class="formulario" novalidate @submit.prevent="salvar">
    <div class="campo">
      <label for="nome">Nome (obrigatório)</label>
      <input
        id="nome"
        v-model="nome"
        type="text"
        :aria-invalid="erroNome !== ''"
        aria-describedby="erro-nome"
      />
      <p v-if="erroNome" id="erro-nome" class="erro" role="alert">{{ erroNome }}</p>
    </div>

    <div class="campo">
      <label for="tempo">Tempo de preparo (min)</label>
      <input id="tempo" v-model.number="tempoPreparo" type="number" min="1" />
    </div>

    <div class="campo">
      <label for="tipo">Tipo</label>
      <select id="tipo" v-model="tipo">
        <option>Doce</option>
        <option>Salgado</option>
        <option>Bebida</option>
        <option>Lanche</option>
      </select>
    </div>

    <div class="campo campo-checkbox">
      <input id="favorita" v-model="favorita" type="checkbox" />
      <label for="favorita">Favorita</label>
    </div>

    <button type="submit">Salvar receita</button>
  </form>
</template>
