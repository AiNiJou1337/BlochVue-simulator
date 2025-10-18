import { ref, onMounted, onUnmounted } from 'vue'

/**
 * 视口管理 - 响应式断点和设备检测
 */
export function useViewport() {
    // 断点定义
    const breakpoints = {
        mobile: 768,
        tablet: 1024,
        desktop: 1440
    }

    // 响应式状态
    const width = ref(window.innerWidth)
    const height = ref(window.innerHeight)
    const isMobile = ref(window.innerWidth < breakpoints.mobile)
    const isTablet = ref(window.innerWidth >= breakpoints.mobile && window.innerWidth < breakpoints.tablet)
    const isDesktop = ref(window.innerWidth >= breakpoints.tablet)
    const orientation = ref(window.innerWidth > window.innerHeight ? 'landscape' : 'portrait')

    // 检测触控设备
    const isTouchDevice = ref(
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        navigator.msMaxTouchPoints > 0
    )

    // 更新视口信息
    function updateViewport() {
        width.value = window.innerWidth
        height.value = window.innerHeight
        isMobile.value = width.value < breakpoints.mobile
        isTablet.value = width.value >= breakpoints.mobile && width.value < breakpoints.tablet
        isDesktop.value = width.value >= breakpoints.tablet
        orientation.value = width.value > height.value ? 'landscape' : 'portrait'
    }

    // 防抖处理
    let resizeTimer = null
    const handleResize = () => {
        if (resizeTimer) clearTimeout(resizeTimer)
        resizeTimer = setTimeout(updateViewport, 150)
    }

    // 生命周期
    onMounted(() => {
        window.addEventListener('resize', handleResize)
        window.addEventListener('orientationchange', handleResize)
        updateViewport()
    })

    onUnmounted(() => {
        window.removeEventListener('resize', handleResize)
        window.removeEventListener('orientationchange', handleResize)
        if (resizeTimer) clearTimeout(resizeTimer)
    })

    return {
        width,
        height,
        isMobile,
        isTablet,
        isDesktop,
        isTouchDevice,
        orientation,
        breakpoints
    }
}

