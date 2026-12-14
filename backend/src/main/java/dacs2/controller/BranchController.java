package dacs2.controller;

import dacs2.entity.Branch;
import dacs2.repository.BranchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/branches")
@CrossOrigin(origins = "*") // Cho phép Frontend kết nối API không bị lỗi CORS
public class BranchController {

    @Autowired
    private BranchRepository branchRepository;

    // API 1: Lấy danh sách tất cả các cơ sở sân cầu lông
    @GetMapping
    public List<Branch> getAllBranches() {
        return branchRepository.findAll();
    }

    // API 2: Lấy thông tin chi tiết của 1 cơ sở theo ID
    @GetMapping("/{id}")
    public Branch getBranchById(@PathVariable Integer id) {
        return branchRepository.findById(id).orElse(null);
    }
}