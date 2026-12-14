package dacs2.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "Promotions_Events")
@Data
public class PromotionEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "item_id")
    private Integer itemId;

    @Column(name = "branch_id")
    private Integer branchId;

    @Column(name = "category", nullable = false)
    private String category; // SU_KIEN, GOI_HOI_VIEN, KHOA_HOC, UU_DAI

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "subtitle")
    private String subtitle;

    @Column(name = "price_or_discount")
    private String priceOrDiscount;

    @Column(name = "promo_code")
    private String promoCode;

    @Column(name = "event_date")
    private String eventDate;

    @Column(name = "description", columnDefinition = "NVARCHAR(MAX)")
    private String description;

    @Column(name = "image_url", columnDefinition = "NVARCHAR(MAX)")
    private String imageUrl;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}