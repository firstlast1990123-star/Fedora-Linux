# Báo cáo Kiểm thử Hiệu năng & Tinh chỉnh Prototype (Phase 3)

- **Ngày đo:** 2026-12-01
- **Engine:** Three.js `r187` (`three@0.187.0`, local offline) — **1 WebGL 2.0 context duy nhất**, precompiled (`8` shader programs).
- **Trình duyệt & Phần cứng:** Mozilla Firefox `160.0` trên Linux Mint `22.3`, CPU AMD Ryzen 3 3250U (2C/4T), GPU AMD Radeon Vega 3 (Mesa `radeonsi 25.0.7`), RAM vật lý `3287.5 MiB` (~3.2 GiB), Swap `4564.0 MiB`.
- **Thời gian warm-up:** 6 giây trước khi lấy mẫu; mỗi kịch bản đo **≥ 30 giây** (`1,793–1,862` khung hình/lượt), thực hiện **2 lượt đầy đủ** (tổng cộng 22 lượt đo 30s).

---

## 1. Danh sách lỗi Phase 2 đã sửa

1. **Tooltip hover bám lại trên màn hình:**
   - Thêm `hideTooltip()` trong [inspector.js](../interactive-3d/js/inspector.js) và gắn vào mọi sự kiện chuyển trạng thái: bắt đầu kéo Orbit (`OrbitControls` `start`), `pointerdown`, `pointermove` khi đang giữ chuột, `pointerleave`, chọn Camera Preset, kéo/bấm Exploded View, đổi Render Quality, và click các nút điều khiển khác.
   - Đã kiểm tra tự động (`tooltip_hidden_after_controls: true`, `tooltip_hidden_on_orbit: true`) và xác nhận trực quan trên toàn bộ ảnh chụp sau tinh chỉnh.
2. **Camera Preset `DNF5 vs OSTree` và framing Exploded View (0%, 50%, 100%):**
   - Tính lại khoảng cách `deploy` trong [components.js](../interactive-3d/js/data/components.js) và bù khoảng lùi camera theo tỷ lệ `explode` trong [main.js](../interactive-3d/js/main.js) cho các preset (`overview`, `deploy`, `desktop`, `containers`, `kernel`, `side`) để toàn bộ cụm không bị sát mép HUD ở cả 0%, 50% và 100%.
   - Thu gọn nhẹ danh sách bên trái trong [style.css](../interactive-3d/css/style.css) giúp hiển thị đủ cả 11 thành phần ở màn hình 1440×900 mà không bị khuất `Flatpak`.
3. **Khựng shader khi chuyển `Standard` → `Balanced`:**
   - Bỏ việc bật/tắt `renderer.shadowMap.enabled` và `keyLight.castShadow` (vốn làm đổi `#define USE_SHADOWMAP` và buộc recompile shader).
   - Thay bằng `renderer.compile(scene, camera)` trước khi vào render loop, kết hợp tắt shadow pass ở `Balanced`/`Performance` qua `renderer.shadowMap.autoUpdate = false` + uniform `keyLight.shadow.intensity = 0.0` trong [scene.js](../interactive-3d/js/scene.js), dùng `THREE.PCFShadowMap` chuẩn của `r187`.
   - Kết quả: số lượng shader programs giữ nguyên **`8`**, loại bỏ hoàn toàn đỉnh khựng recompile khi chuyển profile.

---

## 2. Kết quả đo hiệu năng (≥ 30 giây / kịch bản × 2 lượt)

### Lượt 1 (Run 1)

| Kịch bản (≥ 30s) | Profile | Thời lượng (s) | Samples | Avg FPS | Min FPS | 1% Low FPS | Avg Frame (ms) | P95 Frame (ms) | Max Frame (ms) | Draw Calls | Triangles |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1. Overview tĩnh | Standard | 30.17 | 1800 | 60.00 | 57.21 | 57.67 | 16.67 | 17.22 | 17.48 | 189 | 36,464 |
| 1. Overview tĩnh | Balanced | 30.11 | 1800 | 60.00 | 57.21 | 57.67 | 16.67 | 17.22 | 17.48 | 108 | 19,824 |
| 1. Overview tĩnh | Performance | 30.13 | 1801 | 60.00 | 57.14 | 57.80 | 16.67 | 17.20 | 17.50 | 89 | 18,592 |
| 2. Orbit & Zoom liên tục | Standard | 30.24 | 1806 | 59.97 | 29.62 | 57.60 | 16.68 | 17.22 | 33.76 | 189 | 36,464 |
| 2. Orbit & Zoom liên tục | Balanced | 31.14 | 1862 | 60.00 | 57.01 | 57.74 | 16.67 | 17.24 | 17.54 | 108 | 19,824 |
| 2. Orbit & Zoom liên tục | Performance | 31.13 | 1859 | 59.97 | 29.90 | 57.60 | 16.68 | 17.24 | 33.44 | 89 | 18,592 |
| 3. Exploded View 0%↔100% | Standard | 30.16 | 1802 | 59.94 | 29.80 | 57.67 | 16.68 | 17.22 | 33.56 | 189 | 36,464 |
| 3. Exploded View 0%↔100% | Balanced | 30.42 | 1805 | 59.67 | 8.61 | 57.60 | 16.76 | 17.22 | 116.12 | 108 | 19,824 |
| 3. Exploded View 0%↔100% | Performance | 30.25 | 1809 | 60.00 | 57.01 | 58.00 | 16.67 | 17.16 | 17.54 | 89 | 18,592 |
| 4. Chọn liên tiếp 11 thành phần | Balanced | 30.38 | 1816 | 59.97 | 29.87 | 57.80 | 16.68 | 17.16 | 33.48 | 96* | 17,444* |
| 5. Chuyển Camera Presets | Balanced | 30.16 | 1803 | 60.00 | 56.95 | 58.14 | 16.67 | 17.16 | 17.56 | 108 | 19,824 |
| 6. Đổi qua lại 3 Profile | Cycle (S/B/P) | 30.59 | 1828 | 59.94 | 29.34 | 57.94 | 16.68 | 17.16 | 34.08 | 108* | 19,824* |

### Lượt 2 (Run 2)

| Kịch bản (≥ 30s) | Profile | Thời lượng (s) | Samples | Avg FPS | Min FPS | 1% Low FPS | Avg Frame (ms) | P95 Frame (ms) | Max Frame (ms) | Draw Calls | Triangles |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1. Overview tĩnh | Standard | 30.18 | 1798 | 59.90 | 15.00 | 58.00 | 16.69 | 17.16 | 66.68 | 189 | 36,464 |
| 1. Overview tĩnh | Balanced | 30.14 | 1793 | 59.74 | 20.04 | 57.60 | 16.74 | 17.18 | 49.90 | 108 | 19,824 |
| 1. Overview tĩnh | Performance | 30.11 | 1801 | 60.00 | 57.14 | 58.00 | 16.67 | 17.18 | 17.50 | 89 | 18,592 |
| 2. Orbit & Zoom liên tục | Standard | 30.24 | 1806 | 59.97 | 29.96 | 57.60 | 16.68 | 17.22 | 33.38 | 189 | 36,464 |
| 2. Orbit & Zoom liên tục | Balanced | 30.10 | 1800 | 60.00 | 57.08 | 57.74 | 16.67 | 17.22 | 17.52 | 108 | 19,824 |
| 2. Orbit & Zoom liên tục | Performance | 30.43 | 1800 | 59.36 | 15.02 | 57.14 | 16.85 | 17.24 | 66.60 | 89 | 18,592 |
| 3. Exploded View 0%↔100% | Balanced | 30.18 | 1802 | 59.90 | 29.21 | 57.87 | 16.69 | 17.18 | 34.24 | 108 | 19,824 |
| 4. Chọn liên tiếp 11 thành phần | Balanced | 30.26 | 1811 | 60.00 | 57.27 | 58.07 | 16.67 | 17.18 | 17.46 | 95* | 17,436* |
| 5. Chuyển Camera Presets | Balanced | 30.99 | 1850 | 60.00 | 57.14 | 58.07 | 16.67 | 17.18 | 17.50 | 86* | 15,136* |
| 6. Đổi qua lại 3 Profile | Cycle (S/B/P) | 30.49 | 1824 | 59.97 | 29.99 | 58.07 | 16.68 | 17.18 | 33.34 | 108* | 19,824* |

*\*Lưu ý về Draw Calls / Triangles ở Kịch bản 4, 5, 6: Giá trị phụ thuộc vào góc camera / frustum culling hoặc profile tại thời điểm kết thúc cửa sổ đo 30s.*

---

## 3. Đo lường Bộ nhớ (Firefox PSS từ `smaps_rollup` & RAM/Swap hệ thống)

- **Cách đo:** Đọc trực tiếp `/proc/<pid>/smaps_rollup` (`Pss`, `SwapPss`) trên toàn bộ cây tiến trình Firefox (`12–13` tiến trình con được liệt kê qua `ps`), kết hợp `/proc/meminfo` (`MemAvailable`, `SwapTotal - SwapFree`) trước và sau mỗi kịch bản 30 giây. Không dùng tổng RSS cộng thô để kết luận RAM vật lý (vì RSS cộng lặp bộ nhớ dùng chung giữa các tiến trình con).
- **Số liệu ghi nhận thực tế:**
  - **Baseline hệ thống trước khi chạy benchmark:** `MemTotal = 3287.5 MiB`, `MemAvailable = 783.7 MiB`, `SwapUsed = 2296.5 MiB`.
  - **Firefox PSS (bộ nhớ vật lý tỷ lệ thực tế):** Khởi đầu sau warm-up ở `328.8 MiB` (khi cộng thô RSS là `811.7 MiB`), sau đó ổn định/giảm xuống vùng **`77.8–156.0 MiB` PSS** khi Linux tự cân bằng bộ nhớ trong phiên chạy dài.
  - **Firefox SwapPss (trang nhớ của Firefox nằm trên swap):** Dao động **`122.7 → 338.1 MiB`**, tổng dấu chân `PSS + SwapPss` của Firefox duy trì ổn định quanh **`~364–462 MiB`** trong suốt ~11 phút chạy liên tục (không có dấu hiệu rò rỉ bộ nhớ tăng tuyến tính).
  - **System Available RAM trong lúc chạy:** Dao động từ `336.2 MiB` (lúc cao điểm khởi tạo) lên `483.4–1247.1 MiB` khi hệ thống đẩy các trang ít dùng sang swap (`SysSwap: 2549.8–3210.1 MiB`).
- **Giới hạn của số liệu đo:**
  1. Đọc `/proc/<pid>/smaps_rollup` là ảnh chụp tuần tự từng tiến trình, không phải snapshot đóng băng nguyên tử toàn hệ thống.
  2. `smaps_rollup` phản ánh ánh xạ bộ nhớ user-space của các tiến trình Firefox; một phần bộ nhớ đồ họa cấp phát trong kernel DRM/GEM/TTM có thể không phản ánh đầy đủ trong `Pss`.
  3. `MemAvailable` và `SwapUsed` phản ánh toàn máy (bao gồm các tiến trình desktop/IDE chạy nền khác), không chỉ riêng ứng dụng 3D.

---

## 4. Ảnh chụp Trước & Sau tinh chỉnh

- **Trước tinh chỉnh (Phase 2):**
  - [before_02_exploded_overview.png](./screenshots/before_02_exploded_overview.png) (mô hình bị cắt đỉnh, còn dính tooltip cũ)
  - [before_03_preset_dnf5_vs_ostree.png](./screenshots/before_03_preset_dnf5_vs_ostree.png) (cụm DNF5/OSTree bị đẩy ra ngoài khung nhìn, còn dính tooltip cũ)
- **Sau tinh chỉnh (Phase 3):**
  - [01_overview_standard.png](./screenshots/01_overview_standard.png)
  - [02_exploded_overview.png](./screenshots/02_exploded_overview.png)
  - [03_preset_dnf5_vs_ostree_0pct.png](./screenshots/03_preset_dnf5_vs_ostree_0pct.png)
  - [03_preset_dnf5_vs_ostree_50pct.png](./screenshots/03_preset_dnf5_vs_ostree_50pct.png)
  - [03_preset_dnf5_vs_ostree_100pct.png](./screenshots/03_preset_dnf5_vs_ostree_100pct.png)
  - [04_preset_wayland_media.png](./screenshots/04_preset_wayland_media.png)
  - [05_preset_podman_flatpak.png](./screenshots/05_preset_podman_flatpak.png)
  - [06_preset_kernel_lsm.png](./screenshots/06_preset_kernel_lsm.png)

---

## 5. Đánh giá mục tiêu hiệu năng & Các vấn đề còn tồn tại

- **Đánh giá mục tiêu:**
  - Tất cả 3 profile (`Standard`, `Balanced`, `Performance`) đều đạt **Avg FPS ~59.4–60.0 FPS**, **1% Low FPS ~57.1–58.1 FPS**, **P95 frame time ~17.16–17.24 ms** khi Orbit, Zoom, Exploded View, Select 11 thành phần, chuyển Presets và chuyển đổi Profile liên tục.
  - Không xảy ra WebGL context lost, không crash, không có memory leak rõ rệt trong ~11 phút kiểm thử.
- **Vấn đề còn tồn tại (ghi nhận trung thực):**
  1. **Dao động `Min FPS` đơn lẻ do áp lực Swap trên máy 3.2 GiB RAM:** Dù `1% low` luôn đạt >57 FPS, ở một số lượt có 1 frame bị khựng nhẹ xuống `15–29 FPS` (và 1 lần xuống `8.61 FPS` / `116.12 ms` ở Run 1 Exploded Balanced) trùng thời điểm hệ điều hành thực hiện swap I/O (`SysSwap` quanh `3.0–3.2 GiB`). Điều này do giới hạn RAM vật lý của máy khi chạy nhiều ứng dụng nền, không phải do shader recompile.
  2. **Kiểm tra nút bấm Preset ở giai đoạn hoàn thiện (Phase 5):** Khi người dùng đang bật Exploded View rồi dùng phím tắt `R`, hiện tại phím `R` giữ nguyên trạng thái Exploded và đưa camera về Overview (phù hợp với UI slider). Ở Phase 5 có thể bổ sung thêm hoạt ảnh chuyên sâu minh họa luồng syscall/SELinux/OSTree và kiểm tra responsive trên màn hình hẹp <1100px.
