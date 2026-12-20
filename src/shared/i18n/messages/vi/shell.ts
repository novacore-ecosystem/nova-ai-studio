import type { shell as en } from "@/shared/i18n/messages/en/shell";
import type { Messages } from "@/shared/i18n/messages/types";

export const shell: Messages<typeof en> = {
  appSwitcher: "Các ứng dụng NovaCore",
  searchPlaceholder: "Tìm hoặc chuyển nhanh đến…",
  toggleTheme: "Đổi giao diện sáng tối",
  lightTheme: "Chuyển sang giao diện sáng",
  darkTheme: "Chuyển sang giao diện tối",
  resetDemo: "Đặt lại dữ liệu mẫu",
  demoReset: "Đã đặt lại dữ liệu mẫu",
  demoReloading: "Đang tải lại không gian mẫu",
  signOut: "Đăng xuất",
  nav: {
    overview: "Tổng quan",
    details: "Chi tiết",
    aiConfiguration: "Cấu hình AI",
    providers: "Nhà cung cấp và mô hình",
    routing: "Định tuyến mô hình",
    knowledge: "Tri thức",
    knowledgeHub: "Kho tri thức",
    contextStudio: "Context Studio",
    marketplace: "Chợ gói",
    explore: "Khám phá",
    myPackages: "Gói của tôi",
    requests: "Yêu cầu",
    insights: "Thử nghiệm và thống kê",
    playground: "Thử nghiệm",
    usage: "Mức sử dụng",
    activity: "Hoạt động",
  },
};
