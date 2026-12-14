package dacs2.controller;

import dacs2.entity.Court;
import dacs2.repository.CourtRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courts")
@CrossOrigin(origins = "*")
public class CourtController {

    @Autowired
    private CourtRepository courtRepository;

    @GetMapping
    public List<Court> getAllCourts() {
        return courtRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Court> createCourt(@RequestBody Court court) {
        if (court.getIsMaintenance() == null) {
            court.setIsMaintenance(false);
        }
        return ResponseEntity.ok(courtRepository.save(court));
    }

    @PutMapping("/{id}/maintenance")
    public ResponseEntity<Court> updateMaintenance(@PathVariable Integer id, @RequestBody Court body) {
        return courtRepository.findById(id).map(c -> {
            c.setIsMaintenance(body.getIsMaintenance() != null ? body.getIsMaintenance() : false);
            return ResponseEntity.ok(courtRepository.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourt(@PathVariable Integer id) {
        if (!courtRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        courtRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
    // 5. Chủ sân chỉnh sửa thông tin sân (tên sân, loại sân, ảnh sân)
    @PutMapping("/{id}")
    public ResponseEntity<Court> updateCourt(@PathVariable Integer id, @RequestBody Court body) {
        return courtRepository.findById(id).map(c -> {
            if (body.getCourtName() != null && !body.getCourtName().trim().isEmpty()) {
                c.setCourtName(body.getCourtName().trim());
            }
            if (body.getCourtType() != null) {
                c.setCourtType(body.getCourtType());
            }
            if (body.getImageUrl() != null) {
                c.setImageUrl(body.getImageUrl());
            }
            if (body.getIsMaintenance() != null) {
                c.setIsMaintenance(body.getIsMaintenance());
            }
            return ResponseEntity.ok(courtRepository.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }
}