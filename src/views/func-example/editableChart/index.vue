<template>
	<div class="page-container w100">
		<el-card shadow="hover" header="可编辑图表">
			<div class="line_control">
				<el-button class="_btn" @click="toggleEditMode">{{ isEditing ? '取消编辑' : '调整曲线' }}</el-button>
				<el-button class="_btn _btn_primary" @click="confirmAdjustment">确认修改</el-button>
			</div>
			<EditableChart
				ref="chartRef"
				:option="baselineLoadOption"
				:editable="isEditing"
				:active-series-index="editableSeriesIndex"
				width="100%"
				height="400px"
				@adjust="handleAdjust"
			/>
		</el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, reactive, computed } from 'vue'
import EditableChart from '/@/components/EditableChart/index.vue'; // 可编辑图表
import { generateNumberData, generateRandomData } from '/@/utils/randomArray.ts'; //随机数组

// 状态管理
const isEditing = ref(false);
const chartRef = ref(null);

// 基线负荷 原始数据（保持不可变）
const baseData = reactive({
  xAxis: generateNumberData(), //设置x轴
  num1: generateRandomData(96, 5),
  num2: [], // 原始申报价数据
  maximum: [], // 可调节上限-申报
  minimum: [], // 可调节下限-申报
});

// 调节数据（用于编辑）
const adjustedData = reactive({
  num2: [] // 初始与原始数据一致
});

// 基线负荷
const baselineLoadOption = computed(() => ({
	tooltip: {
		trigger: 'axis',
		backgroundColor: 'rgba(0, 46, 50, 0.69)',
		borderColor: '#0EA6AD',
		borderWidth: 1,
		textStyle: { color: '#fff' },
	},
	grid: { left: '4%', right: '4%', bottom: '15%', top: '8%' },
	legend: {
		itemHeight: 7,
		itemWidth: 30,
    bottom: 5,
		itemGap: 8,
    data: [
			{ name: '预测电力', icon: 'roundRect' },
			{ name: '申报价' },
			{ name: '可调节上限-申报' },
			{ name: '可调节下限-申报' },
    ],
    textStyle: { fontSize: 13, fontWeight: 'bold', color: '#303133' }
	},
	xAxis: {
		type: 'category',
		boundaryGap: false,
		axisLabel: {
			textStyle: { color: '#303133', fontSize: 13 },
		},
		data: baseData.xAxis,
	},
	yAxis: [
		{
			type: 'value',
			name: '负荷/MW',
			max: 80,
			nameGap: 35,
			nameLocation: 'middle',
			nameTextStyle: { color: '#303133', fontSize: 13 },
			splitLine: {
				lineStyle: { type: 'solid', color: '#A5A5A550' },
			},
			axisLabel: { textStyle: { color: '#303133', fontSize: 13 } },
		},
		{
			type: 'value',
			name: '价格元/MWh',
			nameGap: 35,
			// max: 300,
			nameLocation: 'middle',
			nameTextStyle: { color: '#303133', fontSize: 13 },
			position: 'right',
			splitLine: { show: false },
			axisLabel: { textStyle: { color: '#303133', fontSize: 13 } },
    }
	],
	series: [
		{
			name: '预测电力',
			type: 'bar',
			showSymbol: false,
			data: baseData.num1,
			itemStyle: { color: 'rgba(42, 150, 172, 1)' },
		},
    { // 原始申报价曲线（灰色参考线）
			name: '申报价',
			type: 'line',
			yAxisIndex: 1, // 指定使用右侧的y轴
			showSymbol: false,
			data: baseData.num2,
			itemStyle: { color: 'rgba(227, 55, 231, 0.3)' },
      lineStyle: { width: 2 }
		},
		{ // 可调节曲线（高亮显示）
      name: '申报价(调节后)',
      type: 'line',
      yAxisIndex: 1,
      showSymbol: false,
      data: adjustedData.num2,
      itemStyle: { color: '#e49708' }, // 亮黄色
      lineStyle: { type: 'dashed', width: 2 }
    },

		{
      name: '可调节上限-申报',
      type: 'line',
      yAxisIndex: 1,
      showSymbol: false,
      data: baseData.maximum,
      itemStyle: { color: '#349ade' },
      lineStyle: { type: 'dashed', width: 2 }
    },
		{
      name: '可调节下限-申报',
      type: 'line',
      yAxisIndex: 1,
      showSymbol: false,
      data: baseData.minimum,
      itemStyle: { color: '#00b894' },
      lineStyle: { type: 'dashed', width: 2 }
    }
	],
}));

// 指定可编辑的series索引
const editableSeriesIndex = 2;

// 操作方法
const toggleEditMode = () => {
  isEditing.value = !isEditing.value;
  if (!isEditing.value) {
    // 退出编辑时恢复数据
    adjustedData.num2 = [...baseData.num2];
  }
};

// 提交修改
const confirmAdjustment = () => {
  chartRef.value.commitAdjustment();
  
  // 实际使用中这里调用保存接口
  // await api.saveData(workingData.num2);
  
  // 更新基线数据
  baseData.num2 = [...adjustedData.num2];
  isEditing.value = false;
};

const handleAdjust = (newData) => {
  adjustedData.num2 = newData;
};


onMounted(() => {
	// 模拟后台接口数据
	setTimeout(() => {
		baseData.num2 = [6.2162, 5.0354, 4.5157, 4.0654, 3.8277, 3.1339, 2.8156, 3.1474, 2.9003, 3.2775, 3.848, 4.0935, 4.9845, 6.2634, 6.5749, 6.9909, 7.9576, 8.1141, 8.4219, 11.3083, 11.7386, 12.3321, 14.9258, 15.7228, 19.391, 20.6838, 22.5167, 24.1735, 25.2306, 26.5398, 28.3297, 29.7687, 33.5695, 34.7234, 36.9594, 37.7269, 37.5857, 39.2442, 39.8587, 38.1712, 37.7663, 39.6459, 40.1071, 39.2869, 40.4572, 39.2758, 40.039, 39.0544, 39.7558, 39.7575, 40.1566, 39.4635, 38.3006, 39.3357, 40.2404, 38.9325, 38.457, 39.3228, 39.5501, 39.8032, 39.5739, 38.7965, 39.9086, 38.8001, 39.6511, 40.4135, 37.2028, 36.011, 32.5574, 28.0343, 18.7424, 9.9163, 5.4029, 3.7499, 4.0789, 4.5306, 4.8195, 4.2544, 3.9627, 4.5668, 4.8558, 4.8434, 5.0428, 4.046, 3.9429, 4.6634, 4.8531, 5.4544, 5.2902, 4.6814, 5.0006, 4.5114, 4.4441, 4.8652, 4.6465, 5.4997];
		adjustedData.num2 = [...baseData.num2];


		// 可调节上限-申报
		baseData.maximum = [30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50]
		// 可调节下限-申报
		baseData.minimum = [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]
	}, 2000);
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

._btn {
	height: 32px;
	color: #fff;
	font-size: 13px;
	font-weight: bold;
	letter-spacing: 0.1em;
  background: #1793b5;
	border: none;
	border-radius: 5px;
	&:hover {
		color: #fff;
		background: #19a2c7;
	}
}

._btn_primary {
  background: #00b894;
	&:hover {
		background: #00cca4;
	}
}
</style>
