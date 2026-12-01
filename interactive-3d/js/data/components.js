/**
 * Dữ liệu kiến trúc chuẩn hóa cho 11 thành phần tách biệt trong Fedora Linux.
 * Phân biệt rõ vai trò kỹ thuật thực tế và ẩn dụ tạo hình 3D.
 */

export const FEDORA_COMPONENTS = [
  {
    id: 'hardware-uefi',
    name: 'Hardware / UEFI',
    shortTag: 'Nền tảng ngoài',
    layerLabel: 'Ngoài ranh giới Fedora',
    colorHex: '#64748b',
    accentHex: '#94a3b8',
    roleSummary: 'Phần cứng vật lý (CPU, GPU, RAM, NVMe) và firmware UEFI/TPM khởi tạo máy.',
    realRole:
      'Nằm hoàn toàn bên ngoài ranh giới phần mềm Fedora. Firmware UEFI thực hiện POST, kiểm tra Secure Boot (nếu bật), khởi chạy shim/GRUB2 và bàn giao bảng ACPI/UEFI cho nhân Linux.',
    metaphorNote:
      'Được dựng như bo mạch đế màu titan tối có ranh giới đứt nét bao quanh để nhấn mạnh đây là nền tảng phần cứng bên dưới hệ điều hành, không thuộc mã nguồn Fedora.',
    tags: ['UEFI / Secure Boot', 'TPM 2.0', 'CPU / GPU / NVMe', 'ACPI'],
    connections: ['Linux Kernel (driver & firmware interface)', 'systemd (systemd-boot / EFI variables)'],
    basePosition: [0, -0.45, 0],
    explodeOffset: [0, -2.5, 0],
    cameraFocus: { position: [7.2, 2.2, 7.6], target: [0, -0.3, 0] }
  },
  {
    id: 'linux-kernel',
    name: 'Linux Kernel',
    shortTag: 'Kernel Space',
    layerLabel: 'Nhân hệ điều hành (Ring 0)',
    colorHex: '#294172',
    accentHex: '#51a2da',
    roleSummary: 'Nhân Linux quản lý CPU, bộ nhớ, thiết bị, DRM/KMS, namespaces, cgroups và LSM.',
    realRole:
      'Thành phần cốt lõi của hệ điều hành chạy ở Kernel Space. Cung cấp giao diện syscall cho user-space, trình điều khiển DRM/KMS cho đồ họa, namespaces/cgroups cho cô lập tài nguyên và các điểm móc Linux Security Module (LSM) cho SELinux.',
    metaphorNote:
      'Khối lõi đa tầng có vòng syscall và các cổng bus tỏa ra bốn phía. Thực tế nhân Linux là không gian địa chỉ đặc quyền (Ring 0), không phải một linh kiện vật lý tách rời.',
    tags: ['Syscalls', 'DRM / KMS', 'Namespaces & cgroups', 'LSM Hooks'],
    connections: ['Hardware / UEFI', 'systemd', 'SELinux (LSM)', 'Wayland (DRM/KMS)', 'Podman / Toolbx'],
    basePosition: [0, 1.35, 0],
    explodeOffset: [0, -1.1, 0],
    cameraFocus: { position: [5.4, 2.5, 5.6], target: [0, 1.35, 0] }
  },
  {
    id: 'systemd',
    name: 'systemd',
    shortTag: 'PID 1 & Services',
    layerLabel: 'Khởi động & Dịch vụ User-space',
    colorHex: '#3b82f6',
    accentHex: '#60a5fa',
    roleSummary: 'Hệ thống khởi động (PID 1) và trình quản lý dịch vụ, socket, cgroups trong user-space.',
    realRole:
      'Chạy ở user-space với vai trò PID 1 hệ thống và trình quản lý phiên người dùng (systemd --user). Khởi tạo song song các dịch vụ, socket activation, quản lý log (journald) và phân bổ cgroups v2.',
    metaphorNote:
      'Hình khối vòng điều phối trung tâm có các module unit vệ tinh tỏa đều. Trong thực tế, systemd quản lý vòng đời tiến trình chứ không chặn mọi luồng dữ liệu đồ họa đi qua nó.',
    tags: ['PID 1', 'Service Units', 'cgroups v2', 'journald', 'systemd --user'],
    connections: ['Linux Kernel', 'DNF5 / RPM', 'OSTree / rpm-ostree', 'PipeWire', 'SELinux'],
    basePosition: [0, 2.8, 0],
    explodeOffset: [0, -0.1, 0],
    cameraFocus: { position: [5.6, 3.8, 5.8], target: [0, 2.8, 0] }
  },
  {
    id: 'dnf5-rpm',
    name: 'DNF5 / RPM',
    shortTag: 'Gói truyền thống',
    layerLabel: 'Mô hình triển khai Truyền thống',
    colorHex: '#2563eb',
    accentHex: '#f59e0b',
    roleSummary: 'Trình quản lý gói thế hệ mới DNF5 và định dạng gói .rpm trên Fedora Workstation / Server.',
    realRole:
      'Quản lý cài đặt, cập nhật và giải quyết phụ thuộc cho gói .rpm bằng thư viện C++ (libdnf5) nhanh hơn đáng kể so với DNF4. Ghi trực tiếp thay đổi vào hệ thống tệp khả ghi (/usr, /etc).',
    metaphorNote:
      'Cụm giá đỡ chứa các khối module .rpm lắp ghép rời ở nhánh trái. Được đặt đối xứng tách biệt với OSTree/rpm-ostree vì đây là hai mô hình triển khai khác nhau, không trộn chung làm một lớp.',
    tags: ['DNF5 (libdnf5)', 'RPM Packages', 'Mutable RootFS', 'Workstation / Server'],
    connections: ['systemd', 'SELinux (file contexts)', 'Podman / Toolbx'],
    basePosition: [-3.4, 4.1, 0.3],
    explodeOffset: [-2.1, 0.8, 0.3],
    cameraFocus: { position: [-6.8, 5.2, 5.2], target: [-3.4, 4.1, 0.3] }
  },
  {
    id: 'ostree-rpm-ostree',
    name: 'OSTree / rpm-ostree',
    shortTag: 'Atomic / Immutable',
    layerLabel: 'Mô hình triển khai Atomic',
    colorHex: '#0284c7',
    accentHex: '#38bdf8',
    roleSummary: 'Công nghệ triển khai ảnh hệ thống bất biến và cập nhật nguyên tử cho Fedora Atomic.',
    realRole:
      'Áp dụng cho Fedora Silverblue, Kinoite, CoreOS và IoT. Quản lý hệ thống tệp /usr theo cây commit bất biến tương tự Git, hỗ trợ chuyển đổi phiên bản nguyên tử (atomic update) và rollback an toàn khi khởi động lại.',
    metaphorNote:
      'Thanh ray commit thẳng đứng với 3 lát cắt deployment xếp lớp tinh thể ở nhánh phải. Trong thực tế, một hệ thống cài đặt chọn mô hình Traditional (DNF5/RPM) hoặc Atomic (OSTree/rpm-ostree).',
    tags: ['OSTree', 'rpm-ostree', 'Immutable /usr', 'Atomic Rollback', 'Silverblue / CoreOS'],
    connections: ['systemd', 'SELinux', 'Podman / Toolbx', 'Flatpak'],
    basePosition: [3.4, 4.1, 0.3],
    explodeOffset: [2.1, 0.8, 0.3],
    cameraFocus: { position: [6.8, 5.2, 5.2], target: [3.4, 4.1, 0.3] }
  },
  {
    id: 'selinux',
    name: 'SELinux',
    shortTag: 'Bảo mật LSM',
    layerLabel: 'Bảo mật xuyên tầng (MAC qua LSM)',
    colorHex: '#16a34a',
    accentHex: '#4ade80',
    roleSummary: 'Cơ chế Mandatory Access Control (MAC) xuyên tầng, thực thi qua Linux Security Module (LSM).',
    realRole:
      'Áp dụng nhãn ngữ cảnh (context labels) và chính sách kiểm soát truy cập bắt buộc ở chế độ Enforcing mặc định. Thực thi trực tiếp qua LSM hooks trong Linux Kernel để kiểm soát tiến trình systemd, tệp RPM/OSTree, dịch vụ mạng và container.',
    metaphorNote:
      'Biểu diễn bằng 4 khung vòm dọc xuyên tầng và các vòng nút Policy Gate bao quanh nhiều tầng cùng lúc để thể hiện bản chất xuyên tầng qua LSM — không phải một phần mềm đứng riêng ở giữa.',
    tags: ['Linux Security Module (LSM)', 'MAC Enforcing', 'Type Enforcement', 'MCS Labeling'],
    connections: ['Linux Kernel (LSM hooks)', 'systemd', 'DNF5 / RPM', 'OSTree', 'Podman / Toolbx'],
    basePosition: [0, 3.6, 0],
    explodeOffset: [0, 0.25, -2.3],
    cameraFocus: { position: [0.5, 4.4, -7.8], target: [0, 3.4, 0] }
  },
  {
    id: 'wayland',
    name: 'Wayland',
    shortTag: 'Display Protocol',
    layerLabel: 'Giao thức hiển thị',
    colorHex: '#6366f1',
    accentHex: '#a5b4fc',
    roleSummary: 'Giao thức hiển thị hiện đại thay thế X11, giao tiếp trực tiếp giữa ứng dụng và compositor.',
    realRole:
      'Wayland là giao thức IPC và cơ chế trao đổi buffer đồ họa (wl_surface, DMA-BUF) giữa client và compositor. Giúp giảm độ trễ, hạn chế rách hình (tearing) và tăng cô lập đầu vào giữa các cửa sổ.',
    metaphorNote:
      'Hệ thống đường dẫn quang học và bộ ghép buffer ring nối từ tầng đồ họa lên GNOME/Mutter và KDE/KWin. Wayland là giao thức truyền dẫn, không tự vẽ giao diện desktop.',
    tags: ['Wayland Protocol', 'DMA-BUF', 'Client-Compositor IPC', 'Input Isolation'],
    connections: ['Linux Kernel (DRM/KMS)', 'GNOME (Mutter) / KDE (KWin)', 'Flatpak (XDG Portal)'],
    basePosition: [-1.7, 5.45, 0.85],
    explodeOffset: [-1.1, 1.9, 0.85],
    cameraFocus: { position: [-4.8, 6.2, 5.2], target: [-1.7, 5.45, 0.85] }
  },
  {
    id: 'gnome-kde',
    name: 'GNOME (Mutter) / KDE (KWin)',
    shortTag: 'DE & Compositor',
    layerLabel: 'Desktop Environments & Compositors',
    colorHex: '#51a2da',
    accentHex: '#93c5fd',
    roleSummary: 'Môi trường desktop và Wayland compositor tương ứng: Mutter (GNOME) và KWin (KDE Plasma).',
    realRole:
      'GNOME sử dụng Mutter và KDE Plasma sử dụng KWin làm Wayland compositor trực tiếp quản lý cửa sổ, kết hợp khung hình và xử lý sự kiện nhập liệu. Fedora Workstation dùng GNOME làm mặc định, còn Fedora KDE Plasma Desktop dùng KDE/KWin.',
    metaphorNote:
      'Hai cụm compositor & mặt cửa sổ đặt cạnh nhau để phân biệt rõ GNOME/Mutter (trái) và KDE/KWin (phải). Trong thực tế sử dụng, một phiên desktop chạy một trong hai môi trường này.',
    tags: ['GNOME + Mutter', 'KDE Plasma + KWin', 'Wayland Compositor', 'User Desktop'],
    connections: ['Wayland', 'PipeWire (ScreenCast)', 'Flatpak'],
    basePosition: [-1.95, 6.9, 1.0],
    explodeOffset: [-1.4, 3.1, 1.1],
    cameraFocus: { position: [-4.8, 7.8, 5.4], target: [-1.95, 6.9, 1.0] }
  },
  {
    id: 'pipewire',
    name: 'PipeWire',
    shortTag: 'Media Graph',
    layerLabel: 'Xử lý & Định tuyến Media',
    colorHex: '#ea580c',
    accentHex: '#fb923c',
    roleSummary: 'Hệ thống xử lý và định tuyến đồ thị âm thanh/video độ trễ thấp thay thế PulseAudio và JACK.',
    realRole:
      'Chạy dưới dạng dịch vụ user-space, định tuyến đồng nhất âm thanh chuyên nghiệp/phổ thông (tương thích PulseAudio & JACK) và luồng video từ camera/V4L2 hoặc chia sẻ màn hình Wayland qua XDG Desktop Portals.',
    metaphorNote:
      'Cụm bộ định tuyến đồ thị nút (node graph) màu cam có 4 đầu cuối tín hiệu đặt tách riêng về phía sau, phản ánh vai trò định tuyến media độc lập với giao thức hiển thị Wayland.',
    tags: ['Low-Latency Audio', 'Video Routing', 'ALSA / V4L2', 'Pulse & JACK Compat'],
    connections: ['Linux Kernel (ALSA/V4L2)', 'systemd (--user)', 'GNOME / KDE', 'Flatpak (Portal)'],
    basePosition: [0.55, 5.55, -1.65],
    explodeOffset: [0.55, 2.0, -1.5],
    cameraFocus: { position: [4.0, 6.5, -5.8], target: [0.55, 5.55, -1.65] }
  },
  {
    id: 'podman-toolbx',
    name: 'Podman / Toolbx',
    shortTag: 'Containers & MCS',
    layerLabel: 'Hệ sinh thái Container',
    colorHex: '#7e22ce',
    accentHex: '#c084fc',
    roleSummary: 'Container OCI không daemon (Podman) và không gian phát triển khả ghi (Toolbx) với container labeling & MCS.',
    realRole:
      'Podman chạy container rootless không cần daemon trung tâm, tận dụng Linux namespaces, cgroups và cơ chế SELinux container labeling kết hợp MCS (Multi-Category Security) để tách biệt từng container. Toolbx dựng môi trường dev quen thuộc trên nền Fedora Atomic hoặc Workstation.',
    metaphorNote:
      'Ba khoang container hình lục giác gắn vòng nhãn MCS màu xanh lục, đứng trên bộ phân phối user-namespace độc lập (không có tháp daemon trung tâm).',
    tags: ['Daemonless OCI', 'Rootless Containers', 'Toolbx Dev Env', 'Container Labeling & MCS'],
    connections: ['Linux Kernel (namespaces/cgroups)', 'SELinux (container_t + MCS)', 'OSTree / DNF5'],
    basePosition: [2.55, 5.75, 0.55],
    explodeOffset: [1.85, 2.25, 0.65],
    cameraFocus: { position: [6.4, 6.9, 5.0], target: [2.55, 5.75, 0.55] }
  },
  {
    id: 'flatpak',
    name: 'Flatpak',
    shortTag: 'App Sandbox',
    layerLabel: 'Ứng dụng Desktop Sandbox',
    colorHex: '#0d9488',
    accentHex: '#2dd4bf',
    roleSummary: 'Phân phối và chạy ứng dụng desktop cô lập bằng Bubblewrap, OSTree runtime và XDG Desktop Portals.',
    realRole:
      'Đóng gói ứng dụng desktop độc lập với thư viện hệ thống nền, cô lập quyền truy cập tệp/thiết bị bằng Bubblewrap và xin cấp quyền theo ngữ cảnh (mở tệp, camera, chia sẻ màn hình) qua XDG Desktop Portals tới Wayland và PipeWire.',
    metaphorNote:
      'Hai khoang ứng dụng nằm bên trong lồng bảo vệ hình học bán trong suốt có cầu nối XDG Portal vươn sang cụm Desktop & PipeWire. Tách riêng với Podman/Toolbx vì phục vụ sandbox ứng dụng GUI.',
    tags: ['Bubblewrap Sandbox', 'XDG Desktop Portals', 'OSTree Runtimes', 'Desktop GUI Apps'],
    connections: ['Wayland', 'GNOME (Mutter) / KDE (KWin)', 'PipeWire', 'OSTree / Fedora Repos'],
    basePosition: [0.85, 7.15, 1.15],
    explodeOffset: [0.85, 3.4, 1.25],
    cameraFocus: { position: [4.2, 8.2, 5.6], target: [0.85, 7.15, 1.15] }
  }
];

export const COMPONENT_CONNECTIONS = [
  ['hardware-uefi', 'linux-kernel', '#94a3b8'],
  ['linux-kernel', 'systemd', '#60a5fa'],
  ['linux-kernel', 'selinux', '#4ade80'],
  ['linux-kernel', 'wayland', '#818cf8'],
  ['linux-kernel', 'pipewire', '#fb923c'],
  ['linux-kernel', 'podman-toolbx', '#c084fc'],
  ['systemd', 'dnf5-rpm', '#f59e0b'],
  ['systemd', 'ostree-rpm-ostree', '#38bdf8'],
  ['systemd', 'pipewire', '#fb923c'],
  ['selinux', 'systemd', '#4ade80'],
  ['selinux', 'podman-toolbx', '#4ade80'],
  ['wayland', 'gnome-kde', '#818cf8'],
  ['pipewire', 'gnome-kde', '#fb923c'],
  ['pipewire', 'flatpak', '#2dd4bf'],
  ['flatpak', 'gnome-kde', '#2dd4bf'],
  ['ostree-rpm-ostree', 'podman-toolbx', '#c084fc']
];

export const CAMERA_PRESETS = {
  overview: { position: [11.2, 7.5, 12.2], target: [0, 3.55, 0.2] },
  kernel: { position: [5.6, 3.4, -7.8], target: [0, 2.3, 0] },
  deploy: { position: [0.0, 5.2, 13.8], target: [0, 4.0, 0.3] },
  desktop: { position: [-5.2, 7.6, 7.8], target: [-1.0, 5.9, 0.1] },
  containers: { position: [6.8, 7.8, 7.4], target: [1.8, 5.9, 0.7] },
  side: { position: [14.8, 5.6, 0.5], target: [0, 4.1, 0] }
};
