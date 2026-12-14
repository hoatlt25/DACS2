package dacs2.controller;

import dacs2.entity.Booking;
import dacs2.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    // 1. Lấy tất cả đơn đặt sân (cho Staff & Admin)
    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    // 2. Khách hàng đặt sân mới
    @PostMapping
    public Booking createBooking(@RequestBody Booking booking) {
        if (booking.getBookingStatus() == null || booking.getBookingStatus().isEmpty()) {
            booking.setBookingStatus("CONFIRMED");
        }
        if (booking.getPaymentStatus() == null || booking.getPaymentStatus().isEmpty()) {
            booking.setPaymentStatus("UNPAID");
        }
        if (booking.getOriginalPrice() == null && booking.getFinalPrice() != null) {
            booking.setOriginalPrice(booking.getFinalPrice());
        }
        return bookingRepository.save(booking);
    }

    // 3. Lấy lịch sử đặt sân của 1 User
    @GetMapping("/user/{userId}")
    public List<Booking> getBookingsByUser(@PathVariable Integer userId) {
        return bookingRepository.findByUserId(userId);
    }

    // 4. Staff / Admin cập nhật trạng thái đơn (CHECKED_IN / COMPLETED / CANCELLED)
    @PutMapping("/{id}/status")
    public ResponseEntity<Booking> updateBookingStatus(@PathVariable Integer id, @RequestBody Booking body) {
        return bookingRepository.findById(id).map(b -> {
            if (body.getBookingStatus() != null) {
                b.setBookingStatus(body.getBookingStatus());
            }
            if (body.getPaymentStatus() != null) {
                b.setPaymentStatus(body.getPaymentStatus());
            }
            return ResponseEntity.ok(bookingRepository.save(b));
        }).orElse(ResponseEntity.notFound().build());
    }
}