<template>
	<div class="page-container w100">
		<el-card shadow="hover" header="v-network-graph 交互式网络图可视化组件">
			<div class="line_con">
				<div class="graph-wrapper">
					<v-network-graph
						ref="graph"
						v-model:zoom-level="zoomLevel"
						v-model:selected-nodes="selectedNodes"
						class="_graph"
						:nodes="nodes"
						:edges="edges"
						:layouts="layouts"
						:configs="configs"
						:event-handlers="eventHandlers"
					/>

					<!-- Tooltip -->
					<div ref="tooltip" class="tool_tip" :style="{ ...tooltipPos, opacity: tooltipOpacity }" >
						<div class="tip_item">
							<span class="item_title">name：</span>
							<span>{{ nodes[targetNodeId]?.name ?? "" }}</span>
						</div>
						<div class="tip_item">
							<span class="item_title">myfield1：</span>
							<span>{{ nodes[targetNodeId]?.myfield1 ?? "" }}</span>
						</div>
						<div class="tip_item">
							<span class="item_title">myfield2：</span>
							<span>{{ nodes[targetNodeId]?.myfield2 ?? "" }}</span>
						</div>
					</div>
				</div>

				<!-- 表格 可单选 -->
				<div class="node_table">
					<el-table
						ref="singleTableRef"
						:data="tableData"
						highlight-current-row
						style="width: 100%"
						@current-change="handleCurrentChange"
					>
						<el-table-column type="index" width="50" />
						<el-table-column property="date" label="Date" width="120" />
						<el-table-column property="name" label="Name" width="120" />
						<el-table-column property="address" label="Address" />
					</el-table>
				</div>
			</div>
		</el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue';
import * as vNG from "v-network-graph"
import { Nodes, Edges, Layouts } from "v-network-graph"
import { ElTable } from 'element-plus'

/**
 * 图表 https://github.com/dash14/v-network-graph
 * @description 指定每个节点的位置坐标
 */

interface Node extends vNG.Node {
  size: number
  color: string
  label?: boolean
}

const nodes: Record<string, Node> = {
  node1: { id: 1, name: "node1", color: "#1abc9c", size: 14, myfield1: "N1field1", myfield2: "N1field2" },
  node2: { id: 2, name: "node2", color: "#6c5ce7", size: 14, myfield1: "N2field1", myfield2: "N2field2" },
  node3: { id: 3, name: "node3", color: "#be2edd", size: 14, myfield1: "N3field1", myfield2: "N3field2" },
  node4: { id: 4, name: "node4", color: "#fdcb6e", size: 14, myfield1: "N4field1", myfield2: "N4field2" },
  node5: { id: 5, name: "node5", color: "#e17055", size: 14 },
  node6: { id: 6, name: "node6", color: "#e17055", size: 14 },
  node7: { id: 7, name: "node7", color: "#d63031", size: 14 },
  node8: { id: 8, name: "node8", color: "#e84393", size: 14 },
  node9: { id: 9, name: "node9", color: "#0097e6", size: 14 },
  node10: { id: 10, name: "node10", color: "#a3cb38", size: 14 },
  node11: { id: 11, name: "node11", color: "#e67e22", size: 14 },
}

const edges: Edges = {
  edge1: { source: "node1", target: "node2" },
  edge2: { source: "node1", target: "node3" },
  edge3: { source: "node2", target: "node4" },
  edge4: { source: "node2", target: "node5" },
  edge5: { source: "node4", target: "node6" },
  edge6: { source: "node4", target: "node7" },
  edge7: { source: "node3", target: "node8" },
  edge8: { source: "node8", target: "node9" },
  edge9: { source: "node9", target: "node10" },
  edge10: { source: "node10", target: "node11" },
}

const layouts: Layouts = reactive({
  nodes: {
    node1: { x: 0, y: 0 },
    node2: { x: -50, y: 50 },
    node3: { x: 50, y: 50 },
    node4: { x: -100, y: 100 },
    node5: { x: -10, y: 100 },
    node6: { x: -150, y: 150 },
    node7: { x: -70, y: 150 },
    node8: { x: 50, y: 100 },
    node9: { x: 50, y: 150 },
    node10: { x: 50, y: 200 },
    node11: { x: 50, y: 250 },
  },
})

const zoomLevel = ref(1); //缩放级别

const configs = reactive(
  vNG.defineConfigs<Node>({
    view: {
      // scalingObjects: true, //缩放节点
      minZoomLevel: 0.5, //最小缩放级别
      maxZoomLevel: 12,
    },
    node: {
      draggable: false, //节点拖拽
      normal: {
        type: "circle",
        radius: node => node.size, // 使用每个节点对象的值
        color: node => node.color,
      },
      hover: {
        radius: node => node.size + 2,
        color: node => node.color,
      },
      label: {
        visible: true,
        // direction: "top", 
        color: "#2c3e50" 
      },
      selectable: true,
      focusring: {
        color: "#2ed573", //选中颜色
      },
    },
    edge: {
      normal: { 
        width: 2, 
        color: "#34495e" 
      },
      hover: { 
        width: 2, 
        color: "#34495e" 
      },
    },
  })
)


/**
 * @description 提示 tooltip 
 * @问题 方式二；怎么在节点旁放一个盒子？用label无法自定义样式，长度有限制
 * 
 */
const graph = ref<vNG.Instance>() // ref="graph"
const tooltip = ref<HTMLDivElement>() // ref="tooltip"

const NODE_RADIUS = 16
const targetNodeId = ref<string>("")
const tooltipOpacity = ref(0) // 0 or 1
const tooltipPos = ref({ left: "0px", top: "0px" })

const targetNodePos = computed(() => {
  const nodePos = layouts.nodes[targetNodeId.value]
  return nodePos || { x: 0, y: 0 }
})

// 更新 `tooltipPos`
watch(
  () => [targetNodePos.value, tooltipOpacity.value],
  () => {
    if (!graph.value || !tooltip.value) return

    // 转换坐标: SVG -> DOM
    const domPoint = graph.value.translateFromSvgToDomCoordinates(targetNodePos.value)
    // 计算 tooltip 的位置
    tooltipPos.value = {
      left: domPoint.x + tooltip.value.offsetWidth / 2 - 35 + "px",
      top: domPoint.y - NODE_RADIUS - tooltip.value.offsetHeight - 5 + "px",
    }
  },
  { deep: true }
)

const eventHandlers: vNG.EventHandlers = {
  "node:pointerover": ({ node }) => {
    targetNodeId.value = node
    tooltipOpacity.value = 1 // show
  },
  "node:pointerout": _ => {
    tooltipOpacity.value = 0 // hide
  },
}


/**
 * @description 点击表格数据后 高亮选中的节点，缩放到屏幕中间
 * 
 */
const selectedNodes = ref<string[]>([]) // 选中的节点、
let fromTableClick = false; //记录是由哪个动作触发的点击，解决点击节点时打印多次的问题（死循环）
let fromSetCurrent = false; //setCurrent方法是否被调用，判断是否执行缩放和平移的操作

watch(selectedNodes, (newValue) => {
  if(fromTableClick) {
    fromTableClick = false;
    return;
  }
  
  // 根据选中节点的名称，去表格中查询对应数据的索引
  const index = tableData.findIndex(item => item.name === newValue[0])
  if(index >= 0) {
    setCurrent(tableData[index])
  }
})

const singleTableRef = ref<InstanceType<typeof ElTable>>()

// 表格单选
const setCurrent = (row?: any) => {
  fromSetCurrent = true;
  singleTableRef.value!.setCurrentRow(row)
}

// 表格选中时触发的事件
const handleCurrentChange = (val: any) => {
  fromTableClick = true;

  // 把选中行赋值给已选节点
  selectedNodes.value = [val.name]

  if (!fromSetCurrent) {
    // 执行缩放和平移的操作，将目标节点位置平移到中心。解决定位问题
    if (!graph.value) return
    const sizes = graph.value.getSizes()

    graph.value.panTo({
      // 用节点位置乘以缩放比例 zoomLevel，可以将节点在不同缩放下平移到视口中心。
      x: sizes.width / 2 - layouts.nodes[val.name].x * zoomLevel.value,
      y: sizes.height / 2 - layouts.nodes[val.name].y * zoomLevel.value,
    })
  }

  if(fromSetCurrent){ 
    fromSetCurrent = false;
  }
}

const tableData = [
  { name: 'node1', address: 'No1',  date: '2024-02-03', },
  { name: 'node2', address: 'No2', date: '2024-08-10', },
  { name: 'node3', address: 'No2', date: '2024-08-10', },
  { name: 'node4', address: 'No2', date: '2024-08-10', },
  { name: 'node5', address: 'No2', date: '2024-08-10', },
]
</script>

<style scoped lang="scss">
.page-container {
	position: relative;
	height: 94vh;
	min-width: 1200px;
  min-height: 660px;
	font-size: 16px;
	font-family: MiSans;
	padding: 20px;
}

.line_con {
	width: 100%;
	height: 400px;
	display: flex;
	gap: 20px;
}

.graph-wrapper {
	position: relative;
	width: 50%;
	height: 100%;

  ._graph {
		width: 100%;
		height: 100%;
    border: 1px solid #e6e6e6;
    background-color: #fff;
  }

  .tool_tip {
    position: absolute;
    top: 0;
    left: 0;
    opacity: 0;
    min-width: 100px; //tooltip位置会随着宽度变化
    min-height: 50px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #333;
    font-size: 12px;
    text-align: center;
    background-color: #fff0bd;
    border: 1px solid #ffb950;
    box-shadow: 2px 2px 2px #aaa;
    transition: opacity 0.2s linear;
    pointer-events: none;

    .tip_item {
      height: 20px;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: start;
      font-size: 12px;
      padding: 0 5px;
      .item_title {
        display: inline-block;
        width: 50px;
        text-align: right;
      }
    }
  }
}

.node_table {
  width: 50%;
  height: 100%;
}
</style>
