package dacs2.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "PointTransactions")
@Data
public class PointTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transaction_id")
    private Integer transactionId;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(name = "booking_id")
    private Integer bookingId;

    @Column(name = "points", nullable = false)
    private Integer points;

    @Column(name = "action_type", nullable = false)
    private String actionType; // 'EARN', 'REDEEM'

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}