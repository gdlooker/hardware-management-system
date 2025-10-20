import { requestClient } from '#/api/request';

export namespace HardwareApi {
  /** 登录接口参数 */
  export interface LoginParams {
    username: string;
    password: string;
  }

  /** 登录接口返回值 */
  export interface LoginResult {
    result: {
      id: number;
      mail: null;
      nick_name: null | string;
      image_url: null;
      username: string;
      status: string;
      create_time: string;
      Authorization: string;
    };
    Authorization: string;
    code: number;
    message: string;
  }

  /** 设备信息 */
  export interface Device {
    id: string;
    name: string;
    deleted: string;
    enable: string;
    online_time: string;
    create_time: string;
    update_time: string;
    upload: number; // 0正常使用, 5禁用上传功能
  }

  /** 查询设备参数 */
  export interface FindDeviceParams {
    currentPage: number;
    pageSize: number;
    online?: number; // 1在线,2不在线
    id?: string;
    name?: string;
  }

  /** 设备列表返回值 */
  export interface DeviceListResult {
    code: number;
    message: string;
    result: {
      total: number;
      content: Device[];
      currentPage: number;
      totalPage: number;
    };
  }

  /** 上传记录 */
  export interface UploadRecord {
    id: string;
    device_id: string;
    file_name: string;
    file_size: number;
    file_md5: string | null;
    start_time: string;
    end_time: string | null;
    status: number; // 1成功;2失败;3进行中;4重试;0未进行;5文件md5不一致
    retry_times: number;
    create_time: string;
    update_time: string;
    enable: string;
    deleted: string;
  }

  /** 查询上传记录参数 */
  export interface FindUploadRecordParams {
    currentPage: number;
    pageSize: number;
    id?: string;
    device_id?: string;
    file_name?: string;
  }

  /** 上传记录列表返回值 */
  export interface UploadRecordListResult {
    code: number;
    message: string;
    result: {
      content: UploadRecord[];
      currentPage: number;
      totalPage: number;
      total: number;
    };
  }

  /** 获取下载地址参数 */
  export interface GetDownloadParams {
    id: string;
    device_id: string;
  }

  /** 下载地址返回值 */
  export interface DownloadResult {
    code: number;
    message: string;
    result: {
      file_url: string;
      file_name: string;
      file_md5: string;
    };
  }

  /** 修改设备参数 */
  export interface SetDeviceParams {
    id: string;
    upload?: number; // 0表示正常使用, 5表示禁用
  }
}

// 导出类型别名以匹配页面使用
export type DeviceInfo = {
  deviceId: string;
  deviceName: string;
  status: 'online' | 'offline';
  createTime: string;
  updateTime: string;
  description?: string;
};

export type DeviceModifyRequest = {
  deviceId: string;
  deviceName: string;
  description: string;
  status: 'online' | 'offline';
};

export type UploadRecord = {
  id: string;
  deviceId: string;
  fileName: string;
  fileSize: number;
  status: 'success' | 'failed' | 'uploading';
  uploadTime: string;
  filePath?: string;
  remark?: string;
};

/**
 * 硬件管理系统登录
 */
export async function hardwareLoginApi(data: HardwareApi.LoginParams) {
  // 模拟登录功能 - 在开发环境中使用
  if (import.meta.env.DEV) {
    // 模拟API响应延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 返回模拟的成功响应
    return Promise.resolve({
      code: 200,
      message: '登录成功',
      result: {
        id: 1,
        username: data.username,
        nick_name: data.username === 'admin' ? '系统管理员' : data.username,
        mail: null,
        image_url: null,
        create_time: new Date().toISOString(),
        update_time: new Date().toISOString(),
      },
      Authorization: 'Bearer mock-token-' + Date.now(),
    } as HardwareApi.LoginResult);
  }
  
  // 生产环境中使用真实API
  return requestClient.post<HardwareApi.LoginResult>('/api/v1/login', data);
}

/**
 * 查询设备信息
 */
export async function findDeviceApi(params: HardwareApi.FindDeviceParams) {
  // 模拟设备数据 - 在开发环境中使用
  if (import.meta.env.DEV) {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const mockDevices = [
      { deviceId: 'DEV001', deviceName: '服务器-01', status: 'online', createTime: '2024-01-15 10:30:00', updateTime: '2024-01-20 14:20:00', description: '主服务器设备' },
      { deviceId: 'DEV002', deviceName: '工作站-02', status: 'offline', createTime: '2024-01-16 09:15:00', updateTime: '2024-01-19 16:45:00', description: '开发工作站' },
      { deviceId: 'DEV003', deviceName: '路由器-03', status: 'online', createTime: '2024-01-17 11:20:00', updateTime: '2024-01-20 08:30:00', description: '网络路由设备' },
      { deviceId: 'DEV004', deviceName: '交换机-04', status: 'online', createTime: '2024-01-18 13:45:00', updateTime: '2024-01-20 12:15:00', description: '网络交换设备' },
      { deviceId: 'DEV005', deviceName: '存储设备-05', status: 'offline', createTime: '2024-01-19 15:30:00', updateTime: '2024-01-20 10:00:00', description: '数据存储设备' },
    ];
    
    // 简单的搜索过滤
    let filteredDevices = mockDevices;
    if (params.id) {
      filteredDevices = filteredDevices.filter(d => d.deviceId.includes(params.id!));
    }
    if (params.name) {
      filteredDevices = filteredDevices.filter(d => d.deviceName.includes(params.name!));
    }
    // 处理在线状态过滤
    if (params.online !== undefined) {
      const isOnline = params.online === 1;
      filteredDevices = filteredDevices.filter(d => (d.status === 'online') === isOnline);
    }
    
    return Promise.resolve({
      code: 200,
      message: '查询成功',
      result: {
        content: filteredDevices,
        total: filteredDevices.length,
        currentPage: params.currentPage,
        totalPage: Math.ceil(filteredDevices.length / params.pageSize),
        list: filteredDevices, // 兼容性字段
      },
    } as any);
  }
  
  return requestClient.post<HardwareApi.DeviceListResult>('/api/v1/findDevice', params);
}

/**
 * 查询上传记录
 */
export async function findUploadRecordApi(params: HardwareApi.FindUploadRecordParams) {
  // 模拟上传记录数据 - 在开发环境中使用
  if (import.meta.env.DEV) {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const mockUploads = [
      { id: 'UP001', deviceId: 'DEV001', fileName: 'system_log.txt', fileSize: 1024000, status: 'success', uploadTime: '2024-01-20 14:30:00', filePath: '/uploads/system_log.txt', remark: '系统日志文件' },
      { id: 'UP002', deviceId: 'DEV002', fileName: 'config_backup.zip', fileSize: 2048000, status: 'failed', uploadTime: '2024-01-20 13:15:00', filePath: '', remark: '配置备份文件' },
      { id: 'UP003', deviceId: 'DEV003', fileName: 'network_data.csv', fileSize: 512000, status: 'success', uploadTime: '2024-01-20 12:45:00', filePath: '/uploads/network_data.csv', remark: '网络数据文件' },
      { id: 'UP004', deviceId: 'DEV001', fileName: 'performance.json', fileSize: 256000, status: 'uploading', uploadTime: '2024-01-20 11:20:00', filePath: '', remark: '性能监控数据' },
      { id: 'UP005', deviceId: 'DEV004', fileName: 'error_report.pdf', fileSize: 3072000, status: 'success', uploadTime: '2024-01-20 10:30:00', filePath: '/uploads/error_report.pdf', remark: '错误报告文档' },
    ];
    
    // 简单的搜索过滤
    let filteredUploads = mockUploads;
    if (params.device_id) {
      filteredUploads = filteredUploads.filter(u => u.deviceId.includes(params.device_id!));
    }
    if (params.file_name) {
      filteredUploads = filteredUploads.filter(u => u.fileName.includes(params.file_name!));
    }
    if (params.id) {
      filteredUploads = filteredUploads.filter(u => u.id.includes(params.id!));
    }
    
    return Promise.resolve({
      code: 200,
      message: '查询成功',
      result: {
        content: filteredUploads,
        total: filteredUploads.length,
        currentPage: params.currentPage,
        totalPage: Math.ceil(filteredUploads.length / params.pageSize),
        list: filteredUploads, // 兼容性字段
      },
    } as any);
  }
  
  return requestClient.post<HardwareApi.UploadRecordListResult>('/api/v1/findUploadRecord', params);
}

/**
 * 获取下载地址
 */
export async function getDownloadApi(params: HardwareApi.GetDownloadParams) {
  // 模拟下载功能 - 在开发环境中使用
  if (import.meta.env.DEV) {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return Promise.resolve({
      code: 200,
      message: '获取下载地址成功',
      result: {
        downloadUrl: `https://example.com/download/${params.id}`,
        fileName: `file_${params.id}.txt`,
        fileSize: 1024000,
      },
    } as HardwareApi.DownloadResult);
  }
  
  return requestClient.post<HardwareApi.DownloadResult>('/api/v1/getDownload', params);
}

/**
 * 修改设备信息
 */
export async function setDeviceApi(params: HardwareApi.SetDeviceParams) {
  // 模拟设备修改功能 - 在开发环境中使用
  if (import.meta.env.DEV) {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return Promise.resolve({
      code: 200,
      message: '设备信息修改成功',
      result: true,
    });
  }
  
  return requestClient.post('/api/v2/setDevice', params);
}

/**
 * 修改设备信息 (别名)
 */
export async function modifyDeviceApi(params: any) {
  return requestClient.post('/api/v2/setDevice', params);
}

/**
 * 获取下载地址 (别名)
 */
export async function getDownloadAddressApi(params: { id: string }) {
  return requestClient.post('/api/v1/getDownload', params);
}