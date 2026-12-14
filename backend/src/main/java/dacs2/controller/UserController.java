package dacs2.controller;


import dacs2.entity.User;
import dacs2.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // API Đăng ký tài khoản mới
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        if (userRepository.findByPhoneNumber(user.getPhoneNumber()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Số điện thoại này đã được đăng ký!");
        }
        if (user.getRole() == null || user.getRole().isEmpty()) {
            user.setRole("CUSTOMER");
        }
        if (user.getRewardPoints() == null) {
            user.setRewardPoints(0);
        }
        User savedUser = userRepository.save(user);
        return ResponseEntity.ok(savedUser);
    }

    // API Đăng nhập kiểm tra số điện thoại/email + mật khẩu
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginReq) {
        User user = null;
        if (loginReq.getPhoneNumber() != null && !loginReq.getPhoneNumber().isEmpty()) {
            user = userRepository.findByPhoneNumber(loginReq.getPhoneNumber()).orElse(null);
        } else if (loginReq.getEmail() != null && !loginReq.getEmail().isEmpty()) {
            user = userRepository.findByEmail(loginReq.getEmail()).orElse(null);
        }

        if (user == null || !user.getPasswordHash().equals(loginReq.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Sai tài khoản hoặc mật khẩu!");
        }
        return ResponseEntity.ok(user);
    }

    // Lấy thông tin mới nhất của 1 user
    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserById(@PathVariable Integer userId) {
        return userRepository.findById(userId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Cập nhật thông tin hồ sơ (họ tên, email, số điện thoại) xuống bảng Users
    @PutMapping("/{userId}")
    public ResponseEntity<?> updateUser(@PathVariable Integer userId, @RequestBody User req) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();

        if (req.getFullName() != null && !req.getFullName().isEmpty()) {
            user.setFullName(req.getFullName());
        }
        if (req.getEmail() != null) {
            user.setEmail(req.getEmail());
        }
        if (req.getPhoneNumber() != null && !req.getPhoneNumber().isEmpty()) {
            user.setPhoneNumber(req.getPhoneNumber());
        }
        return ResponseEntity.ok(userRepository.save(user));
    }

    // Đổi mật khẩu
    @PutMapping("/{userId}/password")
    public ResponseEntity<?> changePassword(@PathVariable Integer userId, @RequestBody Map<String, String> req) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();

        String oldPass = req.get("oldPassword");
        String newPass = req.get("newPassword");

        if (!user.getPasswordHash().equals(oldPass)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Mật khẩu hiện tại không đúng!");
        }
        user.setPasswordHash(newPass);
        userRepository.save(user);
        return ResponseEntity.ok("Đổi mật khẩu thành công!");
    }

    // Xóa tài khoản
    @DeleteMapping("/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable Integer userId) {
        if (!userRepository.existsById(userId)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(userId);
        return ResponseEntity.ok("Đã xóa tài khoản!");
    }
}