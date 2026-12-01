# Báo cáo Nâng cấp UI/UX, Visual 3D & Kiểm thử Hồi quy (Phase 3.5)

- **Ngày thực hiện:** 2026-12-01
- **Phạm vi:** Nâng cấp ứng dụng Interactive 3D Fedora hiện có (Three.js `r187` local, 1 WebGL 2 context, 11 thành phần tách biệt), không cài đặt Anatomy/Node.js, không triển khai Canva Presentation, không tự commit/push.

---

## 1. Các hạng mục đã nâng cấp

1. **Header & Logo Fedora chính thức:**
   - Tải trực tiếp logo vector chính thức từ kho lưu trữ thiết kế Fedora (`forge.fedoraproject.org/design/assets`, `00-official-fedora-logo/SVGs/fedora_white-and-blue-f-white-text.svg`) và lưu kèm thông báo nhãn hiệu tại [TRADEMARK-NOTICE.md](../interactive-3d/assets/brand/TRADEMARK-NOTICE.md).
   - Thay biểu tượng `F` tự tạo trong [index.html](../interactive-3d/index.html) bằng logo chính thức, giữ tiêu đề `Fedora Linux — Kiến trúc 3D Tương tác`, và xóa hoàn toàn dòng phụ đề kỹ thuật dưới tiêu đề.
2. **Loại bỏ Right Panel cố định & Tạo `architecture-guide.html`:**
   - Gỡ bỏ hoàn toàn panel thông tin lớn cố định bên phải, thay bằng nút **`Mở tài liệu cấu trúc`** trên header mở [architecture-guide.html](../interactive-3d/architecture-guide.html) ở tab mới (hoạt động hoàn toàn offline qua local HTTP server, không CDN).
   - Khi chọn thành phần trên 3D hoặc từ danh sách, hiển thị pill gọn phía dưới đáy kèm liên kết `Chi tiết ↗` trỏ thẳng tới chương tương ứng (`architecture-guide.html#<id>`) và nút `Tổng quan`.
   - `architecture-guide.html` thiết kế theo phong cách Technical Editorial gồm: Mục lục 12 chương (Chương 0 + 11 thành phần khớp `components.js` và `architecture-3d-spec.md`), 2 sơ đồ SVG kiến trúc & quan hệ, phân biệt Kiến trúc thực tế vs Ẩn dụ 3D, trình tự thuyết trình 4 bước, nút chuyển chế độ **Tổng quan / Giải thích chi tiết**, và nút điều hướng giữa các chương.
3. **Performance HUD ẩn mặc định (`Hiện thông số` / `P`):**
   - Thanh thông số (`FPS`, `Min FPS`, `Frame`, `Draw Calls`, `Triangles`, `WebGL`) ẩn mặc định khi mở trang; nhấn `Hiện thông số` hoặc phím `P` để bật/tắt mà không làm đổi kích thước canvas (`1436×780` không đổi) và không dừng bộ đếm đo lường nền.
4. **Left Sidebar tự ẩn / hiện theo hover + Pin/Unpin + Accessibility:**
   - Mặc định thu gọn hoàn toàn; rê chuột vào vùng kích hoạt cạnh trái mở thanh trượt, rời chuột khỏi cả sidebar và vùng kích hoạt tự đóng sau 340 ms.
   - Hỗ trợ nút **Ghim / Đã ghim**, nút mở/đóng `Điều khiển`, phím tắt `M` (mở/đóng), `Escape` (đóng sidebar khi chưa ghim), giữ mở khi đang thao tác slider hoặc focus bàn phím, và fallback nhấn nút cho màn hình cảm ứng/nhỏ (`<= 960px`).
5. **Nâng cấp đồ họa 3D — Premium Engineering Visualization ([scene.js](../interactive-3d/js/scene.js), [fedoraModel.js](../interactive-3d/js/fedoraModel.js)):**
   - Bổ sung procedural studio environment map tạo một lần lúc khởi tạo qua `PMREMGenerator.fromScene(...)` (không tải thêm HDR ngoài), kết hợp ánh sáng 3 điểm và mặt đĩa sàn nhận bóng đổ.
   - Hệ vật liệu phân loại có chủ đích (`brushedMetal`, `anodizedAlloy`, `darkCeramic`, `mattePolymer`, `technicalPlastic`, `translucentGlass`, `emissiveTrace`).
   - Nâng cấp hình học cho toàn bộ 11 cụm (heatsink dạng `InstancedMesh` & chip UEFI trên `Hardware/UEFI`, `LatheGeometry` + vòng telemetry đôi cho `Linux Kernel`, 8 pod với `InstancedMesh` LED cho `systemd`, khay `.rpm` có thanh gài cho `DNF5/RPM`, cột commit + viền kính cho `OSTree/rpm-ostree`, khung vòm + `InstancedMesh` Policy Gate cho `SELinux`, cặp `GNOME/Mutter` & `KDE/KWin` tách biệt, đồ thị nút `PipeWire`, khoang lục giác + vòng `MCS` cho `Podman/Toolbx`, lồng kính+wireframe Bubblewrap + vòm `XDG Portal` cho `Flatpak`).
   - Phản hồi trực quan khi chọn: làm nổi bật cụm được chọn + các kết nối liên quan, giữ nguyên độ sáng các cụm láng giềng trực tiếp và làm dịu nhẹ các cụm không liên quan.

---

## 2. Kết quả Regression Testing (Firefox 160.0)

| Hạng mục kiểm tra | Kết quả thực tế |
| :--- | :--- |
| Logo Fedora chính thức tải thành công (`naturalWidth > 0`) | **Đạt** (`fedora_white-and-blue-f-white-text.svg`) |
| Không còn dòng phụ đề dưới tiêu đề & không còn `.hud-right` | **Đạt** (`hasSubtitle: false`, `hasOldRightPanel: false`) |
| Nút `Mở tài liệu cấu trúc` mở `architecture-guide.html` trong tab mới offline | **Đạt** (`opened_in_new_tab: true`, 12 chương, 2 SVG, chuyển Tổng quan/Chi tiết OK) |
| Performance HUD ẩn mặc định & bật/tắt không đổi kích thước canvas | **Đạt** (`1436×780` trước & sau toggle; phím `P` OK) |
| Sidebar tự ẩn/hiện khi hover, Pin/Unpin, phím `M` & `Escape` | **Đạt** (đã xác nhận ở các phiên kiểm thử tương tác độc lập: `open_on_hover: true`, `closed_on_leave: true`, `pin: true`, `M`/`Esc` OK; lưu ý ở phiên chạy gộp dài `open_on_hover` ghi nhận `false` do vị trí con trỏ khởi tạo khi chưa di chuyển vào từ ngoài) |
| Chọn đủ 11 thành phần, Highlight, Exploded View 0–100%, Presets, 3 Profiles | **Đạt** (`11/11` thành phần chọn được, `explode = 1` ở 100%, `Standard/Balanced/Performance` chạy trên 1 WebGL 2 context với `programs = 10` cố định) |
| Kiểm tra hiển thị tại `1440×900` và `1366×768` | **Đạt** (`1436×780` và `1362×648`, mô hình nằm gọn trung tâm không chạm header) |
| Lỗi JavaScript khi kiểm tra riêng một pointer ID chuẩn | **0 lỗi** (`errors: []` ở phiên kiểm thử đơn pointer; ở phiên chạy gộp ghi nhận 1 ngoại lệ `OrbitControls` do script tự động hóa tạo 2 pointer ID khác nhau liên tiếp) |

---

## 3. So sánh Hiệu năng Phase 3.5 vs Phase 3 (Firefox 160.0, Radeon Vega 3)

- **Độ phức tạp hình học sau nâng cấp:**
  - `Standard`: `239` draw calls / `54,556` triangles (Phase 3 là `189` / `36,464`).
  - `Balanced`: `136` draw calls / `29,536` triangles (Phase 3 là `108` / `19,824`).
  - `Performance`: `105` draw calls / `24,696` triangles (Phase 3 là `89` / `18,592`).
- **Kết quả đo ≥ 30 giây các kịch bản chính (phiên đo hồi quy, `hidden=False`):**
  - **Overview tĩnh `Balanced` (30.03s, 1,587 frames):** Avg `52.84` FPS · 1% Low `20.15` FPS · P95 `33.34 ms`.
  - **Overview tĩnh `Performance` (30.17s, 1,641 frames):** Avg `54.40` FPS · 1% Low `29.52` FPS · P95 `33.34 ms`.
  - **Orbit & Zoom `Standard` (30.88s, 1,680 frames):** Avg `54.40` FPS · 1% Low `29.48` FPS · P95 `33.34 ms`.
  - **Orbit & Zoom `Balanced` (30.02s, 1,725 frames):** Avg **`57.47`** FPS · 1% Low **`29.92`** FPS · P95 **`17.36 ms`**.
  - **Exploded View `Balanced` (30.34s, 1,688 frames):** Avg `55.64` FPS · 1% Low `29.64` FPS · P95 `33.22 ms`.
  - **Chuyển đổi 3 Profile liên tục (30.32s, 1,606 frames):** Avg `52.97` FPS · 1% Low `29.45` FPS · P95 `33.40 ms` · `programs = 10` không đổi.
- **Đo thêm `Standard` tĩnh (24.1s lấy mẫu ở phiên đo bổ sung trước khi máy idle):** Avg `48.47` FPS · 1% Low `19.76` FPS · P95 `33.58 ms` · `PSS` từ `464.4 → 279.3 MiB` (`SwapPSS`: `56.6 → 160.4 MiB`).
- **Bộ nhớ Firefox (`smaps_rollup` trên phiên đo hồi quy):** Theo các ảnh chụp mẫu rời rạc qua từng kịch bản 30 giây, `PSS` (bộ nhớ RAM vật lý phân bổ theo tỷ lệ chia sẻ tiến trình) dao động trong khoảng **`108.8–299.2 MiB`** và `SwapPss` (các trang nhớ đã chuyển ra swap) dao động trong khoảng **`158.2–288.6 MiB`**. Vì đây là các khoảng cực trị min/max độc lập của từng kịch bản (không ghép thành khoảng tổng cộng dồn khi thiếu từng cặp mẫu tương ứng), số liệu này chỉ phản ánh dấu chân bộ nhớ ở mức tham khảo: trong các phiên đo đã thực hiện, chưa quan sát thấy xu hướng tăng liên tục đủ để kết luận có rò rỉ bộ nhớ, đồng thời đây không phải phép kiểm thử memory leak dài hạn.

---

## 4. Ảnh chụp Trước & Sau Phase 3.5

- **Phase 3 (Trước Phase 3.5 — giữ nguyên không xóa):**
  - [01_overview_standard.png](./screenshots/01_overview_standard.png)
  - [02_exploded_overview.png](./screenshots/02_exploded_overview.png)
- **Phase 3.5 (Sau nâng cấp):**
  - [01_clean_overview_1440x900.png](./screenshots-p35/01_clean_overview_1440x900.png)
  - [02_sidebar_pinned_hud_selected_1440x900.png](./screenshots-p35/02_sidebar_pinned_hud_selected_1440x900.png)
  - [03_exploded_clean_1440x900.png](./screenshots-p35/03_exploded_clean_1440x900.png)
  - [04_overview_1366x768.png](./screenshots-p35/04_overview_1366x768.png)
  - [05_architecture_guide_overview.png](./screenshots-p35/05_architecture_guide_overview.png)
  - [06_architecture_guide_selinux_detailed.png](./screenshots-p35/06_architecture_guide_selinux_detailed.png)

---

## 5. Các giới hạn còn tồn tại

1. **Chi phí `Standard` với PMREM + Shadow trên Vega 3:** Khi thêm procedural environment map và chi tiết bevel/glass, khung hình `1% low` ở `Standard` tĩnh giảm xuống ~`19.8–20.0 FPS` (avg ~`48.5–52.8 FPS`), trong khi `Balanced` và `Performance` giữ avg **`52.8–57.5 FPS`** và 1% low ~`29.5–29.9 FPS` khi Orbit/Exploded. Khi thuyết trình trên laptop này, khuyến nghị dùng `Balanced` làm lựa chọn ưu tiên độ mượt, hoặc `Standard` khi cần bóng đổ đầy đủ.
2. **Tạm dừng render khi máy idle lâu:** Vì `main.js` lắng nghe `visibilitychange` (`document.hidden`), nếu màn hình laptop tự khóa hoặc tab bị ẩn, `requestAnimationFrame` tạm dừng để tiết kiệm tài nguyên.
3. **Thông báo nhãn hiệu logo Fedora:** Cần giữ nguyên [TRADEMARK-NOTICE.md](../interactive-3d/assets/brand/TRADEMARK-NOTICE.md) đi kèm trong repository vì logo chính thức thuộc nhãn hiệu Red Hat / Fedora Brand Guidelines.
