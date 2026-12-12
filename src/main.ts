import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import pinia from './store'
import { setupAntd } from './plugins/antd'
import { setupDirectives } from './directives'
import './style.css'

const app = createApp(App)

app.use(pinia)
app.use(router)
setupAntd(app)
setupDirectives(app)

app.mount('#app')
