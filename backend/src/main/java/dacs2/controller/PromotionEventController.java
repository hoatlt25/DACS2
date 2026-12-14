package dacs2.controller;

import dacs2.entity.PromotionEvent;
import dacs2.repository.PromotionEventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contents")
@CrossOrigin(origins = "*")
public class PromotionEventController {

    @Autowired
    private PromotionEventRepository repository;

    @GetMapping
    public List<PromotionEvent> getAll() {
        return repository.findAll();
    }

    @PostMapping
    public PromotionEvent create(@RequestBody PromotionEvent item) {
        return repository.save(item);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PromotionEvent> update(@PathVariable Integer id, @RequestBody PromotionEvent updated) {
        return repository.findById(id)
                .map(existing -> {
                    if (updated.getBranchId() != null) {
                        existing.setBranchId(updated.getBranchId());
                    }
                    if (updated.getCategory() != null) {
                        existing.setCategory(updated.getCategory());
                    }
                    existing.setTitle(updated.getTitle());
                    existing.setSubtitle(updated.getSubtitle());
                    existing.setPriceOrDiscount(updated.getPriceOrDiscount());
                    existing.setPromoCode(updated.getPromoCode());
                    existing.setEventDate(updated.getEventDate());
                    existing.setImageUrl(updated.getImageUrl());
                    existing.setDescription(updated.getDescription());
                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}