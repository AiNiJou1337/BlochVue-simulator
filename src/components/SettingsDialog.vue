<template>
    <el-dialog v-model="visible" title="设置" :width="dialogWidth" center class="settings-dialog">
        <el-form :model="localSettings" label-width="140px" label-position="left">
            <!-- 显示选项 -->
            <el-divider content-position="left">显示选项</el-divider>
            
            <el-form-item label="启动时显示帮助">
                <el-switch v-model="localSettings.showHelpOnStart" />
            </el-form-item>

            <el-form-item label="显示性能监控">
                <el-switch v-model="localSettings.showFPS" @change="handleFPSChange" />
            </el-form-item>

            <!-- 性能选项 -->
            <el-divider content-position="left">性能选项</el-divider>

            <el-form-item label="性能模式">
                <el-select v-model="localSettings.performanceMode" placeholder="选择性能模式">
                    <el-option label="自动检测" value="auto" />
                    <el-option label="高性能" value="high" />
                    <el-option label="中等性能" value="medium" />
                    <el-option label="低性能" value="low" />
                </el-select>
            </el-form-item>

            <el-form-item label="目标帧率">
                <el-slider v-model="localSettings.targetFPS" :min="30" :max="120" :step="10" show-stops
                    :marks="{ 30: '30', 60: '60', 120: '120' }" />
            </el-form-item>

            <!-- 交互选项 -->
            <el-divider content-position="left">交互选项</el-divider>

            <el-form-item label="启用键盘快捷键">
                <el-switch v-model="localSettings.keyboardShortcutsEnabled" />
            </el-form-item>

            <!-- 其他选项 -->
            <el-divider content-position="left">其他选项</el-divider>

            <el-form-item label="自动保存间隔">
                <el-select v-model="localSettings.autoSaveInterval" placeholder="选择自动保存间隔">
                    <el-option label="禁用" :value="0" />
                    <el-option label="5分钟" :value="5" />
                    <el-option label="10分钟" :value="10" />
                    <el-option label="30分钟" :value="30" />
                </el-select>
            </el-form-item>

            <!-- 数据管理 -->
            <el-divider content-position="left">数据管理</el-divider>

            <el-form-item>
                <el-space>
                    <el-button @click="handleExportSettings" size="small">导出设置</el-button>
                    <el-upload :show-file-list="false" :before-upload="handleImportSettings" accept=".json">
                        <el-button size="small">导入设置</el-button>
                    </el-upload>
                    <el-button @click="handleResetSettings" type="danger" size="small">恢复默认</el-button>
                </el-space>
            </el-form-item>

            <el-form-item>
                <el-button @click="handleClearCache" size="small" type="warning">清除缓存</el-button>
            </el-form-item>
        </el-form>

        <template #footer>
            <el-button @click="visible = false">取消</el-button>
            <el-button type="primary" @click="handleSave">保存</el-button>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, watch, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSettings } from '@/composables/useSettings'

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['update:modelValue', 'fpsChange'])

const visible = ref(props.modelValue)
const { settings, resetSettings, exportSettings, importSettings } = useSettings()
const localSettings = ref({ ...settings.value })

// 响应式对话框宽度
const windowWidth = ref(window.innerWidth)

const dialogWidth = computed(() => {
    if (windowWidth.value < 768) {
        return '90%'  // 移动端90%
    } else if (windowWidth.value < 1024) {
        return '80%'  // 平板80%
    } else {
        return '560px'  // 桌面端固定560px
    }
})

// 监听窗口大小变化
const handleResize = () => {
    windowWidth.value = window.innerWidth
}

onMounted(() => {
    window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
})

// 同步v-model
watch(() => props.modelValue, (newVal) => {
    visible.value = newVal
    if (newVal) {
        // 打开对话框时，重新加载当前设置
        localSettings.value = { ...settings.value }
    }
})

watch(visible, (newVal) => {
    emit('update:modelValue', newVal)
})

// 保存设置
function handleSave() {
    Object.assign(settings.value, localSettings.value)
    ElMessage.success('设置已保存')
    visible.value = false
}

// FPS显示切换
function handleFPSChange(value) {
    emit('fpsChange', value)
}

// 导出设置
function handleExportSettings() {
    if (exportSettings()) {
        ElMessage.success('设置已导出')
    } else {
        ElMessage.error('导出失败')
    }
}

// 导入设置
async function handleImportSettings(file) {
    try {
        await importSettings(file)
        localSettings.value = { ...settings.value }
        ElMessage.success('设置已导入')
    } catch (error) {
        ElMessage.error('导入失败: ' + error.message)
    }
    return false // 阻止默认上传行为
}

// 恢复默认设置
async function handleResetSettings() {
    try {
        await ElMessageBox.confirm(
            '确定要恢复所有设置为默认值吗？',
            '恢复默认设置',
            {
                type: 'warning',
                confirmButtonText: '确定',
                cancelButtonText: '取消'
            }
        )
        resetSettings()
        localSettings.value = { ...settings.value }
        ElMessage.success('已恢复默认设置')
    } catch {
        // 用户取消
    }
}

// 清除缓存
async function handleClearCache() {
    try {
        await ElMessageBox.confirm(
            '这将清除所有保存的场景、设置和缓存数据。确定要继续吗？',
            '清除缓存',
            {
                type: 'warning',
                confirmButtonText: '确定',
                cancelButtonText: '取消'
            }
        )
        
        // 清除localStorage
        const keysToKeep = ['blochvue-settings']
        const allKeys = Object.keys(localStorage)
        allKeys.forEach(key => {
            if (key.startsWith('blochvue-') && !keysToKeep.includes(key)) {
                localStorage.removeItem(key)
            }
        })
        
        ElMessage.success({
            message: '缓存已清除，建议刷新页面',
            duration: 3000
        })
    } catch {
        // 用户取消
    }
}
</script>

<style scoped>
:deep(.el-dialog) {
    max-height: 85vh;
    border-radius: 8px;
}

:deep(.el-dialog__header) {
    padding: 20px 24px 16px;
    border-bottom: 1px solid #e4e7ed;
}

:deep(.el-dialog__body) {
    padding: 20px 24px;
    overflow-y: auto;
    max-height: calc(85vh - 140px);  /* 减去header和footer的高度 */
}

:deep(.el-dialog__footer) {
    padding: 16px 24px;
    border-top: 1px solid #e4e7ed;
}

:deep(.el-form-item) {
    margin-bottom: 18px;
}

:deep(.el-slider) {
    padding: 0 8px;
}

:deep(.el-divider) {
    margin: 20px 0 16px;
}

/* 移动端优化 */
@media (max-width: 768px) {
    :deep(.el-dialog) {
        max-height: 80vh;
    }

    :deep(.el-dialog__header) {
        padding: 14px 16px 12px;
    }

    :deep(.el-dialog__body) {
        padding: 12px 16px;
        max-height: calc(80vh - 120px);
        font-size: 14px;
    }

    :deep(.el-dialog__footer) {
        padding: 12px 16px;
    }

    :deep(.el-form-item) {
        margin-bottom: 14px;
    }

    :deep(.el-divider) {
        margin: 14px 0 10px;
    }

    :deep(.el-form-item__label) {
        font-size: 13px;
    }

    :deep(.el-button) {
        font-size: 13px;
        padding: 8px 15px;
    }
}
</style>

