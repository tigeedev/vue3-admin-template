<template>
  <div class="color-hue-slider">
    <div class="slider-container">
      <div 
        class="hue-slider" 
        ref="sliderRef" 
        :style="{ width: width + 'px', height: height + 'px' }"
        @mousedown="handleMouseDown"
      >
        <div class="hue-track" :style="trackStyle"></div>
        <div class="hue-thumb" :style="thumbStyle"></div>
      </div>
      
      <div v-if="showPreview" class="color-preview">
        <div class="current-color" :style="{ backgroundColor: hexColor }"></div>
        <div class="color-info">
          <div class="color-hex">{{ hexColor }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onUnmounted, watch } from 'vue';
import { TinyColor } from '@ctrl/tinycolor';

interface Props {
  // 颜色数组，用于生成色相轨道
  colors?: string[];
  // 初始色相值 (0-360)
  modelValue?: number;
  // 滑块宽度
  width?: number;
  // 滑块高度
  height?: number;
  // 是否显示颜色预览
  showPreview?: boolean;
  // 是否禁用
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  colors: () => ['#ff0000', '#ff8000', '#ffff00', '#80ff00', '#00ff00', '#00ff80', '#00ffff', '#0080ff', '#0000ff', '#8000ff', '#ff00ff'],
  modelValue: 0,
  width: 300,
  height: 20,
  showPreview: true,
  disabled: false,
});

const emit = defineEmits(['update:modelValue', 'change']);

// 组件状态
const sliderRef = ref<HTMLElement>(); // 滑块DOM引用
const hue = ref(props.modelValue); // 当前色相值 (0-360)
const isDragging = ref(false); // 是否正在拖拽

// 监听外部传入的modelValue变化
watch(() => props.modelValue, (newValue) => {
  hue.value = newValue;
});

// 使用TinyColor进行HSL转十六进制颜色
const hslToHex = (h: number, s: number, l: number) => {
  return new TinyColor({ h, s, l }).toHexString();
};

// 计算属性 当前颜色的十六进制值
const hexColor = computed(() => {
  if (props.colors?.length) {
    // 使用自定义颜色数组时，根据位置计算颜色
    const index = Math.round((hue.value / 360) * (props.colors.length - 1));
    return props.colors[Math.min(index, props.colors.length - 1)];
  } else {
    // 使用HSL计算
    return hslToHex(hue.value, 100, 50);
  }
});

// 色相轨道样式
const trackStyle = computed(() => ({
  background: props.colors?.length 
    ? `linear-gradient(to right, ${props.colors.join(', ')})` // 使用传入的颜色数组
    : 'linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))' // 默认HSL色相渐变
}));

// 滑块位置样式
const thumbStyle = computed(() => ({
  left: `${(hue.value / 360) * 100}%` // 根据色相值计算滑块位置百分比
}));

// 更新色相值（根据鼠标位置计算）
const updateHue = (e: MouseEvent) => {
  if (props.disabled || !sliderRef.value) return;
  
  const rect = sliderRef.value.getBoundingClientRect();
  const percentage = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  
  hue.value = percentage * 360;
  emit('update:modelValue', hue.value);
  emit('change', hue.value, hexColor.value);
};

// 鼠标按下事件（开始拖拽）
const handleMouseDown = (e: MouseEvent) => {
  updateHue(e);
  isDragging.value = true;
  document.addEventListener('mousemove', updateHue);
  document.addEventListener('mouseup', handleMouseUp);
};

// 鼠标释放事件（结束拖拽）
const handleMouseUp = () => {
  isDragging.value = false;
  document.removeEventListener('mousemove', updateHue);
  document.removeEventListener('mouseup', handleMouseUp);
};

// 组件卸载时清理事件监听器
onUnmounted(() => {
  document.removeEventListener('mousemove', updateHue);
  document.removeEventListener('mouseup', handleMouseUp);
});
</script>

<style lang="scss" scoped>
.color-hue-slider {
  // 滑块容器布局
  .slider-container {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  // 色相滑块主体
  .hue-slider {
    position: relative;
    cursor: pointer;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.3);
    
    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }
  }

  // 色相轨道（渐变背景）
  .hue-track {
    width: 100%;
    height: 100%;
    border-radius: 10px;
  }

  // 滑块拖拽手柄
  .hue-thumb {
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 12px;
    height: 12px;
    background: #fff;
    border: 2px solid #fff;
    border-radius: 50%;
    box-shadow: 0 0 4px rgba(0, 0, 0, 0.3);
    cursor: grab;
    z-index: 2;
    
    &:active {
      cursor: grabbing;
    }
  }

  // 颜色预览区域
  .color-preview {
    display: flex;
    align-items: center;
    gap: 15px;
  }

  // 当前颜色显示块
  .current-color {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    box-shadow: 0 0 8px rgba(0, 0, 0, 0.2);
  }

  // 颜色信息文字
  .color-info {
    font-size: 15px;
    
    .color-hex {
      font-weight: bold;
      margin-bottom: 5px;
    }
  }
}
</style>
