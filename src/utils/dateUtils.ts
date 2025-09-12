/**
 * Utility functions for date formatting in Vietnamese locale
 */

export interface DateFormatOptions {
  includeTime?: boolean;
  includeSeconds?: boolean;
  format?: "short" | "medium" | "long" | "full";
}

/**
 * Format date to Vietnamese locale
 * @param date - Date object or date string
 * @param options - Formatting options
 * @returns Formatted date string
 */
export const formatVietnameseDate = (
  date: Date | string,
  options: DateFormatOptions = {}
): string => {
  const {
    includeTime = false,
    includeSeconds = false,
    format = "short",
  } = options;

  const dateObj = typeof date === "string" ? new Date(date) : date;

  if (isNaN(dateObj.getTime())) {
    return "Ngày không hợp lệ";
  }

  const dateOptions: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  };

  if (includeTime) {
    dateOptions.hour = "2-digit";
    dateOptions.minute = "2-digit";
    dateOptions.hour12 = false;

    if (includeSeconds) {
      dateOptions.second = "2-digit";
    }
  }

  switch (format) {
    case "medium":
      dateOptions.month = "short";
      break;
    case "long":
      dateOptions.month = "long";
      break;
    case "full":
      dateOptions.weekday = "long";
      dateOptions.month = "long";
      break;
  }

  return dateObj.toLocaleDateString("vi-VN", dateOptions);
};

/**
 * Format time to Vietnamese locale (24-hour format)
 * @param date - Date object or date string
 * @param includeSeconds - Whether to include seconds
 * @returns Formatted time string
 */
export const formatVietnameseTime = (
  date: Date | string,
  includeSeconds = false
): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  if (isNaN(dateObj.getTime())) {
    return "Thời gian không hợp lệ";
  }

  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Ho_Chi_Minh",
  };

  if (includeSeconds) {
    timeOptions.second = "2-digit";
  }

  return dateObj.toLocaleTimeString("vi-VN", timeOptions);
};

/**
 * Format date and time separately for table display
 * @param date - Date object or date string
 * @returns Object with formatted date and time
 */
export const formatDateTimeForTable = (date: Date | string) => {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  if (isNaN(dateObj.getTime())) {
    return {
      date: "Ngày không hợp lệ",
      time: "Thời gian không hợp lệ",
    };
  }

  return {
    date: formatVietnameseDate(dateObj, { format: "short" }),
    time: formatVietnameseTime(dateObj),
  };
};

/**
 * Get relative time in Vietnamese (e.g., "2 ngày trước")
 * @param date - Date object or date string
 * @returns Relative time string
 */
export const getRelativeTime = (date: Date | string): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffInMs = now.getTime() - dateObj.getTime();
  const diffInSeconds = Math.floor(diffInMs / 1000);
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);
  const diffInWeeks = Math.floor(diffInDays / 7);
  const diffInMonths = Math.floor(diffInDays / 30);
  const diffInYears = Math.floor(diffInDays / 365);

  if (diffInSeconds < 60) {
    return "Vừa xong";
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} phút trước`;
  } else if (diffInHours < 24) {
    return `${diffInHours} giờ trước`;
  } else if (diffInDays < 7) {
    return `${diffInDays} ngày trước`;
  } else if (diffInWeeks < 4) {
    return `${diffInWeeks} tuần trước`;
  } else if (diffInMonths < 12) {
    return `${diffInMonths} tháng trước`;
  } else {
    return `${diffInYears} năm trước`;
  }
};

/**
 * Check if date is today
 * @param date - Date object or date string
 * @returns Boolean indicating if date is today
 */
export const isToday = (date: Date | string): boolean => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  const today = new Date();

  return (
    dateObj.getDate() === today.getDate() &&
    dateObj.getMonth() === today.getMonth() &&
    dateObj.getFullYear() === today.getFullYear()
  );
};

/**
 * Check if date is yesterday
 * @param date - Date object or date string
 * @returns Boolean indicating if date is yesterday
 */
export const isYesterday = (date: Date | string): boolean => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  return (
    dateObj.getDate() === yesterday.getDate() &&
    dateObj.getMonth() === yesterday.getMonth() &&
    dateObj.getFullYear() === yesterday.getFullYear()
  );
};
