import type { Component } from 'vue'
import SceneGit from '../components/SceneGit.vue'
import SceneSpec from '../components/SceneSpec.vue'
import SceneLiveCanvas from '../components/SceneLiveCanvas.vue'
import SceneJavaBytecode from '../components/SceneJavaBytecode.vue'
import SceneClassLoader from '../components/SceneClassLoader.vue'
import SceneObjectLayout from '../components/SceneObjectLayout.vue'
import SceneHashMap from '../components/SceneHashMap.vue'
import SceneCollectionsSpec from '../components/SceneCollectionsSpec.vue'
import SceneJmmSpec from '../components/SceneJmmSpec.vue'
import SceneLockUpgrade from '../components/SceneLockUpgrade.vue'
import SceneAqsQueue from '../components/SceneAqsQueue.vue'
import SceneSpringFlow from '../components/SceneSpringFlow.vue'
import SceneSpringBean from '../components/SceneSpringBean.vue'
import Card3DPillars from '../components/Card3DPillars.vue'
import Card3DCustomCss from '../components/Card3DCustomCss.vue'
import Card3DThree from '../components/Card3DThree.vue'
import WebCardMotionCanvas from '../components/WebCardMotionCanvas.vue'
import SlotTitle from '../components/slots/SlotTitle.vue'
import SlotConclusion from '../components/slots/SlotConclusion.vue'

/** 网页卡与 3D卡主体组件注册表（数据里通过 componentName 动态匹配） */
export const CARD_COMPONENT_REGISTRY: Record<string, Component> = {
  SceneGit,
  SceneSpec,
  SceneLiveCanvas,
  SceneJavaBytecode,
  SceneClassLoader,
  SceneObjectLayout,
  SceneHashMap,
  SceneCollectionsSpec,
  SceneJmmSpec,
  SceneLockUpgrade,
  SceneAqsQueue,
  SceneSpringFlow,
  SceneSpringBean,
  Card3DPillars,
  Card3DCustomCss,
  Card3DThree,
  WebCardMotionCanvas
}

/** 卡片上/下区域槽位组件注册表 */
export const SLOT_COMPONENT_REGISTRY: Record<string, Component> = {
  SlotTitle,
  SlotConclusion
}

export function resolveCardComponent(name: string): Component | null {
  return CARD_COMPONENT_REGISTRY[name] ?? null
}

export function resolveSlotComponent(name?: string): Component | null {
  if (!name) return null
  return SLOT_COMPONENT_REGISTRY[name] ?? null
}
