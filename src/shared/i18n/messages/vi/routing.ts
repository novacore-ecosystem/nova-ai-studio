import type { routing as en } from "@/shared/i18n/messages/en/routing";
import type { Messages } from "@/shared/i18n/messages/types";

export const routing: Messages<typeof en> = {
  title: "Định tuyến mô hình",
  description:
    "Mỗi chức năng kế thừa mặc định của tổ chức. Chỉ ghi đè khi thật sự cần một mô hình khác.",
  overrides: "{{count}} ghi đè",
  providersLink: "Nhà cung cấp và mô hình",
  hierarchy: "Cây định tuyến",
  tenantDefault: "Mặc định của tổ chức",
  edit: "Sửa",
  precedence:
    "Thứ tự ưu tiên: ghi đè chức năng, ghi đè ứng dụng, mặc định tổ chức, mặc định nền tảng.",
  selectTitle: "Chọn một ứng dụng hoặc chức năng",
  selectHint:
    "Xem mô hình đang dùng, lựa chọn đó đến từ đâu và ghi đè khi cần.",
  expand: "Hiện các chức năng của {{name}}",
  collapse: "Ẩn các chức năng của {{name}}",
  noModel: "Chưa có mô hình",
  yourKey: "khóa của bạn",
  platformKey: "khóa nền tảng",
  hasErrors: "Có lỗi",
  hasWarnings: "Có cảnh báo",
  override: "Ghi đè",
  inherited: "Kế thừa",
  taskProfile: "Hồ sơ tác vụ: {{name}}",
  tierDefault: "mặc định hạng {{tier}}",
  tier: "Hạng",
  context: "Ngữ cảnh",
  tokens: "token",
  price: "Giá / 1 triệu token",
  priceValue: "{{input}} vào · {{output}} ra",
  capabilities: "Khả năng",
  newOverride: "Ghi đè mới",
  explicit: "Đã thiết lập",
  saveOverride: "Lưu ghi đè",
  removeOverride: "Gỡ ghi đè, kế thừa lại",
  inheritsFrom:
    "Kế thừa từ {{source}}{{model}}. Không cần thiết lập gì trừ khi cần một mô hình khác.",
  overrideHere: "Ghi đè tại đây",
  saved: "Đã lưu ghi đè",
  savedDetail: "{{name}} giờ dùng mô hình riêng",
  saveFailed: "Không lưu được",
  removed: "Đã gỡ ghi đè",
  removedDetail: "{{name}} kế thừa lại",
  removeFailed: "Không gỡ được",
};
