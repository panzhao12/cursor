import { createApp } from 'vue'
import App from './App.vue'

// Import the component library
import VueComponentLibrary from '@lib/index'

const app = createApp(App)

// Install the component library
app.use(VueComponentLibrary)

app.mount('#app')