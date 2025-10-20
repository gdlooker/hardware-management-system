<template>
  <div style="padding: 20px;">
    <h1>设备管理测试页面</h1>

    <a-button type="primary" @click="testApi">测试API</a-button>

    <div style="margin-top: 20px;">
      <p>设备数量: {{ deviceList.length }}</p>
      <pre>{{ JSON.stringify(deviceList, null, 2) }}</pre>
    </div>

    <a-table
      :columns="columns"
      :data-source="deviceList"
      row-key="id"
      style="margin-top: 20px;"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { message } from 'ant-design-vue';
import { findDeviceApi } from '#/api/device';

const deviceList = ref<any[]>([]);

const columns = [
  { title: '设备ID', dataIndex: 'id', key: 'id' },
  { title: '设备名称', dataIndex: 'name', key: 'name' },
  { title: '在线状态', dataIndex: 'online', key: 'online' },
];

const testApi = async () => {
  try {
    console.log('开始测试API...');
    const response = await findDeviceApi({
      currentPage: 1,
      pageSize: 10,
    });
    console.log('API响应:', response);
    deviceList.value = response.content || [];
    message.success(`获取到 ${deviceList.value.length} 条设备数据`);
  } catch (error) {
    console.error('API调用失败:', error);
    message.error('API调用失败');
  }
};
</script>
