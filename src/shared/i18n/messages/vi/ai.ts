import type { ai as en } from "@/shared/i18n/messages/en/ai";
import type { Messages } from "@/shared/i18n/messages/types";

export const ai: Messages<typeof en> = {
  level: {
    function: "Ghi đè theo chức năng",
    application: "Ghi đè theo ứng dụng",
    tenant: "Mặc định của tổ chức",
    platform: "Mặc định của nền tảng",
  },
  capability: {
    chat: "Trò chuyện",
    vision: "Hình ảnh",
    tools: "Công cụ",
    json: "JSON",
    reasoning: "Suy luận",
  },
  summary: {
    effectiveModel: "Mô hình đang dùng",
    noModel: "Chưa có mô hình",
    yourKey: "Khóa của bạn",
    platformKey: "Khóa nền tảng",
    pickedFromTier: "chọn từ hạng {{tier}}",
    ready: "Sẵn sàng sử dụng",
    wouldFail:
      "Các yêu cầu dùng cấu hình này sẽ lỗi cho đến khi các vấn đề trên được xử lý.",
  },
  issue: {
    noModel: "Không có mô hình nào đang bật khớp cấu hình này",
    disabled: "{{name}} đã bị tắt",
    noKey: "Chưa lưu khóa của tổ chức cho {{name}}",
    checkFailed: "Lần kiểm tra khóa gần nhất của {{name}} thất bại",
    neverChecked: "Khóa {{name}} chưa từng được kiểm tra",
    noPlatformKey: "{{name}} không được cung cấp bằng khóa nền tảng",
  },
};
