<template>
    <transition name="fade">
        <div v-if="visible" class="perf-monitor" :class="{ warning: fps < 30, critical: fps < 20 }">
            <div class="perf-item">
                <span class="perf-label">FPS:</span>
                <span class="perf-value">{{ fps }}</span>
            </div>
            <div class="perf-item">
                <span class="perf-label">帧时:</span>
                <span class="perf-value">{{ frameTime }}ms</span>
            </div>
            <div class="perf-item" v-if="memorySupported">
                <span class="perf-label">内存:</span>
                <span class="perf-value">{{ memory }}MB</span>
            </div>
            <div class="perf-toggle" @click="toggleExpanded">
                <el-icon>
                    <component :is="expanded ? 'ArrowUp' : 'ArrowDown'" />
                </el-icon>
            </div>

            <!-- 扩展信息 -->
            <transition name="expand">
                <div v-if="expanded" class="perf-details">
                    <div class="perf-detail-item">
                        <span>平均FPS:</span>
                        <span>{{ avgFps }}</span>
                    </div>
                    <div class="perf-detail-item">
                        <span>最小FPS:</span>
                        <span>{{ minFps }}</span>
                    </div>
                    <div class="perf-detail-item">
                        <span>最大FPS:</span>
                        <span>{{ maxFps }}</span>
                    </div>
                    <div class="perf-detail-item">
                        <span>渲染调用:</span>
                        <span>{{ renderCalls }}</span>
                    </div>
                </div>
            </transition>
        </div>
    </transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ArrowUp, ArrowDown } from '@element-plus/icons-vue'

const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    }
})

// 性能数据
const fps = ref(60)
const avgFps = ref(60)
const minFps = ref(60)
const maxFps = ref(60)
const frameTime = ref(0)
const memory = ref(0)
const memorySupported = ref(false)
const renderCalls = ref(0)
const expanded = ref(false)

// 性能统计
let frameCount = 0
let lastTime = performance.now()
let fpsHistory = []
const historySize = 60 // 保留60帧历史

// 检测浏览器是否支持内存API
onMounted(() => {
    memorySupported.value = 'memory' in performance && 'usedJSHeapSize' in performance.memory
    startMonitoring()
})

onUnmounted(() => {
    stopMonitoring()
})

let animationId = null

const startMonitoring = () => {
    const updateStats = () => {
        const currentTime = performance.now()
        const deltaTime = currentTime - lastTime

        frameCount++

        // 每秒更新一次FPS
        if (deltaTime >= 1000) {
            const currentFps = Math.round((frameCount * 1000) / deltaTime)
            fps.value = currentFps
            frameTime.value = Math.round(deltaTime / frameCount * 10) / 10

            // 更新FPS历史
            fpsHistory.push(currentFps)
            if (fpsHistory.length > historySize) {
                fpsHistory.shift()
            }

            // 计算统计数据
            if (fpsHistory.length > 0) {
                avgFps.value = Math.round(fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length)
                minFps.value = Math.min(...fpsHistory)
                maxFps.value = Math.max(...fpsHistory)
            }

            // 更新内存使用（如果支持）
            if (memorySupported.value) {
                const usedMemory = performance.memory.usedJSHeapSize / 1048576 // 转换为MB
                memory.value = Math.round(usedMemory * 10) / 10
            }

            frameCount = 0
            lastTime = currentTime
        }

        animationId = requestAnimationFrame(updateStats)
    }

    animationId = requestAnimationFrame(updateStats)
}

const stopMonitoring = () => {
    if (animationId) {
        cancelAnimationFrame(animationId)
        animationId = null
    }
}

const toggleExpanded = () => {
    expanded.value = !expanded.value
}

// 暴露重置方法
const reset = () => {
    fpsHistory = []
    frameCount = 0
    lastTime = performance.now()
}

defineExpose({
    reset
})
</script>

<style scoped>
.perf-monitor {
    position: fixed;
    top: 260px;  /* FID图表下方（FID top: 1% + height: 245px ≈ 260px）*/
    right: 10px;  /* 右侧对齐FID图表 */
    background: rgba(0, 0, 0, 0.85);
    color: #00ff00;
    padding: 10px 12px;
    border-radius: 6px;
    font-family: 'Courier New', monospace;
    font-size: 13px;
    z-index: 9999;
    min-width: 140px;
    backdrop-filter: blur(4px);
    border: 1px solid rgba(0, 255, 0, 0.3);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    user-select: none;
}

.perf-monitor.warning {
    border-color: rgba(255, 165, 0, 0.5);
    color: #ffa500;
}

.perf-monitor.critical {
    border-color: rgba(255, 0, 0, 0.5);
    color: #ff0000;
}

.perf-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 4px;
    line-height: 1.4;
}

.perf-label {
    opacity: 0.8;
}

.perf-value {
    font-weight: bold;
    margin-left: 8px;
}

.perf-toggle {
    margin-top: 4px;
    padding-top: 4px;
    border-top: 1px solid rgba(0, 255, 0, 0.2);
    text-align: center;
    cursor: pointer;
    transition: opacity 0.2s;
}

.perf-toggle:hover {
    opacity: 0.7;
}

.perf-details {
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid rgba(0, 255, 0, 0.2);
}

.perf-detail-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 4px;
    font-size: 11px;
    opacity: 0.9;
}

/* 动画 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.expand-enter-active,
.expand-leave-active {
    transition: all 0.3s ease;
    max-height: 200px;
    overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
    max-height: 0;
    opacity: 0;
}

/* 移动端适配 */
@media (max-width: 768px) {
    .perf-monitor {
        top: 200px;  /* 在FID图表下方 */
        right: 10px;
        left: auto;
        font-size: 9px;
        min-width: 90px;
        padding: 5px 6px;
        opacity: 0.95;
        max-height: calc(100vh - 350px);  /* 限制高度，避免遮挡底部 */
    }
    
    .perf-item {
        font-size: 9px;
        margin-bottom: 2px;
    }
    
    .perf-detail-item {
        font-size: 8px;
        margin-bottom: 1px;
    }
    
    .perf-toggle {
        margin-top: 2px;
        padding-top: 2px;
    }
}

/* 横屏手机 */
@media (max-height: 500px) and (orientation: landscape) {
    .perf-monitor {
        font-size: 10px;
        padding: 6px 8px;
        min-width: 100px;
    }
}
</style>

