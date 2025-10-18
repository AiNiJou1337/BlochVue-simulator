import { onMounted, onUnmounted } from 'vue'
import { useAppStateStore, useStateStore } from '@/stores/state'

/**
 * 键盘快捷键管理系统
 * @param {Object} options - 配置选项
 * @param {Function} options.onSaveScene - 保存场景回调
 * @param {Function} options.onRestoreScene - 恢复场景回调
 * @param {Function} options.onToggleHelp - 切换帮助面板回调
 * @param {Function} options.onSceneChange - 场景切换回调
 */
export function useKeyboard(options = {}) {
    const appState = useAppStateStore()
    const state = useStateStore()

    const {
        onSaveScene,
        onRestoreScene,
        onToggleHelp,
        onSceneChange,
    } = options

    // 场景映射表（数字键快速切换）
    const sceneMap = {
        '1': '进动',
        '2': '平衡态',
        '3': '不均匀场',
        '4': '混合物质',
        '5': '弱梯度',
        '6': '强梯度',
        '7': '结构',
        '8': '混沌态',
        '9': '平面',
    }

    const handleKeydown = (event) => {
        const { key, ctrlKey, metaKey, shiftKey, target } = event

        // 忽略在输入框中的按键
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
            return
        }

        const isCtrl = ctrlKey || metaKey // Mac 的 Command 键

        // 空格键：暂停/恢复
        if (key === ' ') {
            event.preventDefault()
            appState.togglePause()
            return
        }

        // H键：显示/隐藏帮助
        if (key === 'h' || key === 'H') {
            event.preventDefault()
            if (onToggleHelp) onToggleHelp()
            return
        }

        // Ctrl+S：保存场景
        if (isCtrl && key === 's') {
            event.preventDefault()
            if (onSaveScene) onSaveScene()
            return
        }

        // Ctrl+R：恢复场景
        if (isCtrl && key === 'r') {
            event.preventDefault()
            if (onRestoreScene && appState.savedFlag) onRestoreScene()
            return
        }

        // F键：全屏切换
        if (key === 'f' || key === 'F') {
            event.preventDefault()
            toggleFullscreen()
            return
        }

        // 数字键1-9：快速切换场景
        if (!isCtrl && !shiftKey && sceneMap[key]) {
            event.preventDefault()
            if (onSceneChange) {
                onSceneChange(sceneMap[key])
            }
            return
        }

        // Esc：取消暂停
        if (key === 'Escape' && appState.paused) {
            event.preventDefault()
            appState.paused = false
            return
        }
    }

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.warn('无法进入全屏模式:', err)
            })
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen()
            }
        }
    }

    // 生命周期管理 - 立即执行，不依赖onMounted
    // 因为这个composable可能在onMounted中被调用
    window.addEventListener('keydown', handleKeydown)
    
    // 但清理仍然使用onUnmounted
    onUnmounted(() => {
        window.removeEventListener('keydown', handleKeydown)
    })

    return {
        toggleFullscreen,
        sceneMap
    }
}

