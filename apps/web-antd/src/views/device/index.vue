<template>
  <div class="device-management">
    <div class="search-form mb-4">
      <a-card title="设备查询">
        <a-form layout="inline" :model="searchForm">
          <a-form-item label="设备ID">
            <a-input v-model:value="searchForm.id" placeholder="请输入设备ID" />
          </a-form-item>
          <a-form-item label="设备名称">
            <a-input v-model:value="searchForm.name" placeholder="请输入设备名称" />
          </a-form-item>
          <a-form-item label="在线状态">
            <a-select v-model:value="searchForm.online" style="width: 120px" placeholder="全部">
              <a-select-option :value="undefined">全部</a-select-option>
              <a-select-option :value="1">在线</a-select-option>
              <a-select-option :value="2">离线</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-button type="primary" @click="handleSearch">查询</a-button>
            <a-button style="margin-left: 8px" @click="handleReset">重置</a-button>
          </a-form-item>
        </a-form>
      </a-card>
    </div>

    <a-card title="设备列表">
      <a-table
        :columns="columns"
        :data-source="deviceList"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'online'">
            <a-tag :color="record.update_time && isOnline(record.update_time) ? 'green' : 'red'">
              {{ record.update_time && isOnline(record.update_time) ? '在线' : '离线' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'upload'">
            <a-tag :color="record.upload === 5 ? 'red' : 'green'">
              {{ record.upload === 5 ? '已禁用' : '正常' }}
            </a-tag>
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
            <a-space>
              <a-button
                type="link"
                size="small"
                @click="handleToggleUpload(record)"
              >
                {{ record.upload === 5 ? '启用上传' : '禁用上传' }}
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue';
import { Card, Form, FormItem, Input, Select, SelectOption, Button, Table, Tag, Space, message } from 'ant-design-vue';
import { findDeviceApi, setDeviceApi } from '#/api/device';
import type { Device } from '#/api/device';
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
  const now = new Date().getTime();
  const lastUpdate = new Date(updateTime).getTime();
  return now - lastUpdate < 5 * 60 * 1000;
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
const handleToggleUpload = async (record: Device) => {
  try {
    const newUploadStatus = record.upload === 5 ? 0 : 5;
    await setDeviceApi({
      id: record.id,
      upload: newUploadStatus,
    });
    message.success('操作成功');
    fetchDeviceList();
  } catch (error) {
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
  }, 10000);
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
  background-color: rgba(0, 0, 0, 0.02);
}
</style>
