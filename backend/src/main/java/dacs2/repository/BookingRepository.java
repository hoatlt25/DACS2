package dacs2.repository;

import dacs2.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Integer> {
    List<Booking> findByCourtIdAndBookingDate(Integer courtId, LocalDate bookingDate);
    List<Booking> findByUserId(Integer userId);
}