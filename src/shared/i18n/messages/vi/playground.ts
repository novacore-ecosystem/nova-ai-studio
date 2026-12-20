import type { playground as en } from "@/shared/i18n/messages/en/playground";
import type { Messages } from "@/shared/i18n/messages/types";

export const playground: Messages<typeof en> = {
  runFailed: "Chạy thất bại",
  title: "Playground",
  description:
    "Thử một mô hình với một trong các ngữ cảnh của bạn. Phản hồi là giả lập: không gọi nhà cung cấp nào.",
  simulated: "Phản hồi giả lập",
  request: "Yêu cầu",
  model: "Mô hình",
  chooseModel: "Chọn mô hình",
  context: "Ngữ cảnh",
  noContext: "Không có ngữ cảnh",
  system: "Hướng dẫn hệ thống",
  systemPlaceholder: "Tùy chọn, thêm sau hướng dẫn của ngữ cảnh",
  message: "Tin nhắn",
  running: "Đang chạy...",
  run: "Chạy (Ctrl+Enter)",
  response: "Phản hồi",
  input: "Đầu vào",
  output: "Đầu ra",
  estCost: "Chi phí ước tính",
  runHint: "Chạy một yêu cầu để xem phản hồi giả lập.",
  contextPreview: "Xem trước ngữ cảnh",
  chooseContext: "Chọn một ngữ cảnh để xem mô hình sẽ nhận được gì.",
  window: "cửa sổ ngữ cảnh {{size}}",
  noKey:
    "{{name}} chưa có khóa đã lưu. Lần chạy thật sẽ dùng khóa của nền tảng nếu có.",
  latency: "Giả lập trong {{ms}} ms. Các con số chỉ là giá trị mẫu.",
};
