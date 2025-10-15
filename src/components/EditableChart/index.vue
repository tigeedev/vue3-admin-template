<!-- 
  @description: 鼠标划线修改曲线功能
-->

<template>
  <div ref="chartRef" :style="chartStyle"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, toRaw, computed } from 'vue';
import * as echarts from "echarts";

const props = defineProps({
  option: Object,
  width: { type: String, default: '100%' },
  height: { type: String, default: '400px' },
  editable: { type: Boolean, default: false }, // 是否启用编辑模式
  activeSeriesIndex: { type: Number, default: 0 }, // 可编辑的series索引
  isRightClickResetEnabled: { type: Boolean, default: false }, // 是否启用右键重置

  // 曲线范围限制配置（可选）
  upperBoundSeriesIndex: { type: Number, default: -1 }, // 上限对应的曲线索引，-1表示无限制
  lowerBoundSeriesIndex: { type: Number, default: -1 }, // 下限对应的曲线索引，-1表示无限制
  upperBoundValue: { type: Number, default: null }, // 上限固定值，优先级高于upperBoundSeriesIndex
  lowerBoundValue: { type: Number, default: null }, // 下限固定值，优先级高于lowerBoundSeriesIndex
});

const emits = defineEmits(['chartClick', 'adjust', 'update:modelValue']); // 新增adjust事件

const chartRef = ref(null);
let chartInstance = null;
let isMouseDown = false;
let originalData = []; // 原始数据备份
let workingData = []; // 当前操作数据

// 样式计算
const chartStyle = computed(() => ({
  width: props.width,
  height: props.height,
  minWidth: '80px',
  minHeight: '100px',
  cursor: props.editable ? 'crosshair' : 'default'
}));

// 获取指定位置的上下限值
const getBoundsAtPosition = (xIndex) => {
  const option = toRaw(props.option);
  const activeSeries = option.series[props.activeSeriesIndex];
  
  // 默认范围（基于yAxis配置）
  const yAxis = option.yAxis?.find(
    (_, index) => activeSeries.yAxisIndex === index
  ) || {};
  
  let min = yAxis.min ?? 0;
  let max = yAxis.max ?? Infinity;
  
  // 上限配置：使用参考曲线对应位置的值
  if (props.upperBoundSeriesIndex >= 0) {
    const upperSeries = option.series[props.upperBoundSeriesIndex];
    if (upperSeries && upperSeries.data && upperSeries.data[xIndex] !== undefined) {
      const upperValue = upperSeries.data[xIndex];
      const upperBoundValue = typeof upperValue === 'object' ? upperValue.value : upperValue;
      if (!isNaN(upperBoundValue)) {
        max = upperBoundValue;
      }
    }
  }
  
  // 下限配置：使用参考曲线对应位置的值
  if (props.lowerBoundSeriesIndex >= 0) {
    const lowerSeries = option.series[props.lowerBoundSeriesIndex];
    if (lowerSeries && lowerSeries.data && lowerSeries.data[xIndex] !== undefined) {
      const lowerValue = lowerSeries.data[xIndex];
      const lowerBoundValue = typeof lowerValue === 'object' ? lowerValue.value : lowerValue;
      if (!isNaN(lowerBoundValue)) {
        min = lowerBoundValue;
      }
    }
  }
  
  return { min, max };
};

// 初始化数据
const initData = () => {
  const rawSeries = toRaw(props.option.series);
  originalData = [...rawSeries[props.activeSeriesIndex].data];
  workingData = [...originalData];
};

// 数值处理函数
const processCoordinateValue = (value, xIndex) => {
  const { min, max } = getBoundsAtPosition(xIndex);
  const processed = Math.max(min, Math.min(Number(value.toFixed(2)), max));
  
  return processed;
};

// 校验坐标有效性
const isValidCoordinate = (xIndex, yValue) => {
  return (
    Number.isInteger(xIndex) &&
    xIndex >= 0 &&
    xIndex < workingData.length &&
    !isNaN(yValue)
  );
};

// 处理数据点值，接收的数据可能有两种格式：简单数值数组：[1, 2, 3, 4]、对象数组：[{id: 'a', value: 1}]
const processDataPoint = (dataPoint, newValue) => {
  if (typeof dataPoint === 'object' && dataPoint !== null) {
    return { ...dataPoint, value: newValue };
  }
  return newValue;
};

// 处理画布坐标转换时，始终操作调节曲线数据
const handleCanvasEvent = (event) => {
  if (!props.editable) return;

  // 获取鼠标在画布上的像素坐标
  const pointInPixel = [event.offsetX, event.offsetY];

  // 转换像素坐标为数据坐标（针对目标series）
  const [rawXIndex, rawYValue] = chartInstance.convertFromPixel(
    { 
      seriesIndex: props.activeSeriesIndex, // 对应调节曲线的索引
      xAxisIndex: props.option.series[props.activeSeriesIndex].xAxisIndex || 0,
      yAxisIndex: props.option.series[props.activeSeriesIndex].yAxisIndex || 0
    },
    pointInPixel
  ) || [];

  const xIndex = Math.round(rawXIndex);
  const yValue = processCoordinateValue(rawYValue, xIndex);

  if (isValidCoordinate(xIndex, yValue)) {
    workingData[xIndex] = processDataPoint(workingData[xIndex], yValue);
    refreshChart();
  }
};

// 更新图表显示
const refreshChart = () => {
  if (!chartInstance) return;
  // console.log("workingData", JSON.stringify(workingData));

  // 当曲线需要跟表格实时联动渲染时，右键重置功能将失效（需要手动进行重置）
  if (!props.isRightClickResetEnabled) {
    emits('update:modelValue', workingData);
  }
  
  chartInstance.setOption({
    series: [
      {
        ...props.option.series[props.activeSeriesIndex],
        data: workingData // 仅更新数据
      }
    ]
  }, {
    notMerge: false,       // 合并模式：智能合并新旧配置
    replaceMerge: [],      // 禁用自动替换
    lazyUpdate: true       // 在频繁更新时提升性能
  });
};

// 事件监听处理
const bindEventListeners = () => {
  const zr = chartInstance.getZr();
  
  const handleStart = (e) => {
    if (!props.editable) return;
    isMouseDown = true;
    handleCanvasEvent(e.event);
  };

  const handleMove = (e) => {
    if (isMouseDown) handleCanvasEvent(e.event);
  };

  const handleEnd = () => (isMouseDown = false);

  // 添加右键重置功能
  const handleContextMenu = (e) => {
    console.log("右键>>>>>");
    e.event.preventDefault();

    if (!props.isRightClickResetEnabled) { return }

    if (props.editable) {
      workingData = [...originalData];
      refreshChart();
    }
  };

  zr.on('mousedown', handleStart);
  zr.on('mousemove', handleMove);
  zr.on('mouseup', handleEnd);
  zr.on('contextmenu', handleContextMenu);
  
  return () => {
    zr.off('mousedown', handleStart);
    zr.off('mousemove', handleMove);
    zr.off('mouseup', handleEnd);
    zr.off('contextmenu', handleContextMenu);
  };
};


const resizeChart = () => {
  chartInstance.resize();
};

// 生命周期
onMounted(() => {
  chartInstance = echarts.init(chartRef.value);
  initData();
  
  const unbind = bindEventListeners();
  chartInstance.setOption(props.option);
  window.addEventListener('resize', resizeChart);
  
  onUnmounted(() => {
    unbind();
    chartInstance.dispose();
    window.removeEventListener('resize', resizeChart);
  });
});

// 监听选项变化
watch(() => props.option, (newOption) => {
  initData();
  chartInstance.setOption(newOption);
}, { deep: true });

// 暴露提交方法
const commitAdjustment = () => {
  emits('adjust', [...workingData]); // 提交修改后的数据
  originalData = [...workingData]; // 更新基线
};

// 外部更新图表数据的方法（8.26新增 通过输入值调整曲线功能）
const updateChartData = (newData) => {
  if (newData && Array.isArray(newData)) {
    workingData = [...newData];
    refreshChart();
  }
};

defineExpose({ commitAdjustment, updateChartData });
</script>



<!-- 
  使用组件注意：
    1. 坐标系配置（必须）   
      - 确保目标series中明确指定 `yAxisIndex`（存在多轴时必须指定，单轴可省略）
      - 若存在多个x轴，需同时指定 `xAxisIndex`

    2. 数值范围限制（推荐）
      - 在对应yAxis配置中添加 `min`/`max` 定义
      - 示例：`yAxis: { min: 0, max: 100 }`
      - 作用：防止拖动时数值溢出

    3. 新增：曲线范围限制配置（可选）
      - 通过props传递上下限配置，完全向后兼容
      - 如果不设置相关props，组件不做任何限制
      - 配置项：
        - upperBoundSeriesIndex: 上限对应的曲线索引（-1表示无限制）
        - lowerBoundSeriesIndex: 下限对应的曲线索引（-1表示无限制）
      - 工作原理：每个数据点都不能超过参考曲线对应位置的值
      - 示例：
        <EditableChart 
          :option="option"
          :active-series-index="0"
          :upper-bound-series-index="1"
          :lower-bound-series-index="2"
        />

    4. 提供两个series实现参考线功能
      - 原始曲线（不可变，用于参考）
      - 可调曲线（通过组件编辑）
-->