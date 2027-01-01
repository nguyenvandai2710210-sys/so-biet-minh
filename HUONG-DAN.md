# Hướng dẫn cài đặt Sổ Biết Mình 6.2

Bộ file gồm:

- `index.html` – trang chính
- `assets/` – giao diện, nội dung và chức năng
- `assets/bieu-tuong.js` – bộ biểu tượng nhiều màu
- `assets/anh/ve/` – tranh sáp màu của cảnh mở đầu và đầu mỗi phần. Khi tải trang lên nơi khác, nhớ tải cả thư mục này
- `assets/theme-ghibli.css` – **toàn bộ màu, gradient, bóng và ánh sáng** của trang, nạp ngay sau `app.css`. Muốn đổi màu chỉ sửa tệp này
- `assets/giao-dien.css` – **bố cục của các trang chính**, nạp sau cùng: ba kiểu trang, hàng mục con, khoảng thở và phản hồi khi chạm
- `assets/bau-troi.js` – Bầu trời ước mơ 3D (WebGL) cùng các đoạn phim: phóng sao, thành công, sao rơi, tua nhanh đêm. `bau-troi-sao.js` là dữ liệu 19.000 ngôi sao, `bau-troi-2d.js` là bản dự phòng cho máy không chạy được 3D. Ảnh nằm trong `assets/anh/troi/`
- `assets/anh/thu/` – tranh thú cưng: thân, đuôi, dáng ăn, trứng, phụ kiện và đồ chơi
- `assets/kinh-long.js` – hiệu ứng kính lỏng phiên bản 3, chỉ dùng phép biến đổi nên mượt trên điện thoại yếu (giọt kính trượt trên các thanh chọn, thanh mục nổi dưới đáy trên điện thoại)
- `assets/nen-ve.js` – bộ vẽ cảnh nền bằng thuật toán (tranh Đêm đầy sao, cây hoa đào, hoa phượng, lá phong, cây thông và hộp quà)
- `assets/nen.js` – nền trang. Mặc định là **Tối giản** (nền trơn). Các chủ đề (cực quang, hoa, Van Gogh, bốn mùa) nằm trong **Cài đặt → Giao diện → Chủ đề nền**, đã làm mờ và giảm màu
- `assets/xu.js` – cơ chế xu mới: dự đoán điểm khoá giờ máy chủ, ví xu, lịch kiểm tra, đối chiếu điểm, vai trò, danh mục thưởng và công cụ thống kê (Wilcoxon, Spearman, xuất CSV)
- `assets/so-giay.js`, `assets/so-giay.css` – trang **Sổ của bạn** (chọn một trong chín bìa) và trang **Quét trang sổ**
- `assets/doc-trang.js` – máy đọc ô tô tròn trên trang ghi, chạy ngay trên điện thoại, không gửi ảnh đi đâu
- `assets/anh/so/` – ảnh nhỏ của chín bìa sổ và hai trang ruột
- `assets/cong.js` – trang vào: cảnh cái bóng, ô đăng nhập và kích hoạt mã
- `assets/chao.js` – hướng dẫn người mới: bảy câu đo xem mức chắc chắn có khớp với tỉ lệ đúng
- `assets/tin-nhan.js` – Tin nhắn: diễn đàn trường, nhóm, bạn bè, cảm xúc 24 giờ
- `assets/moi-5.css` – giao diện của trang vào, tin nhắn và hướng dẫn người mới
- `assets/firebase-config.js` – **nơi dán cấu hình Firebase**
- `firebase/firestore.rules` – quy tắc bảo mật, dán vào Firebase
- `sw.js`, `manifest.webmanifest`, `icons/` – để thêm trang vào màn hình chính điện thoại

Từ bản 5.0, người dùng phải đăng nhập mới vào được bên trong, nên trang cần Firebase. Nếu chưa điền Firebase, trang chỉ mở ở chế độ xem thử.

## Bước 1. Tạo dự án Firebase

1. Vào **console.firebase.google.com**, đăng nhập bằng `nguyenvandai2710210@gmail.com`.
2. Bấm **Tạo dự án** (Create a project), đặt tên `so-biet-minh`. Có thể tắt Google Analytics. Bấm **Tạo**.

## Bước 2. Lấy cấu hình và dán vào trang

1. Ở trang tổng quan của dự án, bấm biểu tượng **`</>`** (Web) để thêm ứng dụng web.
2. Đặt biệt danh `so-biet-minh`, **không** cần chọn Firebase Hosting, bấm **Đăng ký ứng dụng**.
3. Firebase hiện một đoạn `const firebaseConfig = { apiKey: "...", ... }`.
4. Mở file `assets/firebase-config.js`, thay các giá trị `DIEN_...` bằng các giá trị tương ứng: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`. Lưu file.

Đoạn cấu hình này được phép công khai trên web; việc bảo vệ dữ liệu do quy tắc bảo mật ở Bước 4 đảm nhận.

## Bước 3. Bật đăng nhập bằng mã và bằng Google

1. Menu trái: **Build → Authentication → Get started**.
2. Thẻ **Sign-in method** → chọn **Google** → bật **Enable** → chọn email hỗ trợ → **Save**.
3. Cũng ở thẻ **Sign-in method** → **Add new provider** → **Email/Password** → bật công tắc đầu tiên (**Email/Password**), để tắt dòng *Email link* → **Save**. Đây là phần giúp học sinh đăng nhập bằng mã và mật khẩu; học sinh không cần có thư điện tử.
4. Thẻ **Settings → Authorized domains** → **Add domain**, thêm các tên miền bạn dùng, ví dụ:
   - `so-biet-minh.web.app` (thường đã có sẵn)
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

1. Mở trang, bấm **Đăng nhập bằng Google** bằng `nguyenvandai2710210@gmail.com`.
2. Mở **Quản trị** (trong menu tài khoản):
   - **Mã học sinh**: tạo dãy mã (ví dụ HS01–HS40) và bật “Chỉ cho phép nhận mã có trong danh sách”.
     - **Thêm một mã**: gõ mã mới (và lớp nếu muốn) rồi bấm **Thêm mã**. Mã đã có sẽ được báo trùng, không ghi đè.
     - **Xem, sửa, thu hồi, xoá**: trong **Danh sách mã**, bấm vào một mã để xem ai đã nhận, sửa lớp, **Thu hồi mã** (bạn đó mất mã và phải nhận mã khác, mã trở lại trạng thái chưa nhận) hoặc **Xoá mã** (thu hồi và bỏ hẳn khỏi danh sách). Nút xoá cần bấm hai lần để tránh bấm nhầm.
     - **Xoá nhiều mã**: bấm **Chọn nhiều**, chạm vào các mã cần xoá (hoặc **Chọn tất cả mã đang hiện** sau khi tìm hay lọc), rồi bấm **Xoá**.
     - Ô tìm kiếm lọc theo mã hoặc lớp; các nút **Tất cả · Chưa nhận · Đã nhận** lọc theo trạng thái.
   - **Nội dung**: sửa thông báo chung, tiêu đề trang chủ, tư liệu, câu chuyện, dẫn chứng, trích dẫn.
   - **Kiểm duyệt**: xem báo cáo, xoá nội dung vi phạm, khoá hoặc mở khoá tài khoản.
   - **Vai trò**: nhập Gmail của giáo viên chủ nhiệm hoặc giáo viên bộ môn (vai trò **Giáo viên**) và cán sự học tập (vai trò **Cán sự**), chọn các lớp L01–L24 mà người đó phụ trách.
   - **Xu và thưởng**: chốt công thức xu (số chặn 2 hoặc 3, xu tối đa T1/T2, thưởng tiến bộ, tỷ lệ rút mẫu 1/5 hoặc 1/3); công bố **danh mục phần thưởng** (bấm **Dùng danh mục gợi ý** rồi sửa giá, tên, sau đó **Công bố danh mục**); duyệt các yêu cầu đổi thưởng đang chờ, kèm số dư của học sinh.
   - **Số liệu**: các chỉ số nghiên cứu của toàn trường, lọc theo khối, lớp, môn; tải CSV để dán vào bảng tính kiểm chứng.
3. Tạo mã tham gia: **Mã học sinh → Tạo mã tham gia ngẫu nhiên**, chọn khối, mã lớp và số mã, bấm **Tạo mã**, rồi **Tải danh sách** gửi giáo viên chủ nhiệm lớp đó. Giáo viên tự ghi họ tên bên cạnh từng mã và giữ bảng này ngoài trang. Mã cũ (dạng HS01) muốn dùng để dự đoán thì bấm vào mã và gắn khối, mã lớp.
4. Học sinh mở trang, bấm **Kích hoạt mã**, gõ mã được phát và tự đặt mật khẩu. Những lần sau chỉ cần gõ mã và mật khẩu.
5. **Học sinh quên mật khẩu**: nếu đã liên kết Google thì bấm Đăng nhập bằng Google rồi đặt mật khẩu mới trong Cài đặt. Nếu chưa liên kết, quản trị viên xoá mã cũ và phát mã mới; sổ cũ của bạn ấy không mở lại được. Vì vậy hãy nhắc học sinh liên kết Google (**Cài đặt → Tài khoản → Liên kết**).

## Cơ chế xu mới (bản 2.4)

Xu **chỉ** đến từ độ khớp giữa điểm dự đoán và điểm thật. Thú cưng không sinh xu; phụ kiện thú cưng chọn tự do.

| Bước | Ai làm | Ở đâu |
|---|---|---|
| 0. Lập lịch | Giáo viên hoặc cán sự | Bánh răng → **Lịch kiểm tra** |
| 1. Dự đoán T1 (trước giờ làm bài) | Học sinh | **Nghiên cứu → Dự đoán điểm** |
| 2. Ước lượng T2 (sau khi làm) | Học sinh | Như trên; khoá khi cán sự bấm **Đánh dấu đã trả bài** hoặc sau 48 giờ |
| 3. Nhập điểm thật | Học sinh | Như trên, chỉ nhập được một lần |
| 4. Đối chiếu hằng tuần | Giáo viên chủ nhiệm | Bánh răng → **Đối chiếu điểm** → **Rút mẫu**, rồi bấm **Khớp** / **Không khớp** |
| 5. Soi sau | Học sinh | Dòng “Lần sau mình sẽ…” dưới từng bài, biểu đồ độ lệch |

- Công thức: xu<sub>T1</sub> = max(0; làm tròn[10 × (1 − (d ÷ 2)²)]), xu<sub>T2</sub> tương tự với 5; d là |điểm dự đoán − điểm thật|.
- Mọi mốc giờ lấy từ máy chủ Firebase (`request.time`). Quy tắc bảo mật từ chối T1 gửi sau giờ bắt đầu, mỗi tài khoản chỉ có một bản ghi mỗi bài, mỗi mốc ghi một lần, học sinh không tự ghi kết quả đối chiếu.
- Không có trường “số xu” nào trên máy chủ: ví được tính lại từ các bản ghi đã khoá, nên sửa dữ liệu trong trình duyệt không thêm được xu. Khi học sinh đổi thưởng, máy chủ kiểm tra tên và giá phải khớp danh mục đã công bố.
- Bản ghi không bị rút mẫu tự thành chính thức sau 7 ngày. Không khớp: mất toàn bộ xu của tháng đó và mọi bài trong 2 tháng sau phải đối chiếu. Ba lần liền đoán trúng tuyệt đối cũng phải đối chiếu.
- Thưởng tiến bộ: độ lệch T1 trung bình của tháng giảm ít nhất 0,25 điểm so với tháng trước, mỗi tháng ít nhất 3 bài, dự đoán ít nhất 80% số bài đã lập lịch.

**Sau khi cập nhật lên bản 2.4, hãy dán lại `firebase/firestore.rules` vào Firebase Console → Firestore → Rules → Publish.** Quy tắc cũ chưa có các bảng `lich`, `duDoan`, `doiThuong`, `vaiTro`.

## Giới hạn cần biết

- **Thông báo trên thiết bị** hiện khi trang đang mở (kể cả khi đang dùng ứng dụng khác). Thông báo khi đã đóng hẳn trang cần Cloud Functions, tức gói Blaze có gắn thẻ.
- **Tệp đính kèm khi đã đăng nhập**: ảnh được tự nén; tệp khác tối đa 700 KB; video hãy dán đường dẫn YouTube. Khi chưa đăng nhập, mỗi tệp được tối đa 20 MB và chỉ lưu trên máy đó.
- **Tin nhắn riêng** không ai khác đọc được, kể cả quản trị viên.
- **Ẩn danh chưa trọn vẹn**: các bản ghi dự đoán và tệp CSV chỉ có mã, khối và mã lớp. Nhưng phần Cộng đồng (hồ sơ, bạn bè) gắn tài khoản Google với biệt danh, nên quản trị viên vẫn có thể nối mã với một người qua phần đó. Đường dẫn GitHub Pages hiện cũng chứa tên tài khoản của tác giả. Nếu đề tài yêu cầu ẩn danh chặt, hãy chuyển kho mã sang một tài khoản GitHub trung tính và cân nhắc tắt phần Cộng đồng trong đợt thu số liệu.
- **Giờ máy chủ thay cho Google Apps Script**: tài liệu cơ chế gợi ý dùng Apps Script ghi vào Google Sheets. Bản này dùng quy tắc bảo mật Firebase với `request.time`, đạt cùng mục đích (giờ không sửa được, chặn ghi trùng, máy chủ quyết định) mà không cần thêm máy chủ thứ hai.
- **Phiếu đồng ý**: điểm số gắn với một người là dữ liệu cá nhân (Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15). Cần phiếu đồng ý của học sinh hoặc cha mẹ ghi rõ thu gì, dùng làm gì, ai xem, giữ đến bao giờ và quyền rút lui.
- Vì có trẻ vị thành niên tham gia mạng xã hội nội bộ, nên xin phép nhà trường và thông báo cho phụ huynh trước khi mở cho cả trường.

## Hai địa chỉ của trang

- **Chính:** https://so-biet-minh.web.app (Firebase Hosting).
- **Dự phòng:** https://nguyenvandai2710210-sys.github.io/so-biet-minh/ (GitHub Pages).
- Mỗi lần nhánh `main` thay đổi, cả hai tự cập nhật. Xem tiến trình ở thẻ **Actions** của kho.
- Gói miễn phí của Firebase Hosting cho tải 10 GB mỗi tháng. Vượt mức thì địa chỉ chính tạm tắt đến đầu tháng sau, khi đó dùng địa chỉ dự phòng. Xem mức đã dùng ở Firebase → Hosting → Usage.
- `firebase/cap-quyen.sh` đã chạy một lần trong Cloud Shell để cho phép kho này đăng trang; không cần chạy lại.
- Dữ liệu gắn với tài khoản nên dùng chung ở cả hai địa chỉ.

## Có gì mới ở 6.2

- **Bỏ hai mục Cảm hứng (tấm gương, nhà văn) và Khoảnh khắc** cho trang gọn hơn. Đường dẫn cũ tự dẫn về Văn học và Cài đặt. Ảnh Khoảnh khắc học sinh đã lưu **không bị xoá**: vào **Cài đặt → Dữ liệu**, bấm *Tải nhật ký, ảnh và cảm xúc cũ*.
- **Năm câu mở đầu mới**: biết tới sổ qua đâu, kì vọng gì vào năm nay, 1 + 1, một câu xác suất phỏng theo bài 6 IMO 1989 (đáp án khoảng 63%), và "mình có thể gọi bạn là gì". Nội dung ở đầu tệp `assets/chao.js`. Năm trong câu hai tự đổi; từ tháng 11 thì hỏi về năm sau.
- Điều kì vọng thành vì sao đầu tiên trong Bầu trời ước mơ, hạn 31/12, chỉ người đó thấy.
- Màn soi gương đặt hai cái bóng cạnh nhau (câu dễ, câu khó) và không kết luận ai quá tự tin. Kết quả này không đưa vào số liệu nghiên cứu.
- **Quản trị → Tổng quan** có bảng *Mọi người biết tới sổ qua đâu*. Máy chủ chỉ giữ số đếm, không kèm tên; mỗi tài khoản đếm một lần, khách không được đếm. **Phải dán lại `firebase/firestore.rules` vào Firebase** thì bảng này mới chạy; trước khi dán, các phần khác vẫn dùng bình thường.

## Có gì mới ở 6.1

- **Ba kiểu trang** thay cho một khuôn chung: *bàn làm việc* (Dự đoán, Bảng kết quả, Sổ giấy, Thẻ ghi nhớ, Kỳ thi, Bảng tin), *sân khấu* (Thú cưng, Bầu trời ước mơ, Ví xu, Khoảnh khắc) và *trang đọc* (Văn học, Tư liệu, Cảm hứng, Cách dùng). Kiểu của từng trang khai ở biến `KIEU` trong `core.js`.
- **Nghiên cứu còn 4 mục** thay vì 8. Mỗi mục có một công tắc hai bên: Dự đoán điểm (Có tính xu, Tự ghi), Bảng kết quả (Của bạn, Cả nhóm), Sổ giấy (Chọn sổ, Quét trang), Cách dùng (Bốn bước, Hỏi ngược). Mọi đường dẫn cũ vẫn dùng được.
- Tranh đầu trang gọn lại để công cụ chính nằm ngay màn hình đầu. Mỗi nhóm có một sắc nền riêng.
- Bầu trời ước mơ lấy chính cảnh trời 3D làm đầu trang. Kỳ thi gần nhất hiện thật to. Bé thú đang chọn đứng trên bãi cỏ.

## Có gì mới ở 6.0

- **Phim mở đầu "Người lạ quen nhất"** (1 phút 53 giây) hiện một lần cho mỗi tài khoản, ngay sau khi vào sổ. Có nút Bỏ qua, tạm dừng, tắt tiếng. Phim được quay sẵn thành video 1080p trong `assets/phim/` để chạy mượt trên mọi máy.
  - `ngang-…` cho máy tính, `doc-…` cho điện thoại; số `120` và `60` là số hình mỗi giây; `lap` là đoạn cảnh cuối lặp lại khi chờ bấm nút.
  - Trang tự đo màn hình rồi chọn bản hợp máy, và tự đổi từ 120 xuống 60 nếu máy bị rớt hình.
  - Trên so-biet-minh.web.app, video được lấy từ địa chỉ dự phòng github.io để không tốn 10 GB miễn phí mỗi tháng của Firebase. Vì vậy đừng tắt GitHub Pages.
  - Máy không đọc được video hoặc mạng quá chậm sẽ xem bản vẽ trực tiếp bằng mã trong `assets/phim.js`, tiếng ở `assets/am/phim.mp3`.
- **Hướng dẫn năm chặng** với bé nơ-ron Nơ: đo cái bóng, soi gương, tập một vòng dự đoán, đi một vòng trang, dọn vào sổ. Năm câu ở chặng đầu là tình huống đời thường, từ thông hiểu tới vận dụng, nằm ở đầu `assets/chao.js`. Thoát giữa chừng thì lần sau vào tiếp đúng chỗ. Xu trong phần này là xu tập, không vào ví.
- Xem lại phim và hướng dẫn ở **Cài đặt → Trợ giúp**.
- Kết quả năm câu đo thử chỉ nằm trên máy người dùng, không gửi lên máy chủ và không tính vào số liệu nghiên cứu.

## Có gì mới ở 5.3

- **Bầu trời ước mơ, khi xoá một điều ước đang chờ**: các vì sao quanh trời tắt dần cho tới khi trời đen hẳn, vì sao của điều ước ngoi lên lần cuối rồi nổ như pháo hoa, tàn lửa rơi soi xuống mặt hồ. Sau đó sao mới dần sáng lại. Phim dài khoảng 17 giây, có nút Bỏ qua. Xoá vì sao đã thành hoặc đã rơi thì không chiếu phim.
- Hai âm thanh mới `tat.mp3` và `vo.mp3` trong `assets/am/`. Bốn câu phụ đề nằm ở `uocMo.tan` trong `assets/noi-dung.js`, sửa được.

## Có gì mới ở 5.2

- **Tài khoản khách**: trang đăng nhập có nút **Vào bằng tài khoản khách**. Khách xem và thử được trang, nhưng những gì ghi lại chỉ nằm trên trang đang mở. Dự đoán điểm nhận xu, ví xu, tin nhắn và kết bạn cần đăng nhập. Khách đăng nhập bằng Google thì được hỏi có giữ lại phần vừa thử không.
- **Hướng dẫn người mới** làm lại thành một phép đo ngắn: bảy câu đúng hay sai, kéo một thanh để vừa trả lời vừa nói mình chắc đến đâu. Cái bóng cao theo mức chắc chắn, người cao theo tỉ lệ đúng. Câu hỏi nằm ở đầu `assets/chao.js`, sửa hoặc thay được.
- **Tin nhắn**: vào là thấy danh sách bên trái và khung trống bên phải (điện thoại chỉ thấy danh sách), không mở thẳng diễn đàn nữa.
- **Âm thanh ở Bầu trời ước mơ** dựng mới, tám tệp trong `assets/am/` (khoảng 460 KB, chỉ tải khi mở trang này). Âm thanh tự tổng hợp cho trang, không lấy từ nguồn nào.
- Bản này không đổi quy tắc Firebase.

## Có gì mới ở 5.1

Không phải dán lại quy tắc cho bản này. Công thức xu **không đổi**.

- **"Dự đoán có lên xuống theo điểm thật không?"** ở trang Dự đoán điểm, hiện khi học sinh có từ 4 bài đủ T1 và điểm thật. Trang vẽ T1 cạnh điểm thật của 8 bài gần nhất và đếm số cặp bài đúng chiều.
- **Cách đếm:** lấy từng cặp bài của cùng một học sinh có điểm thật hơn kém nhau từ 0,5 điểm. Bài được đoán cao hơn cũng là bài điểm cao hơn thì tính là đúng chiều; đoán bằng nhau thì không. Cần ít nhất 3 cặp. Đoán hú hoạ đúng khoảng một nửa, luôn ghi một mức thì bằng 0.
- **Vì sao có:** luôn ghi 7 điểm cho mọi bài có thể được nhiều xu hơn đoán thật. Xu không cho thấy điều đó, còn chỉ số này thì có.
- **Ngưỡng lời nhận xét** (từ 2/3 là "phần lớn là có", trên 1/2 là "chưa rõ", còn lại là "chưa") do nhóm tự đặt, chưa được kiểm chứng.
- **Quản trị → Số liệu** có thêm một dòng về chỉ số này. Tệp CSV theo học sinh có thêm năm cột ở cuối.

## Có gì mới ở 5.0

**Hai việc phải làm một lần:**

1. Bật **Email/Password** trong Firebase → Authentication → Sign-in method (Bước 3, mục 3). Chưa bật thì học sinh chưa đăng nhập bằng mã được, chỉ đăng nhập bằng Google.
2. Dán lại toàn bộ `firebase/firestore.rules` vào Firebase → Firestore Database → Rules → **Publish** (Bước 4). Chưa dán thì Tin nhắn mới và việc kích hoạt mã chưa chạy.

- **Trang vào**: chỉ có cảnh cái bóng, tên sổ và ô đăng nhập. Đăng nhập xong mới vào được bên trong. Chuyển động của cái bóng do trình duyệt tự chạy nên mượt trên cả điện thoại yếu.
- **Hướng dẫn người mới**: bé Mầm dẫn đi một vòng, có trò đoán năm câu để thấy cái bóng của mình. Xem lại ở **Cài đặt → Trợ giúp**.
- **Tin nhắn** gộp diễn đàn, nhóm và bạn bè vào một chỗ. **Diễn đàn trường** ghim ở đầu danh sách, ai đăng nhập cũng là thành viên. Nút **dấu cộng** để kết bạn bằng mã và tạo nhóm (tối đa 50 người). Có trả lời, thả cảm xúc, gửi ảnh, nhãn dán bé lông xù, đổi màu đoạn chat, thu hồi tin. Quản trị viên ghim và gỡ tin trong diễn đàn được.
- **Cảm xúc 24 giờ** nằm phía trên danh sách đoạn chat: chọn một bé lông xù và viết vài chữ, chỉ bạn bè thấy, tự ẩn sau một ngày.
- **Đã bỏ**: đồng hồ cà chua, chuỗi ngày, nhật ký, trang cảm xúc. Dữ liệu cũ vẫn còn, học sinh tải về ở **Cài đặt → Dữ liệu của bạn → Tải nhật ký và cảm xúc cũ**.
- **Bầu trời ước mơ**: núi, rừng, hồ, đá và cỏ dựng lại chi tiết. Dáng núi là núi Shuksan nhìn từ hồ Picture Lake (bang Washington, Mỹ), dựng từ số liệu đo thật.
- **Nguồn dữ liệu của cảnh núi**: độ cao từ chương trình 3DEP của USGS (phạm vi công cộng); màu mặt đất từ ảnh Sentinel-2 (*Contains modified Copernicus Sentinel data 2022*). Cây, đá, cỏ và toàn bộ ảnh là hình tự dựng bằng Blender và mã của trang.

## Có gì mới ở 4.3

- **Bầu trời ước mơ 3D**: dải Ngân Hà thật sau dãy núi, soi xuống mặt hồ. 19.000 ngôi sao đúng vị trí và màu khi nhìn từ Việt Nam. Kéo ngang để nhìn quanh, bấm **Tua nhanh đêm** để xem sao quay.
- **Phóng sao mạnh hơn**: sao tích lực, nổ bệ phóng, đất rung rồi lao vút lên. Làm được thì sao bay qua Trái Đất, Mặt Trăng, Sao Thổ. Quá hạn thì sao rơi thành cầu lửa. Phim nào cũng có nút bỏ qua.
- Máy yếu tự giảm độ nét để chạy mượt. Máy không hỗ trợ 3D dùng bản vẽ cũ. Máy bật "giảm chuyển động" chỉ thấy cảnh tĩnh.
- **Thú cưng vẽ lại** theo nét chì sáp mềm: năm bé, bảy nét mặt, mười lăm phụ kiện, trứng, đồ ăn và tranh đầu trang. Tất cả vẽ mới bằng mã.
- Cách tính điểm, xu, dữ liệu và quy tắc Firebase **không đổi** so với bản 4.2.
- **Nguồn dữ liệu và ảnh của bầu trời** (giữ nguyên dòng ghi nguồn dưới khung trời trên trang):
  - Ảnh Ngân Hà: ESO/S. Brunier, giấy phép CC BY 4.0, https://www.eso.org/public/images/eso0932a/ (đã cắt, chỉnh màu và làm mờ các sao sáng để thay bằng sao tính theo danh mục).
  - Ảnh bề mặt Trái Đất, Mặt Trăng, Sao Thổ: Solar System Scope, giấy phép CC BY 4.0, https://www.solarsystemscope.com/textures/ (đã thu nhỏ).
  - Danh mục sao: d3-celestial, © 2015 Olaf Frohn, giấy phép BSD 3 điều khoản, https://github.com/ofrohn/d3-celestial

## Có gì mới ở 4.2

**Việc phải làm một lần:** dán lại toàn bộ `firebase/firestore.rules` vào Firebase → Firestore Database → Rules → **Publish** (như Bước 4). Chưa dán thì học sinh vẫn dự đoán bình thường như bản 4.1, chỉ xem bìa và thử máy đọc, chưa chọn sổ và chưa khoá bằng máy quét được.

- **Sổ của bạn:** học sinh lật xem chín bìa rồi chọn một cuốn, hoặc chọn chỉ dùng trang web. Lời mời hiện một lần sau khi đăng nhập, chỉ với lớp đang mở đợt.
- **Mở đợt chọn sổ:** **Quản trị → Sổ giấy** → đánh dấu lớp → đặt ngày giờ chốt → **Lưu đợt chọn sổ**. Cùng chỗ này có bảng số lượng từng bìa, tệp gửi nhà in và danh sách phát sổ theo mã.
- **Quét trang sổ:** chọn bài kiểm tra, chụp khung bốn góc, dò lại từng con số rồi mới khoá. Có thể chọn ảnh có sẵn hoặc nhập tay. Giờ khoá vẫn lấy từ máy chủ; hạn của T1 và T2 không đổi.
- **Ảnh chụp** chỉ xử lý trong máy của học sinh rồi bỏ, không tải lên và không lưu lại. Máy chủ chỉ nhận các con số học sinh đã xem lại.
- **Thử máy đọc** dùng được cả khi chưa đăng nhập và không lưu gì. Máy đọc mới thử trên 200 ảnh mô phỏng (1.173 trên 1.200 ô đọc đúng, 27 ô báo cần xem lại, không ô nào đọc sai), chưa thử trên ảnh chụp thật. Có trục trặc thì tắt công tắc **Cho khoá dự đoán bằng máy quét** ở Quản trị → Sổ giấy.
- **Tệp CSV bản ghi** có thêm các cột ở cuối: nguồn nhập của T1, T2 và điểm thật, số trang sổ, cách ôn, T2 ghi khi đã tô điểm thật, ô máy chưa chắc, ô học sinh đã sửa.
- **Sửa lỗi có từ trước:** với quy tắc cũ, bài nhiều câu mà học sinh chưa khoá T1 thì không gửi được T2 theo từng câu. Quy tắc mới đã xử lý.

## Có gì mới ở 4.1

- **Năm bé cảm xúc** lông xù, đầu có mầm lá, thay mặt cười ở mục Cảm xúc và Bảng động viên (`assets/anh/ve/be-….webp`).
- **Tranh mới** cho Bầu trời ước mơ (sao băng) và Ví xu (pháo giấy, bánh kem). Trang chủ có đinh ghim và nét vẽ nguệch ngoạc.
- Cách tính điểm, xu, dữ liệu và quy tắc Firebase **không đổi**.

## Có gì mới ở 4.0

- **Phong cách mới: cuốn sổ lưu niệm tuổi học trò.** Trời xanh, đồi cỏ, nắng vàng, hồng san hô trên nền giấy vở kẻ ô. Tiêu đề tròn đậm (Baloo 2), chữ thường Nunito, ghi chú viết tay (Patrick Hand).
- **Cảnh mở đầu**: một bạn học sinh đứng trên đồi hoa bên cái bóng khổng lồ của mình. Cuộn trang thì bóng thu về đúng chiều cao thật. Nền tối là trời sao.
- **Biểu tượng nhiều màu** dùng chung cho menu, trang chủ, thanh dưới điện thoại, tìm kiếm và cảm xúc. Thêm hình mới trong bảng `I` của `assets/bieu-tuong.js`.
- **Tranh riêng cho từng phần**: Nghiên cứu là ao sao, Tự lực là hoa hướng dương, Học tập là bút sáp và khủng long đọc sách, Nhật ký là ảnh dán, Cộng đồng là bóng bay, Cảm hứng là khinh khí cầu. Cảm xúc và Thú cưng có tranh riêng. Trang chọn tranh ở `TRANH` trong `assets/core.js`.
- Toàn bộ tranh và biểu tượng vẽ riêng cho trang bằng mã, không dùng ảnh của người khác và không dùng ảnh do trí tuệ nhân tạo tạo sinh vẽ ra.
- Cách tính điểm, xu, dữ liệu và quy tắc Firebase **không đổi** so với bản 3.3.

## Có gì mới ở 3.3

- **Bảng màu mới** theo tinh thần màu gouache và bìa tạp chí: giấy kem nắng, xanh trời, đỏ son, vàng mật ong, xanh cỏ, xanh chàm. Nền tối là đêm hè xanh thẫm có ánh đèn vàng.
- **Ý nghĩa màu**: đỏ son là quá tự tin, xanh cỏ là đúng sức, xanh chàm là thiếu tự tin, vàng mật ong là xu.
- **Màu no và màu chữ**: màu no (`--son`, `--troi`, `--mat`, `--co`, `--cham`) dùng cho mảng màu, biểu đồ, viền. Chữ nhỏ dùng nấc đậm hơn cùng tông (`--over`, `--link`, `--warn`, `--ok`, `--under`) để đạt tương phản WCAG AA.
- **Ánh nắng lướt** trên số dư xu và nút đổi thưởng, tự tắt khi máy bật chế độ giảm chuyển động.
- Quy tắc Firebase **không đổi** so với bản 3.2.

## Có gì mới ở 3.2

**Cần làm: dán lại `firebase/firestore.rules` vào Firebase Console → Firestore → Rules → Publish** (Bước 4). Trang vẫn chạy khi chưa dán, nhưng phần chống đổi thưởng trùng chỉ có hiệu lực sau khi dán.

- **Màu**: màu nhấn là xanh cổ vịt đậm `#0F5C6E`, rê hoặc bấm nút thì đậm thêm 12% và 22%. Thẻ trắng trên nền giấy `#F7F5F0`, viền rõ hơn, chữ phụ `#4B5563`. Màu dữ liệu: đỏ `#B91C1C` là quá tự tin, xanh ngọc `#047857` là đúng sức, xanh chàm `#1D4ED8` là thiếu tự tin, hổ phách `#D97706` là xu. Nền tối có bộ màu riêng, sáng hơn để đọc rõ.
- **Đổi thưởng**: mỗi lần đổi mang số thứ tự (`uid_1`, `uid_2`…). Mở hai cửa sổ đổi cùng lúc thì máy chủ chỉ nhận một. Trang tính lại số dư ngay trước khi đổi, và quản trị viên không duyệt được yêu cầu khi học sinh không đủ xu. Giới hạn: quy tắc Firestore không cộng được toàn bộ xu của một học sinh, nên phần thưởng có giá trị thật phải để chế độ duyệt tay, không bật "trao tự động".
- **Giờ Việt Nam**: lịch kiểm tra luôn nhập và hiện theo giờ Việt Nam, dù máy đặt múi giờ nào.
- **Cách dùng** có thêm mục "Nếu khai sai điểm thật thì sao?". Biểu mẫu T1 có thêm một dòng nhắc phân biệt nhờ chép lời giải với nhờ hỏi ngược; câu hỏi và thang đo mức dùng TTNT giữ nguyên để số liệu trước và sau so sánh được.
- **Thứ tự trang** trong nhóm Nghiên cứu: Dự đoán điểm, Bảng của bạn, Cách dùng, Hỏi ngược, Bài tự ghi, Tổng quan.
- **Mã nguồn**: `assets/app.css` được gộp lại, bỏ các luật cũ đã bị ghi đè. Từ bản 3.3, màu nằm trong `assets/theme-ghibli.css`.

## Có gì mới ở 3.1

- **Phần mở đầu dựng lại bằng cảnh 3D**: một học sinh mặc sơ mi trắng, tay cầm cuốn sổ, đứng quay lưng nhìn cái bóng của mình trên tường. Ánh sáng và bóng được tính theo vật lý, mỗi nền sáng, tối có bảng màu riêng. Cuộn xuống thì đèn lùi xa, bóng thu lại đúng bằng chiều cao thật.
- Bản này không đổi quy tắc bảo mật.

## Có gì mới ở 3.0

- **Giao diện tối giản**: nền trơn (giấy ấm hoặc than đậm), một màu nhấn xanh biển sâu, một bộ biểu tượng nét mảnh. Màu chỉ dùng khi có nghĩa: xanh rêu là đoán đúng sức, đỏ gạch là quá tự tin, lam xám là thiếu tự tin.
- **Nền**: lần đầu mở bản 3.0, máy của mọi người đều về nền Tối giản. Ai thích chủ đề cũ thì chọn lại trong **Cài đặt → Giao diện → Chủ đề nền**.
- **Trang chủ**: cuộn xuống thì đèn tắt dần, bóng thu lại đúng bằng chiều cao thật, rồi thước đo vẽ từ dưới lên.
- **Điện thoại**: một thanh dưới cố định (Trang chủ, Nghiên cứu, Tự lực, Học tập, Thêm). Các trang trong nhóm là một hàng chữ cuộn ngang. Cài đặt, tài khoản và Quản trị nằm trong **Thêm → Cài đặt và tài khoản**.
- **Cách dùng**: bốn thẻ vuốt ngang; phần giải thích thêm được gấp lại bên dưới.
- **Sửa lỗi**: ba biểu đồ của nhóm Nghiên cứu trước đây không hiện khi đã có điểm thật.
- Bản này không đổi quy tắc bảo mật so với bản 2.5. Nếu bạn chưa dán quy tắc của bản 2.5 thì vẫn phải dán (Bước 4).

## Có gì mới ở 2.5

- **Điểm từng câu**: khi lập lịch, giáo viên hoặc cán sự có thể nhập điểm tối đa của từng câu (2 đến 10 câu, tổng bằng 10, ví dụ `1; 1; 2; 3; 3`). Học sinh ước lượng T2 và nhập điểm thật theo từng câu, rồi xem hai con số cạnh nhau. Bỏ trống ô này thì bài vận hành như bản 2.4.
- **Tiêu chí chấm**: sau khi bấm **Đánh dấu đã trả bài**, bấm **Thêm tiêu chí** để tiêu chí của từng câu hiện dưới điểm câu đó. Máy chủ từ chối tiêu chí ghi trước khi trả bài. Nếu lớp khác sắp làm cùng đề, hãy đợi lớp đó làm xong.
- **Hỏi ngược** (Nghiên cứu → Hỏi ngược): bốn bước dùng công cụ trí tuệ nhân tạo, kèm nút sao chép câu lệnh.
- **CSV** có thêm hai cột `t2_tung_cau` và `diem_that_tung_cau`.

**Phải dán lại toàn bộ `firebase/firestore.rules`** (Bước 4) thì phần điểm từng câu mới dùng được. Chưa dán, trang vẫn chạy như bản 2.4 và báo khi giáo viên nhập điểm từng câu. Các bản ghi cũ không bị ảnh hưởng.

## Có gì mới ở 2.4

- **Cơ chế xu mới** theo tài liệu “Sổ biết mình: cơ chế hoạt động mới” (xem mục ở trên): Dự đoán điểm T1/T2 khoá giờ máy chủ, Ví xu tính lại từ bản ghi, đổi thưởng là tài nguyên học tập, Lịch kiểm tra, Đối chiếu điểm, vai trò Giáo viên/Cán sự.
- **Công cụ thống kê** (Quản trị → Số liệu, và Đối chiếu điểm → Số liệu lớp): thiên lệch T1, độ lệch tuyệt đối, tỷ lệ quá tự tin có khoảng tin cậy 95% (so với 62,3%, tức 43/69, ở thử nghiệm 15 phút), mức tự điều chỉnh |d1| − |d2|, Spearman giữa mức chắc chắn và độ lệch, kiểm định Wilcoxon cho cặp theo từng học sinh (p chính xác khi n ≤ 60), xu hướng theo tháng, theo môn, tỷ lệ d ≥ 2, xuất CSV không có tên.
- **Mã tham gia ngẫu nhiên 6 ký tự** kèm khối và mã lớp L01–L24.
- **Đồng hồ cà chua tự dừng** khi chuyển thẻ hoặc ứng dụng khác; thú cưng không tính thời gian rời trang. **Thú cưng phản hồi** độ lệch 4 bài gần nhất (khoẻ, bình thường, mệt).
- “Bài kiểm tra” cũ đổi tên thành **Bài tự ghi**, vẫn dùng được để tự theo dõi nhưng không sinh xu. Xu cũ lưu trong trình duyệt không còn được tính.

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

