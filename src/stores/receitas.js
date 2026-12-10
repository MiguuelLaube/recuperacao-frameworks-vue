import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useReceitasStore = defineStore('receitas', () => {
  const receitas = ref([])
  const carregando = ref(false)
  const erro = ref('')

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

  return { receitas, carregando, erro, carregar, adicionar, alternar }
})
