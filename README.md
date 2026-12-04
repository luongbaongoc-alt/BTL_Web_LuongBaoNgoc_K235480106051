# BÀI TẬP LỚN — PHÁT TRIỂN ỨNG DỤNG TRÊN NỀN WEB

## THÔNG TIN SINH VIÊN THỰC HIỆN

| Hạng mục | Thông tin chi tiết |
| :--- | :--- |
| **Họ và tên sinh viên** | **Lương Bảo Ngọc** |
| **Mã sinh viên** | **K235480106051** |
| **Lớp** | **K59KMT** |
| **Học phần** | **Phát triển ứng dụng trên nền web** |
| **Tên dự án (Project Name)** | `BTL_Web_LuongBaoNgoc_K235480106051` |
| **Tên miền triển khai thực tế** | `https://web1.ngock59kmt.dpdns.org` và `https://web2.ngock59kmt.dpdns.org` |

---

## MỤC LỤC

1. [Cấu trúc thư mục dự án](#1-cấu-trúc-thư-mục-dự-án)
2. [Bài tập 1: Xây dựng hạ tầng máy chủ và triển khai đa tên miền (Multi-domain Hosting)](#2-bài-tập-1-xây-dựng-hạ-tầng-máy-chủ-và-triển-khai-đa-tên-miền-multi-domain-hosting)
   - [2.1. Thiết lập môi trường hệ điều hành Linux OS](#21-thiết-lập-môi-trường-hệ-điều-hành-linux-os)
   - [2.2. Cài đặt Docker và Docker Compose](#22-cài-đặt-docker-và-docker-compose)
   - [2.3. Triển khai hệ thống Microservices bằng Docker Compose](#23-triển-khai-hệ-thống-microservices-bằng-docker-compose)
   - [2.4. Cấu hình Nginx Multi-domain Hosting và Cloudflare Tunnel](#24-cấu-hình-nginx-multi-domain-hosting-và-cloudflare-tunnel)
   - [2.5. Tổng kết và bài học kinh nghiệm (Bài tập 1)](#25-tổng-kết-và-bài-học-kinh-nghiệm-bài-tập-1)
3. [Bài tập 2: Xây dựng và tích hợp dịch vụ RESTful API](#3-bài-tập-2-xây-dựng-và-tích-hợp-dịch-vụ-restful-api)
   - [3.1. Phát triển Backend RESTful API bằng Node-RED](#31-phát-triển-backend-restful-api-bằng-node-red)
   - [3.2. Định tuyến API qua Nginx Reverse Proxy](#32-định-tuyến-api-qua-nginx-reverse-proxy)
   - [3.3. Tích hợp Frontend bằng JavaScript Fetch API](#33-tích-hợp-frontend-bằng-javascript-fetch-api)
   - [3.4. Tổng kết và bài học kinh nghiệm (Bài tập 2)](#34-tổng-kết-và-bài-học-kinh-nghiệm-bài-tập-2)

---

## 1. Cấu trúc thư mục dự án

```text
BTL_Web_LuongBaoNgoc_K235480106051/
├── .env.example              # Mẫu biến môi trường (DB & Cloudflare Tunnel Token)
├── .gitignore                # Loại trừ .env và dữ liệu runtime khi push lên GitHub
├── docker-compose.yml        # Điều phối 5 container: nginx, nodered, mariadb, phpmyadmin, cloudflared
├── database/
│   └── init.sql              # Script SQL khởi tạo CSDL mẫu cho MariaDB
├── nginx/
│   ├── nginx.conf            # Cấu hình chính của Nginx Web Server
│   └── conf.d/
│       ├── site1.conf        # Virtual Host 1 (web1.ngock59kmt.dpdns.org)
│       └── site2.conf        # Virtual Host 2 (web2.ngock59kmt.dpdns.org + Reverse Proxy /api/)
├── nodered/
│   └── flows.json            # Luồng RESTful API Node-RED (GET /api/quylop, POST /api/tinhdiem)
├── websites/
│   ├── site1/
│   │   ├── index.html        # Website 1: Hồ sơ sinh viên & Kiến trúc hạ tầng
│   │   └── style.css
│   └── site2/
│       ├── index.html        # Website 2: Quản lý Quỹ lớp & Xếp loại tích hợp API
│       ├── style.css
│       └── app.js            # Mã nguồn JavaScript gọi API bằng fetch()
├── images/                   # Thư mục lưu toàn bộ ảnh chụp màn hình minh chứng
└── README.md                 # Báo cáo Bài tập lớn định dạng Markdown
```

---

## 2. Bài tập 1: Xây dựng hạ tầng máy chủ và triển khai đa tên miền (Multi-domain Hosting)

### 2.1. Thiết lập môi trường hệ điều hành Linux OS

Hệ thống được triển khai trên nền tảng ảo hóa **WSL 2 (Windows Subsystem for Linux 2)** cung cấp nhân Linux cho Docker Engine.

Các lệnh kiểm tra trạng thái môi trường ảo hóa Linux WSL 2:

```powershell
# Kiểm tra danh sách phân phối WSL 2 đang chạy
wsl -l -v

# Kiểm tra thông tin phiên bản nhân Linux của WSL 2
wsl --status
```

![Minh chứng môi trường Linux OS](images/bt1_01_linux_env.png)
*Hình 1.1: Kiểm tra môi trường ảo hóa Linux WSL 2 đang hoạt động (`Running`, Version 2).*

---

### 2.2. Cài đặt Docker và Docker Compose

Cài đặt Docker Engine và Docker Compose Plugin từ kho lưu trữ chính thức của Docker trên Ubuntu:

```bash
# Cập nhật gói và cài đặt công cụ cần thiết
sudo apt update && sudo apt install -y ca-certificates curl gnupg

# Thêm khóa GPG và kho lưu trữ Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Cài đặt Docker Engine & Docker Compose Plugin
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Cấp quyền chạy docker cho người dùng hiện tại
sudo usermod -aG docker $USER

# Kiểm tra phiên bản đã cài đặt
docker --version
docker compose version
```

![Minh chứng cài đặt Docker và Docker Compose](images/bt1_02_docker_version.png)
*Hình 1.2: Kết quả kiểm tra phiên bản Docker và Docker Compose.*

---

### 2.3. Triển khai hệ thống Microservices bằng Docker Compose

Hệ thống gồm **05 dịch vụ** chạy đồng thời trong cùng mạng bridge nội bộ `btl_web_net`:
1. **`nginx`**: Web Server phục vụ 02 website độc lập và Reverse Proxy định tuyến API.
2. **`nodered`**: Nền tảng lập trình luồng xây dựng Backend RESTful API.
3. **`mariadb`**: Hệ quản trị cơ sở dữ liệu quan hệ, tự động khởi tạo bảng `sinh_vien` từ `database/init.sql`.
4. **`phpmyadmin`**: Giao diện web quản trị cơ sở dữ liệu MariaDB (cổng `8080`).
5. **`cloudflared`**: Kết nối Cloudflare Tunnel đưa hệ thống ra Internet bằng tên miền phụ thật qua HTTPS.

**Trích đoạn cấu hình tiêu biểu (`docker-compose.yml`):**

```yaml
services:
  nginx:
    image: nginx:1.27-alpine
    container_name: nginx_luongbaongoc
    restart: unless-stopped
    ports:
      - "80:80"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - ./websites:/usr/share/nginx/html:ro
    depends_on:
      - nodered
      - phpmyadmin
    networks:
      - btl_web_net

  nodered:
    image: nodered/node-red:4.0
    container_name: nodered_luongbaongoc
    restart: unless-stopped
    ports:
      - "1880:1880"
    volumes:
      - nodered_data:/data
      - ./nodered/flows.json:/data/flows.json
    networks:
      - btl_web_net

  mariadb:
    image: mariadb:11.4
    container_name: mariadb_luongbaongoc
    restart: unless-stopped
    environment:
      - MARIADB_ROOT_PASSWORD=${MYSQL_ROOT_PASSWORD}
      - MARIADB_DATABASE=${MYSQL_DATABASE}
      - MARIADB_USER=${MYSQL_USER}
      - MARIADB_PASSWORD=${MYSQL_PASSWORD}
    volumes:
      - mariadb_data:/var/lib/mysql
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    networks:
      - btl_web_net

  phpmyadmin:
    image: phpmyadmin:5.2-apache
    container_name: phpmyadmin_luongbaongoc
    restart: unless-stopped
    environment:
      - PMA_HOST=mariadb
      - PMA_PORT=3306
    ports:
      - "8080:80"
    depends_on:
      mariadb:
        condition: service_healthy
    networks:
      - btl_web_net

  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: cloudflared_luongbaongoc
    restart: unless-stopped
    command: tunnel --no-autoupdate run --token ${CLOUDFLARE_TUNNEL_TOKEN}
    depends_on:
      - nginx
    networks:
      - btl_web_net
```

**Khởi chạy toàn bộ hệ thống:**

```bash
# Tạo file .env từ file mẫu và điền CLOUDFLARE_TUNNEL_TOKEN thật
cp .env.example .env
nano .env

# Khởi chạy 5 container ở chế độ nền
docker compose up -d

# Kiểm tra trạng thái tất cả container
docker compose ps
```

![Minh chứng khởi chạy Docker Compose](images/bt1_03_docker_compose_up.png)
*Hình 1.3: Kết quả chạy `docker compose ps` hiển thị 05 container ở trạng thái Up/Healthy.*

![Minh chứng phpMyAdmin kết nối MariaDB](images/bt1_04_phpmyadmin.png)
*Hình 1.4: Giao diện phpMyAdmin kết nối thành công tới MariaDB và bảng dữ liệu `sinh_vien`.*

---

### 2.4. Cấu hình Nginx Multi-domain Hosting và Cloudflare Tunnel

#### Cấu hình Virtual Host trên Nginx

Nginx phân tách lưu lượng truy cập dựa vào HTTP `Host` header thông qua chỉ thị `server_name`:

- **Website 1 (`nginx/conf.d/site1.conf`)**: Phục vụ trang giới thiệu sinh viên & kiến trúc hạ tầng tại `/usr/share/nginx/html/site1`.

```nginx
server {
    listen 80 default_server;
    server_name web1.ngock59kmt.dpdns.org web1.localhost localhost;

    root /usr/share/nginx/html/site1;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

- **Website 2 (`nginx/conf.d/site2.conf`)**: Phục vụ ứng dụng Web tích hợp API tại `/usr/share/nginx/html/site2` đồng thời định tuyến `/api/` tới Node-RED.

```nginx
server {
    listen 80;
    server_name web2.ngock59kmt.dpdns.org web2.localhost;

    root /usr/share/nginx/html/site2;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location /api/ {
        proxy_pass http://nodered:1880/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### Cấu hình Public Hostname trên Cloudflare Zero Trust

Trong bảng điều khiển **Cloudflare Zero Trust → Networks → Tunnels**, tạo 01 Tunnel mới và khai báo 02 Public Hostnames cùng trỏ về dịch vụ nội bộ `http://nginx:80`:

| Subdomain | Domain | Service Type | Service URL |
| :--- | :--- | :--- | :--- |
| `web1` | `ngock59kmt.dpdns.org` | `HTTP` | `nginx:80` |
| `web2` | `ngock59kmt.dpdns.org` | `HTTP` | `nginx:80` |

![Minh chứng cấu hình Cloudflare Tunnel](images/bt1_05_cloudflare_tunnel.png)
*Hình 1.5: Cấu hình Public Hostnames trên Cloudflare Zero Trust Tunnel ở trạng thái Healthy.*

![Minh chứng Website 1 trên trình duyệt](images/bt1_06_website1_browser.png)
*Hình 1.6: Website 1 truy cập thực tế qua tên miền thật `https://web1.ngock59kmt.dpdns.org` hiển thị đầy đủ thông tin sinh viên.*

![Minh chứng Website 2 trên trình duyệt](images/bt1_07_website2_browser.png)
*Hình 1.7: Website 2 truy cập thực tế qua tên miền thật `https://web2.ngock59kmt.dpdns.org` hiển thị đầy đủ thông tin sinh viên.*

---

### 2.5. Tổng kết và bài học kinh nghiệm (Bài tập 1)

#### Các lỗi kỹ thuật đã gặp và cách khắc phục
1. **Lỗi xung đột cổng 80 khi khởi chạy Nginx**:
   - *Nguyên nhân*: Dịch vụ web mặc định (Apache/Nginx cài trực tiếp trên host hoặc IIS trên Windows) đang chiếm cổng `80`.
   - *Khắc phục*: Kiểm tra bằng `sudo ss -tulpn | grep :80`, dừng dịch vụ xung đột (`sudo systemctl stop apache2`) trước khi chạy `docker compose up -d`.
2. **phpMyAdmin báo lỗi kết nối tới MariaDB khi mới khởi động**:
   - *Nguyên nhân*: Container `phpmyadmin` khởi động nhanh hơn `mariadb` lúc lần đầu khởi tạo dữ liệu.
   - *Khắc phục*: Bổ sung `healthcheck` cho `mariadb` và khai báo `depends_on: mariadb: condition: service_healthy` trong `docker-compose.yml`.
3. **Cloudflare Tunnel báo lỗi 502 Bad Gateway**:
   - *Nguyên nhân*: Khai báo Service URL là `localhost:80` thay vì tên service trong mạng Docker (`nginx:80`), khiến container `cloudflared` tự gọi vào chính nó.
   - *Khắc phục*: Sử dụng tên container/service `http://nginx:80` trong cấu hình Public Hostname vì `cloudflared` và `nginx` cùng nằm trong mạng `btl_web_net`.
4. **Nguy cơ lộ bí mật khi đưa mã nguồn lên GitHub Public**:
   - *Khắc phục*: Tách toàn bộ mật khẩu database và `CLOUDFLARE_TUNNEL_TOKEN` ra file `.env`, đưa `.env` vào `.gitignore` và chỉ đẩy file mẫu `.env.example`.

#### Kiến thức rút ra
- Hiểu rõ cơ chế cô lập mạng (Docker Bridge Network) và phân giải DNS nội bộ giữa các container theo tên service.
- Nắm vững cách cấu hình Multi-domain Hosting (Name-based Virtual Host) trên Nginx bằng `server_name`.
- Biết cách triển khai ứng dụng ra Internet an toàn qua HTTPS bằng Cloudflare Tunnel mà không cần IP tĩnh hay mở cổng NAT trên router.

---

## 3. Bài tập 2: Xây dựng và tích hợp dịch vụ RESTful API

### 3.1. Phát triển Backend RESTful API bằng Node-RED

Kế thừa hạ tầng Bài tập 1, dịch vụ **Node-RED** (`nodered/flows.json`) được sử dụng để xây dựng 02 RESTful API hoàn chỉnh kết hợp bộ 3 node: **`http in` → `function` → `http response`**:

1. **Endpoint 1 — `GET /api/quylop`** *(Thống kê quỹ lớp & xếp loại sinh viên)*:
   - **Tham số truy vấn (Query Params)**:
     - `q`: Từ khóa tìm kiếm theo họ tên hoặc mã sinh viên.
     - `min`: Lọc các sinh viên đóng quỹ từ mức tối thiểu trở lên.
     - `sort`: Sắp xếp (`money_desc`, `money_asc`, `gpa_desc`, `name_asc`).
   - **Thuật toán xử lý trong node `function`**:
     - Lọc danh sách theo từ khóa và hạn mức tiền.
     - Tự động phân loại học lực theo GPA (`>= 3.6`: Xuất sắc, `>= 3.2`: Giỏi, `>= 2.5`: Khá, còn lại: Trung bình).
     - Tính tổng quỹ (`tong_quy`), mức đóng trung bình (`trung_binh`), và tỷ lệ đóng góp phần trăm (`ty_le`) của từng sinh viên.
     - Sắp xếp và đóng gói phản hồi JSON chuẩn UTF-8.

**Định dạng dữ liệu JSON phản hồi thực tế của `GET /api/quylop`:**

```json
{
  "ok": 1,
  "msg": "thành công",
  "tac_gia": "Lương Bảo Ngọc - K235480106051 - K59KMT",
  "thoi_gian": "2026-12-04T01:15:00.000Z",
  "thong_ke": {
    "so_luong": 6,
    "tong_quy": 1150000,
    "trung_binh": 191667
  },
  "dssv": [
    {
      "msv": "K235480106051",
      "name": "Lương Bảo Ngọc",
      "gpa": 3.65,
      "xeploai": "Xuất sắc",
      "money": 250000,
      "ty_le": 21.74
    },
    {
      "msv": "K235480106038",
      "name": "Phạm Thu Hà",
      "gpa": 3.8,
      "xeploai": "Xuất sắc",
      "money": 250000,
      "ty_le": 21.74
    }
  ]
}
```

2. **Endpoint 2 — `POST /api/tinhdiem`** *(Tính điểm tổng kết & quy đổi hệ 4)*:
   - Nhận JSON đầu vào `{ "name", "cc", "gk", "ck" }`.
   - Kiểm tra hợp lệ điểm nằm trong `[0, 10]`; nếu sai trả về HTTP `400` với `ok: 0`.
   - Áp dụng công thức trọng số `diem_he_10 = cc * 0.1 + gk * 0.3 + ck * 0.6`, quy đổi sang điểm hệ 4, điểm chữ (`A`, `B+`, `B`, `C+`, `C`, `D+`, `D`, `F`) và xếp loại học lực.

![Minh chứng luồng Node-RED](images/bt2_01_nodered_flow.png)
*Hình 2.1: Thiết kế luồng RESTful API gồm các node `http in`, `function`, `http response` trên giao diện Node-RED.*

![Minh chứng gọi trực tiếp API JSON trên trình duyệt](images/bt2_02_api_json_browser.png)
*Hình 2.2: Dữ liệu JSON phản hồi khi truy cập trực tiếp `https://web2.ngock59kmt.dpdns.org/api/quylop`.*

---

### 3.2. Định tuyến API qua Nginx Reverse Proxy

Để Frontend trên `https://web2.ngock59kmt.dpdns.org` gọi được Backend Node-RED mà **không gặp lỗi CORS** (Cross-Origin Resource Sharing) và **không gặp lỗi Mixed Content** (trang HTTPS gọi tới HTTP cổng 1880), Nginx được cấu hình làm Reverse Proxy trong `nginx/conf.d/site2.conf`:

```nginx
location /api/ {
    proxy_pass http://nodered:1880/api/;
    proxy_http_version 1.1;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    add_header Cache-Control "no-store, no-cache, must-revalidate" always;
}
```

**Cơ chế hoạt động:**
- Trình duyệt gửi yêu cầu tới **cùng nguồn (Same-Origin)** `https://web2.ngock59kmt.dpdns.org/api/quylop`.
- Cloudflare Tunnel mã hóa HTTPS từ trình duyệt tới container `cloudflared`, sau đó chuyển tiếp tới `nginx:80`.
- Nginx khớp khối `location /api/` và chuyển tiếp nội bộ sang `http://nodered:1880/api/quylop`, sau đó trả JSON về cho trình duyệt qua cùng kết nối HTTPS ban đầu.

---

### 3.3. Tích hợp Frontend bằng JavaScript Fetch API

Mã nguồn trong `websites/site2/app.js` sử dụng `fetch()` gọi đường dẫn tương đối `/api/quylop` và `/api/tinhdiem`, phân tích JSON và cập nhật giao diện bảng, thẻ thống kê và khung xem JSON trực quan:

```javascript
async function fetchQuyLop() {
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set("q", searchInput.value.trim());
  if (sortSelect.value) params.set("sort", sortSelect.value);
  if (minMoneyInput.value.trim()) params.set("min", minMoneyInput.value.trim());

  const endpoint = "/api/quylop" + (params.toString() ? "?" + params.toString() : "");
  const res = await fetch(endpoint, {
    method: "GET",
    headers: { Accept: "application/json" }
  });

  const data = await res.json();
  if (data.ok === 1 && Array.isArray(data.dssv)) {
    // Hiển thị thống kê và bảng danh sách sinh viên lên DOM
    statTotal.textContent = data.thong_ke.so_luong;
    statMoney.textContent = formatVND(data.thong_ke.tong_quy);
    rawJsonEl.textContent = JSON.stringify(data, null, 2);
  }
}
```

![Minh chứng giao diện Frontend hiển thị dữ liệu từ API GET](images/bt2_03_frontend_api_result.png)
*Hình 2.3: Website 2 gọi thành công API `GET /api/quylop`, hiển thị bảng thống kê và dữ liệu JSON trực tiếp trên giao diện.*

![Minh chứng gọi API POST tính điểm](images/bt2_04_frontend_post_tinhdiem.png)
*Hình 2.4: Kết quả gửi yêu cầu `POST /api/tinhdiem` và hiển thị điểm quy đổi hệ 4, điểm chữ từ Node-RED.*

---

### 3.4. Tổng kết và bài học kinh nghiệm (Bài tập 2)

#### Các lỗi kỹ thuật đã gặp và cách khắc phục
1. **Lỗi Mixed Content và CORS khi gọi trực tiếp cổng 1880**:
   - *Nguyên nhân*: Nếu Frontend chạy qua HTTPS (`https://web2...`) gọi thẳng tới `http://<IP>:1880/api/quylop`, trình duyệt sẽ chặn ngay lập tức do khác nguồn (CORS) và không an toàn (Mixed Content).
   - *Khắc phục*: Sử dụng Nginx Reverse Proxy định tuyến `/api/` về `http://nodered:1880/api/` và trong JavaScript gọi đường dẫn tương đối `/api/...`.
2. **Lỗi 404 Not Found do thiếu/thừa dấu `/` trong `proxy_pass`**:
   - *Nguyên nhân*: Khi khai báo `location /api/` nhưng viết `proxy_pass http://nodered:1880/;`, Nginx sẽ cắt bỏ tiền tố `/api/` trước khi chuyển sang Node-RED, gây lệch đường dẫn với node `http in` (`/api/quylop`).
   - *Khắc phục*: Ghi rõ `proxy_pass http://nodered:1880/api/;` để giữ nguyên đường dẫn khớp với Endpoint trong Node-RED.
3. **Lỗi hiển thị ký tự tiếng Việt trong phản hồi JSON**:
   - *Khắc phục*: Thiết lập rõ header `msg.headers = { "Content-Type": "application/json; charset=utf-8" }` trong node `function` của Node-RED.

#### Kiến thức rút ra
- Hiểu rõ vai trò của Reverse Proxy trong kiến trúc Web hiện đại: gom Frontend và Backend về cùng một tên miền, che giấu cổng dịch vụ nội bộ, giải quyết triệt để CORS và Mixed Content.
- Nắm vững quy trình thiết kế RESTful API (phương thức `GET`/`POST`, Query Parameters, JSON Request/Response, HTTP Status Code `200`/`400`) trên Node-RED.
- Thành thạo việc kết nối Frontend với Backend bất đồng bộ bằng `async/await` và `fetch()` API trong JavaScript.
