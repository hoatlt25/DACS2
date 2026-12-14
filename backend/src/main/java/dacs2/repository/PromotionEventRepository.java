package dacs2.repository;

import dacs2.entity.PromotionEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PromotionEventRepository extends JpaRepository<PromotionEvent, Integer> {
    List<PromotionEvent> findByBranchId(Integer branchId);
    List<PromotionEvent> findByCategory(String category);
}