package com.devtrack.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(name = "profile_image_url", length = 500)
    private String profileImageUrl;

    @Lob
    @Column(name = "profile_image_data", columnDefinition = "MEDIUMBLOB")
    private byte[] profileImageData;

    @Column(name = "profile_image_content_type", length = 50)
    private String profileImageContentType;

    @Column(length = 150)
    private String company;

    @Column(name = "job_title", length = 150)
    private String jobTitle;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String bio;

    @Column(length = 150)
    private String location;

    @Column(length = 255)
    private String website;

    @Column(nullable = false, length = 100)
    private String timezone = "UTC";

    @Column(name = "daily_study_target_minutes", nullable = false)
    private Integer dailyStudyTargetMinutes = 90;

    @Column(name = "pomodoro_minutes", nullable = false)
    private Integer pomodoroMinutes = 25;

    @Column(name = "break_minutes", nullable = false)
    private Integer breakMinutes = 5;

    @Column(nullable = false, length = 20)
    private String theme = "dark";

    @Column(name = "account_deleted", nullable = false)
    private Boolean accountDeleted = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getProfileImageUrl() { return profileImageUrl; }
    public void setProfileImageUrl(String profileImageUrl) { this.profileImageUrl = profileImageUrl; }
    public byte[] getProfileImageData() { return profileImageData; }
    public void setProfileImageData(byte[] profileImageData) { this.profileImageData = profileImageData; }
    public String getProfileImageContentType() { return profileImageContentType; }
    public void setProfileImageContentType(String profileImageContentType) { this.profileImageContentType = profileImageContentType; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }
    public Integer getDailyStudyTargetMinutes() { return dailyStudyTargetMinutes; }
    public void setDailyStudyTargetMinutes(Integer dailyStudyTargetMinutes) { this.dailyStudyTargetMinutes = dailyStudyTargetMinutes; }
    public Integer getPomodoroMinutes() { return pomodoroMinutes; }
    public void setPomodoroMinutes(Integer pomodoroMinutes) { this.pomodoroMinutes = pomodoroMinutes; }
    public Integer getBreakMinutes() { return breakMinutes; }
    public void setBreakMinutes(Integer breakMinutes) { this.breakMinutes = breakMinutes; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
    public Boolean getAccountDeleted() { return accountDeleted; }
    public void setAccountDeleted(Boolean accountDeleted) { this.accountDeleted = accountDeleted; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
