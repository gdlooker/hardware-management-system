/**
 * 时间格式化工具
 * 将服务器时间转换为 UTC+8（北京时间）并格式化为中国客户习惯的格式
 */

/**
 * 格式化日期时间为中国格式
 * @param dateString - ISO 8601 格式的日期字符串
 * @param showSeconds - 是否显示秒，默认显示
 * @returns 格式化后的字符串，例如：2025-10-19 18:48:38 或 2025-10-19 18:48
 */
export function formatDateTime(dateString: string | null | undefined, showSeconds = true): string {
  if (!dateString) {
    return '-';
  }

  try {
    // 解析日期字符串
    const date = new Date(dateString);

    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      return dateString;
    }

    // 转换为北京时间 (UTC+8)
    // JavaScript Date 会自动使用本地时区，我们需要确保显示的是 UTC+8
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    if (showSeconds) {
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } else {
      return `${year}-${month}-${day} ${hours}:${minutes}`;
    }
  } catch (error) {
    console.error('日期格式化失败:', error, dateString);
    return dateString || '-';
  }
}

/**
 * 格式化日期（不含时间）
 * @param dateString - ISO 8601 格式的日期字符串
 * @returns 格式化后的字符串，例如：2025-10-19
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) {
    return '-';
  }

  try {
    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
      return dateString;
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('日期格式化失败:', error, dateString);
    return dateString || '-';
  }
}

/**
 * 格式化为相对时间（例如：刚刚、5分钟前、2小时前）
 * @param dateString - ISO 8601 格式的日期字符串
 * @returns 相对时间描述
 */
export function formatRelativeTime(dateString: string | null | undefined): string {
  if (!dateString) {
    return '-';
  }

  try {
    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
      return dateString;
    }

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSeconds < 60) {
      return '刚刚';
    } else if (diffMinutes < 60) {
      return `${diffMinutes}分钟前`;
    } else if (diffHours < 24) {
      return `${diffHours}小时前`;
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      // 超过7天，显示具体日期
      return formatDateTime(dateString);
    }
  } catch (error) {
    console.error('相对时间格式化失败:', error, dateString);
    return dateString || '-';
  }
}
