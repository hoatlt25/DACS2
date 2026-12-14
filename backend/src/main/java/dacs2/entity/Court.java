package dacs2.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "Courts")
@Data
public class Court {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "court_id")
    private Integer courtId;

    @Column(name = "branch_id", nullable = false)
    private Integer branchId;

    @Column(name = "court_name", nullable = false)
    private String courtName;

    @Column(name = "court_type")
    private String courtType;

    @Column(name = "is_maintenance", nullable = false)
    private Boolean isMaintenance = false;

    @Column(name = "image_url", columnDefinition = "NVARCHAR(MAX)")
    private String imageUrl;


}