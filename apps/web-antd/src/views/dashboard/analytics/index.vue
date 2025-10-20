<template>
  <div class="dashboard-container">
    <!-- 统计卡片 -->
    <div class="stats-cards">
      <a-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon device-icon">
            <component :is="MonitorIcon" :size="32" />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.totalDevices }}</div>
            <div class="stat-label">设备总数</div>
          </div>
        </div>
      </a-card>

      <a-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon online-icon">
            <component :is="ActivityIcon" :size="32" />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.onlineDevices }}</div>
            <div class="stat-label">在线设备</div>
          </div>
        </div>
      </a-card>

      <a-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon upload-icon">
            <component :is="UploadIcon" :size="32" />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.totalUploads }}</div>
            <div class="stat-label">上传总数</div>
          </div>
        </div>
      </a-card>

      <a-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon success-icon">
            <component :is="CheckCircleIcon" :size="32" />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.successUploads }}</div>
            <div class="stat-label">上传成功</div>
          </div>
        </div>
      </a-card>
    </div>

    <!-- 数据表格 -->
    <div class="data-tables">
      <!-- 最近上线设备 -->
      <a-card title="最近上线设备" class="table-card">
        <a-table
          :columns="deviceColumns"
          :data-source="recentDevices"
          :pagination="false"
          :loading="loading"
          row-key="id"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'online'">
              <a-tag :color="isOnline(record.update_time) ? 'green' : 'red'">
                {{ isOnline(record.update_time) ? '在线' : '离线' }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'online_time'">
              {{ formatDateTime(record.online_time) }}
            </template>
          </template>
        </a-table>
      </a-card>

      <!-- 最近上传记录 -->
      <a-card title="最近上传记录" class="table-card">
        <a-table
          :columns="uploadColumns"
          :data-source="recentUploads"
          :pagination="false"
          :loading="loading"
          row-key="id"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <a-tag :color="getStatusColor(record.status)">
                {{ getStatusText(record.status) }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'file_size'">
              {{ formatFileSize(record.file_size) }}
            </template>
            <template v-else-if="column.key === 'start_time'">
              {{ formatDateTime(record.start_time) }}
            </template>
          </template>
        </a-table>
      </a-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { Card, Table, Tag } from 'ant-design-vue';
import { Monitor, Activity, Upload, CheckCircle } from 'lucide-vue-next';
import { findDeviceApi } from '#/api/device';
import { findUploadRecordApi } from '#/api/upload';
import type { Device } from '#/api/device';
import type { UploadRecord } from '#/api/upload';
import { formatDateTime } from '#/utils/dateFormat';

// 注册组件
const ACard = Card;
const ATable = Table;
const ATag = Tag;
const MonitorIcon = Monitor;
const ActivityIcon = Activity;
const UploadIcon = Upload;
const CheckCircleIcon = CheckCircle;

const loading = ref(false);
const recentDevices = ref<Device[]>([]);
const recentUploads = ref<UploadRecord[]>([]);

// 统计数据
const stats = reactive({
  totalDevices: 0,
  onlineDevices: 0,
  totalUploads: 0,
  successUploads: 0,
});

// 设备表格列
const deviceColumns = [
  {
    title: '设备ID',
    dataIndex: 'id',
    key: 'id',
    width: 120,
  },
  {
    title: '设备名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '在线状态',
    key: 'online',
    width: 100,
  },
  {
    title: '上线时间',
    key: 'online_time',
    width: 180,
  },
];

// 上传记录表格列
const uploadColumns = [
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
    key: 'start_time',
    width: 180,
  },
];

// 判断设备是否在线（5分钟内有心跳视为在线）
const isOnline = (updateTime: string) => {
  if (!updateTime) return false;
  const now = new Date().getTime();
  const lastUpdate = new Date(updateTime).getTime();
  return now - lastUpdate < 5 * 60 * 1000;
};

// 格式化文件大小
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
};

// 获取上传状态文本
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

// 获取上传状态颜色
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

// 获取统计数据
const fetchDashboardData = async () => {
  loading.value = true;
  try {
    // 获取所有设备数据
    const deviceResponse = await findDeviceApi({
      currentPage: 1,
      pageSize: 100, // 获取所有设备用于统计
    });

    // 获取上传记录数据
    const uploadResponse = await findUploadRecordApi({
      currentPage: 1,
      pageSize: 100, // 获取所有上传记录用于统计
    });

    // 统计设备数据
    stats.totalDevices = deviceResponse.total || 0;
    stats.onlineDevices = deviceResponse.content.filter(device =>
      isOnline(device.update_time)
    ).length;

    // 最近上线的5台设备（按上线时间排序）
    recentDevices.value = [...deviceResponse.content]
      .sort((a, b) => {
        const timeA = new Date(a.online_time || 0).getTime();
        const timeB = new Date(b.online_time || 0).getTime();
        return timeB - timeA;
      })
      .slice(0, 5);

    // 统计上传数据
    stats.totalUploads = uploadResponse.total || 0;
    stats.successUploads = uploadResponse.content.filter(upload =>
      upload.status === 1
    ).length;

    // 最近的5条上传记录（按开始时间排序）
    recentUploads.value = [...uploadResponse.content]
      .sort((a, b) => {
        const timeA = new Date(a.start_time || 0).getTime();
        const timeB = new Date(b.start_time || 0).getTime();
        return timeB - timeA;
      })
      .slice(0, 5);

  } catch (error) {
    console.error('获取仪表盘数据失败:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchDashboardData();

  // 每30秒刷新一次数据
  setInterval(() => {
    fetchDashboardData();
  }, 30000);
});
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.device-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.online-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.upload-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.success-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  line-height: 1.2;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.data-tables {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
}

.table-card {
  border-radius: 8px;
}

@media (max-width: 768px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }

  .data-tables {
    grid-template-columns: 1fr;
  }
}
</style>
