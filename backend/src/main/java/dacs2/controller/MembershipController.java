package dacs2.controller;

import dacs2.entity.MembershipCard;
import dacs2.repository.MembershipCardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/memberships")
@CrossOrigin(origins = "*")
public class MembershipController {


    @Autowired
    private MembershipCardRepository membershipCardRepository;

    // Lấy thẻ hội viên hiện tại của user từ CSDL
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getByUser(@PathVariable Integer userId) {
        return membershipCardRepository.findByUserId(userId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    // Đăng ký hoặc nâng cấp gói hội viên -> lưu thẳng vào SQL Server
    @PostMapping("/register")
    public ResponseEntity<?> registerMembership(@RequestBody Map<String, Object> req) {
        if (req.get("userId") == null || req.get("cardRank") == null || req.get("discountRate") == null) {
            return ResponseEntity.badRequest().body("Thiếu thông tin userId, cardRank hoặc discountRate");
        }

        Integer userId = Integer.valueOf(req.get("userId").toString());
        String rawRank = req.get("cardRank").toString().trim();
        String cardRank = normalizeCardRank(rawRank);
        if (cardRank == null) {
            return ResponseEntity.badRequest().body("Hạng thẻ không hợp lệ: " + rawRank);
        }

        double rawDiscount = Double.valueOf(req.get("discountRate").toString());
        double normalizedDiscount = rawDiscount > 1.0 ? rawDiscount / 100.0 : rawDiscount;
        double discountRate = Math.max(0.0, Math.min(1.0, normalizedDiscount));

        MembershipCard card = membershipCardRepository.findByUserId(userId)
                .orElseGet(() -> {
                    MembershipCard newCard = new MembershipCard();
                    newCard.setUserId(userId);
                    newCard.setCardNumber("SZ-" + userId + "-" + (System.currentTimeMillis() % 100000));
                    return newCard;
                });

        card.setCardRank(cardRank);
        card.setDiscountRate(discountRate);
        card.setIssueDate(LocalDate.now());
        card.setStatus("ACTIVE");

        return ResponseEntity.ok(membershipCardRepository.save(card));
    }

    private String normalizeCardRank(String input) {
        return switch (input.toLowerCase()) {
            case "kim cương", "diamond" -> "Kim Cương";
            case "vàng", "gold" -> "Vàng";
            case "bạc", "silver" -> "Bạc";
            case "chuẩn", "tiêu chuẩn", "standard", "basic" -> "Chuẩn";
            default -> null;
        };
    }
}