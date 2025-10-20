import { baseRequestClient, requestClient } from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string;
    username?: string;
  }

  /** 登录接口返回值 - 完整响应 */
  export interface LoginResponse {
    code: number;
    message: string;
    result: {
      id: number;
      username: string;
      mail: string | null;
      nick_name: string;
      image_url: string | null;
      status: string;
      create_time: string;
      Authorization: string;
    };
    Authorization: string;
  }

  /** 登录结果 */
  export interface LoginResult {
    Authorization: string;
  }

  export interface RefreshTokenResult {
    data: string;
    status: number;
  }
}

/**
 * 登录 - 使用baseRequestClient获取完整响应
 */
export async function loginApi(data: AuthApi.LoginParams): Promise<AuthApi.LoginResult> {
  const response = await baseRequestClient.post<AuthApi.LoginResponse>('/v1/login', data);
  // 提取Authorization字段（优先使用外层的）
  return {
    Authorization: response.data.Authorization || response.data.result?.Authorization || '',
  };
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi() {
  return baseRequestClient.post<AuthApi.RefreshTokenResult>('/auth/refresh', {
    withCredentials: true,
  });
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return baseRequestClient.post('/auth/logout', {
    withCredentials: true,
  });
}

/**
 * 获取用户权限码
 */
export async function getAccessCodesApi() {
  return requestClient.get<string[]>('/auth/codes');
}
