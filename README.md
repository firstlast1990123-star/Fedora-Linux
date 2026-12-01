# Fedora Group 7 — Project Workspace

Dự án gồm **hai sản phẩm độc lập** về Fedora Linux:

1. **Product A — Canva Presentation (`canva-presentation/`):** Bộ slide 27 trang trên Canva Education (triển khai ở Giai đoạn 4).
2. **Product B — Interactive 3D Experience (`interactive-3d/`):** Ứng dụng web tĩnh Three.js độc lập mô phỏng kiến trúc Fedora Linux kèm tài liệu kiến trúc `interactive-3d/architecture-guide.html` (đang ở **Phase 3.5 — UI/UX & Visual Refinement**).

---

## Phiên bản thư viện đã cố định (Pinned Dependencies)

- **Three.js:** `r187` (`three@0.187.0`, giấy phép MIT — lưu tại `interactive-3d/vendor/three/LICENSE`)
- **Tarball SHA-1:** `face29ee2de9bcc31a1b573a76f224e35e0b2894`
- **Các tệp đóng gói cục bộ:**
  - `interactive-3d/vendor/three/three.module.js`
  - `interactive-3d/vendor/three/three.core.js`
  - `interactive-3d/vendor/three/OrbitControls.js`
  - `interactive-3d/vendor/three/LICENSE`

- **Tài sản thương hiệu Fedora chính thức (đóng gói cục bộ):**
  - `interactive-3d/assets/brand/fedora_white-and-blue-f-white-text.svg`
  - `interactive-3d/assets/brand/TRADEMARK-NOTICE.md` (thông báo bản quyền nhãn hiệu Red Hat / Fedora Brand Guidelines)

Không phụ thuộc CDN ngoài khi chạy hay trình chiếu.

---

## Hướng dẫn chạy Prototype 3D hoàn toàn Offline

Yêu cầu: Python 3 (đã có sẵn trên Linux Mint) và trình duyệt hỗ trợ WebGL 2 (Firefox 160.0 đã kiểm tra).

```bash
cd interactive-3d
python3 -m http.server 8080 --bind 127.0.0.1
```

Sau đó mở trình duyệt tại:

```text
http://127.0.0.1:8080
```

> Lưu ý: Không mở trực tiếp `index.html` bằng giao thức `file://` vì trình duyệt chặn nạp ES Modules (`importmap` / `type="module"`) do chính sách CORS của `file://`.

---

## Tài liệu dự án

- [docs/presentation-outline.md](docs/presentation-outline.md) — Storyboard 27 slide cho Product A.
- [docs/architecture-3d-spec.md](docs/architecture-3d-spec.md) — Đặc tả 11 thành phần kiến trúc 3D và tiêu chí chất lượng render.
- [docs/phase3-benchmark-report.md](docs/phase3-benchmark-report.md) — Báo cáo kiểm thử hiệu năng ≥ 30 giây trên Firefox và tinh chỉnh Phase 3.
- [docs/phase35-refinement-report.md](docs/phase35-refinement-report.md) — Báo cáo nâng cấp UI/UX, đồ họa 3D, `architecture-guide.html` và kiểm thử hồi quy Phase 3.5.
- [interactive-3d/architecture-guide.html](interactive-3d/architecture-guide.html) — Tài liệu hướng dẫn kiến trúc 11 thành phần (Technical Editorial, offline).
