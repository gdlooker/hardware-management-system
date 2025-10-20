<template>
  <div class="p-4">
    <div class="mb-4">
      <h2 class="text-2xl font-bold mb-4">设备管理</h2>
      
      <!-- 搜索表单 -->
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <a-form layout="inline" :model="searchForm" @finish="handleSearch">
          <a-form-item label="设备ID">
            <a-input v-model:value="searchForm.deviceId" placeholder="请输入设备ID" />
          </a-form-item>
          <a-form-item label="设备名称">
            <a-input v-model:value="searchForm.deviceName" placeholder="请输入设备名称" />
          </a-form-item>
          <a-form-item label="设备状态">
            <a-select v-model:value="searchForm.status" placeholder="请选择状态" style="width: 120px">
              <a-select-option value="">全部</a-select-option>
              <a-select-option value="online">在线</a-select-option>
              <a-select-option value="offline">离线</a-select-option>
            </a-select>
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

      <!-- 设备列表 -->
      <div class="bg-white rounded-lg shadow">
        <a-table
          :columns="columns"
          :data-source="deviceList"
          :pagination="pagination"
          :loading="loading"
          row-key="deviceId"
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <a-tag :color="record.status === 'online' ? 'green' : 'red'">
                {{ record.status === 'online' ? '在线' : '离线' }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-button type="link" @click="handleEdit(record)">
                编辑
              </a-button>
              <a-button type="link" @click="handleView(record)">
                查看详情
              </a-button>
            </template>
          </template>
        </a-table>
      </div>
    </div>

    <!-- 编辑设备模态框 -->
    <a-modal
      v-model:open="editModalVisible"
      title="编辑设备"
      @ok="handleEditSubmit"
      @cancel="handleEditCancel"
      :confirm-loading="editLoading"
    >
      <a-form :model="editForm" layout="vertical">
        <a-form-item label="设备名称" required>
          <a-input v-model:value="editForm.deviceName" placeholder="请输入设备名称" />
        </a-form-item>
        <a-form-item label="设备描述">
          <a-textarea v-model:value="editForm.description" placeholder="请输入设备描述" />
        </a-form-item>
        <a-form-item label="设备状态">
          <a-select v-model:value="editForm.status" placeholder="请选择状态">
            <a-select-option value="online">在线</a-select-option>
            <a-select-option value="offline">离线</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 设备详情模态框 -->
    <a-modal
      v-model:open="detailModalVisible"
      title="设备详情"
      :footer="null"
      width="800px"
    >
      <div v-if="currentDevice">
        <a-descriptions :column="2" bordered>
          <a-descriptions-item label="设备ID">
            {{ currentDevice.deviceId }}
          </a-descriptions-item>
          <a-descriptions-item label="设备名称">
            {{ currentDevice.deviceName }}
          </a-descriptions-item>
          <a-descriptions-item label="设备状态">
            <a-tag :color="currentDevice.status === 'online' ? 'green' : 'red'">
              {{ currentDevice.status === 'online' ? '在线' : '离线' }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="创建时间">
            {{ currentDevice.createTime }}
          </a-descriptions-item>
          <a-descriptions-item label="最后更新时间">
            {{ currentDevice.updateTime }}
          </a-descriptions-item>
          <a-descriptions-item label="设备描述" :span="2">
            {{ currentDevice.description || '暂无描述' }}
          </a-descriptions-item>
        </a-descriptions>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { findDeviceApi, modifyDeviceApi } from '#/api/hardware';
import type { DeviceInfo, DeviceModifyRequest } from '#/api/hardware';

// 搜索表单
const searchForm = reactive({
  deviceId: '',
  deviceName: '',
  status: '',
});

// 设备列表
const deviceList = ref<DeviceInfo[]>([]);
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
    title: '设备ID',
    dataIndex: 'deviceId',
    key: 'deviceId',
    width: 150,
  },
  {
    title: '设备名称',
    dataIndex: 'deviceName',
    key: 'deviceName',
  },
  {
    title: '设备状态',
    dataIndex: 'status',
    key: 'status',
    width: 100,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180,
  },
  {
    title: '最后更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
  },
];

// 编辑模态框
const editModalVisible = ref(false);
const editLoading = ref(false);
const editForm = reactive<DeviceModifyRequest>({
  deviceId: '',
  deviceName: '',
  description: '',
  status: 'online',
});

// 详情模态框
const detailModalVisible = ref(false);
const currentDevice = ref<DeviceInfo | null>(null);

// 获取设备列表
const fetchDeviceList = async () => {
  loading.value = true;
  try {
    const params = {
      currentPage: pagination.current,
      pageSize: pagination.pageSize,
      id: searchForm.deviceId,
      name: searchForm.deviceName,
      online: searchForm.status === 'online' ? 1 : searchForm.status === 'offline' ? 2 : undefined,
    };
    
    const response = await findDeviceApi(params);
    deviceList.value = response.result?.list || [];
    pagination.total = response.result?.total || 0;
  } catch (error) {
    message.error('获取设备列表失败');
    console.error('获取设备列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 搜索处理
const handleSearch = () => {
  pagination.current = 1;
  fetchDeviceList();
};

// 重置搜索
const handleReset = () => {
  Object.assign(searchForm, {
    deviceId: '',
    deviceName: '',
    status: '',
  });
  pagination.current = 1;
  fetchDeviceList();
};

// 表格变化处理
const handleTableChange = (pag: any) => {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
  fetchDeviceList();
};

// 编辑设备
const handleEdit = (record: DeviceInfo) => {
  Object.assign(editForm, {
    deviceId: record.deviceId,
    deviceName: record.deviceName,
    description: record.description || '',
    status: record.status,
  });
  editModalVisible.value = true;
};

// 提交编辑
const handleEditSubmit = async () => {
  editLoading.value = true;
  try {
    await modifyDeviceApi(editForm);
    message.success('设备信息更新成功');
    editModalVisible.value = false;
    fetchDeviceList();
  } catch (error) {
    message.error('设备信息更新失败');
    console.error('设备信息更新失败:', error);
  } finally {
    editLoading.value = false;
  }
};

// 取消编辑
const handleEditCancel = () => {
  editModalVisible.value = false;
};

// 查看详情
const handleView = (record: DeviceInfo) => {
  currentDevice.value = record;
  detailModalVisible.value = true;
};

// 初始化
onMounted(() => {
  fetchDeviceList();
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