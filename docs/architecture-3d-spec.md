# Architecture Specification — Interactive 3D Fedora Experience

- **Engine:** Three.js `r187` (`three@0.187.0`, MIT License), đóng gói cục bộ tại `interactive-3d/vendor/three/`.
- **Mục tiêu:** Mô hình 3D không gian thực gồm **11 thành phần kiến trúc tách biệt đúng vai trò kỹ thuật**, phân biệt rõ *Ẩn dụ thị giác 3D* và *Cấu trúc triển khai thực tế*.

---

## 1. Danh sách 11 thành phần kiến trúc tách biệt

| ID | Thành phần | Nhóm / Tầng chức năng | Vai trò kỹ thuật chính xác | Lưu ý phân biệt triển khai thực tế |
| :--- | :--- | :--- | :--- | :--- |
| `hardware-uefi` | **Hardware / UEFI** | Nền tảng ngoài Fedora | Phần cứng vật lý (CPU, GPU, RAM, NVMe) và firmware UEFI/TPM khởi tạo hệ thống. | Nằm **bên ngoài ranh giới phần mềm Fedora**; Fedora chỉ tương tác thông qua firmware tables (ACPI/UEFI) và driver nhân. |
| `linux-kernel` | **Linux Kernel** | Nhân hệ điều hành | Quản lý tiến trình, bộ nhớ, hệ thống tệp, DRM/KMS đồ họa, syscall, namespaces, cgroups và điểm móc **LSM**. | Chạy ở Kernel Space (Ring 0); không phải lớp ứng dụng. |
| `systemd` | **systemd** | Khởi động & dịch vụ user-space | Tiến trình PID 1 và hệ thống quản lý khởi động, unit dịch vụ, socket activation, cgroups, journald trong **user-space**. | Chạy ở user-space (hệ thống và `--user`), điều phối dịch vụ chứ không thay thế nhân Linux. |
| `dnf5-rpm` | **DNF5 / RPM** | Quản lý gói (Truyền thống) | Trình quản lý gói C++ thế hệ mới (DNF5) và định dạng gói `.rpm` cho hệ thống tệp khả ghi. | Dùng trên **Fedora Workstation / Server truyền thống**. Là **mô hình triển khai khác biệt** với OSTree/rpm-ostree. |
| `ostree-rpm-ostree` | **OSTree / rpm-ostree** | Triển khai Atomic (Bất biến) | Hệ thống quản lý ảnh hệ thống bất biến theo commit tree và cập nhật nguyên tử (atomic rollback). | Dùng cho **các biến thể Fedora Atomic** (Silverblue, Kinoite, CoreOS, IoT). Không dùng chung cơ chế ghi trực tiếp như DNF5/RPM trên cùng một root filesystem chuẩn. |
| `selinux` | **SELinux** | Bảo mật xuyên tầng (LSM) | Cơ chế Mandatory Access Control (MAC) áp dụng nhãn bảo mật và chính sách xuyên suốt qua **Linux Security Module (LSM)**. | Thực thi ngay trong nhân thông qua LSM hooks, kiểm soát cả systemd, tiến trình user-space, DNF/OSTree và container/sandbox. |
| `wayland` | **Wayland** | Giao thức hiển thị | Giao thức truyền thông (display protocol) và buffer IPC giữa ứng dụng client và compositor. | Chỉ là **giao thức hiển thị**, không phải desktop environment hay server vẽ cửa sổ độc lập như Xorg. |
| `gnome-kde` | **GNOME (Mutter) / KDE (KWin)** | Desktop & Compositor | Môi trường làm việc người dùng và compositor tương ứng (**Mutter** cho GNOME, **KWin** cho KDE Plasma) trực tiếp thực thi Wayland. | Trên một hệ thống thực tế thường chạy **GNOME/Mutter** *hoặc* **KDE/KWin** (tùy Edition/Spin); mô hình đặt cặp đối xứng để phân biệt đúng từng compositor. |
| `pipewire` | **PipeWire** | Xử lý & định tuyến Media | Hệ thống xử lý và định tuyến luồng âm thanh, video độ trễ thấp và chia sẻ màn hình an toàn. | Tách biệt khỏi Wayland và Desktop Compositor; kết nối với thiết bị ALSA/V4L2 ở dưới và ứng dụng/portal/compositor ở trên. |
| `podman-toolbx` | **Podman / Toolbx** | Hệ sinh thái Container | Nền tảng container OCI không daemon (Podman) và môi trường dev khả ghi trên nền tảng bất biến (Toolbx). | Dùng Linux namespaces, cgroups và **SELinux container labeling + MCS (Multi-Category Security)** để cô lập tiến trình container (không mặc định gọi chung là sVirt). |
| `flatpak` | **Flatpak** | Ứng dụng Desktop Sandbox | Phân phối và chạy ứng dụng desktop trong sandbox (Bubblewrap + OSTree runtime + XDG Desktop Portals). | Tách riêng với Podman/Toolbx; chuyên biệt cho ứng dụng GUI cô lập và xin quyền qua XDG Desktop Portals tới Wayland/PipeWire. |

---

## 2. Quy tắc Render Quality trên cùng một WebGL Context

1. Cả ba chế độ **Standard**, **Balanced**, **Performance** sử dụng **cùng một WebGL 2 context** (không tái khởi tạo context để giả lập bật/tắt MSAA, vì `antialias` là thuộc tính lúc khởi tạo context).
2. Các tham số điều chỉnh động giữa 3 chế độ:
   - **`Standard`:** `pixelRatio = min(dpr, 1.5)`, bật shadow map (`PCFSoftShadowMap`, `1024x1024`), đầy đủ các chi tiết phụ (nhân/vòng phụ trợ, pulse dòng dữ liệu, lưới nền chi tiết).
   - **`Balanced`:** `pixelRatio = min(dpr, 1.25)`, tắt shadow map hoặc dùng shadow map nhẹ (`512x512` tắt trên đèn phụ — chọn tắt shadow map để giảm render pass cho GPU Vega 3), giữ đầy đủ đường nối và pulse vừa phải.
   - **`Performance`:** `pixelRatio = 1.0`, tắt shadow map, giảm mật độ cập nhật/số hạt dòng chảy và ẩn các vi chi tiết trang trí phụ, **giữ nguyên 100% hình học chính của cả 11 thành phần** và toàn bộ tương tác 3D.
