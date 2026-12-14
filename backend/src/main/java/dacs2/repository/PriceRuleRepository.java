package dacs2.repository;

import dacs2.entity.PriceRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PriceRuleRepository extends JpaRepository<PriceRule, Integer> {
}