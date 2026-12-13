import type { WorkbenchSceneSchema } from '@/types/infographic'

/**
 * Java 核心原理全景工作台 · 完整 4 章（4 个水平时间轴节点 × 2 盒子 = 8 盒子）
 * 16 张独立网页卡各自采用完全不同的视觉媒介（暗色 IDE、暖纸蓝图、深蓝芯片显微镜、点阵白板红黑树、
 * 瑞士双色 VS 海报、CPU 总线电路图、64-bit 递增阶梯、铁路 CLH 轨道、APM 火焰瀑布图、闭环工厂告警单 + 6 套实时 Canvas）
 */
export const MOCK_WORKBENCH_SCENE: WorkbenchSceneSchema = {
  id: '9000020000000001',
  code: 'SCENE_JAVA_FOUR_CHAPTERS',
  name: 'Java 核心机制全景 4 章 · JVM / 集合 / 并发锁 / 虚拟线程与 Spring',
  timelineNodes: [
    // =========================================================================
    // 第 01 章（NODE 01 · 00:00）：JVM 执行引擎与内存回收
    // =========================================================================
    {
      id: '8000020000000001',
      code: 'JAVA_CHAPTER_01',
      time: '00:00',
      title: 'CH 01 · JVM 执行引擎与内存回收',
      shortLabel: '01 JVM 与内存',
      active: true,
      topBoard: {
        id: '7000020000000001',
        code: 'JAVA_BOX_01',
        ariaLabel: '第 1 章上方盒子：字节码 JIT 与分代 GC',
        rows: [
          {
            id: '7100020000000001',
            code: 'JAVA_BOX_01_ROW_1',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '3000020000000001',
                code: 'JAVA_WEB_01',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '01 · 字节码与 JIT C2 反汇编', accent: 'dark' }
                },
                card: {
                  componentName: 'SceneJavaBytecode',
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: '一次编译 → 解释器 + C2 热点本地机器码', accent: 'dark' }
                }
              },
              {
                id: '3000020000000002',
                code: 'JAVA_WEB_02',
                kind: 'web',
                topSlot: {
                  mode: 'html',
                  html: '<div style="display:flex;align-items:center;gap:8px;font-size:20px;font-weight:800;letter-spacing:-0.02em;color:var(--emerald);"><span>02 · JVM 堆内存与 G1 回收</span><span style="font-size:11px;font-family:var(--font-mono);padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.12);color:var(--emerald);">LIVE GC</span></div>'
                },
                card: {
                  componentName: 'SceneLiveCanvas',
                  componentProps: { canvasType: 'jvmHeap' },
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-size:18px;font-weight:800;color:var(--emerald);">分代假设 → Region 增量回收控停顿</div>'
                }
              }
            ],
            afterDivider: {
              id: '5000020000000000',
              showLine: true,
              arrows: [
                { id: '5000020000000001', column: 'left', direction: 'up', accent: 'dark' },
                { id: '5000020000000002', column: 'right', direction: 'up', accent: 'emerald' }
              ]
            }
          },
          {
            id: '7100020000000002',
            code: 'JAVA_BOX_01_ROW_2',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '2000020000000001',
                code: 'JAVA_3D_JIT',
                kind: '3d',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: 'JIT 分层编译吞吐对比', accent: 'dark', size: 'sm' }
                },
                card: {
                  componentName: 'Card3DPillars',
                  componentProps: {
                    brand: 'jit',
                    accent: 'dark',
                    panelKey: 'm0',
                    pillarIds: ['1000010000000001', '1000010000000002']
                  }
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-family:var(--font-mono);font-size:12.5px;font-weight:700;letter-spacing:0.04em;color:var(--ink-muted);">3D CARD · INTERPRETER vs C2 JIT</div>'
                }
              },
              {
                id: '2000020000000002',
                code: 'JAVA_3D_GC',
                kind: '3d',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '现代 GC 吞吐与低延迟', accent: 'emerald', size: 'sm' }
                },
                card: {
                  componentName: 'Card3DPillars',
                  componentProps: {
                    brand: 'gc',
                    accent: 'emerald',
                    panelKey: 'm1',
                    pillarIds: ['1000010000000003', '1000010000000004']
                  }
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-family:var(--font-mono);font-size:12.5px;font-weight:700;letter-spacing:0.04em;color:var(--emerald);">3D CARD · G1 THROUGHPUT vs ZGC PAUSE</div>'
                }
              }
            ]
          }
        ]
      },
      bottomBoard: {
        id: '7000020000000002',
        code: 'JAVA_BOX_02',
        ariaLabel: '第 1 章下方盒子：双亲委派类加载与对象内存布局',
        rows: [
          {
            id: '7100020000000003',
            code: 'JAVA_BOX_02_ROW_1',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '3000020000000003',
                code: 'JAVA_WEB_03',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '03 · 双亲委派沙箱与加载轨道', accent: 'dark' }
                },
                card: {
                  componentName: 'SceneClassLoader',
                  darkFrame: false
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: '沙箱安全防篡改 + SPI 打破委派实战', accent: 'dark' }
                }
              },
              {
                id: '3000020000000004',
                code: 'JAVA_WEB_04',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '04 · 32B 芯片位宽与逃逸分析', accent: 'emerald' }
                },
                card: {
                  componentName: 'SceneObjectLayout',
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: '指针压缩 + 逃逸分析标量替换降 GC', accent: 'emerald' }
                }
              }
            ]
          }
        ]
      }
    },

    // =========================================================================
    // 第 02 章（NODE 02 · 01:30，间隔 4 格，自定义 HTML 节点）：集合框架与数据结构底层
    // =========================================================================
    {
      id: '8000020000000002',
      code: 'JAVA_CHAPTER_02',
      time: '01:30',
      title: 'CH 02 · 集合框架与数据结构底层',
      shortLabel: '02 集合与缓存',
      active: false,
      gapGrids: 4,
      axisSlot: {
        mode: 'html',
        html: '<div style="display:inline-flex;align-items:center;gap:10px;padding:8px 20px;border-radius:999px;background:rgba(255,255,255,0.96);border:var(--bw-card) solid rgba(18,150,109,0.45);box-shadow:0 6px 18px rgba(16,185,129,0.14);font-family:var(--font-mono);font-size:11.5px;font-weight:800;color:var(--ink-dark);"><span style="width:8px;height:8px;border-radius:50%;background:var(--emerald-bright);"></span><span style="padding:2px 8px;border-radius:999px;background:var(--emerald);color:#fff;font-size:10.5px;">01:30</span><span>CH 02 · 集合框架、HashMap 与并发容器</span><span style="font-size:10px;color:var(--emerald);">+4 格</span></div>'
      },
      topBoard: {
        id: '7000020000000003',
        code: 'JAVA_BOX_03',
        ariaLabel: '第 2 章上方盒子：HashMap 1.8 与 ConcurrentHashMap 并发桶',
        rows: [
          {
            id: '7100020000000004',
            code: 'JAVA_BOX_03_ROW_1',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '3000020000000005',
                code: 'JAVA_WEB_05',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '05 · HashMap 红黑树白板拓扑', accent: 'dark' }
                },
                card: {
                  componentName: 'SceneHashMap',
                  darkFrame: false
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: '数组 + 链表 + 红黑树 → 2 倍高位扩容', accent: 'dark' }
                }
              },
              {
                id: '3000020000000006',
                code: 'JAVA_WEB_06',
                kind: 'web',
                topSlot: {
                  mode: 'html',
                  html: '<div style="display:flex;align-items:center;gap:8px;font-size:20px;font-weight:800;letter-spacing:-0.02em;color:var(--emerald);"><span>06 · ConcurrentHashMap 16 桶并发</span><span style="font-size:11px;font-family:var(--font-mono);padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.12);color:var(--emerald);">LIVE CAS</span></div>'
                },
                card: {
                  componentName: 'SceneLiveCanvas',
                  componentProps: { canvasType: 'chmBuckets' },
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-size:18px;font-weight:800;color:var(--emerald);">空桶无锁 CAS → 冲突仅锁单个桶头节点</div>'
                }
              }
            ],
            afterDivider: {
              id: '5000020000000010',
              showLine: true,
              arrows: [
                { id: '5000020000000011', column: 'left', direction: 'up', accent: 'dark' },
                { id: '5000020000000012', column: 'right', direction: 'up', accent: 'emerald' }
              ]
            }
          },
          {
            id: '7100020000000005',
            code: 'JAVA_BOX_03_ROW_2',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '2000020000000003',
                code: 'JAVA_3D_LIST',
                kind: '3d',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '顺序遍历缓存局部性对比', accent: 'dark', size: 'sm' }
                },
                card: {
                  componentName: 'Card3DPillars',
                  componentProps: {
                    brand: 'list',
                    accent: 'dark',
                    panelKey: 'm2',
                    pillarIds: ['1000010000000005', '1000010000000006']
                  }
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-family:var(--font-mono);font-size:12.5px;font-weight:700;letter-spacing:0.04em;color:var(--ink-muted);">3D CARD · LINKEDLIST vs ARRAYLIST</div>'
                }
              },
              {
                id: '2000020000000004',
                code: 'JAVA_3D_MAP',
                kind: '3d',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '高并发读写吞吐量对比', accent: 'emerald', size: 'sm' }
                },
                card: {
                  componentName: 'Card3DPillars',
                  componentProps: {
                    brand: 'hash',
                    accent: 'emerald',
                    panelKey: 'm3',
                    pillarIds: ['1000010000000007', '1000010000000008']
                  }
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-family:var(--font-mono);font-size:12.5px;font-weight:700;letter-spacing:0.04em;color:var(--emerald);">3D CARD · HASHTABLE vs CHM 1.8</div>'
                }
              }
            ]
          }
        ]
      },
      bottomBoard: {
        id: '7000020000000004',
        code: 'JAVA_BOX_04',
        ariaLabel: '第 2 章下方盒子：ArrayList/CopyOnWrite 与 LRU 缓存淘汰',
        rows: [
          {
            id: '7100020000000006',
            code: 'JAVA_BOX_04_ROW_1',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '3000020000000007',
                code: 'JAVA_WEB_07',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '07 · ArrayList vs CopyOnWrite 对决', accent: 'dark' }
                },
                card: {
                  componentName: 'SceneCollectionsSpec',
                  darkFrame: false
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: 'fail-fast 快速失败 vs 读写分离快照读', accent: 'dark' }
                }
              },
              {
                id: '3000020000000008',
                code: 'JAVA_WEB_08',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '08 · LRU / Caffeine 热键淘汰流', accent: 'emerald' }
                },
                card: {
                  componentName: 'SceneLiveCanvas',
                  componentProps: { canvasType: 'lruCache' },
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: 'O(1) 哈希索引 + W-TinyLFU 抗突刺缓存', accent: 'emerald' }
                }
              }
            ]
          }
        ]
      }
    },

    // =========================================================================
    // 第 03 章（NODE 03 · 03:00，间隔 4 格，自定义 HTML 节点）：JMM 内存模型与高并发锁
    // =========================================================================
    {
      id: '8000020000000003',
      code: 'JAVA_CHAPTER_03',
      time: '03:00',
      title: 'CH 03 · JMM 内存模型与高并发锁',
      shortLabel: '03 JMM 与并发锁',
      active: false,
      gapGrids: 4,
      axisSlot: {
        mode: 'html',
        html: '<div style="display:inline-flex;align-items:center;gap:10px;padding:8px 20px;border-radius:999px;background:rgba(255,255,255,0.96);border:var(--bw-card) solid rgba(24,24,27,0.3);box-shadow:0 6px 18px rgba(0,0,0,0.08);font-family:var(--font-mono);font-size:11.5px;font-weight:800;color:var(--ink-dark);"><span style="width:8px;height:8px;border-radius:50%;background:var(--ink-dark);"></span><span style="padding:2px 8px;border-radius:999px;background:var(--ink-dark);color:#fff;font-size:10.5px;">03:00</span><span>CH 03 · JMM 内存模型、线程池与 AQS 锁</span><span style="font-size:10px;color:var(--ink-muted);">+4 格</span></div>'
      },
      topBoard: {
        id: '7000020000000005',
        code: 'JAVA_BOX_05',
        ariaLabel: '第 3 章上方盒子：JMM 总线电路与线程池实时调度',
        rows: [
          {
            id: '7100020000000007',
            code: 'JAVA_BOX_05_ROW_1',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '3000020000000009',
                code: 'JAVA_WEB_09',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '09 · CPU 总线与 MESI 内存屏障', accent: 'dark' }
                },
                card: {
                  componentName: 'SceneJmmSpec',
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: 'volatile 内存屏障 → 消除可见性与重排', accent: 'dark' }
                }
              },
              {
                id: '3000020000000010',
                code: 'JAVA_WEB_10',
                kind: 'web',
                topSlot: {
                  mode: 'html',
                  html: '<div style="display:flex;align-items:center;gap:8px;font-size:20px;font-weight:800;letter-spacing:-0.02em;color:var(--emerald);"><span>10 · ThreadPoolExecutor 调度流</span><span style="font-size:11px;font-family:var(--font-mono);padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.12);color:var(--emerald);">LIVE JUC</span></div>'
                },
                card: {
                  componentName: 'SceneLiveCanvas',
                  componentProps: { canvasType: 'threadPool' },
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-size:18px;font-weight:800;color:var(--emerald);">核心线程 → 有界阻塞队列 → 弹性扩容</div>'
                }
              }
            ],
            afterDivider: {
              id: '5000020000000020',
              showLine: true,
              arrows: [
                { id: '5000020000000021', column: 'left', direction: 'down', accent: 'dark' },
                { id: '5000020000000022', column: 'right', direction: 'down', accent: 'emerald' }
              ]
            }
          },
          {
            id: '7100020000000008',
            code: 'JAVA_BOX_05_ROW_2',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '2000020000000005',
                code: 'JAVA_3D_LOCK',
                kind: '3d',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '锁竞争吞吐量对比', accent: 'dark', size: 'sm' }
                },
                card: {
                  componentName: 'Card3DPillars',
                  componentProps: {
                    brand: 'lock',
                    accent: 'dark',
                    panelKey: 'm4',
                    pillarIds: ['1000010000000009', '1000010000000010']
                  }
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-family:var(--font-mono);font-size:12.5px;font-weight:700;letter-spacing:0.04em;color:var(--ink-muted);">3D CARD · MUTEX vs LOCK-FREE CAS</div>'
                }
              },
              {
                id: '2000020000000006',
                code: 'JAVA_3D_QUEUE',
                kind: '3d',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '阻塞队列 vs 无锁 RingBuffer', accent: 'emerald', size: 'sm' }
                },
                card: {
                  componentName: 'Card3DPillars',
                  componentProps: {
                    brand: 'queue',
                    accent: 'emerald',
                    panelKey: 'm5',
                    pillarIds: ['1000010000000011', '1000010000000012']
                  }
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-family:var(--font-mono);font-size:12.5px;font-weight:700;letter-spacing:0.04em;color:var(--emerald);">3D CARD · BLOCKINGQUEUE vs DISRUPTOR</div>'
                }
              }
            ]
          }
        ]
      },
      bottomBoard: {
        id: '7000020000000006',
        code: 'JAVA_BOX_06',
        ariaLabel: '第 3 章下方盒子：synchronized 锁升级与 AQS 队列',
        rows: [
          {
            id: '7100020000000009',
            code: 'JAVA_BOX_06_ROW_1',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '3000020000000011',
                code: 'JAVA_WEB_11',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '11 · synchronized 4 级锁膨胀阶梯', accent: 'dark' }
                },
                card: {
                  componentName: 'SceneLockUpgrade',
                  darkFrame: false
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: '无锁 → 偏向 → 轻量自旋 → 重量 Monitor', accent: 'dark' }
                }
              },
              {
                id: '3000020000000012',
                code: 'JAVA_WEB_12',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '12 · AQS 原子仪表与 CLH 轨道', accent: 'emerald' }
                },
                card: {
                  componentName: 'SceneAqsQueue',
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: '一套模板支撑 Lock / Semaphore / Latch', accent: 'emerald' }
                }
              }
            ]
          }
        ]
      }
    },

    // =========================================================================
    // 第 04 章（NODE 04 · 04:30，间隔 4 格，自定义 HTML 节点）：JDK 21 虚拟线程与 Spring 生产架构
    // =========================================================================
    {
      id: '8000020000000004',
      code: 'JAVA_CHAPTER_04',
      time: '04:30',
      title: 'CH 04 · JDK 21 虚拟线程与 Spring 生产架构',
      shortLabel: '04 虚拟线程与 Spring',
      active: false,
      gapGrids: 4,
      axisSlot: {
        mode: 'html',
        html: '<div style="display:inline-flex;align-items:center;gap:10px;padding:8px 20px;border-radius:999px;background:rgba(255,255,255,0.96);border:var(--bw-card) solid rgba(18,150,109,0.55);box-shadow:0 6px 18px rgba(16,185,129,0.18);font-family:var(--font-mono);font-size:11.5px;font-weight:800;color:var(--ink-dark);"><span style="width:8px;height:8px;border-radius:50%;background:var(--emerald-bright);"></span><span style="padding:2px 8px;border-radius:999px;background:var(--emerald);color:#fff;font-size:10.5px;">04:30</span><span>CH 04 · JDK 21 虚拟线程与 Spring 生产架构</span><span style="font-size:10px;color:var(--emerald);">+4 格</span></div>'
      },
      topBoard: {
        id: '7000020000000007',
        code: 'JAVA_BOX_07',
        ariaLabel: '第 4 章上方盒子：Spring Boot APM 链路瀑布与虚拟线程 M:N 调度',
        rows: [
          {
            id: '7100020000000010',
            code: 'JAVA_BOX_07_ROW_1',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '3000020000000013',
                code: 'JAVA_WEB_13',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '13 · Spring Boot APM 链路火焰图', accent: 'dark' }
                },
                card: {
                  componentName: 'SceneSpringFlow',
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: '过滤链 + AOP 事务 + HikariCP 毫秒追踪', accent: 'dark' }
                }
              },
              {
                id: '3000020000000014',
                code: 'JAVA_WEB_14',
                kind: 'web',
                topSlot: {
                  mode: 'html',
                  html: '<div style="display:flex;align-items:center;gap:8px;font-size:20px;font-weight:800;letter-spacing:-0.02em;color:var(--emerald);"><span>14 · JDK 21 虚拟线程 M:N 调度</span><span style="font-size:11px;font-family:var(--font-mono);padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.12);color:var(--emerald);">PROJECT LOOM</span></div>'
                },
                card: {
                  componentName: 'SceneLiveCanvas',
                  componentProps: { canvasType: 'virtualThread' },
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-size:18px;font-weight:800;color:var(--emerald);">遇 I/O 自动卸载 → 百万协程零阻塞</div>'
                }
              }
            ],
            afterDivider: {
              id: '5000020000000030',
              showLine: true,
              arrows: [
                { id: '5000020000000031', column: 'left', direction: 'down', accent: 'dark' },
                { id: '5000020000000032', column: 'right', direction: 'down', accent: 'emerald' }
              ]
            }
          },
          {
            id: '7100020000000011',
            code: 'JAVA_BOX_07_ROW_2',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '2000020000000007',
                code: 'JAVA_3D_LOOM',
                kind: '3d',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '平台线程 vs 虚拟线程并发', accent: 'dark', size: 'sm' }
                },
                card: {
                  componentName: 'Card3DPillars',
                  componentProps: {
                    brand: 'loom',
                    accent: 'dark',
                    panelKey: 'm6',
                    pillarIds: ['1000010000000013', '1000010000000014']
                  }
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-family:var(--font-mono);font-size:12.5px;font-weight:700;letter-spacing:0.04em;color:var(--ink-muted);">3D CARD · OS THREAD vs VIRTUAL THREAD</div>'
                }
              },
              {
                id: '2000020000000008',
                code: 'JAVA_3D_SPRING',
                kind: '3d',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '传统阻塞 I/O vs Loom + ZGC', accent: 'emerald', size: 'sm' }
                },
                card: {
                  componentName: 'Card3DPillars',
                  componentProps: {
                    brand: 'spring',
                    accent: 'emerald',
                    panelKey: 'm7',
                    pillarIds: ['1000010000000015', '1000010000000016']
                  }
                },
                bottomSlot: {
                  mode: 'html',
                  html: '<div style="text-align:center;font-family:var(--font-mono);font-size:12.5px;font-weight:700;letter-spacing:0.04em;color:var(--emerald);">3D CARD · LEGACY BIO vs LOOM + ZGC</div>'
                }
              }
            ]
          }
        ]
      },
      bottomBoard: {
        id: '7000020000000008',
        code: 'JAVA_BOX_08',
        ariaLabel: '第 4 章下方盒子：Spring 三级缓存闭环与生产级压测遥测',
        rows: [
          {
            id: '7100020000000012',
            code: 'JAVA_BOX_08_ROW_1',
            columns: 2,
            showMiddleDivider: true,
            cells: [
              {
                id: '3000020000000015',
                code: 'JAVA_WEB_15',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '15 · 三级缓存闭环与事务告警单', accent: 'dark' }
                },
                card: {
                  componentName: 'SceneSpringBean',
                  darkFrame: false
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: 'ObjectFactory 破循环依赖 + AOP 失效防护', accent: 'dark' }
                }
              },
              {
                id: '3000020000000016',
                code: 'JAVA_WEB_16',
                kind: 'web',
                topSlot: {
                  mode: 'component',
                  componentName: 'SlotTitle',
                  componentProps: { text: '16 · 生产级压测实时遥测场', accent: 'emerald' }
                },
                card: {
                  componentName: 'SceneLiveCanvas',
                  componentProps: { canvasType: 'perfWave' },
                  darkFrame: true
                },
                bottomSlot: {
                  mode: 'component',
                  componentName: 'SlotConclusion',
                  componentProps: { text: 'ZGC + 虚拟线程 → 124.8K QPS 稳态交付', accent: 'emerald' }
                }
              }
            ]
          }
        ]
      }
    }
  ]
}
