<script setup lang="ts">
import type { Device } from '#/api/device';

import { onBeforeUnmount, onMounted, reactive, ref } from 'vue';

import {
  Button,
  Card,
  Form,
  FormItem,
  Input,
  message,
  Select,
  SelectOption,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import {
  clearDevice,
  findDeviceApi,
  getDownload,
  setDeviceApi,
} from '#/api/device';
import { formatDateTime } from '#/utils/dateFormat';

// 注册组件
const ACard = Card;
const AForm = Form;
const AFormItem = FormItem;
const AInput = Input;
const ASelect = Select;
const ASelectOption = SelectOption;
const AButton = Button;
const ATable = Table;
const ATag = Tag;
const ASpace = Space;

const loading = ref(false);
const deviceList = ref<Device[]>([]);
let refreshTimer: NodeJS.Timeout | null = null; // 定时器引用

const searchForm = reactive({
  id: undefined,
  name: undefined,
  online: undefined,
});

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`,
});

const columns = [
  {
    title: '设备ID',
    dataIndex: 'id',
    key: 'id',
  },
  {
    title: '设备名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '在线状态',
    key: 'online',
  },
  {
    title: '上传功能',
    key: 'upload',
  },
  {
    title: '最近上线时间',
    dataIndex: 'online_time',
    key: 'online_time',
  },
  {
    title: '最新心跳时间',
    dataIndex: 'update_time',
    key: 'update_time',
  },
  {
    title: '创建时间',
    dataIndex: 'create_time',
    key: 'create_time',
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
  },
];

// 判断设备是否在线（5分钟内有心跳视为在线）
const isOnline = (updateTime: string) => {
  const now = Date.now();
  const lastUpdate = new Date(updateTime).getTime();
  return now - lastUpdate < 5 * 60 * 1000;
};

const handleClearDevice = async (record: any) => {
  try {
    loading.value = true;
    await clearDevice(record.id);
    // console.log("response",response);
  } catch (error) {
    console.error('清空数据失败:', error);
    message.error('清空数据失败');
  } finally {
    loading.value = false;
  }
};
// 处理下载：调用 getDownload，拼接 window.origin + response.file_url 并触发下载
const handleDownload = async (record: any) => {
  try {
    loading.value = true;
    const params = {
      id: '',
      device_id: record.id,
      type: 1,
    };

    const response = await getDownload(params);

    if (!response || !response.file_url) {
      message.error('未找到下载地址');
      return;
    }

    // 如果返回的是完整 URL（以 http/https 开头），直接使用；否则拼接当前 origin
    const fileUrl = /^https?:\/\//.test(response.file_url)
      ? response.file_url
      : `${window.location.origin}${response.file_url}`;
    // console.log(`url${fileUrl}`); // eslint-disable-line no-console
    // 触发下载：尝试通过打console.log();开新窗口，如果需要强制下载则创建 a 标签
    const a = document.createElement('a');
    a.href = fileUrl;
    // 尝试推断文件名（若后端返回带文件名的 url），否则浏览器将根据响应头处理
    const parts = fileUrl.split('/');
    a.download = parts[parts.length - 1] || '';
    a.target = '_blank';
    document.body.append(a);
    a.click();
    a.remove();

    message.success('开始下载');
  } catch (error) {
    console.error('下载失败:', error);
    message.error('下载失败');
  } finally {
    loading.value = false;
  }
};
// 查询设备列表
const fetchDeviceList = async (silent = false) => {
  // 静默刷新时不显示 loading
  if (!silent) {
    loading.value = true;
  }

  try {
    const params = {
      currentPage: pagination.current,
      pageSize: pagination.pageSize,
      ...searchForm,
    };

    const response = await findDeviceApi(params);

    // 拦截器已经提取了result字段，直接使用返回的数据
    if (response && response.content && Array.isArray(response.content)) {
      deviceList.value = response.content;
      pagination.total = response.total || 0;
    } else {
      console.error('响应格式不正确:', response);
      deviceList.value = [];
      pagination.total = 0;
    }
  } catch (error) {
    console.error('查询设备列表失败:', error);
    // 静默刷新失败时不提示错误
    if (!silent) {
      message.error('查询设备列表失败');
    }
    deviceList.value = [];
    pagination.total = 0;
  } finally {
    if (!silent) {
      loading.value = false;
    }
  }
};

// 搜索
const handleSearch = () => {
  pagination.current = 1;
  fetchDeviceList();
};

// 重置
const handleReset = () => {
  searchForm.id = undefined;
  searchForm.name = undefined;
  searchForm.online = undefined;
  pagination.current = 1;
  fetchDeviceList();
};

// 表格变化
const handleTableChange = (pag: any) => {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
  fetchDeviceList();
};

// 切换上传功能状态
const handleToggleUpload = async (record: any) => {
  try {
    const newUploadStatus = record.upload === 5 ? 0 : 5;
    await setDeviceApi({
      id: record.id,
      upload: newUploadStatus,
    });
    message.success('操作成功');
    fetchDeviceList();
  } catch {
    message.error('操作失败');
  }
};

// 启动定时刷新
const startAutoRefresh = () => {
  // 清除可能存在的旧定时器
  if (refreshTimer) {
    clearInterval(refreshTimer);
  }

  // 每10秒静默刷新一次设备列表
  refreshTimer = setInterval(() => {
    fetchDeviceList(true); // 传入 true 表示静默刷新
  }, 10_000);
};

// 停止定时刷新
const stopAutoRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  }
};

onMounted(() => {
  fetchDeviceList();
  // 启动定时刷新
  startAutoRefresh();
});

// 组件销毁前清除定时器
onBeforeUnmount(() => {
  stopAutoRefresh();
});
</script>

<template>
  <div class="device-management">
    <div class="search-form mb-4">
      <ACard title="设备查询">
        <AForm layout="inline" :model="searchForm">
          <AFormItem label="设备ID">
            <AInput v-model:value="searchForm.id" placeholder="请输入设备ID" />
          </AFormItem>
          <AFormItem label="设备名称">
            <AInput
              v-model:value="searchForm.name"
              placeholder="请输入设备名称"
            />
          </AFormItem>
          <AFormItem label="在线状态">
            <ASelect
              v-model:value="searchForm.online"
              style="width: 120px"
              placeholder="全部"
            >
              <ASelectOption :value="undefined">全部</ASelectOption>
              <ASelectOption :value="1">在线</ASelectOption>
              <ASelectOption :value="2">离线</ASelectOption>
            </ASelect>
          </AFormItem>
          <AFormItem>
            <AButton type="primary" @click="handleSearch">查询</AButton>
            <AButton style="margin-left: 8px" @click="handleReset">
              重置
            </AButton>
          </AFormItem>
        </AForm>
      </ACard>
    </div>

    <ACard title="设备列表">
      <ATable
        :columns="columns"
        :data-source="deviceList"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'online'">
            <ATag
              :color="
                record.update_time && isOnline(record.update_time)
                  ? 'green'
                  : 'red'
              "
            >
              {{
                record.update_time && isOnline(record.update_time)
                  ? '在线'
                  : '离线'
              }}
            </ATag>
          </template>
          <template v-else-if="column.key === 'upload'">
            <ATag :color="record.upload === 5 ? 'red' : 'green'">
              {{ record.upload === 5 ? '已禁用' : '正常' }}
            </ATag>
          </template>
          <template v-else-if="column.key === 'online_time'">
            {{ formatDateTime(record.online_time) }}
          </template>
          <template v-else-if="column.key === 'update_time'">
            {{ formatDateTime(record.update_time) }}
          </template>
          <template v-else-if="column.key === 'create_time'">
            {{ formatDateTime(record.create_time) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <ASpace>
              <AButton
                type="link"
                size="small"
                @click="handleToggleUpload(record)"
              >
                {{ record.upload === 5 ? '启用上传' : '禁用上传' }}
              </AButton>
              <AButton type="link" size="small" @click="handleDownload(record)">
                下载
              </AButton>
              <AButton
                type="link"
                size="small"
                @click="handleClearDevice(record)"
              >
                清空设备
              </AButton>
            </ASpace>
          </template>
        </template>
      </ATable>
    </ACard>
  </div>
</template>

<style scoped>
.device-management {
  padding: 16px;
}

/* 添加平滑过渡效果 */
:deep(.ant-table-tbody > tr) {
  transition: all 0.3s ease;
}

:deep(.ant-tag) {
  transition: all 0.3s ease;
}

/* 表格行悬停效果 */
:deep(.ant-table-tbody > tr:hover) {
  background-color: rgb(0 0 0 / 2%);
}
</style>
