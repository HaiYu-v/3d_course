import type { App } from 'vue'
import {
  Button,
  ConfigProvider,
  InputNumber,
  Slider,
  Switch,
  Tag
} from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'

export function setupAntd(app: App) {
  app.use(ConfigProvider)
  app.use(Button)
  app.use(Slider)
  app.use(InputNumber)
  app.use(Switch)
  app.use(Tag)
}
