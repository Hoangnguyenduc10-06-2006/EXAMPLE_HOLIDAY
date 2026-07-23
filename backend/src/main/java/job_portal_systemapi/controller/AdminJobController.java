package job_portal_systemapi.controller;

import job_portal_systemapi.model.dto.response.ApiDataResponse;
import job_portal_systemapi.model.dto.response.JobResponse;
import job_portal_systemapi.model.dto.response.UserResponse;
import job_portal_systemapi.service.AdminService;
import job_portal_systemapi.service.JobPostingService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminJobController {

    private final JobPostingService jobPostingService;
    private final AdminService adminService;

    @GetMapping
    public ResponseEntity<ApiDataResponse<Page<JobResponse>>> getAllJobs(
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC)
            Pageable pageable
    ) {
        return ResponseEntity.ok(new ApiDataResponse<>(
                true,
                "Lấy danh sách tin tuyển dụng thành công",
                jobPostingService.getAllJobsForAdmin(keyword, pageable),
                null,
                HttpStatus.OK
        ));
    }

    @PutMapping("/jobs/{id}/approve")
    public ResponseEntity<ApiDataResponse<JobResponse>> approveJob(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(new ApiDataResponse<>(
                true,
                "Duyệt tin tuyển dụng thành công",
                jobPostingService.approveJob(id),
                null,
                HttpStatus.OK
        ));
    }

    @PutMapping("/jobs/{id}/reject")
    public ResponseEntity<ApiDataResponse<JobResponse>> rejectJob(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(new ApiDataResponse<>(
                true,
                "Từ chối tin tuyển dụng thành công",
                jobPostingService.rejectJob(id),
                null,
                HttpStatus.OK
        ));
    }



    @GetMapping("/users")
    public ResponseEntity<ApiDataResponse<Page<UserResponse>>> getAllUsers(
            @RequestParam(required = false) String keyword,
            @PageableDefault(
                    size = 10,
                    sort = "id",
                    direction = Sort.Direction.DESC
            )
            Pageable pageable
    ) {
        return ResponseEntity.ok(new ApiDataResponse<>(
                true,
                "Lấy danh sách người dùng thành công",
                adminService.getAllUsers(keyword, pageable),
                null,
                HttpStatus.OK
        ));
    }

    @PatchMapping("/users/{userId}/active")
    public ResponseEntity<ApiDataResponse<UserResponse>> updateUserActiveStatus(
            @PathVariable Long userId,
            @RequestParam Boolean active
    ) {
        return ResponseEntity.ok(new ApiDataResponse<>(
                true,
                active ? "Mở khóa tài khoản thành công" : "Khóa tài khoản thành công",
                adminService.updateUserActiveStatus(userId, active),
                null,
                HttpStatus.OK
        ));
    }
}
