# Hướng dẫn cài đặt Sổ Biết Mình 2.3

Bộ file gồm:

- `index.html` – trang chính
- `assets/` – giao diện, nội dung và chức năng
- `assets/nha-van.js` – tiểu sử 49 nhà văn; `assets/anh/` – ảnh chân dung thật lấy từ Wikimedia Commons (nguồn và giấy phép ghi trong từng hồ sơ nhà văn)
- `assets/bau-troi.js` – Bầu trời ước mơ vẽ tay chuyển động và hai đoạn phim (sao bay khỏi Hệ Mặt Trời khi thành công, sao rơi và phát nổ khi quá hạn)
- `assets/kinh-long.js` – hiệu ứng kính lỏng phiên bản 3, chỉ dùng phép biến đổi nên mượt trên điện thoại yếu (giọt kính trượt trên các thanh chọn, thanh mục nổi dưới đáy trên điện thoại)
- `assets/nen-ve.js` – bộ vẽ cảnh nền bằng thuật toán (tranh Đêm đầy sao, cây hoa đào, hoa phượng, lá phong, cây thông và hộp quà)
- `assets/nen.js` – nền trang theo chủ đề: Mặc định, Hoa (mỗi mục một loài hoa), Nét cọ Van Gogh, Xuân, Hạ, Thu, Đông; người dùng chọn trong **Cài đặt → Ngôn ngữ và giao diện → Nền trang**
- `assets/firebase-config.js` – **nơi dán cấu hình Firebase**
- `firebase/firestore.rules` – quy tắc bảo mật, dán vào Firebase
- `sw.js`, `manifest.webmanifest`, `icons/` – để thêm trang vào màn hình chính điện thoại

Chưa điền Firebase thì trang vẫn chạy, dữ liệu lưu trong trình duyệt. Các phần Cộng đồng, Đăng nhập Google và Quản trị cần Firebase.

## Bước 1. Tạo dự án Firebase

1. Vào **console.firebase.google.com**, đăng nhập bằng `nguyenvandai2710210@gmail.com`.
2. Bấm **Tạo dự án** (Create a project), đặt tên `so-biet-minh`. Có thể tắt Google Analytics. Bấm **Tạo**.

## Bước 2. Lấy cấu hình và dán vào trang

1. Ở trang tổng quan của dự án, bấm biểu tượng **`</>`** (Web) để thêm ứng dụng web.
2. Đặt biệt danh `so-biet-minh`, **không** cần chọn Firebase Hosting, bấm **Đăng ký ứng dụng**.
3. Firebase hiện một đoạn `const firebaseConfig = { apiKey: "...", ... }`.
4. Mở file `assets/firebase-config.js`, thay các giá trị `DIEN_...` bằng các giá trị tương ứng: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`. Lưu file.

Đoạn cấu hình này được phép công khai trên web; việc bảo vệ dữ liệu do quy tắc bảo mật ở Bước 4 đảm nhận.

## Bước 3. Bật đăng nhập Google

1. Menu trái: **Build → Authentication → Get started**.
2. Thẻ **Sign-in method** → chọn **Google** → bật **Enable** → chọn email hỗ trợ → **Save**.
3. Thẻ **Settings → Authorized domains** → **Add domain**, thêm các tên miền bạn dùng, ví dụ:
   - `so-biet-minh.netlify.app` (tên trang Netlify của bạn)
   - `nguyenvandai2710210-sys.github.io`

Thiếu bước này, khi đăng nhập sẽ báo lỗi tên miền chưa được cho phép.

## Bước 4. Tạo cơ sở dữ liệu và dán quy tắc bảo mật

1. Menu trái: **Build → Firestore Database → Create database**.
2. Chọn vị trí **asia-southeast1 (Singapore)**, chọn **Production mode**, bấm **Create**.
3. Mở thẻ **Rules**, xoá hết nội dung cũ, dán toàn bộ nội dung file `firebase/firestore.rules`, bấm **Publish**.

Không cần bật Storage. Ảnh được nén và lưu thẳng trong Firestore nên không cần gói trả phí.

## Bước 5. Đăng lại trang

Tải toàn bộ thư mục lên lại Netlify (kéo thả cả thư mục) hoặc GitHub (kéo thả tất cả file và thư mục vào “Upload files”, giữ nguyên cấu trúc thư mục).

## Bước 6. Thiết lập quản trị

1. Mở trang, bấm biểu tượng người ở góc phải → **Đăng nhập bằng Google** bằng `nguyenvandai2710210@gmail.com`.
2. Mở **Quản trị** (trong menu tài khoản):
   - **Mã học sinh**: tạo dãy mã (ví dụ HS01–HS40) và bật “Chỉ cho phép nhận mã có trong danh sách”.
     - **Thêm một mã**: gõ mã mới (và lớp nếu muốn) rồi bấm **Thêm mã**. Mã đã có sẽ được báo trùng, không ghi đè.
     - **Xem, sửa, thu hồi, xoá**: trong **Danh sách mã**, bấm vào một mã để xem ai đã nhận, sửa lớp, **Thu hồi mã** (bạn đó mất mã và phải nhận mã khác, mã trở lại trạng thái chưa nhận) hoặc **Xoá mã** (thu hồi và bỏ hẳn khỏi danh sách). Nút xoá cần bấm hai lần để tránh bấm nhầm.
     - **Xoá nhiều mã**: bấm **Chọn nhiều**, chạm vào các mã cần xoá (hoặc **Chọn tất cả mã đang hiện** sau khi tìm hay lọc), rồi bấm **Xoá**.
     - Ô tìm kiếm lọc theo mã hoặc lớp; các nút **Tất cả · Chưa nhận · Đã nhận** lọc theo trạng thái.
   - **Nội dung**: sửa thông báo chung, tiêu đề trang chủ, tư liệu, câu chuyện, dẫn chứng, trích dẫn.
   - **Kiểm duyệt**: xem báo cáo, xoá nội dung vi phạm, khoá hoặc mở khoá tài khoản.
3. Phát mã cho từng học sinh. Học sinh đăng nhập Google, vào **Cộng đồng → Bạn bè** để nhận mã và kết bạn bằng mã.

## Giới hạn cần biết

- **Thông báo trên thiết bị** hiện khi trang đang mở (kể cả khi đang dùng ứng dụng khác). Thông báo khi đã đóng hẳn trang cần Cloud Functions, tức gói Blaze có gắn thẻ.
- **Tệp đính kèm khi đã đăng nhập**: ảnh được tự nén; tệp khác tối đa 700 KB; video hãy dán đường dẫn YouTube. Khi chưa đăng nhập, mỗi tệp được tối đa 20 MB và chỉ lưu trên máy đó.
- **Tin nhắn riêng** không ai khác đọc được, kể cả quản trị viên.
- Vì có trẻ vị thành niên tham gia mạng xã hội nội bộ, nên xin phép nhà trường và thông báo cho phụ huynh trước khi mở cho cả trường.

## Thêm hoặc thay ảnh nhà văn

Một số nhà văn chưa có ảnh chân dung được phép dùng tự do trên Wikimedia Commons, nên trang hiện chữ cái đầu tên. Muốn thêm ảnh:

1. Chỉ dùng ảnh bạn có quyền sử dụng (ảnh tự chụp, ảnh được tác giả cho phép, hoặc ảnh có giấy phép tự do). Không dùng ảnh do trí tuệ nhân tạo tạo ra.
2. Đặt ảnh vào thư mục `assets/anh/`, tên tệp trùng mã nhà văn trong `assets/nha-van.js` (ví dụ `thach-lam.jpg`).
3. Mở `assets/nha-van.js`, thêm một dòng vào `ND.anhNguon`, ví dụ:
   `"thach-lam": { "tacGia": "Tên người chụp", "giayPhep": "Giấy phép", "url": "đường dẫn nguồn" },`

## Có gì mới ở 2.3

- **Góp ý tưởng văn học** (Học tập → Văn học → Góp ý tưởng): học sinh đã đăng nhập gửi dẫn chứng, trích dẫn hoặc ý tưởng bài viết. Ý tưởng **chờ quản trị duyệt** rồi mới hiện cho mọi người. Quản trị viên duyệt ở **Quản trị → Ý tưởng** (Duyệt và đăng, Từ chối, Gỡ xuống). Nhớ **dán lại toàn bộ `firebase/firestore.rules`** vào Firebase (Bước 4) vì có thêm bộ sưu tập `gopY`.
- **Nghiên cứu**: thêm 30 nghiên cứu văn học (5 bài cho mỗi trường ĐHSP Hà Nội, ĐHSP Hà Nội 2, ĐHSP Huế, ĐHSP TP.HCM, ĐHKHXH&NV Hà Nội, ĐHKHXH&NV TP.HCM). Nhóm “Gần đề tài” đổi thành “Liên quan đến đề tài”.
- **Dẫn chứng** có hình minh hoạ riêng; quản trị viên chọn hình trong Quản trị → Nội dung → Văn học · Dẫn chứng.
- **Thẻ ghi nhớ**: học lại thẻ chưa nhớ, ôn và làm lại câu từng làm sai, vuốt thẻ trái/phải.
- **Thanh điều hướng**: kính lúp tìm kiếm (phím `/` hoặc Ctrl + K), nút bánh răng cho Cài đặt và tài khoản, bảng thả xuống co giãn mượt.
- **Nền Mặc định** là ảnh cực quang tĩnh ở đầu trang (cuộn xuống là khuất), mỗi mục lớn một bảng màu và hoà màu mượt khi chuyển mục. Cái bóng ở trang chủ dùng cùng bảng màu cực quang.
- **Chuyển động**: chuyển trang mượt (nội dung cũ mờ đi, nội dung mới trượt lên), hộp thoại mở và đóng có hoạt ảnh (trên điện thoại trượt từ dưới lên), nút bấm nảy nhẹ như vật thật.
- **Mùa hạ**: tấm bảng xanh có viên phấn lần lượt viết "Mùa hạ, mùa thi, mùa chia ly" và "Viết cho chúng ta những người quen thành lạ, vẫn còn mùa hạ nhưng không còn chúng ta", viết xong giẻ lau xoá rồi viết câu kia; hoa phượng rơi. Chữ phấn dùng phông Patrick Hand của Google Fonts (cần mạng, không có thì dùng phông viết tay sẵn trong máy).
- **Mùa thu**: tranh Hồ Gươm và Tháp Rùa trong sương sớm; lá phong và lá vàng rơi chao như thật theo từng cơn gió.
- Trên máy tính, tấm bảng và tranh Hồ Gươm nằm bên phải tiêu đề trang; trên điện thoại và máy tính bảng, chúng thành một dải ở đầu trang.
- **Nền theo mùa**: Xuân có cây hoa đào và gió thổi cánh hoa bay; Hạ có hoa phượng trôi lượn; Thu có lá phong; Đông có cây thông, hộp quà và tuyết; Tranh Van Gogh là bầu trời đêm xoáy vẽ dần từng nét.
- **Thú cưng** vẽ lại theo một nét chung (viền mực mảnh, mắt hạt đậu, má hồng).
- **Tự lực**: ngọn lửa cháy rực khi đã ghi hôm nay, nhỏ dần nếu chưa ghi và tắt kèm khói khi đứt chuỗi; thú cưng vẽ lại; đồng hồ cà chua mới.

