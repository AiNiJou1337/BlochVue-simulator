import { ref, watch } from 'vue'

/**
 * 用户设置管理（localStorage持久化）
 */
export function useSettings() {
    const STORAGE_KEY = 'blochvue-settings'
    
    // 默认设置
    const defaultSettings = {
        // 显示选项
        showFPS: false,
        showHelpOnStart: true,
        
        // 性能选项
        performanceMode: 'auto', // auto, high, medium, low
        targetFPS: 60,
        
        // UI选项
        theme: 'dark', // dark, light (暂未实现)
        language: 'zh-CN', // zh-CN, en-US
        
        // 快捷键启用
        keyboardShortcutsEnabled: true,
        
        // 其他
        autoSaveInterval: 0, // 0表示不自动保存，单位：分钟
        lastScene: 'Precession',
    }

    // 从localStorage加载设置
    function loadSettings() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY)
            if (stored) {
                const parsed = JSON.parse(stored)
                return { ...defaultSettings, ...parsed }
            }
        } catch (error) {
            console.error('加载设置失败:', error)
        }
        return defaultSettings
    }

    // 保存设置到localStorage
    function saveSettings(settings) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
            return true
        } catch (error) {
            console.error('保存设置失败:', error)
            return false
        }
    }

    // 创建响应式设置对象
    const settings = ref(loadSettings())

    // 监听设置变化，自动保存
    watch(settings, (newSettings) => {
        saveSettings(newSettings)
    }, { deep: true })

    // 重置为默认设置
    function resetSettings() {
        settings.value = { ...defaultSettings }
        return true
    }

    // 导出设置
    function exportSettings() {
        try {
            const dataStr = JSON.stringify(settings.value, null, 2)
            const blob = new Blob([dataStr], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.download = 'blochvue-settings.json'
            link.href = url
            link.click()
            URL.revokeObjectURL(url)
            return true
        } catch (error) {
            console.error('导出设置失败:', error)
            return false
        }
    }

    // 导入设置
    function importSettings(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = (e) => {
                try {
                    const imported = JSON.parse(e.target.result)
                    settings.value = { ...defaultSettings, ...imported }
                    resolve(true)
                } catch (error) {
                    reject(error)
                }
            }
            reader.onerror = reject
            reader.readAsText(file)
        })
    }

    // 获取单个设置项
    function getSetting(key) {
        return settings.value[key]
    }

    // 更新单个设置项
    function updateSetting(key, value) {
        if (key in settings.value) {
            settings.value[key] = value
            return true
        }
        return false
    }

    // 获取性能模式建议
    function getPerformanceRecommendation() {
        const mode = settings.value.performanceMode
        
        if (mode === 'auto') {
            // 根据设备性能自动判断
            const nav = navigator
            const memory = nav.deviceMemory || 4
            const cores = nav.hardwareConcurrency || 4
            
            if (memory >= 8 && cores >= 8) {
                return 'high'
            } else if (memory >= 4 && cores >= 4) {
                return 'medium'
            } else {
                return 'low'
            }
        }
        
        return mode
    }

    return {
        settings,
        loadSettings,
        saveSettings,
        resetSettings,
        exportSettings,
        importSettings,
        getSetting,
        updateSetting,
        getPerformanceRecommendation
    }
}

