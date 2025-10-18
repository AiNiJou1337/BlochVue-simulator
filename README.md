<div align="center">

<img src="public/favicon.svg" alt="favicon.svg" width="256">

# BlochVue-simulator

<img src="https://img.shields.io/badge/license-GPLv3-blue.svg" alt="License">
<img src="https://img.shields.io/badge/node-%3E%3D20.0.0-339933?logo=node.js" alt="Node">
<img src="https://img.shields.io/badge/vue-3.5.18-42b883?logo=vue.js" alt="Vue">
<img src="https://img.shields.io/badge/demo-GitHub%20Pages-000?logo=github)](https://s1yh0pper.github.io/BlochVue-simulator/" alt="Demo">

<p>Vue 版本的 Bloch Simulator，用于 MRI / NMR 磁共振的可视化模拟，供教学、演示与自学使用。</p>

</div>

---

## 在线演示

- [GitHub Pages](https://s1yh0pper.github.io/BlochVue-simulator/)

## 快速开始

### 环境要求

- Node.js 20+
- 支持 WebGL 的现代浏览器

### 安装与运行

```bash
# 克隆项目
git clone https://github.com/s1YH0pper/BlochVue-simulator.git
cd BlochVue-simulator

# 安装依赖
npm ci

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## ✨ 主要功能

### 🎮 键盘快捷键
- **空格**：暂停/恢复 | **H**：帮助 | **F**：全屏
- **数字键1-9**：快速切换场景
- **Ctrl+S**：保存场景 | **Ctrl+R**：恢复场景
- [查看完整快捷键列表](FEATURES.md#键盘快捷键系统)

### 📊 性能监控
- 实时FPS、帧时、内存监控
- 性能警告和优化建议
- 详细统计数据（平均/最小/最大FPS）

### 💾 数据导出
- **FID曲线**：导出CSV格式数据
- **场景状态**：导出JSON配置
- **截图**：保存PNG图片
- **分享**：生成场景链接

### 📖 帮助系统
- 交互式操作指南
- 快捷键说明
- 场景详细介绍
- 首次访问自动显示

### ⚙️ 设置管理
- 性能模式选择（自动/高/中/低）
- 目标帧率调整
- 设置导入/导出
- 本地持久化存储

### 📱 移动端支持
- 响应式布局适配
- 触控优化
- 横屏/竖屏自适应

## 使用说明

### 场景切换

- 点击"预设"下拉菜单选择不同场景
- 或使用**数字键1-9**快速切换
- 支持进动、平衡态、不均匀场、混合物质等场景
- 切换时会弹出确认对话框

### 保存与恢复

- “保存场景”：将当前状态快照保存
- “恢复场景”：恢复到最近一次保存的快照（弹出确认）
- 切换场景后按钮重置为“保存场景”，避免误导

### 动画控制

- 点击"||"暂停动画，或按**空格键**
- 点击"▶"恢复动画，或再次按**空格键**

### 脉冲操作

- 强/弱脉冲：90°ₓ、90°ʸ、80°ₓ、30°ₓ、30°ʸ、sinc 等
- 重聚焦：180°ʸ、180°ₓ、160°ʸ、160°ₓ
- 扰相/梯度：扰相、Gx/Gy 脉冲/再聚焦
- 重复激发：若干预置 TR 方案与序列组合

### 数据导出

- 点击底部"导出数据"按钮
- 选择导出类型：CSV数据、JSON场景、PNG截图、分享链接
- [查看导出功能详细说明](FEATURES.md#数据导出功能)

### 更多功能

- 按**H键**或点击右下角❓按钮查看完整帮助
- [查看完整功能文档](FEATURES.md)
- [查看用户手册](docs/用户手册.md)

## 性能说明

- 建议在性能较好的设备上运行

## 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 常见问题

### 页面显示空白

- 检查浏览器是否支持 WebGL
- 尝试刷新页面或重启浏览器

### 平面场景卡顿

- 这是正常现象，系统会自动优化
- 可以尝试切换到其他场景

### 按钮未响应

- 请检查控制台报错与浏览器兼容性

## 问题报告

提交 Issue 时请包含：

- 操作系统和浏览器版本
- 重现步骤
- 预期行为
- 实际行为
- 错误截图（如有）

## 开发指南

### 技术栈

- **Vue 3.5.18** - 渐进式 JavaScript 框架
- **Three.js 0.180.0** - 3D 图形库
- **Element Plus 2.11.2** - Vue 3 UI 组件库
- **Pinia 3.0.3** - Vue 状态管理
- **Vite 7.0.6** - 构建工具
- **dat.GUI 0.7.9** - 参数控制面板

### 项目结构

```
src/
├─ components/
│ ├─ SceneManager.vue       # Three.js 场景/渲染管理，resize 防抖
│ ├─ ControlPanel.vue       # dat.gui 面板构建与更新
│ ├─ FIDChart.vue           # FID 曲线绘制（设备像素比/抽样优化）
│ ├─ UIEvents.vue           # 菜单/按钮、确认对话框、动画暂停
│ └─ ConfigSplitButton.vue  # 可复用分裂按钮
├─ Physics/
│ ├─ BlochCore.js           # 核心物理：脉冲、弛豫、步进
│ ├─ BlochRender.js         # 渲染更新（重载场景优化、向量复用）
│ └─ BlochScenes.js         # 预设场景与等向体生成
├─ stores/
│ └─ state.js               # Pinia：state/appState（保存/恢复、定时器）
├─ composables/
│ ├─ useSampleManager.js    # 场景切换、批量移除、FID 标签控制
│ └─ useUIEvents.js         # 命令分发（脉冲/扰相/重复激发/保存恢复）
├─ manager/
│ └─ AnimationManager.js    # RAF 循环（fpsInterval 控制）
├─ utils/
│ └─ index.js               # 几何工具（圆柱/阴影网格）
└─ config/
└─ index.js                 # 全局 CONFIG/COLORS/VECTORS
```

### 添加新场景

1. 在 `src/Physics/BlochScenes.js` 中定义场景函数
2. 在 `src/composables/useSampleManager.js` 中添加 case
3. 在 `src/components/UIEvents.vue` 中添加选项

### 添加新脉冲

1. 在 `src/Physics/BlochCore.js` 中定义脉冲函数
2. 在 `src/composables/useUIEvents.js` 中添加处理逻辑
3. 在 UI 中添加对应按钮

## 📚 文档导航

### 用户文档
- **[用户手册](docs/用户手册.md)** - 完整的使用指南和教学场景
- **[功能说明](FEATURES.md)** - 所有功能的详细说明

### 开发文档
- **[开发文档](docs/开发文档.md)** - 组件架构、技术实施和Bug修复记录
- **[UI设计文档](docs/UI设计文档.md)** - 布局规范、视觉规范和响应式设计
- **[测试文档](docs/测试文档.md)** - 测试清单和兼容性测试

### 项目文档
- **[更新日志](CHANGELOG.md)** - 版本变更历史
- **[许可证](LICENSE)** - GPLv3开源协议

## 许可证

[GPLv3 License](LICENSE)

## 致谢

基于原始 [Bloch Simulator](https://github.com/larsh957/Bloch-Simulator) 项目，使用 Vue 3 重新实现。
