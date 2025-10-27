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

export interface DownloadDeviceParams {
  id?: string;
  device_id?: string;
  type: number;
}

export interface FindDeviceResult {
  total: number;
  content: Device[];
  currentPage: number;
  totalPage: number;
}

export interface DownloadResult {
  file_url: string;
  file_name: string;
  file_md5: string;
}

export interface SetDeviceParams {
  id: string;
  upload?: number;
}

export type SetDeviceResult = unknown; // API只返回 { code: 200, message: 'success' }，拦截后成功返回空对象或 undefined

/**
 * 查询设备信息
 */
export async function findDeviceApi(
  data: FindDeviceParams,
): Promise<FindDeviceResult> {
  return requestClient.post('/v1/findDevice', data);
}

/**
 * 获取下载地址
 */
export async function getDownload(
  data: DownloadDeviceParams,
): Promise<DownloadResult> {
  return requestClient.post('/v1/getDownload', data);
}

/**
 * 获取下载地址
 */
export async function clearDevice(id: string): Promise<string> {
  return requestClient.get('/v2/clearDeviceData', {
    params: {
      device_id: id,
    },
  });
}

/**
 * 修改设备信息
 */
export async function setDeviceApi(
  data: SetDeviceParams,
): Promise<SetDeviceResult> {
  return requestClient.post('/v2/setDevice', data);
}
