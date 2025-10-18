<template>
    <div class="event-menu" id="EventMenu" ref="eventMenuRef">
        <!-- Presets -->
        <ConfigSplitButton label="Presets" :options="['进动', '平衡态', '不均匀场', '混合物质', '弱梯度', '强梯度', '结构', '混沌态', '平面']"
            @action="toggleScene" />

        <!-- ExcHard -->
        <ConfigSplitButton label="ExcHard"
            :options="['90°ₓ 强脉冲', '90°ʸ 强脉冲', '80°ₓ 强脉冲', '30°ₓ 强脉冲', '30°ʸ 强脉冲', '90°ₓ 强sinc']"
            @action="handleAction" />

        <!-- Soft -->
        <ConfigSplitButton label="Soft"
            :options="['90°ₓ 弱脉冲', '90°ʸ 弱脉冲', '30°ₓ 弱脉冲', '30°ʸ 弱脉冲', '90°ₓ 弱sinc', '180°ʸ 弱sinc']"
            @action="handleAction" />

        <!-- Refocus -->
        <ConfigSplitButton label="Refocus" :options="['180°ʸ', '180°ₓ', '160°ʸ', '160°ₓ']" @action="handleAction" />

        <!-- Spoil -->
        <ConfigSplitButton label="Spoil" :options="['扰相', 'Gx 再聚焦', 'Gx 脉冲', 'Gy 脉冲']" @action="handleAction" />

        <!-- RepExc -->
        <ConfigSplitButton label="RepExc" :options="[
            '无重复激发',
            '[90°ₓ] TR=5s,扰相',
            '[30°ʸ] TR=3s,扰相',
            '[90°ʸ] TR=5s,扰相',
            '[90°ʸ] TR=8s,扰相',
            '[90°ₓ] TR=5s',
            '[±90°ₓ] TR=5s',
            '90°ₓ-[180°ʸ]ES=5s'
        ]" @action="handleAction" />

        <!-- Pause 普通按钮 -->
        <el-button type="warning" @click="togglePause">
            {{ pauseLabel }}
        </el-button>

        <!-- Save 普通按钮 -->
        <el-button type="warning" @click="toggleSave">
            {{ saveLabel }}
        </el-button>

        <!-- Export 下拉按钮 -->
        <el-dropdown trigger="click" @command="handleExport">
            <el-button type="success">
                导出数据<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
                <el-dropdown-menu>
                    <el-dropdown-item command="csv">导出FID曲线 (CSV)</el-dropdown-item>
                    <el-dropdown-item command="json">导出场景状态 (JSON)</el-dropdown-item>
                    <el-dropdown-item command="screenshot">导出截图 (PNG)</el-dropdown-item>
                    <el-dropdown-item command="share" divided>复制分享链接</el-dropdown-item>
                </el-dropdown-menu>
            </template>
        </el-dropdown>
    </div>
</template>

<script setup>
import { ref, inject } from "vue";
import { ElMessageBox, ElMessage } from 'element-plus';
import { ArrowDown } from '@element-plus/icons-vue';
import ConfigSplitButton from "@/components/ConfigSplitButton.vue"; // 可复用子组件
import { useUIEvents } from "@/composables/useUIEvents";
import { useAppStateStore, useStateStore } from "@/stores/state";
import { exportFIDtoCSV, exportSceneJSON, exportScreenshot, generateShareLink } from "@/utils/exportData";

const appState = useAppStateStore()
const state = useStateStore()

// 通过provide/inject获取上下文（需要从App.vue提供）
const fidContextRef = inject('fidContext', ref(null))
const sceneContextRef = inject('sceneContext', ref(null))

// 暂停按钮状态
const pauseLabel = ref("||");
const saveLabel = ref("保存场景");
const eventMenuRef = ref(null)

const emit = defineEmits(["action"]);
const { buttonAction } = useUIEvents();

function togglePause() {
    handleAction(pauseLabel.value);
    pauseLabel.value = pauseLabel.value === "||" ? "▶" : "||";
    emit("action", pauseLabel.value);
}

async function toggleSave() {
    appState.paused = true;
    if (saveLabel.value === "保存场景") {
        // 保存场景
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
            );
            handleAction(saveLabel.value);
            saveLabel.value = "恢复场景";
            emit("action", saveLabel.value);
        } catch {
            appState.paused = false;
        }
    } else {
        // 恢复场景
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
            );
            handleAction(saveLabel.value);
            emit("action", saveLabel.value);
        } catch {
            appState.paused = false;
        }
    }
}

async function toggleScene(cmd) {
    appState.paused = true;
    try {
        await ElMessageBox.confirm(
            `确定要切换到场景"${cmd}"吗？当前场景的进度将会丢失。`,
            '场景切换确认',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                center: true
            }
        );
        // 用户确认后执行场景切换
        handleAction(cmd);
        saveLabel.value = "保存场景";
        pauseLabel.value = "||";
    } catch {
        appState.paused = false;
    }
}

// 所有下拉菜单和主按钮的动作
function handleAction(cmd) {
    buttonAction(cmd);
    emit("action", cmd);
}

// 导出功能处理
function handleExport(command) {
    let success = false
    const fidContext = fidContextRef.value
    const sceneContext = sceneContextRef.value
    
    switch (command) {
        case 'csv':
            if (!fidContext || !fidContext.curves) {
                ElMessage.warning('FID数据未就绪')
                return
            }
            success = exportFIDtoCSV(fidContext.curves, state)
            if (success) {
                ElMessage.success('FID曲线数据已导出')
            } else {
                ElMessage.error('导出失败，请查看控制台')
            }
            break
            
        case 'json':
            success = exportSceneJSON(state)
            if (success) {
                ElMessage.success('场景状态已导出')
            } else {
                ElMessage.error('导出失败，请查看控制台')
            }
            break
            
        case 'screenshot':
            if (!sceneContext || !sceneContext.renderer) {
                ElMessage.warning('场景未就绪')
                return
            }
            const canvas = sceneContext.renderer.domElement
            success = exportScreenshot(canvas)
            if (success) {
                ElMessage.success('截图已保存')
            } else {
                ElMessage.error('截图失败，请查看控制台')
            }
            break
            
        case 'share':
            const shareUrl = generateShareLink(state)
            if (shareUrl) {
                ElMessage.success({
                    message: '分享链接已复制到剪贴板',
                    duration: 3000
                })
            } else {
                ElMessage.error('生成分享链接失败')
            }
            break
    }
}
</script>

<style scoped>
.event-menu {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
    position: absolute;
    bottom: 60px;  /* 移到右下角按钮上方，避免重叠 */
    z-index: 20;
    transform-origin: bottom left;
    padding-left: 8px;
}

.el-button+.el-button {
    margin-left: 0px;
}

/* 移动端适配 */
@media (max-width: 768px) {
    .event-menu {
        bottom: 60px;  /* 向上移动，避免与底部按钮重叠 */
        left: 50%;
        transform: translateX(-50%);
        padding: 8px;
        background: rgba(0, 0, 0, 0.9);
        backdrop-filter: blur(8px);
        border-radius: 10px;
        max-width: calc(100vw - 20px);
        justify-content: center;
        gap: 4px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6);
        flex-wrap: wrap;
    }

    :deep(.el-button) {
        font-size: 10px;
        padding: 5px 8px;
        min-width: auto;
        height: 28px;
        border-radius: 6px;
    }

    :deep(.el-button--small) {
        font-size: 9px;
        padding: 4px 6px;
        height: 26px;
    }
    
    :deep(.el-dropdown) {
        font-size: 10px;
    }
    
    :deep(.el-dropdown .el-button) {
        padding: 5px 8px;
    }
    
    /* 确保下拉菜单按钮不会太宽 */
    :deep(.el-button-group .el-button) {
        padding: 5px 6px;
    }
}

/* 平板适配 */
@media (min-width: 768px) and (max-width: 1024px) {
    .event-menu {
        gap: 6px;
    }

    :deep(.el-button) {
        font-size: 13px;
    }
}

/* 横屏手机适配 */
@media (max-height: 500px) and (orientation: landscape) {
    .event-menu {
        bottom: 8px;
        padding: 5px;
        gap: 3px;
        max-width: calc(100vw - 30px);
        border-radius: 8px;
    }
    
    :deep(.el-button) {
        font-size: 9px;
        padding: 4px 6px;
        height: 24px;
    }
    
    :deep(.el-button--small) {
        font-size: 8px;
        padding: 3px 5px;
        height: 22px;
    }
}
</style>
