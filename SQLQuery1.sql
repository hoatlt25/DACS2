DECLARE @Branch1 INT = (SELECT TOP 1 branch_id FROM Branches ORDER BY branch_id ASC);
DECLARE @Branch2 INT = (SELECT TOP 1 branch_id FROM Branches ORDER BY branch_id DESC);

USE DACS2;
GO

-- Xóa dữ liệu cũ (nếu có) và đặt lại bộ đếm ID về 1, 2
DELETE FROM Branches;
DBCC CHECKIDENT ('Branches', RESEED, 0);

INSERT INTO Branches (branch_name, address, hotline, open_time, close_time)
VALUES 
(N'SmashZone - Cơ sở Hải Châu', N'123 Nguyễn Văn Linh, Hải Châu, Đà Nẵng', '0905123456', '05:00:00', '23:00:00'),
(N'SmashZone - Cơ sở Ngũ Hành Sơn', N'456 Nam Kỳ Khởi Nghĩa, Ngũ Hành Sơn, Đà Nẵng', '0905654321', '05:00:00', '23:00:00');


INSERT INTO Courts (branch_id, court_name, court_type, is_maintenance)
VALUES 
(1, N'Sân 1', N'Thảm tiêu chuẩn', 0),
(1, N'Sân 2', N'Thảm tiêu chuẩn', 0),
(1, N'Sân 3', N'Sân VIP thi đấu', 1),
(1, N'Sân 4', N'Thảm tiêu chuẩn', 0),
(2, N'Sân 1', N'Thảm tiêu chuẩn', 0),
(2, N'Sân 2', N'Thảm tiêu chuẩn', 0),
(2, N'Sân 3', N'Sân VIP thi đấu', 0),
(2, N'Sân 4', N'Thảm tiêu chuẩn', 0),
(2, N'Sân 5', N'Thảm tiêu chuẩn', 1);



USE DACS2;
GO

-- Cập nhật tọa độ Hải Châu & Ngũ Hành Sơn (Đà Nẵng)
UPDATE Branches SET latitude = 16.0605, longitude = 108.2155 WHERE branch_id = 1;
UPDATE Branches SET latitude = 16.0125, longitude = 108.2505 WHERE branch_id = 2;