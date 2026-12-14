package dacs2.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "Bookings")
@Data
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "booking_id")
    private Integer bookingId;

    @Column(name = "user_id")
    private Integer userId; // NULL nếu đặt trực tiếp tại quầy

    @Column(name = "court_id", nullable = false)
    private Integer courtId;

    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(name = "original_price", nullable = false)
    private Double originalPrice;

    @Column(name = "member_discount")
    private Double memberDiscount = 0.0;

    @Column(name = "points_discount")
    private Double pointsDiscount = 0.0;

    @Column(name = "final_price", nullable = false)
    private Double finalPrice;

    @Column(name = "payment_status")
    private String paymentStatus = "UNPAID"; // 'UNPAID', 'PAID'

    @Column(name = "booking_status")
    private String bookingStatus = "CONFIRMED"; // 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'

    @Column(name = "guest_note")
    private String guestNote;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}