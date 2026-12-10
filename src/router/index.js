import { createRouter, createWebHistory } from 'vue-router'
import ListaView from '../views/ListaView.vue'
import NovoView from '../views/NovoView.vue'
import DetalheView from '../views/DetalheView.vue'
import MuralAdocao from '../views/MuralAdocao.vue'
import NaoEncontradoView from '../views/NaoEncontradoView.vue'

const routes = [
  { path: '/', name: 'lista', component: ListaView },
  { path: '/novo', name: 'novo', component: NovoView },
  { path: '/item/:id', name: 'detalhe', component: DetalheView },
  { path: '/parte3', name: 'parte3', component: MuralAdocao },
  // Qualquer outro endereço cai na página 404
  { path: '/:pathMatch(.*)*', name: 'nao-encontrado', component: NaoEncontradoView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
