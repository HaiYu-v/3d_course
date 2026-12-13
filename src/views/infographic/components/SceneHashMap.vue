<template>
  <!-- 卡片 05：极简点阵白板算法图谱（真实 SVG 红黑树拓扑 + 位运算扩容批注） -->
  <div
    class="relative flex h-full w-full bg-[#fcfcfd] p-8 font-mono text-[#18181b]"
    style="background-image: radial-gradient(rgba(24,24,27,0.13) 1.4px, transparent 1.4px); background-size: 24px 24px;"
  >
    <!-- 左侧主白板：扰动公式 + 哈希桶数组 + SVG 链表与红黑树 -->
    <div class="flex flex-1 flex-col justify-between pr-8">
      <!-- 手绘感标题与扰动公式 -->
      <div class="flex items-center justify-between">
        <div>
          <span class="text-[15px] font-extrabold tracking-widest text-[#10b981]">JDK 1.8 HASHMAP TOPOLOGY</span>
          <div class="text-[30px] font-black tracking-tight">hash = (h = k.hashCode()) ^ (h &gt;&gt;&gt; 16)</div>
        </div>
        <div class="rounded-lg border-2 border-[#18181b] bg-[#fef08a] px-4 py-1.5 text-[16px] font-black shadow-[4px_4px_0_#18181b]">
          idx = (n - 1) &amp; hash
        </div>
      </div>

      <!-- 核心 SVG 拓扑：数组槽位 + 链表 + 真红黑树连线 -->
      <svg class="h-[490px] w-full" viewBox="0 0 780 490" fill="none">
        <!-- 顶部数组表头 table[0..7] -->
        <g v-for="i in 8" :key="i">
          <rect
            :x="16 + (i - 1) * 94"
            y="18"
            width="86"
            height="58"
            rx="10"
            :fill="i === 6 ? '#10b981' : i === 2 ? '#18181b' : '#ffffff'"
            stroke="#18181b"
            stroke-width="2.5"
          />
          <text
            :x="59 + (i - 1) * 94"
            y="53"
            text-anchor="middle"
            :fill="i === 6 || i === 2 ? '#ffffff' : '#18181b'"
            font-size="18"
            font-weight="900"
          >
            [{{ i - 1 }}]
          </text>
        </g>

        <!-- Bucket[1] 下挂普通链表（尾插法） -->
        <line x1="153" y1="76" x2="153" y2="128" stroke="#18181b" stroke-width="3" />
        <rect x="88" y="128" width="130" height="52" rx="10" fill="#ffffff" stroke="#18181b" stroke-width="2.5" />
        <text x="153" y="160" text-anchor="middle" fill="#18181b" font-size="17" font-weight="800">Node K1</text>

        <line x1="153" y1="180" x2="153" y2="230" stroke="#18181b" stroke-width="3" />
        <rect x="88" y="230" width="130" height="52" rx="10" fill="#ffffff" stroke="#18181b" stroke-width="2.5" />
        <text x="153" y="262" text-anchor="middle" fill="#18181b" font-size="17" font-weight="800">Node K2</text>

        <line x1="153" y1="282" x2="153" y2="332" stroke="#18181b" stroke-width="3" stroke-dasharray="6 4" />
        <rect x="88" y="332" width="130" height="52" rx="10" fill="#f4f4f5" stroke="#18181b" stroke-width="2.5" stroke-dasharray="6 4" />
        <text x="153" y="364" text-anchor="middle" fill="#52525b" font-size="16" font-weight="800">尾插 Node K3</text>
        <text x="153" y="422" text-anchor="middle" fill="#52525b" font-size="16" font-weight="800">O(k) 链表 · 杜绝死环</text>

        <!-- Bucket[5] 下挂红黑树（TreeBin） -->
        <path d="M529 76 C529 108, 529 112, 529 132" stroke="#10b981" stroke-width="3.5" />
        <!-- 树边 -->
        <line x1="529" y1="168" x2="430" y2="255" stroke="#18181b" stroke-width="3" />
        <line x1="529" y1="168" x2="628" y2="255" stroke="#18181b" stroke-width="3" />
        <line x1="430" y1="285" x2="365" y2="375" stroke="#18181b" stroke-width="2.5" />
        <line x1="430" y1="285" x2="485" y2="375" stroke="#18181b" stroke-width="2.5" />
        <line x1="628" y1="285" x2="575" y2="375" stroke="#18181b" stroke-width="2.5" />
        <line x1="628" y1="285" x2="695" y2="375" stroke="#18181b" stroke-width="2.5" />

        <!-- Root 黑色节点 -->
        <circle cx="529" cy="164" r="32" fill="#18181b" />
        <text x="529" y="170" text-anchor="middle" fill="#ffffff" font-size="17" font-weight="900">B:42</text>

        <!-- 第二层 红色节点 -->
        <circle cx="430" cy="272" r="28" fill="#dc2626" />
        <text x="430" y="278" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="900">R:19</text>
        <circle cx="628" cy="272" r="28" fill="#dc2626" />
        <text x="628" y="278" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="900">R:68</text>

        <!-- 第三层 黑色叶子 -->
        <circle cx="365" cy="382" r="23" fill="#18181b" />
        <text x="365" y="388" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800">B:7</text>
        <circle cx="485" cy="382" r="23" fill="#18181b" />
        <text x="485" y="388" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800">B:25</text>
        <circle cx="575" cy="382" r="23" fill="#18181b" />
        <text x="575" y="388" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800">B:51</text>
        <circle cx="695" cy="382" r="23" fill="#18181b" />
        <text x="695" y="388" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800">B:93</text>

        <!-- 树化条件胶囊 -->
        <rect x="355" y="432" width="350" height="42" rx="21" fill="#ecfdf5" stroke="#10b981" stroke-width="2.5" />
        <text x="530" y="459" text-anchor="middle" fill="#047857" font-size="16" font-weight="900">Treeify: len ≥ 8 &amp;&amp; cap ≥ 64 · O(log n)</text>
      </svg>
    </div>

    <!-- 右侧：便利贴风格扩容批注栏 -->
    <div class="flex w-[370px] shrink-0 flex-col justify-between border-l-2 border-dashed border-[#18181b]/20 pl-7">
      <div class="rounded-xl border-2 border-[#18181b] bg-[#18181b] p-6 text-white shadow-[6px_6px_0_#10b981]">
        <div class="text-[14px] font-bold text-[#34d399]">RESIZE 2X · 高位位运算</div>
        <div class="mt-2 text-[26px] font-black">e.hash &amp; oldCap</div>
        <div class="mt-3 space-y-1.5 text-[16px] text-white/80">
          <div>• 结果 == 0 → 留在原索引 <b class="text-[#34d399]">loTail</b></div>
          <div>• 结果 != 0 → 平移 <b class="text-[#fbbf24]">+oldCap (hiTail)</b></div>
        </div>
      </div>

      <div class="rounded-xl border-2 border-[#18181b] bg-[#fffbeb] p-5 shadow-[5px_5px_0_rgba(24,24,27,0.18)]">
        <div class="text-[15px] font-black text-[#b45309]">LOAD FACTOR = 0.75</div>
        <div class="mt-1 text-[17px] font-bold">空间与冲突泊松分布最优平衡</div>
        <div class="mt-2 text-[15px] text-[#52525b]">预设容量公式：expected / 0.75 + 1</div>
      </div>

      <div class="rounded-xl border-2 border-[#10b981] bg-[#ecfdf5] p-5">
        <div class="text-[15px] font-black text-[#047857]">THREAD SAFETY</div>
        <div class="mt-1 text-[17px] font-bold text-[#18181b]">高并发写入请切换 CHM</div>
        <div class="mt-1 text-[15px] text-[#065f46]">HashMap 并发 put 仍存在数据覆盖风险</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 卡片 05：点阵白板算法图谱 + 真实 SVG 红黑树拓扑
</script>
