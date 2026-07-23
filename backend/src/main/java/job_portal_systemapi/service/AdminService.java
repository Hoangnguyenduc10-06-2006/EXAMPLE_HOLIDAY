package job_portal_systemapi.service;

import job_portal_systemapi.model.dto.response.UserResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AdminService {

    Page<UserResponse> getAllUsers(String keyword, Pageable pageable);

    UserResponse updateUserActiveStatus(Long userId, Boolean active);
}