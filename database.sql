

-- Bảng 1: Branches (Cơ sở chuỗi sân tại Đà Nẵng)
CREATE TABLE Branches (
    branch_id INT IDENTITY(1,1) PRIMARY KEY,
    branch_name NVARCHAR(150) NOT NULL,
    address NVARCHAR(255) NOT NULL,
    hotline VARCHAR(15) NOT NULL,
    map_embed_url NVARCHAR(MAX) NULL,
    latitude DECIMAL(9,6) NULL,   -- Vĩ độ GPS dùng tính khoảng cách (km)
    longitude DECIMAL(9,6) NULL,  -- Kinh độ GPS dùng tính khoảng cách (km)
    image_url VARCHAR(255) NULL,
    open_time TIME NOT NULL DEFAULT '05:30:00',
    close_time TIME NOT NULL DEFAULT '22:30:00'
);
GO

-- Bảng 2: Users (Tài khoản Người dùng, Nhân viên & Chủ sân)
CREATE TABLE Users (
    user_id INT IDENTITY(1,1) PRIMARY KEY,
    branch_id INT NULL, -- NULL nếu là Khách/Admin; Có giá trị nếu là Staff trực thuộc cơ sở
    full_name NVARCHAR(100) NOT NULL,
    phone_number VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(100) NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER' CHECK (role IN ('CUSTOMER', 'STAFF', 'ADMIN')),
    reward_points INT NOT NULL DEFAULT 0 CHECK (reward_points >= 0),
    created_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Users_Branches FOREIGN KEY (branch_id) REFERENCES Branches(branch_id) ON DELETE SET NULL
);
GO

-- Bảng 3: MembershipCards (Thẻ hội viên)
CREATE TABLE MembershipCards (
    card_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    card_number VARCHAR(20) NOT NULL UNIQUE,
    card_rank NVARCHAR(30) DEFAULT N'Chuẩn' CHECK (card_rank IN (N'Chuẩn', N'Bạc', N'Vàng', N'Kim Cương')),
    discount_rate DECIMAL(4,2) DEFAULT 0.00 CHECK (discount_rate >= 0.00 AND discount_rate <= 1.00),
    issue_date DATE DEFAULT GETDATE(),
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'LOCKED')),
    CONSTRAINT FK_MembershipCards_Users FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);
GO

-- Bảng 4: Courts (Sân con thuộc từng cơ sở)
CREATE TABLE Courts (
    court_id INT IDENTITY(1,1) PRIMARY KEY,
    branch_id INT NOT NULL,
    court_name NVARCHAR(50) NOT NULL,
    court_type NVARCHAR(50) DEFAULT N'Thảm Yonex tiêu chuẩn',
    is_maintenance BIT NOT NULL DEFAULT 0, -- 0: Hoạt động bình thường, 1: Bảo trì khóa sân
    CONSTRAINT FK_Courts_Branches FOREIGN KEY (branch_id) REFERENCES Branches(branch_id) ON DELETE CASCADE
);
GO

-- Bảng 5: PriceRules (Cấu hình bảng giá linh hoạt theo ca)
CREATE TABLE PriceRules (
    rule_id INT IDENTITY(1,1) PRIMARY KEY,
    branch_id INT NULL, -- NULL nghĩa là áp dụng bảng giá chung cho toàn chuỗi
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_weekend BIT NOT NULL DEFAULT 0, -- 0: Thứ 2 - Thứ 6; 1: Thứ 7 - Chủ Nhật
    price_per_hour DECIMAL(10,2) NOT NULL CHECK (price_per_hour > 0),
    CONSTRAINT FK_PriceRules_Branches FOREIGN KEY (branch_id) REFERENCES Branches(branch_id) ON DELETE CASCADE
);
GO

-- Bảng 6: Bookings (Đơn đặt sân)
CREATE TABLE Bookings (
    booking_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NULL, -- NULL nếu là khách vãng lai đặt trực tiếp tại quầy
    court_id INT NOT NULL,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    original_price DECIMAL(10,2) NOT NULL,
    member_discount DECIMAL(10,2) DEFAULT 0.00,
    points_discount DECIMAL(10,2) DEFAULT 0.00,
    final_price DECIMAL(10,2) NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'UNPAID' CHECK (payment_status IN ('UNPAID', 'PAID')),
    booking_status VARCHAR(20) DEFAULT 'CONFIRMED' CHECK (booking_status IN ('CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED')),
    guest_note NVARCHAR(255) NULL, -- Lưu Tên/SĐT khách vãng lai khi đặt tại quầy
    created_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Bookings_Users FOREIGN KEY (user_id) REFERENCES Users(user_id),
    CONSTRAINT FK_Bookings_Courts FOREIGN KEY (court_id) REFERENCES Courts(court_id)
);
GO

-- Bảng 7: PointTransactions (Lịch sử biến động điểm thưởng)
CREATE TABLE PointTransactions (
    transaction_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    booking_id INT NULL,
    points INT NOT NULL, -- Số dương: Cộng điểm (+10), Số âm: Trừ điểm đổi quà (-50)
    action_type VARCHAR(20) NOT NULL CHECK (action_type IN ('EARN', 'REDEEM')),
    created_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_PointTransactions_Users FOREIGN KEY (user_id) REFERENCES Users(user_id),
    CONSTRAINT FK_PointTransactions_Bookings FOREIGN KEY (booking_id) REFERENCES Bookings(booking_id)
);
GO


