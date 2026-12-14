package dacs2.controller;

import dacs2.entity.*;
import dacs2.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BranchRepository branchRepository;

    @Autowired
    private CourtRepository courtRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private MembershipCardRepository membershipCardRepository;

    @Autowired
    private PromotionEventRepository promotionEventRepository;

    private double toDoubleSafe(Object val) {
        if (val == null) return 0.0;
        if (val instanceof BigDecimal bd) return bd.doubleValue();
        if (val instanceof Number num) return num.doubleValue();
        try {
            return Double.parseDouble(val.toString());
        } catch (NumberFormatException e) {
            return 0.0;
        }
    }

    private boolean isMaintenanceActive(Court c) {
        if (c == null) return false;
        Boolean flag = c.getIsMaintenance();
        return Boolean.TRUE.equals(flag);
    }

    // 1. Thống kê tổng quan Dashboard
    @GetMapping("/stats")
    public ResponseEntity<?> getDashboardStats() {
        List<Booking> allBookings = bookingRepository.findAll();
        List<User> allUsers = userRepository.findAll();
        List<Court> allCourts = courtRepository.findAll();
        List<MembershipCard> allCards = membershipCardRepository.findAll();

        double totalRevenue = allBookings.stream()
                .filter(b -> "PAID".equalsIgnoreCase(b.getPaymentStatus())
                        || "CONFIRMED".equalsIgnoreCase(b.getBookingStatus()))
                .mapToDouble(b -> toDoubleSafe(b.getFinalPrice()))
                .sum();

        long pendingBookings = allBookings.stream()
                .filter(b -> "PENDING".equalsIgnoreCase(b.getBookingStatus()))
                .count();

        long activeCourts = allCourts.stream()
                .filter(c -> !isMaintenanceActive(c))
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalRevenue", totalRevenue);
        stats.put("totalBookings", allBookings.size());
        stats.put("pendingBookings", pendingBookings);
        stats.put("totalUsers", allUsers.size());
        stats.put("activeCards", allCards.size());
        stats.put("activeCourts", activeCourts);
        stats.put("totalCourts", allCourts.size());

        return ResponseEntity.ok(stats);
    }

    // 2. Lấy toàn bộ dữ liệu quản trị một lần để đồng bộ nhanh
    @GetMapping("/overview")
    public ResponseEntity<?> getAllAdminData() {
        Map<String, Object> data = new HashMap<>();
        data.put("branches", branchRepository.findAll());
        data.put("courts", courtRepository.findAll());
        data.put("bookings", bookingRepository.findAll());
        data.put("users", userRepository.findAll());
        data.put("memberships", membershipCardRepository.findAll());
        data.put("promotions", promotionEventRepository.findAll());
        return ResponseEntity.ok(data);
    }

    // 3. Cập nhật trạng thái đơn đặt sân & thanh toán
    @PutMapping("/bookings/{bookingId}/status")
    public ResponseEntity<?> updateBookingStatus(
            @PathVariable Integer bookingId,
            @RequestBody Map<String, String> body) {
        return bookingRepository.findById(bookingId).map(booking -> {
            if (body.containsKey("bookingStatus") && body.get("bookingStatus") != null) {
                booking.setBookingStatus(body.get("bookingStatus"));
            }
            if (body.containsKey("paymentStatus") && body.get("paymentStatus") != null) {
                booking.setPaymentStatus(body.get("paymentStatus"));
            }
            return ResponseEntity.ok(bookingRepository.save(booking));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    // 4. Bật/tắt trạng thái bảo trì sân
    @PutMapping("/courts/{courtId}/maintenance")
    public ResponseEntity<?> toggleCourtMaintenance(
            @PathVariable Integer courtId,
            @RequestBody Map<String, Boolean> body) {
        return courtRepository.findById(courtId).map(court -> {
            boolean status = body.getOrDefault("isMaintenance", false);
            court.setIsMaintenance(status);
            return ResponseEntity.ok(courtRepository.save(court));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    // 5. Thêm sân mới
    @PostMapping("/courts")
    public ResponseEntity<?> createCourt(@RequestBody Court court) {
        if (court.getIsMaintenance() == null) {
            court.setIsMaintenance(false);
        }
        return ResponseEntity.ok(courtRepository.save(court));
    }

    // 6. Cập nhật quyền (Role) của User (CUSTOMER / STAFF / ADMIN)
    @PutMapping("/users/{userId}/role")
    public ResponseEntity<?> updateUserRole(
            @PathVariable Integer userId,
            @RequestBody Map<String, String> body) {
        return userRepository.findById(userId).map(user -> {
            String newRole = body.get("role");
            if (newRole != null && !newRole.isBlank()) {
                user.setRole(newRole.trim().toUpperCase());
            }
            return ResponseEntity.ok(userRepository.save(user));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    // 7. Thêm mới Khuyến mãi / Sự kiện
    @PostMapping("/promotions")
    public ResponseEntity<?> createPromotion(@RequestBody PromotionEvent item) {
        if (item.getCreatedAt() == null) {
            item.setCreatedAt(LocalDate.now().atStartOfDay());
        }
        return ResponseEntity.ok(promotionEventRepository.save(item));
    }

    // 8. Xóa Khuyến mãi / Sự kiện
    @DeleteMapping("/promotions/{itemId}")
    public ResponseEntity<?> deletePromotion(@PathVariable Integer itemId) {
        if (!promotionEventRepository.existsById(itemId)) {
            return ResponseEntity.notFound().build();
        }
        promotionEventRepository.deleteById(itemId);
        return ResponseEntity.ok(Map.of("deleted", true));
    }
}