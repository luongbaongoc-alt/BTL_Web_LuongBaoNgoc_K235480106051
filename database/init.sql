-- Khởi tạo cơ sở dữ liệu mẫu cho Bài tập lớn
-- Sinh viên: Lương Bảo Ngọc | MSV: K235480106051 | Lớp: K59KMT

CREATE DATABASE IF NOT EXISTS btl_web_k59kmt
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE btl_web_k59kmt;

CREATE TABLE IF NOT EXISTS sinh_vien (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ma_sv VARCHAR(20) NOT NULL UNIQUE,
  ho_ten VARCHAR(100) NOT NULL,
  lop VARCHAR(30) NOT NULL,
  diem_tb DECIMAL(4,2) DEFAULT 0.00,
  quy_lop INT DEFAULT 0,
  ngay_cap_nhat TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO sinh_vien (ma_sv, ho_ten, lop, diem_tb, quy_lop) VALUES
  ('K235480106051', 'Lương Bảo Ngọc', 'K59KMT', 3.65, 250000),
  ('K235480106012', 'Nguyễn Minh Anh', 'K59KMT', 3.42, 200000),
  ('K235480106024', 'Trần Đức Huy', 'K59KMT', 2.95, 150000),
  ('K235480106038', 'Phạm Thu Hà', 'K59KMT', 3.80, 250000),
  ('K235480106045', 'Lê Quang Dũng', 'K59KMT', 2.40, 100000);
