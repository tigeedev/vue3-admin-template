<template>
	<div class="page-container w100">
		<el-card shadow="hover" header="色相滑块组件示例">
			<div class="color-slider">
				<div class="slider-item">
					<span>1.默认色相滑块</span>
					<ColorHueSlider
						v-model="hueValue1" 
						@change="handleColorChange1"
					/>
				</div>
				<div class="slider-item">
					<span>2.自定义颜色数组</span>
					<ColorHueSlider 
						v-model="hueValue2" 
						:colors="customColors"
						@change="handleColorChange2"
					/>
				</div>
			</div>
		</el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import ColorHueSlider from '/@/components/ColorHueSlider/index.vue'

// 色相滑块演示数据
const hueValue1 = ref(0);
const hueValue2 = ref(120);

// 自定义颜色数组
const customColors = ref([
	'#4ecdc4', // 青绿色
	'#45b7d1', // 天蓝色
	'#96ceb4', // 薄荷绿
	'#feca57', // 金黄色
	'#ff9ff3', // 粉紫色
	'#ff6b6b', // 珊瑚红
	'#c8545a',
	'#c84e54',
	'#db353d',
	'#54a0ff', // 蓝色
	'#5f27cd', // 紫色
	'#00d2d3', // 青色
	'#ff9f43', // 橙色
	'#ee5a24'  // 深橙色
]);

// 处理颜色变化事件
const handleColorChange1 = (_hue: number, _hexColor: string) => {
	// console.log('滑块1 - 色相:', hue, '颜色:', hexColor);
};

const handleColorChange2 = (_hue: number, _hexColor: string) => {
	// console.log('滑块2 - 色相:', hue, '颜色:', hexColor);
};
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

.color-slider {
	.slider-item {
		margin-bottom: 30px;
	}
}
</style>
