<template>
    <transition name="fade">
        <div v-if="visible" class="loading-overlay" :class="{ 'loading-fullscreen': fullscreen }">
            <div class="loading-content">
                <div class="spinner">
                    <div class="spinner-blade" v-for="i in 12" :key="i"
                        :style="{ transform: `rotate(${i * 30}deg)`, animationDelay: `${-1.2 + i * 0.1}s` }">
                    </div>
                </div>
                <p class="loading-text">{{ text }}</p>
                <p class="loading-tip" v-if="tip">{{ tip }}</p>
                <div class="loading-progress" v-if="showProgress">
                    <el-progress :percentage="progress" :show-text="false" />
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    },
    text: {
        type: String,
        default: '加载中...'
    },
    tip: {
        type: String,
        default: ''
    },
    progress: {
        type: Number,
        default: 0,
        validator: (value) => value >= 0 && value <= 100
    },
    showProgress: {
        type: Boolean,
        default: false
    },
    fullscreen: {
        type: Boolean,
        default: true
    }
})
</script>

<style scoped>
.loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9998;
    backdrop-filter: blur(4px);
}

.loading-overlay.loading-fullscreen {
    position: fixed;
}

.loading-content {
    text-align: center;
    color: #fff;
}

/* 自定义Spinner动画 */
.spinner {
    width: 60px;
    height: 60px;
    position: relative;
    margin: 0 auto 20px;
}

.spinner-blade {
    position: absolute;
    left: 50%;
    top: 0;
    width: 6px;
    height: 20px;
    margin-left: -3px;
    background: #409eff;
    border-radius: 3px;
    transform-origin: center 30px;
    animation: spinner-fade 1.2s linear infinite;
}

@keyframes spinner-fade {
    0% {
        opacity: 1;
    }

    100% {
        opacity: 0;
    }
}

.loading-text {
    font-size: 16px;
    font-weight: 500;
    margin: 0 0 8px;
    color: #409eff;
}

.loading-tip {
    font-size: 13px;
    color: #909399;
    margin: 0 0 16px;
}

.loading-progress {
    width: 240px;
    margin: 0 auto;
}

/* Fade过渡动画 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>

