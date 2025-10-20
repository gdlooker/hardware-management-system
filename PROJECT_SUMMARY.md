# 硬件管理系统 - 项目说明

## 项目概述

这是一个基于 Vue 3 + Vite + Ant Design Vue 的硬件管理系统，包含设备管理、上传管理和仪表盘功能。

## 已完成的功能

### 1. 设备管理页面 (`/hardware/device`)
- 设备列表查询（支持分页）
- 设备筛选（设备ID、设备名称、在线状态）
- 在线状态实时显示（基于心跳时间判断）
- 上传功能启用/禁用控制

### 2. 上传管理页面 (`/hardware/upload`)
- 上传记录列表查询（支持分页）
- 文件筛选（文件ID、设备ID、文件名）
- 上传状态显示（成功、失败、进行中、重试中、MD5不一致等）
- 文件下载功能
- 文件详情查看

### 3. 仪表盘
- 保留了原有的 Analytics 和 Workspace 仪表盘页面

## 技术栈

- **框架**: Vue 3 + TypeScript
- **构建工具**: Vite
- **UI 组件库**: Ant Design Vue
- **状态管理**: Pinia
- **路由**: Vue Router
- **HTTP 客户端**: Axios (通过 @vben/request 封装)

## 项目结构

```
apps/web-antd/
├── src/
│   ├── api/
│   │   ├── device.ts          # 设备管理API
│   │   ├── upload.ts          # 上传管理API
│   │   └── core/
│   │       └── auth.ts        # 登录认证API (已修改为真实API)
│   ├── views/
│   │   ├── device/
│   │   │   └── index.vue      # 设备管理页面
│   │   ├── upload/
│   │   │   └── index.vue      # 上传管理页面
│   │   └── dashboard/         # 仪表盘页面
│   ├── router/
│   │   └── routes/
│   │       └── modules/
│   │           └── hardware.ts # 硬件管理路由配置
│   └── store/
│       └── auth.ts            # 认证状态管理 (已修改支持真实API)
└── .env.development           # 开发环境配置
```

## API 配置

### 开发环境
- **后端地址**: https://test001.ledger-service.com/api
- **登录账号**: root
- **登录密码**: 123456

### API 接口

#### 1. 登录接口
```
POST /api/v1/login
{
  "username": "root",
  "password": "123456"
}
```

#### 2. 查询设备信息
```
POST /api/v1/findDevice
{
  "currentPage": 1,
  "pageSize": 10,
  "online": 1,        // 可选: 1-在线, 2-离线
  "id": "string",     // 可选: 设备ID
  "name": "string"    // 可选: 设备名称
}
```

#### 3. 修改设备信息
```
POST /api/v2/setDevice
{
  "id": "123",
  "upload": 0         // 0-正常, 5-禁用
}
```

#### 4. 查询上传记录
```
POST /api/v1/findUploadRecord
{
  "currentPage": 1,
  "pageSize": 10,
  "id": "string",        // 可选: 文件ID
  "device_id": "string", // 可选: 设备ID
  "file_name": "string"  // 可选: 文件名
}
```

#### 5. 获取下载地址
```
POST /api/v1/getDownload
{
  "id": "string",        // 文件ID
  "device_id": "string"  // 设备ID
}
```

## 已修复的问题

### 1. API 集成问题
- ✅ 修改了环境配置，从 mock API 切换到真实后端
- ✅ 修改了响应拦截器，适配真实 API 返回格式 (code: 200 表示成功，数据在 result 字段)
- ✅ 修改了 token 格式，直接使用 Authorization 值，不添加 Bearer 前缀
- ✅ 修改了登录逻辑，支持真实 API 的返回格式

### 2. 路由配置
- ✅ 添加了硬件管理模块路由 (`/hardware`)
- ✅ 配置了设备管理和上传管理子路由

### 3. 权限处理
- ✅ 添加了容错处理，当获取用户信息或权限码失败时使用默认权限

## 如何运行

### 1. 安装依赖
```bash
cd hardware-management-system
pnpm install
```

### 2. 启动开发服务器
```bash
pnpm dev:antd
```

### 3. 访问应用
打开浏览器访问: http://localhost:5666

### 4. 登录
- 用户名: root
- 密码: 123456

## 功能说明

### 设备管理
1. 访问 "硬件管理 > 设备管理" 菜单
2. 可以通过设备ID、设备名称、在线状态进行筛选
3. 在线状态根据最新心跳时间自动判断（5分钟内有心跳视为在线）
4. 可以启用/禁用设备的上传功能

### 上传管理
1. 访问 "硬件管理 > 上传管理" 菜单
2. 可以通过文件ID、设备ID、文件名进行筛选
3. 查看上传文件的详细信息和状态
4. 对于上传成功的文件可以下载
5. 状态说明:
   - 0: 未开始
   - 1: 成功 (绿色)
   - 2: 失败 (红色)
   - 3: 进行中 (蓝色)
   - 4: 重试中 (橙色)
   - 5: MD5不一致 (红色)

## 注意事项

1. **跨域问题**: 项目已配置直接连接真实后端，确保后端支持跨域访问
2. **Token 存储**: Token 会自动保存在本地存储中，刷新页面后会自动恢复登录状态
3. **在线判断**: 设备在线状态基于心跳时间判断，5分钟内有心跳视为在线
4. **下载功能**: 文件下载会直接在浏览器中触发下载

## 可能的改进方向

1. 添加设备详情页面
2. 添加上传进度实时显示
3. 添加批量操作功能
4. 添加数据导出功能
5. 优化移动端显示
6. 添加设备状态统计图表
7. 添加文件上传功能

## 构建生产版本

```bash
pnpm build:antd
```

构建完成后，产物在 `apps/web-antd/dist` 目录中。
