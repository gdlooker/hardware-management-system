import { requestClient } from '#/api/request';

// 设备接口类型定义
export interface Device {
  id: string;
  name: string;
  deleted: string;
  enable: string;
  online_time: string;
  create_time: string;
  update_time: string;
  upload: number;
}

export interface FindDeviceParams {
  currentPage: number;
  pageSize: number;
  online?: number;
  id?: string;
  name?: string;
}

export interface FindDeviceResult {
  total: number;
  content: Device[];
  currentPage: number;
  totalPage: number;
}

export interface SetDeviceParams {
  id: string;
  upload?: number;
}

export interface SetDeviceResult {
  // API只返回 { code: 200, message: 'success' }
  // 经过拦截器处理后，成功的请求返回空对象或undefined
}

/**
 * 查询设备信息
 */
export async function findDeviceApi(data: FindDeviceParams): Promise<FindDeviceResult> {
  return requestClient.post('/v1/findDevice', data);
}

/**
 * 修改设备信息
 */
export async function setDeviceApi(data: SetDeviceParams): Promise<SetDeviceResult> {
  return requestClient.post('/v2/setDevice', data);
}
