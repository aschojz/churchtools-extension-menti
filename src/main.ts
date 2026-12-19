import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import { VueQueryPlugin } from '@tanstack/vue-query'
import ui from '@nuxt/ui/vue-plugin'
import App from './App.vue'
import './styles.css'
const host = () => import('./components/Host.vue')
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: host },
    { path: '/edit/:id', name: 'edit', component: host },
    { path: '/moderate', name: 'moderate', component: host },
    { path: '/results/:id', name: 'results', component: host },
    { path: '/join/:session', name: 'join', component: () => import('./components/Join.vue') },
    { path: '/screen/:session', name: 'screen', component: () => import('./components/Screen.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
const app = createApp(App).use(router).use(ui).use(VueQueryPlugin)
router.isReady().then(() => app.mount('#menti'))
