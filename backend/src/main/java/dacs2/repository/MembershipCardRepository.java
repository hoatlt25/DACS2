package dacs2.repository;

import dacs2.entity.MembershipCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface MembershipCardRepository extends JpaRepository<MembershipCard, Integer> {
    Optional<MembershipCard> findByUserId(Integer userId);
}