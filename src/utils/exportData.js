/**
 * 数据导出工具
 */

/**
 * 导出FID曲线数据为CSV格式
 * @param {Object} curves - FID曲线数据对象
 * @param {Object} state - 当前状态
 */
export function exportFIDtoCSV(curves, state) {
    try {
        // 准备CSV头部
        const headers = ['Time(s)', 'Mx', 'Mz', 'Mxy']
        
        // 获取最长的时间序列
        const maxLength = Math.max(
            curves.Mx.times.length,
            curves.Mz.times.length,
            curves.Mxy.times.length
        )

        if (maxLength === 0) {
            throw new Error('没有可导出的数据')
        }

        // 构建CSV内容
        let csvContent = headers.join(',') + '\n'
        
        for (let i = 0; i < maxLength; i++) {
            const time = curves.Mx.times[i] || curves.Mz.times[i] || curves.Mxy.times[i] || 0
            const mx = curves.Mx.values[i] !== undefined ? curves.Mx.values[i].toFixed(6) : ''
            const mz = curves.Mz.values[i] !== undefined ? curves.Mz.values[i].toFixed(6) : ''
            const mxy = curves.Mxy.values[i] !== undefined ? curves.Mxy.values[i].toFixed(6) : ''
            
            csvContent += `${time.toFixed(6)},${mx},${mz},${mxy}\n`
        }

        // 创建Blob并下载
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        
        // 生成文件名
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)
        const sceneName = state.Sample.replace(/\s+/g, '_')
        link.download = `FID_${sceneName}_${timestamp}.csv`
        
        link.href = url
        link.style.display = 'none'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        // 释放URL对象
        setTimeout(() => URL.revokeObjectURL(url), 100)
        
        return true
    } catch (error) {
        console.error('导出CSV失败:', error)
        return false
    }
}

/**
 * 导出场景状态为JSON格式
 * @param {Object} state - 完整状态对象
 */
export function exportSceneJSON(state) {
    try {
        // 准备导出的状态数据
        const exportData = {
            version: '0.1.0-beta.2',
            timestamp: new Date().toISOString(),
            scene: state.Sample,
            parameters: {
                B0: state.B0,
                B1: state.B1,
                Gamma: state.Gamma,
                B1freq: state.B1freq,
                T1: state.T1,
                T2: state.T2,
                Gx: state.Gx,
                Gy: state.Gy,
            },
            views: {
                viewB1: state.viewB1,
                viewTorqB1eff: state.viewTorqB1eff,
                viewMx: state.viewMx,
                viewMxy: state.viewMxy,
                viewMz: state.viewMz,
                FrameStat: state.FrameStat,
                FrameB0: state.FrameB0,
                FrameB1: state.FrameB1,
            },
            isochromats: state.IsocArr.map(isoc => ({
                Mx: isoc.M.x,
                My: isoc.M.y,
                Mz: isoc.M.z,
                color: isoc.color,
                showCurve: isoc.showCurve,
            }))
        }

        const jsonContent = JSON.stringify(exportData, null, 2)
        const blob = new Blob([jsonContent], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)
        const sceneName = state.Sample.replace(/\s+/g, '_')
        link.download = `Scene_${sceneName}_${timestamp}.json`
        
        link.href = url
        link.style.display = 'none'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        setTimeout(() => URL.revokeObjectURL(url), 100)
        
        return true
    } catch (error) {
        console.error('导出JSON失败:', error)
        return false
    }
}

/**
 * 导出场景截图
 * @param {HTMLCanvasElement} canvas - Three.js渲染的canvas元素
 */
export function exportScreenshot(canvas) {
    try {
        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)
            link.download = `Screenshot_${timestamp}.png`
            
            link.href = url
            link.style.display = 'none'
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            
            setTimeout(() => URL.revokeObjectURL(url), 100)
        })
        
        return true
    } catch (error) {
        console.error('导出截图失败:', error)
        return false
    }
}

/**
 * 生成场景分享链接（URL参数编码）
 * @param {Object} state - 状态对象
 */
export function generateShareLink(state) {
    try {
        const baseUrl = window.location.origin + window.location.pathname
        
        // 构建参数对象
        const params = {
            scene: state.Sample,
            B0: state.B0,
            B1: state.B1,
            T1: state.T1 === Infinity ? 'inf' : state.T1,
            T2: state.T2 === Infinity ? 'inf' : state.T2,
        }
        
        // 构建查询字符串
        const queryString = Object.entries(params)
            .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
            .join('&')
        
        const shareUrl = `${baseUrl}?${queryString}`
        
        // 复制到剪贴板
        if (navigator.clipboard) {
            navigator.clipboard.writeText(shareUrl)
        }
        
        return shareUrl
    } catch (error) {
        console.error('生成分享链接失败:', error)
        return null
    }
}

