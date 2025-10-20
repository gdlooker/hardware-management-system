<template>
  <div class="p-4">
    <div class="mb-4">
      <h2 class="text-2xl font-bold mb-4">上传管理</h2>
      
      <!-- 搜索表单 -->
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <a-form layout="inline" :model="searchForm" @finish="handleSearch">
          <a-form-item label="设备ID">
            <a-input v-model:value="searchForm.deviceId" placeholder="请输入设备ID" />
          </a-form-item>
          <a-form-item label="文件名">
            <a-input v-model:value="searchForm.fileName" placeholder="请输入文件名" />
          </a-form-item>
          <a-form-item label="上传状态">
            <a-select v-model:value="searchForm.status" placeholder="请选择状态" style="width: 120px">
              <a-select-option value="">全部</a-select-option>
              <a-select-option value="success">成功</a-select-option>
              <a-select-option value="failed">失败</a-select-option>
              <a-select-option value="uploading">上传中</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="上传时间">
            <a-range-picker
              v-model:value="searchForm.uploadTimeRange"
              format="YYYY-MM-DD"
              placeholder="['开始时间', '结束时间']"
            />
          </a-form-item>
          <a-form-item>
            <a-button type="primary" html-type="submit" :loading="loading">
              搜索
            </a-button>
            <a-button @click="handleReset" class="ml-2">
              重置
            </a-button>
          </a-form-item>
        </a-form>
      </div>

      <!-- 上传记录列表 -->
      <div class="bg-white rounded-lg shadow">
        <a-table
          :columns="columns"
          :data-source="uploadList"
          :pagination="pagination"
          :loading="loading"
          row-key="id"
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <a-tag 
                :color="getStatusColor(record.status)"
              >
                {{ getStatusText(record.status) }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'fileSize'">
              {{ formatFileSize(record.fileSize) }}
            </template>
            <template v-else-if="column.key === 'action'">
              <a-button 
                type="link" 
                @click="handleDownload(record)"
                :disabled="record.status !== 'success'"
              >
                下载
              </a-button>
              <a-button type="link" @click="handleView(record)">
                查看详情
              </a-button>
            </template>
          </template>
        </a-table>
      </div>
    </div>

    <!-- 上传详情模态框 -->
    <a-modal
      v-model:open="detailModalVisible"
      title="上传详情"
      :footer="null"
      width="800px"
    >
      <div v-if="currentUpload">
        <a-descriptions :column="2" bordered>
          <a-descriptions-item label="记录ID">
            {{ currentUpload.id }}
          </a-descriptions-item>
          <a-descriptions-item label="设备ID">
            {{ currentUpload.deviceId }}
          </a-descriptions-item>
          <a-descriptions-item label="文件名">
            {{ currentUpload.fileName }}
          </a-descriptions-item>
          <a-descriptions-item label="文件大小">
            {{ formatFileSize(currentUpload.fileSize) }}
          </a-descriptions-item>
          <a-descriptions-item label="上传状态">
            <a-tag :color="getStatusColor(currentUpload.status)">
              {{ getStatusText(currentUpload.status) }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="上传时间">
            {{ currentUpload.uploadTime }}
          </a-descriptions-item>
          <a-descriptions-item label="文件路径" :span="2">
            {{ currentUpload.filePath || '暂无路径信息' }}
          </a-descriptions-item>
          <a-descriptions-item label="备注" :span="2">
            {{ currentUpload.remark || '暂无备注' }}
          </a-descriptions-item>
        </a-descriptions>
        
        <div class="mt-4" v-if="currentUpload.status === 'success'">
          <a-button type="primary" @click="handleDownload(currentUpload)">
            下载文件
          </a-button>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { findUploadRecordApi, getDownloadAddressApi } from '#/api/hardware';
import type { UploadRecord } from '#/api/hardware';
import type { Dayjs } from 'dayjs';

// 搜索表单
const searchForm = reactive({
  deviceId: '',
  fileName: '',
  status: '',
  uploadTimeRange: [] as [Dayjs, Dayjs] | [],
});

// 上传记录列表
const uploadList = ref<UploadRecord[]>([]);
const loading = ref(false);

// 分页配置
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条记录`,
});

// 表格列配置
const columns = [
  {
    title: '记录ID',
    dataIndex: 'id',
    key: 'id',
    width: 120,
  },
  {
    title: '设备ID',
    dataIndex: 'deviceId',
    key: 'deviceId',
    width: 150,
  },
  {
    title: '文件名',
    dataIndex: 'fileName',
    key: 'fileName',
  },
  {
    title: '文件大小',
    dataIndex: 'fileSize',
    key: 'fileSize',
    width: 120,
  },
  {
    title: '上传状态',
    dataIndex: 'status',
    key: 'status',
    width: 100,
  },
  {
    title: '上传时间',
    dataIndex: 'uploadTime',
    key: 'uploadTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
  },
];

// 详情模态框
const detailModalVisible = ref(false);
const currentUpload = ref<UploadRecord | null>(null);

// 获取状态颜色
const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    success: 'green',
    failed: 'red',
    uploading: 'blue',
  };
  return colorMap[status] || 'default';
};

// 获取状态文本
const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    success: '成功',
    failed: '失败',
    uploading: '上传中',
  };
  return textMap[status] || status;
};

// 格式化文件大小
const formatFileSize = (size: number) => {
  if (!size) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let index = 0;
  let fileSize = size;
  
  while (fileSize >= 1024 && index < units.length - 1) {
    fileSize /= 1024;
    index++;
  }
  
  return `${fileSize.toFixed(2)} ${units[index]}`;
};

// 获取上传记录列表
const fetchUploadList = async () => {
  loading.value = true;
  try {
    const params = {
      currentPage: pagination.current,
      pageSize: pagination.pageSize,
      device_id: searchForm.deviceId,
      file_name: searchForm.fileName,
      id: '', // 可以根据需要添加ID搜索
    };
    
    // 处理时间范围
    if (searchForm.uploadTimeRange && searchForm.uploadTimeRange.length === 2) {
      params.startTime = searchForm.uploadTimeRange[0].format('YYYY-MM-DD');
      params.endTime = searchForm.uploadTimeRange[1].format('YYYY-MM-DD');
    }
    
    const response = await findUploadRecordApi(params);
    uploadList.value = response.result?.list || [];
    pagination.total = response.result?.total || 0;
  } catch (error) {
    message.error('获取上传记录失败');
    console.error('获取上传记录失败:', error);
  } finally {
    loading.value = false;
  }
};

// 搜索处理
const handleSearch = () => {
  pagination.current = 1;
  fetchUploadList();
};

// 重置搜索
const handleReset = () => {
  Object.assign(searchForm, {
    deviceId: '',
    fileName: '',
    status: '',
    uploadTimeRange: [],
  });
  pagination.current = 1;
  fetchUploadList();
};

// 表格变化处理
const handleTableChange = (pag: any) => {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
  fetchUploadList();
};

// 下载文件
const handleDownload = async (record: UploadRecord) => {
  try {
    const response = await getDownloadAddressApi({ id: record.id });
    if (response.downloadUrl) {
      // 创建一个临时的 a 标签来触发下载
      const link = document.createElement('a');
      link.href = response.downloadUrl;
      link.download = record.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      message.success('文件下载已开始');
    } else {
      message.error('获取下载地址失败');
    }
  } catch (error) {
    message.error('下载文件失败');
    console.error('下载文件失败:', error);
  }
};

// 查看详情
const handleView = (record: UploadRecord) => {
  currentUpload.value = record;
  detailModalVisible.value = true;
};

// 初始化
onMounted(() => {
  fetchUploadList();
});
</script>

<style scoped>
.p-4 {
  padding: 1rem;
}

.mb-4 {
  margin-bottom: 1rem;
}

.ml-2 {
  margin-left: 0.5rem;
}

.mt-4 {
  margin-top: 1rem;
}

.text-2xl {
  font-size: 1.5rem;
  line-height: 2rem;
}

.font-bold {
  font-weight: 700;
}

.bg-white {
  background-color: white;
}

.rounded-lg {
  border-radius: 0.5rem;
}

.shadow {
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
}
</style>