<template>
	<div class="page-container w100">
		<el-card shadow="hover" header="交叉区域着色图表">
			<EditableChart
				ref="chartRef"
				:option="baselineLoadOption"
				width="100%"
				height="300px"
			/>
		</el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, reactive, computed } from 'vue'
import * as echarts from "echarts";
import EditableChart from '/@/components/EditableChart/index.vue'; // 可编辑图表

const chartRef = ref(null);

// 基线负荷 原始数据（保持不可变）
const baseData = reactive({
  xAxis: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
  num1: [] as number[],
  num2: [] as number[],
});

// 基线负荷
const baselineLoadOption = computed(() => ({
	color: ['#80FFA5', '#00DDFF', '#37A2FF', '#FF0087', '#FFBF00'],
	tooltip: {
		trigger: 'axis',
		backgroundColor: 'rgba(0, 46, 50, 0.69)',
		borderColor: '#0EA6AD',
		borderWidth: 1,
		textStyle: { color: '#FFFFFF' },
	},
	grid: { left: '4%', right: '4%', bottom: '15%', top: '8%' },
	legend: {
		itemHeight: 7,
		itemWidth: 30,
    bottom: 0,
		itemGap: 8,
    textStyle: {  fontWeight: 'bold', color: '#4b4e52' }
	},
	xAxis: {
		type: 'category',
		boundaryGap: false,
		axisLabel: {
			textStyle: { color: '#4b4e52', fontSize: 14 },
		},
		data: baseData.xAxis,
	},
	yAxis: [
		{
			type: 'value',
			name: '',
			nameGap: 35,
			nameLocation: 'middle',
			nameTextStyle: { color: '#4b4e52', fontSize: 14 },
			splitLine: {
				lineStyle: { type: 'solid', color: '#A5A5A550' },
			},
			axisLabel: { textStyle: { color: '#4b4e52', fontSize: 14 } },
		},
	],
	series: [
		// 基准区域（num2作为基准线，透明）
		{
			name: 'Line2',
			type: 'line',
			stack: 'Total',
			silent: true,
			showSymbol: false,
			smooth: true,
			lineStyle: {
				width: 2
			},
			areaStyle: {
				color: 'transparent'
			},
			data: baseData.num2,
		},
		// 交叉区域着色（只对num1大于num2的部分）
		{
			name: 'Intersection Area',
			type: 'line',
			stack: 'Total',
			silent: true,
			showSymbol: false,
			smooth: true,
			lineStyle: {
				width: 0
			},
			areaStyle: {
				opacity: 0.8,
				color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
					{
						offset: 0,
						color: 'rgb(0, 221, 255)'
					},
					{
						offset: 1,
						color: 'rgb(77, 119, 255)'
					}
				])
			},
			data: (() => {
				if (!baseData.num1.length || !baseData.num2.length) return [];
				return baseData.num1.map((val1, index) => {
					const val2 = baseData.num2[index] || 0;
					// 只有当num1大于num2时才返回差值，否则返回0
					return val1 > val2 ? val1 - val2 : 0;
				});
			})(),
		},
		// Line1 线条
		{
			name: 'Line1',
      type: 'line',
      smooth: true,
      lineStyle: {
        width: 2,
        color: '#00DDFF'
      },
			showSymbol: false,
			emphasis: {
        focus: 'series'
      },
			data: baseData.num1,
		},
	],
}));

onMounted(() => {
	// 模拟后台接口数据
	setTimeout(() => {
		baseData.num1 = [3.8, 4.3305, 4.6568, 4.7115, 4.5993, 4.5042, 4.542, 4.6683, 4.7136, 4.5183, 4.0648, 3.50499, 3.063199, 2.88364, 2.938511, 3.063605, 3.093533, 2.9932075, 2.88551, 2.954095, 3.29529];
		baseData.num2 = [3.0, 3.46491, 3.84425, 4.0755, 4.1347, 4.0398, 3.84109, 3.60174, 3.37661, 3.19555, 3.057295, 2.935717, 2.79558, 2.6118, 2.3848, 2.14611, 1.9515, 1.8642, 1.933, 2.17352, 2.55961];
	}, 1000);
});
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
</style>
