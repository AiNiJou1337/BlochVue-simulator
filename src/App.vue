<template>
    <SceneManager ref="sceneManagerRef" @scene-ready="handleSceneReady" />
    <ControlPanel :sceneContext="sceneContext" :fidContext="fidContext" @panel-ready="handlePanelReady" />
    <UIEvents ref="uiEventsRef" />
    <el-divider />
    <FIDChart @FID-ready="handleFIDReady" />
    
    <!-- 帮助按钮 -->
    <el-button class="help-btn" circle @click="showHelp = true" title="帮助 (H键)">
        <el-icon><QuestionFilled /></el-icon>
    </el-button>
    
    <!-- FPS监控切换按钮 -->
    <el-button class="perf-toggle-btn" circle @click="showPerf = !showPerf" title="性能监控">
        <el-icon><Histogram /></el-icon>
    </el-button>
    
    <!-- 设置按钮 -->
    <el-button class="settings-btn" circle @click="showSettings = true" title="设置">
        <el-icon><Setting /></el-icon>
    </el-button>
    
    <!-- 帮助对话框 -->
    <HelpDialog v-model="showHelp" />
    
    <!-- 设置对话框 -->
    <SettingsDialog v-model="showSettings" @fps-change="handleFPSChange" />
    
    <!-- 性能监控 -->
    <PerformanceMonitor :visible="showPerf" />
</template>

<script setup>
import { ref, onMounted, watch, provide } from 'vue'
import { QuestionFilled, Histogram, Setting } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'
import SceneManager from '@/components/SceneManager.vue'
import ControlPanel from '@/components/ControlPanel.vue'
import UIEvents from "@/components/UIEvents.vue";
import FIDChart from "@/components/FIDChart.vue";
import HelpDialog from "@/components/HelpDialog.vue";
import SettingsDialog from "@/components/SettingsDialog.vue";
import PerformanceMonitor from "@/components/PerformanceMonitor.vue";
import { AnimationManager } from '@/manager/AnimationManager'
import { setBlochContext, PhysicalParam } from "@/Physics/BlochCore";
import { bindRenderContext, updateB1AndIsochromats } from "@/Physics/BlochRender";
import { useStateStore, useAppStateStore } from "@/stores/state";
import { useSampleManager } from "@/composables/useSampleManager";
import { useKeyboard } from "@/composables/useKeyboard";
import { useSettings } from "@/composables/useSettings";

const sceneManagerRef = ref(null)
const uiEventsRef = ref(null)

// 保存初始化上下文
const sceneContext = ref(null)
const panelContext = ref(null)
const fidContext = ref(null)

// UI状态
const showHelp = ref(false)
const showPerf = ref(false)
const showSettings = ref(false)

const state = useStateStore()
const appState = useAppStateStore()
const { settings } = useSettings()

// 从设置中初始化FPS显示
showPerf.value = settings.value.showFPS

// Provide上下文给子组件
provide('fidContext', fidContext)
provide('sceneContext', sceneContext)

function handleSceneReady(ctx) {
    sceneContext.value = ctx
}

function handlePanelReady(ctx) {
    panelContext.value = ctx
}

function handleFIDReady(ctx) {
    fidContext.value = ctx
}

// 键盘快捷键处理函数
async function handleSaveScene() {
    appState.paused = true
    try {
        await ElMessageBox.confirm(
            '确定要保存当前场景状态吗？',
            '保存确认',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'info',
                center: true
            }
        )
        appState.saveState()
    } catch {
        appState.paused = false
    }
}

async function handleRestoreScene() {
    if (!appState.savedFlag) {
        return
    }
    appState.paused = true
    try {
        await ElMessageBox.confirm(
            '确定要恢复到之前保存的场景状态吗？当前进度将会丢失。',
            '恢复确认',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                center: true
            }
        )
        appState.restoreState()
    } catch {
        appState.paused = false
    }
}

async function handleSceneChange(sceneName) {
    appState.paused = true
    try {
        await ElMessageBox.confirm(
            `确定要切换到场景"${sceneName}"吗？当前场景的进度将会丢失。`,
            '场景切换确认',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                center: true
            }
        )
        state.Sample = sceneName
        appState.trigSampleChange = true
    } catch {
        appState.paused = false
    }
}

// 处理FPS显示切换
function handleFPSChange(value) {
    showPerf.value = value
}

watch([sceneContext, panelContext], ([scene, panel]) => {
    if (scene && panel) {
        setBlochContext({ guiManager: panelContext.value, sceneManager: sceneContext.value })
        bindRenderContext()
    }
})

onMounted(() => {
    state.Sample = "Precession"
    appState.trigSampleChange = true

    const { sampleChange } = useSampleManager(sceneContext.value, fidContext.value)

    // 初始化键盘快捷键
    useKeyboard({
        onSaveScene: handleSaveScene,
        onRestoreScene: handleRestoreScene,
        onToggleHelp: () => { showHelp.value = !showHelp.value },
        onSceneChange: handleSceneChange
    })

    // 首次访问时显示帮助（根据设置）
    if (settings.value.showHelpOnStart) {
        const hideHelp = localStorage.getItem('blochvue-hide-help')
        if (!hideHelp) {
            setTimeout(() => {
                showHelp.value = true
            }, 1000)
        }
    }

    // 监听场景恢复事件，清理FID数据
    watch(() => appState.triggerFIDClear, (newVal) => {
        if (newVal && fidContext.value && fidContext.value.clearAll) {
            fidContext.value.clearAll();
            appState.triggerFIDClear = false; // 重置标志
        }
    })
    const mainLoop = (dt) => {
        if (dt > 0.1) { return }
        appState.guiTimeSinceUpdate += dt;

        if (panelContext.value.shouldUpdateGUI()) {
            panelContext.value.guiUpdate(sampleChange)
        }

        if (!appState.paused) {
            appState.updateTimeDataAndFramePhase(dt, state);
            const { B1vec, B1mag, Mtot, showTotalCurve, isochromatData } = PhysicalParam(dt);
            updateB1AndIsochromats(B1vec, B1mag, isochromatData);
            fidContext.value.updateFidCurves(isochromatData, Mtot, showTotalCurve, state);
            sceneContext.value.scene.rotation.z = appState.framePhase;
        }
        sceneContext.value.render()
    }

    const animationManager = new AnimationManager(mainLoop)
    animationManager.start()
})

</script>

<style>
html,
body {
    margin: 0;
    padding: 0;
    font-family: "Trebuchet MS", "Helvetica", "Arial", "Verdana", "sans-serif";
    font-size: 100%;
    /* 避免文本高亮（意外剪切/粘贴） */
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;
    overflow: hidden;
}

body {
    background-color: #000;
}

#app {
    width: 100vw;
    height: 100vh;
    overflow: hidden
}

/* 帮助按钮 - 右下角 */
.help-btn {
    position: fixed;
    bottom: 10px;
    right: 10px;
    z-index: 999;
    background: rgba(64, 158, 255, 0.9);
    border: none;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    transition: all 0.3s;
}

.help-btn:hover {
    background: rgba(64, 158, 255, 1);
    transform: scale(1.1);
}

/* 性能监控切换按钮 - 右下角 */
.perf-toggle-btn {
    position: fixed;
    bottom: 10px;
    right: 120px;  /* 在帮助和设置按钮左侧 */
    z-index: 999;
    background: rgba(103, 194, 58, 0.9);
    border: none;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    transition: all 0.3s;
}

.perf-toggle-btn:hover {
    background: rgba(103, 194, 58, 1);
    transform: scale(1.1);
}

/* 设置按钮 - 右下角 */
.settings-btn {
    position: fixed;
    bottom: 10px;
    right: 60px;
    z-index: 999;
    background: rgba(144, 147, 153, 0.9);
    border: none;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    transition: all 0.3s;
}

.settings-btn:hover {
    background: rgba(144, 147, 153, 1);
    transform: scale(1.1);
}

/* 移动端适配 */
@media (max-width: 768px) {

    /* 调整按钮大小和位置 - 全部移到右上角横向排列 */
    .help-btn,
    .perf-toggle-btn,
    .settings-btn {
        width: 40px;
        height: 40px;
        font-size: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
    }

    /* 三个按钮在右下角横向排列 */
    /* 性能监控按钮 - 最左 */
    .perf-toggle-btn {
        bottom: 10px;
        right: 90px;
        top: auto;
        left: auto;
    }

    /* 设置按钮 - 中间 */
    .settings-btn {
        bottom: 10px;
        right: 50px;
        top: auto;
    }

    /* 帮助按钮 - 最右 */
    .help-btn {
        bottom: 10px;
        right: 10px;
        top: auto;
    }

    /* 调整对话框 - 强制移动端适配 */
    :deep(.el-dialog) {
        width: 90vw !important;
        max-width: 90vw !important;
        min-width: 90vw !important;
        margin: 8vh 5vw !important;
        transform: none !important;
    }

    :deep(.el-dialog__body) {
        padding: 12px 14px !important;
        max-height: 60vh !important;
        font-size: 13px !important;
        overflow-y: auto !important;
    }

    :deep(.el-dialog__header) {
        padding: 12px 14px !important;
        font-size: 15px !important;
    }

    :deep(.el-dialog__footer) {
        padding: 10px 14px !important;
    }

    /* 优化对话框内的表格和卡片 */
    :deep(.el-descriptions) {
        font-size: 12px !important;
    }

    :deep(.scene-card) {
        margin-bottom: 8px;
    }

    :deep(.el-collapse-item__header) {
        font-size: 12px !important;
    }

    :deep(.el-row) {
        margin: 0 !important;
    }

    :deep(.el-col) {
        padding: 4px !important;
    }
}

/* 平板适配 */
@media (min-width: 768px) and (max-width: 1024px) {

    .help-btn,
    .perf-toggle-btn,
    .settings-btn {
        width: 44px;
        height: 44px;
    }

    :deep(.el-dialog) {
        width: 85% !important;
    }
}

/* 横屏手机特殊处理 */
@media (max-height: 500px) and (orientation: landscape) {

    .help-btn,
    .settings-btn,
    .perf-toggle-btn {
        width: 32px;
        height: 32px;
        font-size: 14px;
    }
    
    /* 横屏时保持在顶部，但更紧凑 */
    .perf-toggle-btn {
        top: 8px;
        right: 70px;
    }
    
    .settings-btn {
        top: 8px;
        right: 40px;
    }
    
    .help-btn {
        top: 8px;
        right: 10px;
    }

    :deep(.el-dialog__body) {
        max-height: 45vh;
        font-size: 12px;
    }
    
    :deep(.el-dialog__header) {
        padding: 12px 16px;
    }
}
</style>
