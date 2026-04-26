# D2R 装备管理器 - 产品需求文档

## 项目概述

**项目名称**: D2R 装备管理器  
**项目路径**: `E:\i love\d2r-gear`  
**版本**: 1.0.0  
**用途**: 用于管理暗黑破坏神 2 装备的本地工具

---

## 启动方式

### Windows 启动脚本

双击运行项目根目录下的 `start.bat` 文件：

```batch
@echo off
chcp 65001 >/dev/null
echo 正在启动 D2R 装备管理器...
cd /d "%~dp0"
start "" "%~dp0node_modules\electron\dist\electron.exe" .
echo 启动完成！
```

### 开发模式

```bash
cd "E:\i love\d2r-gear"
npm run dev
```

### 生产构建

```bash
cd "E:\i love\d2r-gear"
npm run build
```

---

## 功能模块

### 1. 侧边栏菜单

| 菜单项 | 图标 | 路由 Key | 说明 |
|--------|------|----------|------|
| 首页 | 🏠 | home | 显示装备统计和快速操作 |
| 我的装备 | 🎒 | my-gear | 管理用户自己拥有的装备 |
| 装备价格记录 | 📊 | price-records | 记录市场参考价格用于定价参考 |
| 订单管理 | 📦 | orders | 交易订单管理（预留功能） |
| 设置 | ⚙️ | settings | 账号配置和系统设置 |

---

### 2. 首页

#### 功能描述
- 显示装备统计信息
- 提供快速操作入口

#### 统计卡片
- 装备总数
- 总价值（FG）
- 各区服装备数量

#### 快速操作
- 添加装备
- 查看装备价格记录
- 账号设置

---

### 3. 我的装备

#### 功能描述
管理用户自己拥有的装备，支持 CRUD 操作。

#### 数据源
`data/items.json`

#### 功能特性
- **搜索**: 支持关键字搜索（属性、代码），支持大于等于数值搜索
  - 普通文本搜索：输入关键词，匹配包含该文本的装备
  - 数值属性搜索：输入"数字 + 属性"格式，返回属性值 >= 数字的装备
  - 示例：搜索 `8 力量` 显示所有力量 >= 8 的装备，搜索 `300def` 显示所有防御 >= 300 的装备
- **筛选**: 按装备类型、区服筛选
- **分页**: 每页显示 8 件装备
- **新增**: 添加新装备
- **编辑**: 修改装备信息（改价/编辑）
- **删除**: 删除装备
- **TR 价格**: 支持三行价格设置

#### 分页控件
- 上一页/下一页按钮
- 页码显示：「第 X 页 / 共 Y 页」
- 筛选条件改变时自动重置到第 1 页

---

### 4. 装备价格记录

#### 功能描述
记录市场参考价格，用于为自己装备定价做参考。

#### 数据源
`data/price-records.json`（独立存储）

#### 功能特性
- **搜索**: 支持关键字搜索（属性、代码），支持大于等于数值搜索
  - 普通文本搜索：输入关键词，匹配包含该文本的装备
  - 数值属性搜索：输入"数字 + 属性"格式，返回属性值 >= 数字的装备
- **筛选**: 按装备类型、区服筛选
- **分页**: 每页显示 8 条记录
- **新增**: 添加新的价格记录
- **编辑**: 修改价格记录
- **删除**: 删除价格记录
- **TR 价格**: 支持三行价格设置（核心字段）

#### 与「我的装备」的区别
- 数据存储独立，互不影响
- 用途不同：记录他人出售价格作为参考

---

### 5. 订单管理（预留）

#### 功能描述
预留功能页面，未来扩展使用。

#### 未来支持
- 交易订单记录
- 订单状态跟踪
- 发货管理

---

### 6. 设置

#### 功能描述
系统配置管理。

#### 配置项
- DD 账号
- TR 账号
- 平台同步（开发中）

---

## 数据结构

### 装备数据 (items.json)

```json
[
    {
        "id": "abc123",
        "attributes": "429 防御 55% 额外准确",
        "code": "429def/55acc",
        "gearType": "helmet",
        "server": "非赛 - 资料片",
        "quantity": "1",
        "price": "100",
        "trPrice1Unit": "爪",
        "trPrice1Value": "5",
        "trPrice1Base": "32020",
        "trPrice2Unit": "爪",
        "trPrice2Value": "0",
        "trPrice2Base": "520",
        "trPrice3Value": "0",
        "trPrice3Base": "Jah",
        "character": "",
        "image": "",
        "createdAt": "2026-04-12T10:00:00Z",
        "updatedAt": "2026-04-12T10:00:00Z"
    }
]
```

### 价格记录数据 (price-records.json)

```json
[
    {
        "id": "xyz789",
        "attributes": "429 防御 55% 额外准确",
        "code": "429def/55acc",
        "gearType": "helmet",
        "server": "非赛 - 资料片",
        "quantity": "1",
        "price": "100",
        "trPrice1Unit": "爪",
        "trPrice1Value": "5",
        "trPrice1Base": "32020",
        "trPrice2Unit": "爪",
        "trPrice2Value": "0",
        "trPrice2Base": "520",
        "trPrice3Value": "0",
        "trPrice3Base": "Jah",
        "character": "",
        "image": "",
        "createdAt": "2026-04-12T10:00:00Z",
        "updatedAt": "2026-04-12T10:00:00Z"
    }
]
```

### 账号数据 (accounts.json)

```json
{
    "dd": "",
    "tr": ""
}
```

---

## 区服选项

```javascript
const serverOptions = [
    { value: '非赛 - 资料片', label: '非赛 - 资料片' },
    { value: '非赛 - 术士君临', label: '非赛 - 术士君临' },
    { value: '天梯 - 资料片', label: '天梯 - 资料片' },
    { value: '天梯 - 术士君临', label: '天梯 - 术士君临' },
];
```

---

## 装备类型选项

```javascript
const gearTypes = [
    { value: '', label: '全部' },
    { value: 'helmet', label: '头盔' },
    { value: 'armor', label: '盔甲' },
    { value: 'weapon', label: '武器' },
    { value: 'shield', label: '盾牌' },
    { value: 'gloves', label: '手套' },
    { value: 'boots', label: '鞋子' },
    { value: 'belt', label: '腰带' },
    { value: 'amulet', label: '项链' },
    { value: 'ring', label: '戒指' },
    { value: 'jewel', label: '珠宝' },
    { value: 'charm', label: '护身符' },
];
```

---

## TR 价格设置

### 价格格式说明

TR 价格支持三行设置：

1. **第一行**: 单位 + 数值 + 基础
   - 单位选项：爪、足球、M
   - 数值：数字输入
   - 基础：文本输入（如 32020）

2. **第二行**: 单位 + 数值 + 基础
   - 单位选项：爪、足球、M
   - 数值：数字输入
   - 基础：文本输入（如 520）

3. **第三行**: 数值 + 符文
   - 数值：数字输入
   - 符文选项：Jah, Ber, Sur, Lo, Ohm, Dol, Hel, Lem, Pul, Um, Mal, Ist, Gul, Vex, Ohm, Ber, Jah, Cham, Zod

### 显示格式

```
爪 5 / 32020 + 爪 3 / 520 + 1 Jah
```

---

## 技术栈

### 前端
- React 18
- Vite 5.4
- CSS3

### 后端
- Electron
- Node.js

### 数据存储
- JSON 文件本地存储

---

## 文件结构

```
E:\i love\d2r-gear\
├── data/                      # 数据文件目录
│   ├── items.json            # 装备数据
│   ├── price-records.json    # 价格记录数据
│   ├── accounts.json         # 账号配置
│   └── settings.json         # 系统设置
├── images/                    # 图片文件目录
├── src/                       # 源代码目录
│   ├── App.jsx               # 主应用组件
│   ├── App.css               # 应用样式
│   ├── main.jsx              # 入口文件
│   └── index.css             # 全局样式
├── dist/                      # 生产构建输出
├── node_modules/              # 依赖包
├── main.js                    # Electron 主进程
├── preload.js                 # Electron 预加载脚本
├── package.json               # 项目配置
├── vite.config.js             # Vite 配置
├── index.html                 # HTML 入口
└── start.bat                  # Windows 启动脚本
```

---

## 开发历史

### v1.0.0 - 2026-04-12

#### 新增功能
1. 装备价格记录页面（独立数据存储）
2. 分页功能（每页 8 件/条）
3. 订单管理预留页面

#### 修改内容
1. 删除「交易平台」菜单
2. 删除「国际服装备」、「国服装备」页面
3. 「拍卖价格记录」改名为「装备价格记录」

#### 技术修改
- `src/App.jsx` - 添加分页逻辑、价格记录页面
- `src/App.css` - 添加分页控件样式
- `preload.js` - 新增价格记录 API
- `main.js` - 新增价格记录 IPC 处理和独立数据文件

---

## 注意事项

1. **启动方式**: 必须使用 `start.bat` 启动，该脚本会启动 Electron 生产版本
2. **数据独立**: 「我的装备」和「装备价格记录」使用不同的数据文件，互不影响
3. **分页重置**: 切换筛选条件时，页码会自动重置到第 1 页
4. **图片存储**: 装备图片存储在 `images/` 目录，文件名格式为 `时间戳_原文件名`
