import { createApp } from 'vue'
import App from './App.vue'
import router from '@core/router'
import './style.css'
import { VueQueryPlugin } from '@tanstack/vue-query'

const app = createApp(App)

app.config.errorHandler = (err, instance, info) => {
  console.error('Error global:', err)
  console.warn('Componente donde ocurrió:', instance)
  console.warn('Más información:', info)
}

app.use(router).use(VueQueryPlugin).mount('#app')
