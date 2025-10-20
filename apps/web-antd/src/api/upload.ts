import { requestClient } from '#/api/request';

// 上传记录接口类型定义
export interface UploadRecord {
  id: string;
  device_id: string;
  file_size: number;
  enable: string;
  end_time: string | null;
  retry_times: number;
  file_name: string;
  file_md5: string | null;
  update_time: string;
  start_time: string;
  status: number;
  create_time: string;
  deleted: string;
}

export interface FindUploadRecordParams {
  currentPage: number;
  pageSize: number;
  id?: string;
  device_id?: string;
  file_name?: string;
}

export interface FindUploadRecordResult {
  content: UploadRecord[];
  currentPage: number;
  totalPage: number;
  total: number;
}

export interface GetDownloadParams {
  id: string;
  device_id: string;
}

export interface GetDownloadResult {
  file_url: string;
  file_name: string;
  file_md5: string;
}

/**
 * 查询上传数据
 */
export async function findUploadRecordApi(data: FindUploadRecordParams): Promise<FindUploadRecordResult> {
  return requestClient.post('/v1/findUploadRecord', data);
}

/**
 * 获取下载地址
 */
export async function getDownloadApi(data: GetDownloadParams): Promise<GetDownloadResult> {
  return requestClient.post('/v1/getDownload', data);
}
