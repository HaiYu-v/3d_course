import { readFileSync } from 'node:fs'

const PRESETS = {
  'java-full': {
    id: 'java-full',
    title: 'Java 并发与 JVM 底层原理 · 3D 全景信息图',
    timelineNodes: [
      {
        id: 'ch-1',
        shortLabel: '01 内存与字节码',
        title: 'JVM 内存布局与类加载',
        gapGrids: 2,
        topBoard: {
          id: 'b-1-top',
          title: '对象内存布局 & 类加载',
          rows: [
            {
              id: 'r-1',
              cells: [
                { id: 'c-1', kind: '3d', title: '类加载双亲委派', componentKey: 'SceneClassLoader' },
                { id: 'c-2', kind: '3d', title: '对象头与对齐填充', componentKey: 'SceneObjectLayout' },
              ],
            },
          ],
        },
      },
      {
        id: 'ch-2',
        shortLabel: '02 锁升级与 AQS',
        title: 'synchronized 锁升级与 AQS 队列',
        gapGrids: 2,
        topBoard: {
          id: 'b-2-top',
          title: '并发同步原语',
          rows: [
            {
              id: 'r-2',
              cells: [
                { id: 'c-3', kind: '3d', title: '锁升级状态机', componentKey: 'SceneLockUpgrade' },
                { id: 'c-4', kind: '3d', title: 'AQS 同步等待队列', componentKey: 'SceneAqsQueue' },
              ],
            },
          ],
        },
      },
    ],
  },
  'java-compact': {
    id: 'java-compact',
    title: 'Java 核心容器与 Spring 流程 · 精简版',
    timelineNodes: [
      {
        id: 'ch-1',
        shortLabel: '01 HashMap',
        title: 'HashMap 与红黑树演进',
        gapGrids: 2,
        topBoard: {
          id: 'b-1-top',
          title: '容器结构',
          rows: [
            {
              id: 'r-1',
              cells: [{ id: 'c-1', kind: '3d', title: 'HashMap 槽位与扩容', componentKey: 'SceneHashMap' }],
            },
          ],
        },
      },
    ],
  },
  'blank-two-stage': {
    id: 'blank-two-stage',
    title: '空白双阶段对比信息图',
    timelineNodes: [
      {
        id: 'stage-1',
        shortLabel: '阶段一',
        title: '现状与问题拆解',
        gapGrids: 2,
      },
      {
        id: 'stage-2',
        shortLabel: '阶段二',
        title: '方案与落地收益',
        gapGrids: 2,
      },
    ],
  },
}

function extractJsonObject(raw) {
  const text = String(raw ?? '').trim()
  if (!text) throw new Error('上游输入为空')
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fenced ? fenced[1].trim() : text
  try {
    return JSON.parse(candidate)
  } catch {
    const start = candidate.indexOf('{')
    const end = candidate.lastIndexOf('}')
    if (start >= 0 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1))
    }
    throw new Error('无法从输入中解析出合法的 JSON 对象')
  }
}

const rawStdin = readFileSync(0, 'utf-8').trim()
const payload = rawStdin ? JSON.parse(rawStdin) : {}
const nodeKey = payload.nodeKey || ''

if (nodeKey === 'preset') {
  const presetId = String(payload.widgets?.presetId || 'java-full')
  const data = PRESETS[presetId] || PRESETS['java-full']
  const json = JSON.stringify(data, null, 2)
  process.stdout.write(
    JSON.stringify({
      outputs: { schema: json },
      previewText: `${data.title}（${data.timelineNodes.length} 个章节）`,
      logMessage: `已加载预设模板：${presetId}`,
    }),
  )
} else if (nodeKey === 'validate') {
  const rawInput = payload.inputs?.text || payload.inputs?.schema || ''
  const parsed = extractJsonObject(rawInput)
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.timelineNodes)) {
    throw new Error('JSON 缺少 timelineNodes 数组，不符合 3D 信息图 Schema 规范')
  }
  const formatted = JSON.stringify(parsed, null, 2)
  const summary = parsed.timelineNodes
    .map((n, i) => `${i + 1}. ${n.shortLabel || n.title || n.id || '未命名章节'}`)
    .join('\n')
  process.stdout.write(
    JSON.stringify({
      outputs: {
        schema: formatted,
        summary,
      },
      previewText: `校验通过：共 ${parsed.timelineNodes.length} 个章节`,
      logMessage: `3D 信息图 Schema 校验通过（${parsed.timelineNodes.length} 章）`,
    }),
  )
} else {
  process.stdout.write(JSON.stringify({ outputs: {}, logMessage: `未知节点：${nodeKey}` }))
}
