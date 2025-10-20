<script lang="ts" setup>
import type { AnalysisOverviewItem } from '@vben/common-ui';
import type { TabOption } from '@vben/types';

import {
  AnalysisChartCard,
  AnalysisChartsTabs,
  AnalysisOverview,
} from '@vben/common-ui';
import {
  SvgBellIcon,
  SvgCakeIcon,
  SvgCardIcon,
  SvgDownloadIcon,
} from '@vben/icons';
import { ref, onMounted } from 'vue';
import { findDeviceApi, findUploadRecordApi } from '#/api/hardware';

import AnalyticsTrends from './analytics-trends.vue';
import AnalyticsVisitsData from './analytics-visits-data.vue';
import AnalyticsVisitsSales from './analytics-visits-sales.vue';
import AnalyticsVisitsSource from './analytics-visits-source.vue';
import AnalyticsVisits from './analytics-visits.vue';

const overviewItems = ref<AnalysisOverviewItem[]>([
  {
    icon: SvgCardIcon,
    title: '设备总数',
    totalTitle: '注册设备总数',
    totalValue: 0,
    value: 0,
  },
  {
    icon: SvgCakeIcon,
    title: '在线设备',
    totalTitle: '当前在线设备',
    totalValue: 0,
    value: 0,
  },
  {
    icon: SvgDownloadIcon,
    title: '上传文件',
    totalTitle: '总上传文件数',
    totalValue: 0,
    value: 0,
  },
  {
    icon: SvgBellIcon,
    title: '成功上传',
    totalTitle: '成功上传文件数',
    totalValue: 0,
    value: 0,
  },
]);

// 获取统计数据
const fetchDashboardData = async () => {
  try {
    // 获取设备统计
    const deviceResponse = await findDeviceApi({ pageNo: 1, pageSize: 1000 });
    const devices = deviceResponse.list || [];
    const totalDevices = devices.length;
    const onlineDevices = devices.filter(device => device.status === 'online').length;
    
    // 获取上传记录统计
    const uploadResponse = await findUploadRecordApi({ pageNo: 1, pageSize: 1000 });
    const uploads = uploadResponse.list || [];
    const totalUploads = uploads.length;
    const successUploads = uploads.filter(upload => upload.status === 'success').length;
    
    // 更新概览数据
    overviewItems.value[0].totalValue = totalDevices;
    overviewItems.value[0].value = totalDevices;
    overviewItems.value[1].totalValue = onlineDevices;
    overviewItems.value[1].value = onlineDevices;
    overviewItems.value[2].totalValue = totalUploads;
    overviewItems.value[2].value = totalUploads;
    overviewItems.value[3].totalValue = successUploads;
    overviewItems.value[3].value = successUploads;
  } catch (error) {
    console.error('获取仪表盘数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchDashboardData();
});

const chartTabs: TabOption[] = [
  {
    label: '设备趋势',
    value: 'trends',
  },
  {
    label: '上传统计',
    value: 'visits',
  },
];
</script>

<template>
  <div class="p-5">
    <AnalysisOverview :items="overviewItems" />
    <AnalysisChartsTabs :tabs="chartTabs" class="mt-5">
      <template #trends>
        <AnalyticsTrends />
      </template>
      <template #visits>
        <AnalyticsVisits />
      </template>
    </AnalysisChartsTabs>

    <div class="mt-5 w-full md:flex">
      <AnalysisChartCard class="mt-5 md:mr-4 md:mt-0 md:w-1/3" title="设备状态分布">
        <AnalyticsVisitsData />
      </AnalysisChartCard>
      <AnalysisChartCard class="mt-5 md:mr-4 md:mt-0 md:w-1/3" title="上传文件类型">
        <AnalyticsVisitsSource />
      </AnalysisChartCard>
      <AnalysisChartCard class="mt-5 md:mt-0 md:w-1/3" title="上传成功率">
        <AnalyticsVisitsSales />
      </AnalysisChartCard>
    </div>
  </div>
</template>
