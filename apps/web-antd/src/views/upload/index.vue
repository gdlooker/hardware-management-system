<script setup lang="ts">
import type { UploadRecord } from '#/api/upload';

import { onMounted, reactive, ref } from 'vue';

import {
  Button,
  Card,
  Descriptions,
  DescriptionsItem,
  Form,
  FormItem,
  Input,
  message,
  Modal,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import { findUploadRecordApi, getDownloadApi } from '#/api/upload';
import { formatDateTime } from '#/utils/dateFormat';

// 注册组件
const ACard = Card;
const AForm = Form;
const AFormItem = FormItem;
const AInput = Input;
const AButton = Button;
const ATable = Table;
const ATag = Tag;
const ASpace = Space;
const AModal = Modal;
const ADescriptions = Descriptions;
const ADescriptionsItem = DescriptionsItem;

const loading = ref(false);
const uploadList = ref<UploadRecord[]>([]);
const detailsVisible = ref(false);
const currentRecord = ref<null | UploadRecord>(null);

const searchForm = reactive({
  id: undefined,
  device_id: undefined,
  file_name: undefined,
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
    title: '文件ID',
    dataIndex: 'id',
    key: 'id',
    width: 120,
  },
  {
    title: '设备ID',
    dataIndex: 'device_id',
    key: 'device_id',
    width: 100,
  },
  {
    title: '文件名',
    dataIndex: 'file_name',
    key: 'file_name',
  },
  {
    title: '文件大小',
    key: 'file_size',
    width: 120,
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
  },
  {
    title: '开始时间',
    dataIndex: 'start_time',
    key: 'start_time',
    width: 180,
  },
  {
    title: '结束时间',
    dataIndex: 'end_time',
    key: 'end_time',
    width: 180,
  },
  {
    title: '重试次数',
    dataIndex: 'retry_times',
    key: 'retry_times',
    width: 100,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
  },
];

// 格式化文件大小
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / k ** i).toFixed(2)} ${sizes[i]}`;
};

// 获取状态文本
const getStatusText = (status: number) => {
  const statusMap: Record<number, string> = {
    0: '未开始',
    1: '成功',
    2: '失败',
    3: '进行中',
    4: '重试中',
    5: 'MD5不一致',
  };
  return statusMap[status] || '未知';
};

// 获取状态颜色
const getStatusColor = (status: number) => {
  const colorMap: Record<number, string> = {
    0: 'default',
    1: 'green',
    2: 'red',
    3: 'blue',
    4: 'orange',
    5: 'red',
  };
  return colorMap[status] || 'default';
};

// 查询上传记录列表
const fetchUploadList = async () => {
  loading.value = true;
  try {
    const params = {
      currentPage: pagination.current,
      pageSize: pagination.pageSize,
      ...searchForm,
    };
    const response = await findUploadRecordApi(params);
    // 拦截器已经提取了result字段，直接使用返回的数据
    uploadList.value = response.content;
    pagination.total = response.total;
  } catch {
    message.error('查询上传记录失败');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  pagination.current = 1;
  fetchUploadList();
};

// 重置
const handleReset = () => {
  searchForm.id = undefined;
  searchForm.device_id = undefined;
  searchForm.file_name = undefined;
  pagination.current = 1;
  fetchUploadList();
};

// 表格变化
const handleTableChange = (pag: any) => {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
  fetchUploadList();
};

// 下载文件
const handleDownload = async (record: UploadRecord) => {
  try {
    const response = await getDownloadApi({
      id: record.id,
      device_id: record.device_id,
    });
    // 拦截器已经提取了result字段
    const { file_url, file_name } = response;
    // 构建完整的下载URL
    // const downloadUrl = `${import.meta.env.VITE_GLOB_API_URL}${file_url}`;
    const downloadUrl = `${window.origin}${file_url}`;
    // 创建隐藏的a标签进行下载
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = file_name;
    document.body.append(link);
    link.click();
    link.remove();

    message.success('开始下载');
  } catch {
    message.error('获取下载地址失败');
  }
};

// 查看详情
const handleViewDetails = (record: UploadRecord) => {
  currentRecord.value = record;
  detailsVisible.value = true;
};

onMounted(() => {
  fetchUploadList();
});
</script>

<template>
  <div class="upload-management">
    <div class="search-form mb-4">
      <ACard title="上传记录查询">
        <AForm layout="inline" :model="searchForm">
          <AFormItem label="文件ID">
            <AInput v-model:value="searchForm.id" placeholder="请输入文件ID" />
          </AFormItem>
          <AFormItem label="设备ID">
            <AInput
              v-model:value="searchForm.device_id"
              placeholder="请输入设备ID"
            />
          </AFormItem>
          <AFormItem label="文件名">
            <AInput
              v-model:value="searchForm.file_name"
              placeholder="请输入文件名"
            />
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

    <ACard title="上传记录列表">
      <ATable
        :columns="columns"
        :data-source="uploadList"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <ATag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </ATag>
          </template>
          <template v-else-if="column.key === 'file_size'">
            {{ formatFileSize(record.file_size) }}
          </template>
          <template v-else-if="column.key === 'start_time'">
            {{ formatDateTime(record.start_time) }}
          </template>
          <template v-else-if="column.key === 'end_time'">
            {{ formatDateTime(record.end_time) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <ASpace>
              <AButton
                v-if="record.status !== 3"
                type="link"
                size="small"
                @click="handleDownload(record)"
              >
                下载
              </AButton>
              <AButton
                v-if="record.status !== 3"
                type="link"
                size="small"
                @click="handleViewDetails(record)"
              >
                查看详情
              </AButton>
            </ASpace>
          </template>
        </template>
      </ATable>
    </ACard>

    <!-- 文件详情模态框 -->
    <AModal
      v-model:open="detailsVisible"
      title="文件详情"
      :footer="null"
      width="600px"
    >
      <ADescriptions v-if="currentRecord" bordered :column="1">
        <ADescriptionsItem label="文件ID">
          {{ currentRecord.id }}
        </ADescriptionsItem>
        <ADescriptionsItem label="设备ID">
          {{ currentRecord.device_id }}
        </ADescriptionsItem>
        <ADescriptionsItem label="文件名">
          {{ currentRecord.file_name }}
        </ADescriptionsItem>
        <ADescriptionsItem label="文件大小">
          {{ formatFileSize(currentRecord.file_size) }}
        </ADescriptionsItem>
        <ADescriptionsItem label="文件MD5">
          {{ currentRecord.file_md5 || '暂无' }}
        </ADescriptionsItem>
        <ADescriptionsItem label="上传状态">
          <ATag :color="getStatusColor(currentRecord.status)">
            {{ getStatusText(currentRecord.status) }}
          </ATag>
        </ADescriptionsItem>
        <ADescriptionsItem label="开始时间">
          {{ formatDateTime(currentRecord.start_time) }}
        </ADescriptionsItem>
        <ADescriptionsItem label="结束时间">
          {{ formatDateTime(currentRecord.end_time) }}
        </ADescriptionsItem>
        <ADescriptionsItem label="重试次数">
          {{ currentRecord.retry_times }}
        </ADescriptionsItem>
        <ADescriptionsItem label="创建时间">
          {{ formatDateTime(currentRecord.create_time) }}
        </ADescriptionsItem>
        <ADescriptionsItem label="更新时间">
          {{ formatDateTime(currentRecord.update_time) }}
        </ADescriptionsItem>
      </ADescriptions>
    </AModal>
  </div>
</template>

<style scoped>
.upload-management {
  padding: 16px;
}
</style>
