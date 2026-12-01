# Storyboard Canva Presentation — Fedora Linux (27 Slides)

> Trạng thái: Đã chốt phân công nội dung. Chưa triển khai lên Canva trong Giai đoạn 2 (triển khai ở Giai đoạn 4).

## Phân bổ tổng thể (27 slide — phạm vi 24–28 slide)

- **Mở đầu & Điều hướng:** 2 slide (1–2)
- **P1 — Tổng quan về Fedora:** 5 slide (3–7)
- **P2 — Cấu trúc và tính năng nổi bật:** 5 slide (8–12)
- **P3 — Ưu điểm:** 4 slide (13–16)
- **P4 — Nhược điểm:** 4 slide (17–20)
- **So sánh với các hệ điều hành khác:** 5 slide (21–25)
- **Kết luận & Nguồn tham khảo:** 2 slide (26–27)

---

## Chi tiết từng slide

### Mở đầu & Điều hướng (Slide 1–2)
1. **Slide 1 — Trang bìa:** Chủ đề Fedora Linux, Nhóm 7, nhận diện Fedora.
2. **Slide 2 — Mục lục:** Trình tự P1 → P2 → P3 → P4 → So sánh → Kết luận.

### P1 — Tổng quan về Fedora (Slide 3–7)
3. **Slide 3 — Fedora là gì & Lịch sử hình thành:** Từ Red Hat Linux (1994–2003) đến Fedora Project, mối quan hệ upstream với CentOS Stream và RHEL.
4. **Slide 4 — Triết lý Four Foundations:** *Freedom, Friends, Features, First*.
5. **Slide 5 — Hệ sinh thái Editions & Atomic / Spins:** Workstation, Server, Atomic Desktops (Silverblue, Kinoite), CoreOS, IoT, Cloud & Spins.
6. **Slide 6 — Chu kỳ phát hành & Hạ tầng kiểm thử:** Chu kỳ 6 tháng/lần, vòng đời hỗ trợ ~13 tháng (2 phiên bản), Koji, Bodhi, Fedora QA.
7. **Slide 7 — Cộng đồng & Đối tượng sử dụng:** Quản trị cộng đồng (Fedora Council), lập trình viên, sysadmin, người dùng ưa công nghệ mới chuẩn mực.

### P2 — Cấu trúc và tính năng nổi bật (Slide 8–12)
8. **Slide 8 — Tổng quan kiến trúc hệ thống:** Phân lớp từ Hardware/UEFI (ngoài Fedora) → Linux Kernel → systemd → User-space.
9. **Slide 9 — Mô hình triển khai & Quản lý gói:** Tách biệt **DNF5 / RPM** (truyền thống) và **OSTree / rpm-ostree** (các biến thể Atomic bất biến).
10. **Slide 10 — Bảo mật mặc định xuyên tầng:** **SELinux** (Enforcing qua Linux Security Module), Secure Boot, Firewalld, container labeling & MCS cho Podman/Toolbx.
11. **Slide 11 — Đồ họa & Media thế hệ mới:** **Wayland** (giao thức hiển thị), **GNOME / Mutter** & **KDE / KWin** (compositor), **PipeWire** (xử lý & định tuyến media).
12. **Slide 12 — Container & Ứng dụng Sandbox:** **Podman / Toolbx** (OCI container daemonless) và **Flatpak** (Bubblewrap + OSTree + XDG Portals).

### P3 — Ưu điểm (Slide 13–16)
13. **Slide 13 — Leading-edge nhưng được kiểm thử bài bản:** Tiếp cận Kernel, Wayland, PipeWire, DNF5 sớm hơn các bản LTS mà vẫn có quy trình QA chặt chẽ.
14. **Slide 14 — Bảo mật mặc định mạnh mẽ:** SELinux enforcing ngay sau cài đặt, cô lập ứng dụng với Flatpak và container rootless với Podman.
15. **Slide 15 — Trải nghiệm Desktop thuần khiết & Thân thiện lập trình viên:** GNOME/KDE ít tùy biến dư thừa, công cụ container/ảo hóa gốc mạnh.
16. **Slide 16 — Cam kết mã nguồn mở & Tài liệu cộng đồng:** Minh bạch giấy phép, tài liệu Fedora Docs đầy đủ, cộng đồng kỹ thuật cao.

### P4 — Nhược điểm (Slide 17–20)
17. **Slide 17 — Chu kỳ hỗ trợ ngắn & Nâng cấp thường xuyên:** Hỗ trợ ~13 tháng đòi hỏi nâng cấp mỗi 6–12 tháng, kém phù hợp nếu cần "cài một lần chạy 5 năm" như LTS.
18. **Slide 18 — Chính sách phần mềm tự do khắt khe:** Không tích hợp sẵn codec độc quyền hay driver NVIDIA; cần kích hoạt RPM Fusion / third-party repositories.
19. **Slide 19 — Đường cong tiếp cận cho người mới:** Khái niệm SELinux labels/contexts, DNF5/RPM vs OSTree/rpm-ostree dễ gây bỡ ngỡ với người quen Windows hoặc APT.
20. **Slide 20 — Rủi ro tương thích từ công nghệ quá mới & Yêu cầu tài nguyên:** Một số phần mềm cũ phụ thuộc X11 hoặc driver ngoài có thể gặp trục trặc khi lên kernel/Wayland mới; Workstation GNOME cần RAM tương đối ổn định.

### So sánh với các hệ điều hành khác (Slide 21–25)
21. **Slide 21 — Khung tiêu chí so sánh:** Mô hình phát hành, Quản lý gói/Triển khai, Bảo mật mặc định, Kho phần mềm/Driver, Mức độ thân thiện & Đối tượng.
22. **Slide 22 — Fedora vs Ubuntu LTS:** Leading-edge (6 tháng) vs LTS (5 năm hỗ trợ chuẩn); DNF5/OSTree + Flatpak + SELinux vs APT + Snap + AppArmor; chính sách phần mềm đóng.
23. **Slide 23 — Fedora vs Arch Linux:** Kiểm thử tích hợp sẵn + SELinux mặc định + chu kỳ 6 tháng vs Rolling release tự lắp ghép (*DIY*), AUR phong phú nhưng tự chịu trách nhiệm bảo trì.
24. **Slide 24 — Fedora vs Windows 11:** Mã nguồn mở, kiểm soát hệ thống, container gốc (Podman), bảo mật SELinux vs Hệ sinh thái ứng dụng thương mại, game/anti-cheat, phổ cập phần cứng OEM.
25. **Slide 25 — Bảng tổng hợp so sánh & Khuyến nghị chọn hệ điều hành:** Bảng ma trận đối chiếu Fedora, Ubuntu LTS, Arch Linux, Windows 11 theo các tiêu chí cốt lõi.

### Kết luận & Nguồn tham khảo (Slide 26–27)
26. **Slide 26 — Tổng kết:** Tóm tắt giá trị cốt lõi của Fedora và giới thiệu ứng dụng minh họa kiến trúc 3D độc lập.
27. **Slide 27 — Nguồn tham khảo:** Tài liệu chính thức từ Fedora Docs, Red Hat / SELinux Project, kernel.org, systemd, Wayland, PipeWire, Podman, Flatpak. *(Mọi nhận định so sánh phải kiểm chứng từ tài liệu chính thức khi viết nội dung ở Giai đoạn 4.)*
