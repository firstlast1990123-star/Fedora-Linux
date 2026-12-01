const CHAPTER_DATA = [
  {
    id: 'hardware-uefi',
    num: '01',
    kicker: 'Chương 1 · Ngoài ranh giới Fedora',
    title: 'Hardware / UEFI',
    role: 'Nền tảng phần cứng vật lý (CPU, GPU, RAM, NVMe) và firmware UEFI/TPM nằm bên ngoài ranh giới phần mềm Fedora.',
    howItWorks:
      'Khi bật máy, firmware UEFI thực hiện kiểm tra phần cứng (POST), lưu giữ UEFI variables và tham gia hai cơ chế bảo mật tách biệt nếu được bật: Secure Boot (xác minh chữ ký số của thành phần khởi động) và Measured Boot (đo thành phần và cấu hình khởi động rồi mở rộng giá trị đo vào các thanh ghi TPM PCR của chip TPM 2.0). Sau đó UEFI nạp bootloader (như shim/GRUB2 hoặc boot manager systemd-boot thuộc hệ sinh thái systemd) để chuyển quyền điều khiển cho Linux Kernel; khi nhân chuẩn bị xong môi trường và chuyển sang tiến trình init, systemd PID 1 mới bắt đầu chạy ở user-space.',
    relations: [
      'Cung cấp phần cứng, bảng ACPI/UEFI và giao diện thiết bị cho Linux Kernel sau khi bootloader chuyển quyền điều khiển.',
      'Secure Boot xác minh chữ ký và Measured Boot mở rộng giá trị đo vào TPM PCR trong chuỗi firmware/bootloader (shim/GRUB2/systemd-boot); tách biệt hoàn toàn với việc khởi chạy hay điều hành dịch vụ của systemd PID 1.'
    ],
    example:
      'Trên laptop AMD Ryzen + Radeon Vega 3, firmware UEFI khởi tạo bộ nhớ và GPU trước khi bootloader nạp Linux Kernel để tải driver amdgpu.',
    presenterNote:
      'Khi đứng trước lớp, hãy chỉ vào tấm bo mạch xám có đường viền đứt nét ở đáy mô hình và phân biệt 4 bước khởi động: Hardware/UEFI → Bootloader (shim/GRUB2 hoặc systemd-boot) → Linux Kernel → systemd PID 1.',
    metaphorVsReality:
      'Ẩn dụ 3D dùng bo mạch đế titan tối có khung viền đứt nét; thực tế đây là phần cứng vật lý và firmware trên bo mạch chủ. Trong hệ thống thật, bootloader (kể cả systemd-boot — boot manager của hệ sinh thái systemd) là thành phần chuyển tiếp nạp Linux Kernel, khác với systemd PID 1 quản lý dịch vụ sau khi nhân khởi động.'
  },
  {
    id: 'linux-kernel',
    num: '02',
    kicker: 'Chương 2 · Kernel Space (Ring 0)',
    title: 'Linux Kernel',
    role: 'Nhân hệ điều hành quản lý CPU, bộ nhớ ảo, hệ thống tệp, đồ họa DRM/KMS, namespaces/cgroups và điểm móc LSM.',
    howItWorks:
      'Chạy ở đặc quyền cao nhất (Ring 0), tiếp nhận lời gọi hệ thống (syscalls) từ ứng dụng user-space, điều phối tiến trình, chia sẻ bộ nhớ đồ họa qua DRM/KMS, tạo vùng cô lập namespaces/cgroups cho container và thực thi hook bảo mật LSM.',
    relations: [
      'Nhận phần cứng từ Hardware / UEFI.',
      'Cung cấp syscall và cgroups cho systemd, Podman / Toolbx và Flatpak.',
      'Cung cấp DRM/KMS cho Wayland và ALSA/V4L2 cho PipeWire.',
      'Thực thi chính sách SELinux thông qua Linux Security Module (LSM) hooks.'
    ],
    example:
      'Fedora thường cập nhật nhân Linux mới sớm trong vòng đời bản phát hành để hỗ trợ phần cứng mới (như Wi-Fi, GPU tích hợp) nhanh hơn các bản LTS cũ.',
    presenterNote:
      'Hãy xoay mô hình quanh lõi trung tâm và giải thích: mọi dịch vụ phía trên muốn chạm vào CPU, RAM hay GPU đều phải đi qua nhân Linux.',
    metaphorVsReality:
      'Ẩn dụ 3D là khối lõi xoay đa vòng với 6 cổng bus tỏa ra; thực tế nhân Linux là không gian địa chỉ đặc quyền (Kernel Space), không phải một linh kiện hình cầu.'
  },
  {
    id: 'systemd',
    num: '03',
    kicker: 'Chương 3 · Khởi động & Dịch vụ User-space',
    title: 'systemd',
    role: 'Tiến trình PID 1 đầu tiên của user-space, quản lý khởi động hệ thống, dịch vụ, socket activation, cgroups v2 và log journald.',
    howItWorks:
      'Sau khi bootloader nạp Linux Kernel và nhân hoàn tất chuẩn bị môi trường (kể cả initramfs) rồi chuyển sang tiến trình init, systemd chạy với tư cách PID 1 ở user-space để khởi tạo song song các unit dịch vụ (.service, .socket, .target), quản lý phiên người dùng (systemd --user) và gom nhóm tài nguyên bằng cgroups v2. Cần phân biệt systemd PID 1 với systemd-boot (boot manager chạy ở giai đoạn UEFI trước khi Kernel khởi chạy).',
    relations: [
      'Nhận chuyển giao điều khiển từ Linux Kernel sau khi bootloader nạp nhân và initramfs hoàn tất giai đoạn đầu.',
      'Khởi chạy và giám sát PipeWire (qua systemd --user), các timer của DNF5/OSTree và dịch vụ nền.',
      'Chịu kiểm soát ngữ cảnh bảo mật bởi SELinux.'
    ],
    example:
      'Lệnh systemctl status pipewire hoặc journalctl -b dùng hằng ngày trên Fedora đều làm việc trực tiếp với systemd.',
    presenterNote:
      'Nhấn mạnh điểm dễ nhầm: systemd PID 1 chạy ở user-space sau Linux Kernel (khác với systemd-boot là boot manager giai đoạn UEFI), đóng vai trò quản lý dịch vụ và vòng đời hệ thống.',
    metaphorVsReality:
      'Ẩn dụ 3D là vòng điều phối trung tâm có 8 module unit; thực tế systemd điều phối vòng đời tiến trình chứ không chặn luồng pixel đồ họa đi qua nó.'
  },
  {
    id: 'dnf5-rpm',
    num: '04',
    kicker: 'Chương 4 · Mô hình triển khai Truyền thống',
    title: 'DNF5 / RPM',
    role: 'Trình quản lý gói thế hệ mới viết bằng C++ (libdnf5) và định dạng gói .rpm cho các biến thể Fedora truyền thống.',
    howItWorks:
      'DNF5 tải metadata kho gói, giải quyết cây phụ thuộc bằng libdnf5/libsolv với tốc độ nhanh và bộ nhớ gọn hơn DNF4, sau đó giải nén và cài đặt trực tiếp các gói .rpm vào cây thư mục khả ghi (/usr, /etc).',
    relations: [
      'Hoạt động trên các bản Fedora Workstation, Server và Spins truyền thống.',
      'Là mô hình triển khai ĐỘC LẬP, đối trọng với OSTree / rpm-ostree (không trộn lẫn hai cơ chế này làm một lớp).'
    ],
    example:
      'Khi bạn gõ sudo dnf install gcc trên Fedora Workstation, DNF5 tải và cài trực tiếp tệp nhị phân cùng thư viện vào /usr.',
    presenterNote:
      'Sử dụng góc máy "DNF5 vs OSTree" để chỉ rõ hai nhánh trái/phải: bên trái là cài gói truyền thống lên filesystem khả ghi.',
    metaphorVsReality:
      'Ẩn dụ 3D là khay module .rpm lắp ghép trực tiếp; thực tế DNF5 thay thế hoặc cập nhật các tệp trực tiếp trong hệ thống tệp Linux.'
  },
  {
    id: 'ostree-rpm-ostree',
    num: '05',
    kicker: 'Chương 5 · Mô hình triển khai Atomic',
    title: 'OSTree / rpm-ostree',
    role: 'Công nghệ quản lý ảnh hệ thống bất biến (immutable) và cập nhật nguyên tử (atomic rollback) cho các biến thể Fedora Atomic.',
    howItWorks:
      'Thay vì sửa trực tiếp từng gói rời rạc trên hệ thống đang chạy, OSTree quản lý toàn bộ cây tệp /usr như một commit kiểu Git. Bản cập nhật mới được chuẩn bị thành một deployment độc lập; chỉ khi khởi động lại hệ thống mới chuyển sang commit mới, và có thể quay lui (rollback) nguyên vẹn nếu lỗi.',
    relations: [
      'Dùng cho Fedora Silverblue, Kinoite, CoreOS và IoT.',
      'Kết hợp chặt với Flatpak (ứng dụng GUI) và Podman / Toolbx (môi trường dev) để giữ phần nền hệ điều hành sạch và bất biến.'
    ],
    example:
      'Nếu bản nâng cấp hệ thống trên Fedora Silverblue gặp trục trặc, người dùng chọn lại deployment trước ngay trong menu khởi động và máy hoạt động bình thường trở lại.',
    presenterNote:
      'Nhấn mạnh với lớp: đây không phải "một bản sao lưu của DNF5", mà là triết lý triển khai hệ điều hành khác hẳn dành cho các biến thể Atomic.',
    metaphorVsReality:
      'Ẩn dụ 3D là trục cột commit với 3 lát cắt deployment xếp tầng; thực tế đây là cơ chế liên kết cứng (hardlink) các cây thư mục bất biến trong /ostree.'
  },
  {
    id: 'selinux',
    num: '06',
    kicker: 'Chương 6 · Bảo mật xuyên tầng qua LSM',
    title: 'SELinux',
    role: 'Cơ chế Mandatory Access Control (MAC) bật ở chế độ Enforcing mặc định, thực thi xuyên tầng thông qua Linux Security Module (LSM).',
    howItWorks:
      'Mọi tiến trình, tệp tin, cổng mạng và container đều gắn nhãn ngữ cảnh bảo mật (ví dụ system_u:object_r:httpd_t:s0). Khi một tiến trình muốn đọc tệp hoặc mở socket, nhân Linux gọi LSM hook để SELinux đối chiếu chính sách (Type Enforcement); nếu sai quyền sẽ chặn ngay dù tiến trình đang chạy dưới quyền root.',
    relations: [
      'Gắn trực tiếp vào Linux Kernel thông qua các điểm móc LSM.',
      'Kiểm soát đồng bộ từ systemd, tệp DNF5/OSTree đến container Podman / Toolbx (bằng container labeling & MCS).'
    ],
    example:
      'Nếu một dịch vụ web bị khai thác lỗ hổng và cố đọc /etc/shadow hay tệp trong /home, SELinux chặn ngay vì nhãn httpd_t không được phép truy cập shadow_t.',
    presenterNote:
      'Chuyển sang góc nhìn "Kernel & LSM" để người xem thấy 4 khung vòm xanh lục bao xuyên qua nhiều tầng — thể hiện SELinux không đứng riêng một tầng mà xuyên suốt từ nhân lên tới container.',
    metaphorVsReality:
      'Ẩn dụ 3D dùng khung vòm và các nút Policy Gate bán trong suốt; thực tế SELinux thực thi bằng các kiểm tra chính sách trong Kernel Space qua LSM.'
  },
  {
    id: 'wayland',
    num: '07',
    kicker: 'Chương 7 · Giao thức hiển thị',
    title: 'Wayland',
    role: 'Giao thức hiển thị (display protocol) chuẩn hóa giao tiếp trực tiếp giữa ứng dụng client và Wayland compositor — thành phần đảm nhiệm vai trò display server.',
    howItWorks:
      'Ứng dụng client tự vẽ nội dung vào bộ nhớ đệm đồ họa (có thể dùng shared memory hoặc DMA-BUF tùy backend đồ họa) rồi gửi tham chiếu buffer tới Wayland compositor thông qua các giao diện của Wayland (gắn với wl_surface). Wayland compositor (như Mutter hoặc KWin) đóng vai trò display server, quản lý cửa sổ, tổng hợp các buffer để xuất hình, đồng thời phân tách keyboard focus và pointer focus: compositor chỉ chuyển keyboard events tới surface đang có keyboard focus và chỉ chuyển pointer events tới surface đang có pointer focus, giúp cách ly luồng input giữa các client.',
    relations: [
      'Hoạt động trên nền lớp đồ họa DRM/KMS của Linux Kernel thông qua compositor.',
      'Được hiện thực bởi các Wayland compositor như GNOME (Mutter) và KDE (KWin).',
      'Kết hợp cùng XDG Desktop Portals và PipeWire khi ứng dụng desktop hoặc Flatpak cần chia sẻ màn hình có kiểm soát.'
    ],
    example:
      'Khi bạn cuộn mượt trên Firefox hay kéo cửa sổ, trình duyệt render khung hình rồi gửi buffer qua giao thức Wayland để Mutter hoặc KWin tổng hợp và đồng bộ xuất ra màn hình.',
    presenterNote:
      'Hãy nhấn mạnh: Wayland là GIAO THỨC (display protocol), không phải display server; chính Wayland compositor (Mutter / KWin) mới là display server vừa quản lý cửa sổ, vừa tổng hợp buffer và cô lập sự kiện đầu vào giữa các ứng dụng.',
    metaphorVsReality:
      'Ẩn dụ 3D là hệ thống ống dẫn buffer và vòng ghép IPC; thực tế Wayland là tập đặc tả thông điệp nhị phân qua Unix domain socket để client trao đổi với compositor kèm các cơ chế chia sẻ buffer (shared memory hoặc DMA-BUF).'
  },
  {
    id: 'gnome-kde',
    num: '08',
    kicker: 'Chương 8 · Desktop Environments & Compositors',
    title: 'GNOME (Mutter) / KDE (KWin)',
    role: 'Hai môi trường desktop chủ lực trên Fedora cùng Wayland compositor tương ứng: Mutter cho GNOME và KWin cho KDE Plasma.',
    howItWorks:
      'Compositor (Mutter hoặc KWin) đóng vai trò vừa là trình quản lý cửa sổ, vừa là bộ tổng hợp khung hình cuối cùng đẩy ra DRM/KMS của nhân Linux để hiển thị lên màn hình, đồng thời xử lý phím tắt, cử chỉ touchpad và cấp quyền chia sẻ màn hình.',
    relations: [
      'Nhận luồng bề mặt cửa sổ từ giao thức Wayland.',
      'Phối hợp với PipeWire và XDG Desktop Portals để chia sẻ màn hình hoặc ghi hình an toàn.'
    ],
    example:
      'Fedora Workstation sử dụng GNOME với Mutter, trong khi Fedora KDE Plasma Desktop sử dụng KDE với KWin — cả hai đều dùng Wayland mặc định.',
    presenterNote:
      'Chỉ vào cặp mô-đun trái/phải trong cụm Desktop để giải thích: đây là hai lựa chọn môi trường làm việc khác nhau của hệ sinh thái Fedora, người dùng thực tế chạy một trong hai phiên này.',
    metaphorVsReality:
      'Ẩn dụ 3D đặt GNOME/Mutter và KDE/KWin cạnh nhau để so sánh trực quan; trên một máy thực tế chỉ chạy một compositor cho phiên đồ họa hiện tại.'
  },
  {
    id: 'pipewire',
    num: '09',
    kicker: 'Chương 9 · Xử lý & Định tuyến Media',
    title: 'PipeWire',
    role: 'Hệ thống xử lý và định tuyến đồ thị âm thanh, video độ trễ thấp, thống nhất vai trò của PulseAudio và JACK trên Fedora.',
    howItWorks:
      'PipeWire quản lý một đồ thị các nút (media graph) giữa thiết bị phần cứng (ALSA audio, camera V4L2), ứng dụng nghe nhạc/hội họp và luồng chia sẻ màn hình. Hỗ trợ API tương thích sẵn cho ứng dụng PulseAudio, ALSA và JACK mà không cần cấu hình phức tạp.',
    relations: [
      'Nhận thiết bị từ Linux Kernel (ALSA / V4L2) và chạy dưới dạng dịch vụ user-space của systemd.',
      'Tách biệt với Wayland, nhưng cung cấp luồng video an toàn khi GNOME/KDE chia sẻ màn hình cho trình duyệt hoặc ứng dụng Flatpak.'
    ],
    example:
      'Khi bạn gọi video trên trình duyệt và chia sẻ cửa sổ màn hình trong phiên Wayland, luồng hình ảnh đó đi qua PipeWire sau khi được XDG Portal xác nhận.',
    presenterNote:
      'Chỉ ra cụm nút cam phía sau: Fedora là một trong những bản phân phối đầu tiên đưa PipeWire làm mặc định, giải quyết dứt điểm bài toán âm thanh và chia sẻ màn hình trên Wayland.',
    metaphorVsReality:
      'Ẩn dụ 3D là bộ định tuyến 8 cạnh với 4 đầu cuối nối bằng đường cong; thực tế PipeWire là daemon media định tuyến buffer thời gian thực.'
  },
  {
    id: 'podman-toolbx',
    num: '10',
    kicker: 'Chương 10 · Hệ sinh thái Container',
    title: 'Podman / Toolbx',
    role: 'Nền tảng container OCI kiến trúc daemonless (Podman) hỗ trợ cả chế độ rootless lẫn rootful, cùng môi trường phát triển Toolbx; có thể áp dụng SELinux container labeling và MCS.',
    howItWorks:
      'Với kiến trúc daemonless, Podman khởi chạy từng container như tiến trình trực tiếp thay vì qua một daemon trung tâm thường trực. Podman hỗ trợ cả hai chế độ: rootful (chạy với quyền root trên host khi cần quyền hệ thống) và rootless (chạy không cần quyền root trên host, dùng user namespaces cùng Linux namespaces và cgroups khi môi trường hỗ trợ). Khi hệ thống bật SELinux với chính sách container phù hợp, container labeling kết hợp Multi-Category Security (MCS) giúp tách phạm vi truy cập giữa các container; mức độ bảo vệ phụ thuộc chế độ và cấu hình thực tế chứ không giống nhau tự động ở mọi container. Toolbx dùng Podman tạo shell dev khả ghi cài đặt bằng DNF trên Fedora Atomic.',
    relations: [
      'Dựa vào Linux namespaces/cgroups (thêm user namespaces khi chạy rootless) và hỗ trợ chính sách SELinux container labeling + MCS tùy cấu hình.',
      'Bổ sung môi trường lập trình khả ghi trên hệ thống bất biến OSTree / rpm-ostree.'
    ],
    example:
      'Lập trình viên dùng Fedora Silverblue giữ hệ thống nền sạch sẽ, mở một container Toolbx để cài bộ biên dịch C/Python bằng DNF mà không ảnh hưởng host.',
    presenterNote:
      'Nhấn mạnh 3 điểm kỹ thuật chính xác: (1) Podman là daemonless (không có tháp daemon trung tâm), (2) Hỗ trợ cả chế độ rootless (không cần quyền root trên host) và rootful chứ rootless không phải bắt buộc cho mọi container, (3) Khi áp dụng SELinux cho container thì dùng container labeling + MCS, không gọi chung là sVirt.',
    metaphorVsReality:
      'Ẩn dụ 3D dùng 3 khoang lục giác gắn vòng xanh MCS trên đế phẳng; thực tế container là các tiến trình Linux có mức cô lập tùy theo chế độ rootless/rootful và cấu hình namespaces, cgroups, SELinux MCS.'
  },
  {
    id: 'flatpak',
    num: '11',
    kicker: 'Chương 11 · Ứng dụng Desktop Sandbox',
    title: 'Flatpak',
    role: 'Hệ thống phân phối và chạy ứng dụng desktop tách biệt với thư viện nền hệ thống, dùng sandbox Bubblewrap và XDG Desktop Portals cho các tính năng được hỗ trợ.',
    howItWorks:
      'Ứng dụng Flatpak đóng gói kèm runtime chuẩn (dựa trên OSTree) và chạy trong môi trường sandbox do Bubblewrap thiết lập. Đối với các tính năng desktop được hỗ trợ (như hộp thoại chọn tệp, mở liên kết hay chia sẻ màn hình qua PipeWire), XDG Desktop Portals cung cấp giao diện trung gian có kiểm soát để người dùng cấp quyền. Tuy nhiên, không phải mọi truy cập filesystem hay tài nguyên của ứng dụng Flatpak đều bắt buộc đi qua Portal — giới hạn cô lập thực tế phụ thuộc vào sandbox permissions khai báo trong ứng dụng và cấu hình quyền tương ứng.',
    relations: [
      'Tách biệt nhiệm vụ với Podman/Toolbx (chuyên cho dịch vụ/CLI/dev) vì Flatpak chuyên phân phối và chạy ứng dụng desktop GUI.',
      'Phối hợp với Wayland, GNOME/KDE và PipeWire dựa trên sandbox permissions đã cấp và XDG Desktop Portals cho các giao diện được hỗ trợ.'
    ],
    example:
      'Cài đặt ứng dụng đồ họa hoặc trình phát media từ Flathub/Fedora Flatpaks trên Workstation hoặc Silverblue mà không lo xung đột phiên bản thư viện hệ thống.',
    presenterNote:
      'Kết thúc bài thuyết trình bằng tầng Flatpak trên cùng: cho thấy cách Fedora tách biệt hệ nền ổn định với ứng dụng desktop; giải thích rõ Bubblewrap tạo sandbox và XDG Desktop Portals làm trung gian cho tính năng được hỗ trợ, còn phạm vi truy cập cụ thể phụ thuộc vào cấu hình sandbox permissions.',
    metaphorVsReality:
      'Ẩn dụ 3D là lõi ứng dụng nằm trong lồng kính Bubblewrap kèm cổng vòm Portal để minh họa hai lớp phối hợp; thực tế Bubblewrap thiết lập user namespaces/bind-mount theo sandbox permissions được cấp, còn XDG Desktop Portals trung gian cho các tác vụ desktop được hỗ trợ.'
  }
];

const tocList = document.getElementById('toc-list');
const container = document.getElementById('chapters-container');

function renderChapters() {
  CHAPTER_DATA.forEach((ch, idx) => {
    // TOC item
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${ch.id}`;
    a.className = 'toc-link';
    a.dataset.target = ch.id;
    a.innerHTML = `<span class="toc-num">${ch.num}</span><span>${ch.title}</span>`;
    li.appendChild(a);
    tocList.appendChild(li);

    // Chapter article
    const prev = idx > 0 ? CHAPTER_DATA[idx - 1] : null;
    const next = idx < CHAPTER_DATA.length - 1 ? CHAPTER_DATA[idx + 1] : null;

    const article = document.createElement('article');
    article.className = 'chapter-card';
    article.id = ch.id;

    const relItems = ch.relations.map((r) => `<li>${r}</li>`).join('');

    article.innerHTML = `
      <span class="chapter-kicker">${ch.kicker}</span>
      <h2>${ch.title}</h2>
      <p class="chapter-lead">${ch.role}</p>

      <div class="editorial-grid">
        <div class="detail-block">
          <h3>Vai trò kỹ thuật</h3>
          <p>${ch.role}</p>
        </div>
        <div class="detail-block">
          <h3>Mối quan hệ với thành phần khác</h3>
          <ul>${relItems}</ul>
        </div>
        <div class="detail-block detailed-only">
          <h3>Cách hoạt động (dễ hiểu)</h3>
          <p>${ch.howItWorks}</p>
        </div>
        <div class="detail-block detailed-only">
          <h3>Ví dụ &amp; tình huống thực tế</h3>
          <p>${ch.example}</p>
        </div>
      </div>

      <div class="metaphor-box detailed-only">
        <strong>Phân biệt Kiến trúc thực tế &amp; Ẩn dụ 3D</strong>
        <p>${ch.metaphorVsReality}</p>
      </div>

      <div class="presenter-note">
        <strong>Ghi chú thuyết trình (Tiếng Việt)</strong>
        <p>${ch.presenterNote}</p>
      </div>

      <nav class="chapter-nav" aria-label="Điều hướng chương ${ch.title}">
        <a href="#${prev ? prev.id : 'intro'}" class="nav-btn">← ${prev ? prev.title : 'Tổng quan kiến trúc'}</a>
        <a href="#${next ? next.id : 'intro'}" class="nav-btn">${next ? next.title + ' →' : 'Về đầu tài liệu ↑'}</a>
      </nav>
    `;
    container.appendChild(article);
  });
}

renderChapters();

// Overview / Detailed view toggle
const modeButtons = document.querySelectorAll('[data-view-mode]');
modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.viewMode;
    document.body.dataset.viewMode = mode;
    modeButtons.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

// Highlight active TOC link on scroll
const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
const sections = Array.from(document.querySelectorAll('.chapter-card'));

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        tocLinks.forEach((l) => l.classList.toggle('active', l.dataset.target === id));
      }
    }
  },
  { rootMargin: '-20% 0px -65% 0px', threshold: 0.05 }
);

sections.forEach((s) => observer.observe(s));
