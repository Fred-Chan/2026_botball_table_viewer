# 2026 Botball 场地一览 / 2026 Botball Table Viewer

交互式游戏桌面查看器，用于展示 2026 Botball 比赛场地的各个区域和道具。

Interactive game table viewer for displaying the 2026 Botball competition field areas and props.

## 功能特点 / Features

- 🗺️ 交互式场地地图 / Interactive field map
- 🔍 可缩放查看 / Zoomable view
- 💡 悬停提示信息 / Hover tooltips
- 🌐 中英双语显示 / Bilingual display (Chinese/English)

## 在线访问 / Live Demo

访问部署版本：[Vercel 部署链接]

## 术语表 / Terminology

### 场地区域 / Field Areas

| 英文术语 (English) | 中文术语 (Chinese) | 备注 / 说明 |
|-------------------|-------------------|------------|
| Drum Delivery Zone | 圆筒投放区 | 位于场地两侧的紫色区域 |
| Shared Warehouse | 共享仓库区 | 位于场地顶部中央的区域 |
| Warehouse Floor | 仓库地面 | 场地主要的白色活动区域 |
| Upper Warehouse | 仓库上层 | 位于右下方的粉色高地区域 |
| External Loading Dock | 外部装卸区 | 左上角红色边框标识的区域 |
| Internal Loading Dock | 内部装卸区 | 场地中间偏下的粉红色区域 |
| Lower Start Box | 下层启动盒 | 左下角的蓝色起始区域 |
| Upper Start Box | 上层启动盒 | 右下角的蓝色起始区域 |

### 游戏道具 / Game Props

#### 圆筒和存储 / Drums and Storage

| 英文术语 (English) | 中文术语 (Chinese) | 备注 / 说明 |
|-------------------|-------------------|------------|
| Drums | 圆筒 | 黑色圆柱状物体 |
| Drum Storage | 圆筒存储器 | 存放圆筒的特定装置 |
| ADDS | 圆筒投放器 | 位于投放区边缘的装置 |

#### 板条箱 / Crates

| 英文术语 (English) | 中文术语 (Chinese) | 备注 / 说明 |
|-------------------|-------------------|------------|
| Large Brown Crates | 大棕箱 | 位于共享仓库区的大型箱子 |
| Large Green Crate | 大绿箱 | 绿色的大型箱子 |
| Large Red Crate | 大红箱 | 红色的大型箱子 |
| Small Yellow Crate | 小黄箱 | 黄色的小型箱子 |
| Small Red Crates | 小红箱 | 红色的小型箱子 |
| Small Green Crates | 小绿箱 | 绿色的小型箱子 |

#### 包装材料 / Packaging Materials

| 英文术语 (English) | 中文术语 (Chinese) | 备注 / 说明 |
|-------------------|-------------------|------------|
| Blue Packaging Material | 蓝色包装材料 | 蓝色球体 |
| Orange Packaging Material | 橙色包装材料 | 橙色球体 |
| Orange & Blue Packaging Material | 橙色和蓝色包装材料 | 混合颜色的球体区域 |
| Packaging Bins | 包装箱 | 场地边缘用于收集物体的固定槽位 |

#### 其他道具 / Other Props

| 英文术语 (English) | 中文术语 (Chinese) | 备注 / 说明 |
|-------------------|-------------------|------------|
| Pallets | 托盘 | 用于承载箱子的木质底座 |
| Access Ramp | 斜坡 | 连接下层地面与上层仓库的绿色坡道 |
| Traffic Cone | 交通锥 | 橙色的锥形路障 |
| Botguy | Botguy | 场地中央红色的机器人模型 |

## 使用方法 / Usage

### 本地运行 / Local Development

1. 克隆仓库 / Clone the repository:
```bash
git clone [repository-url]
cd 2026_botball_table_viewer
```

2. 使用任意 HTTP 服务器运行 / Run with any HTTP server:
```bash
# 使用 Python
python -m http.server 8000

# 或使用 Node.js
npx http-server
```

3. 在浏览器中打开 / Open in browser:
```
http://localhost:8000
```

### 交互操作 / Interactions

- **悬停查看** / **Hover**: 将鼠标悬停在场地上的任意区域或道具上，查看详细信息
- **缩放** / **Zoom**: 使用鼠标滚轮或触控板进行缩放
- **平移** / **Pan**: 点击并拖动场地进行平移

## 项目结构 / Project Structure

```
2026_botball_table_viewer/
├── index.html          # 主页面 / Main page
├── style.css           # 样式文件 / Styles
├── app.js              # 应用逻辑 / Application logic
├── config.json         # 配置和数据 / Configuration and data
├── Game-Table.webp     # 场地图片 / Field image
└── README.md           # 项目文档 / Documentation
```

## 技术栈 / Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- SVG for interactive overlays

## 贡献 / Contributing

欢迎提交问题和拉取请求！

Issues and pull requests are welcome!

## 许可证 / License

[待添加 / To be added]

## 联系方式 / Contact

如有问题或建议，请通过 GitHub Issues 联系。

For questions or suggestions, please contact via GitHub Issues.
