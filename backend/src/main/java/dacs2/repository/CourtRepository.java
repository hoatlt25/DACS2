package dacs2.repository;

import dacs2.entity.Court;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CourtRepository extends JpaRepository<Court, Integer> {
    List<Court> findByBranchId(Integer branchId);
}