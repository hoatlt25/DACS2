package dacs2.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "MembershipCards")
@Data
public class MembershipCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_id")
    private Integer cardId;

    @Column(name = "user_id", nullable = false, unique = true)
    private Integer userId;

    @Column(name = "card_number", nullable = false, unique = true)
    private String cardNumber;

    @Column(name = "card_rank")
    private String cardRank = "Chuẩn"; // 'Chuẩn', 'Bạc', 'Vàng', 'Kim Cương'

    @Column(name = "discount_rate")
    private Double discountRate = 0.00;

    @Column(name = "issue_date")
    private LocalDate issueDate = LocalDate.now();

    @Column(name = "status")
    private String status = "ACTIVE";
}