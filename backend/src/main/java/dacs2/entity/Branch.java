package dacs2.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "Branches")
@Data
public class Branch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "branch_id")
    private Integer branchId;

    @Column(name = "branch_name", nullable = false)
    private String branchName;

    @Column(name = "address", nullable = false)
    private String address;

    @Column(name = "hotline", nullable = false)
    private String hotline;

    @Column(name = "map_embed_url", columnDefinition = "NVARCHAR(MAX)")
    private String mapEmbedUrl;

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "open_time")
    private String openTime;

    @Column(name = "close_time")
    private String closeTime;
}