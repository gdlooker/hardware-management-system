import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'DeviceManagement',
    path: '/device',
    component: () => import('#/views/device/index.vue'),
    meta: {
      icon: 'lucide:monitor',
      order: 1,
      title: '设备管理',
    },
  },
  {
    name: 'UploadManagement',
    path: '/upload',
    component: () => import('#/views/upload/index.vue'),
    meta: {
      icon: 'lucide:upload',
      order: 2,
      title: '上传管理',
    },
  },
];

export default routes;
