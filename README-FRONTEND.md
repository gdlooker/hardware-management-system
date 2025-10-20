# Keybit 硬件管理系统 - 前端开发文档

## 📋 项目概述

Keybit 是一个硬件设备管理系统，用于监控和管理硬件设备的在线状态、上传功能等。本项目基于 Vue 3 + TypeScript + Vite 构建，使用 Ant Design Vue 作为 UI 组件库。

### 技术栈
- **框架**: Vue 3.5+ (Composition API)
- **语言**: TypeScript 5.6+
- **构建工具**: Vite 7.1+
- **UI 组件库**: Ant Design Vue
- **状态管理**: Pinia
- **路由**: Vue Router
- **HTTP 客户端**: Axios
- **基础框架**: Vben Admin (企业级中后台模板)

---

## 🚀 快速开始

### 环境要求
- Node.js >= 20.x
- pnpm >= 9.x

### 安装依赖
```bash
cd hardware-management-system
pnpm install
```

### 启动开发服务器
```bash
pnpm dev:antd
```

访问地址: `http://localhost:5667/ld-panel/`

### 构建生产版本
```bash
pnpm build:antd
```

---

## 📁 项目结构

```
hardware-management-system/
├── apps/
│   └── web-antd/              # 主应用
│       ├── src/
│       │   ├── api/           # API 接口定义
│       │   │   ├── request.ts # HTTP 请求配置
│       │   │   ├── device.ts  # 设备管理 API
│       │   │   └── upload.ts  # 上传管理 API
│       │   ├── router/        # 路由配置
│       │   │   └── routes/
│       │   │       └── modules/
│       │   │           ├── dashboard.ts  # 仪表盘路由
│       │   │           └── hardware.ts   # 硬件管理路由
│       │   ├── store/         # 状态管理
│       │   ├── utils/         # 工具函数
│       │   │   └── dateFormat.ts  # 时间格式化
│       │   ├── views/         # 页面组件
│       │   │   ├── dashboard/     # 仪表盘
│       │   │   ├── device/        # 设备管理
│       │   │   └── upload/        # 上传管理
│       │   ├── preferences.ts     # 应用配置
│       │   └── App.vue
│       ├── public/
│       │   └── logo.svg       # 应用 Logo
│       ├── .env               # 基础环境变量
│       ├── .env.development   # 开发环境变量
│       └── .env.production    # 生产环境变量
└── packages/                  # 共享包
```

---

## 🔑 核心功能

### 1. 仪表盘 (`/dashboard`)
**文件位置**: `apps/web-antd/src/views/dashboard/analytics/index.vue`

**功能说明**:
- 显示设备总数、在线设备数
- 显示上传总数、上传成功数
- 展示最近上线的 5 台设备
- 展示最近的 5 条上传记录
- 每 30 秒自动刷新数据

**关键代码**:
```typescript
// 自动刷新
onMounted(() => {
  fetchDashboardData();
  setInterval(() => {
    fetchDashboardData();
  }, 30000);
});
```

---

### 2. 设备管理 (`/device`)
**文件位置**: `apps/web-antd/src/views/device/index.vue`

**功能说明**:
- 查询设备列表（支持按设备 ID、名称、在线状态筛选）
- 实时显示设备在线状态（每 10 秒自动刷新）
- 启用/禁用设备上传功能
- 分页展示设备列表

**在线状态判断逻辑**:
```typescript
// 5 分钟内有心跳视为在线
const isOnline = (updateTime: string) => {
  const now = new Date().getTime();
  const lastUpdate = new Date(updateTime).getTime();
  return now - lastUpdate < 5 * 60 * 1000;
};
```

**自动刷新机制**:
- 每 10 秒静默刷新一次（不显示 loading）
- 用户手动查询时显示 loading
- 组件销毁时自动清理定时器

---

### 3. 上传管理 (`/upload`)
**文件位置**: `apps/web-antd/src/views/upload/index.vue`

**功能说明**:
- 查询上传记录（支持按文件 ID、设备 ID、文件名筛选）
- 查看上传详情（文件大小、MD5、状态、时间等）
- 下载已上传的文件
- 显示上传状态（未开始、成功、失败、进行中、重试中、MD5 不一致）

**状态映射**:
```typescript
const statusMap = {
  0: '未开始',
  1: '成功',
  2: '失败',
  3: '进行中',
  4: '重试中',
  5: 'MD5不一致',
};
```

---

## 🌐 API 接口

### 基础配置
**后端地址**: `https://test001.ledger-service.com/api`
**认证方式**: Authorization Header (无 Bearer 前缀)

### 响应格式
所有 API 响应统一格式:
```json
{
  "code": 200,
  "message": "success",
  "result": {
    // 实际数据
  }
}
```

响应拦截器会自动提取 `result` 字段，因此在业务代码中直接使用返回的数据即可。

### 主要接口

#### 1. 查询设备列表
```typescript
POST /v1/findDevice
{
  "currentPage": 1,
  "pageSize": 10,
  "online": 1,        // 可选: 1-在线, 2-离线
  "id": "string",     // 可选: 设备ID
  "name": "string"    // 可选: 设备名称
}

// 返回
{
  "total": 100,
  "content": [
    {
      "id": "1001",
      "name": "设备A",
      "online_time": "2025-10-19 18:48:38",
      "update_time": "2025-10-19 18:50:00",
      "create_time": "2025-10-01 10:00:00",
      "upload": 0  // 0-正常, 5-已禁用
    }
  ],
  "currentPage": 1,
  "totalPage": 10
}
```

#### 2. 修改设备信息
```typescript
POST /v2/setDevice
{
  "id": "1001",
  "upload": 5  // 0-启用, 5-禁用
}
```

#### 3. 查询上传记录
```typescript
POST /v1/findUploadRecord
{
  "currentPage": 1,
  "pageSize": 10,
  "id": "string",          // 可选: 文件ID
  "device_id": "string",   // 可选: 设备ID
  "file_name": "string"    // 可选: 文件名
}
```

#### 4. 获取下载地址
```typescript
POST /v1/getDownload
{
  "id": "file_id",
  "device_id": "device_id"
}

// 返回
{
  "file_url": "/download/xxx",
  "file_name": "filename.dat",
  "file_md5": "md5hash"
}
```

---

## 🎨 UI 组件使用

### Ant Design Vue 组件注册
本项目使用**按需引入**方式，需要在每个组件中手动注册：

```vue
<script setup lang="ts">
import { Card, Table, Button, message } from 'ant-design-vue';

// 注册组件
const ACard = Card;
const ATable = Table;
const AButton = Button;
</script>

<template>
  <a-card title="标题">
    <a-table :columns="columns" :data-source="data" />
    <a-button type="primary">按钮</a-button>
  </a-card>
</template>
```

### 常用组件
- `Card` - 卡片容器
- `Table` - 数据表格
- `Form` / `FormItem` - 表单
- `Input` - 输入框
- `Select` / `SelectOption` - 下拉选择
- `Button` - 按钮
- `Tag` - 标签
- `Modal` - 模态框
- `message` - 消息提示

---

## 🕐 时间格式化

**工具位置**: `apps/web-antd/src/utils/dateFormat.ts`

### formatDateTime()
格式化为中国标准时间格式:
```typescript
import { formatDateTime } from '#/utils/dateFormat';

formatDateTime('2025-10-19T10:48:38+02:00')
// 输出: "2025-10-19 18:48:38"

formatDateTime('2025-10-19T10:48:38+02:00', false)
// 输出: "2025-10-19 18:48" (不显示秒)
```

### formatDate()
仅格式化日期:
```typescript
formatDate('2025-10-19T10:48:38+02:00')
// 输出: "2025-10-19"
```

### formatRelativeTime()
相对时间:
```typescript
formatRelativeTime('2025-10-19T10:48:38+02:00')
// 输出: "刚刚" / "5分钟前" / "2小时前" / "3天前"
```

---

## ⚙️ 环境配置

### 开发环境 (`.env.development`)
```bash
VITE_PORT=5667
VITE_BASE=/ld-panel/
VITE_GLOB_API_URL=https://test001.ledger-service.com/api
VITE_NITRO_MOCK=false
```

### 生产环境 (`.env.production`)
```bash
VITE_BASE=/ld-panel/
VITE_GLOB_API_URL=https://test001.ledger-service.com/api
VITE_ROUTER_HISTORY=hash
```

### 应用配置 (`.env`)
```bash
VITE_APP_TITLE=Keybit
VITE_APP_NAMESPACE=keybit-web
```

---

## 🔐 认证流程

### 登录
**接口**: `POST /v1/login`
```typescript
{
  "username": "root",
  "password": "123456"
}

// 返回
{
  "Authorization": "token_value"
}
```

### Token 存储
Token 存储在 Pinia Store 中，请求时自动添加到 Header:
```typescript
config.headers.Authorization = accessToken;
```

**注意**: 不需要 `Bearer` 前缀！

---

## 📝 开发规范

### 1. 命名规范
- **文件名**: kebab-case (例: `device-management.vue`)
- **组件名**: PascalCase (例: `DeviceManagement`)
- **变量/函数**: camelCase (例: `fetchDeviceList`)
- **常量**: UPPER_SNAKE_CASE (例: `API_BASE_URL`)

### 2. Vue 组件结构
```vue
<template>
  <!-- 模板 -->
</template>

<script setup lang="ts">
// 1. 导入
import { ref, reactive } from 'vue';

// 2. 组件注册

// 3. 类型定义

// 4. 响应式数据

// 5. 计算属性

// 6. 方法函数

// 7. 生命周期
</script>

<style scoped>
/* 样式 */
</style>
```

### 3. TypeScript 类型
所有 API 接口都需要定义类型:
```typescript
export interface Device {
  id: string;
  name: string;
  // ...
}

export interface FindDeviceParams {
  currentPage: number;
  pageSize: number;
  // ...
}
```

### 4. 错误处理
```typescript
try {
  const response = await apiCall();
  // 处理成功
} catch (error) {
  console.error('错误描述:', error);
  message.error('用户友好的错误提示');
}
```

---

## 🐛 常见问题

### 1. 组件未找到
**问题**: `Failed to resolve component: a-button`

**解决**: 需要手动引入并注册 Ant Design 组件
```typescript
import { Button } from 'ant-design-vue';
const AButton = Button;
```

### 2. API 返回格式不正确
**问题**: 响应数据为空或格式错误

**检查**:
- 响应拦截器是否正确提取 `result` 字段
- API 是否返回标准格式 `{ code, message, result }`

### 3. 路由 404
**问题**: 页面刷新后显示 404

**解决**:
- 检查路由配置是否使用了相对路径
- 检查 `VITE_BASE` 是否配置正确

### 4. 环境变量不生效
**问题**: 修改 `.env` 后无效

**解决**: 重启开发服务器（环境变量需要重启才能生效）

---

## 🔗 相关链接

- [Vue 3 文档](https://cn.vuejs.org/)
- [TypeScript 文档](https://www.typescriptlang.org/zh/)
- [Ant Design Vue 文档](https://antdv.com/)
- [Vben Admin 文档](https://doc.vben.pro/)
- [Vite 文档](https://cn.vitejs.dev/)

---

## 📞 联系方式

如有问题，请联系：
- **技术负责人**: [待补充]
- **项目仓库**: [待补充]

---

## 📅 更新日志

### 2025-10-20
- ✅ 初始化项目文档
- ✅ 完成仪表盘功能
- ✅ 完成设备管理功能
- ✅ 完成上传管理功能
- ✅ 添加自动刷新功能
- ✅ 优化时间格式为 UTC+8
- ✅ 修改项目名称为 Keybit
- ✅ 添加静默刷新优化

---

**祝您开发愉快！** 🎉
