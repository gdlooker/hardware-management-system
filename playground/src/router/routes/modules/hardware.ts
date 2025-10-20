import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:hard-drive',
      order: 1,
      title: '硬件管理',
    },
    name: 'Hardware',
    path: '/hardware',
    children: [
      {
        name: 'DeviceManagement',
        path: 'device-management',
        component: () => import('#/views/hardware/device-management/index.vue'),
        meta: {
          icon: 'lucide:monitor',
          title: '设备管理',
        },
      },
      {
        name: 'UploadManagement',
        path: 'upload-management',
        component: () => import('#/views/hardware/upload-management/index.vue'),
        meta: {
          icon: 'lucide:upload',
          title: '上传管理',
        },
      },
    ],
  },
];

export default routes;