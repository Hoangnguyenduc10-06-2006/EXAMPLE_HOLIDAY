package job_portal_systemapi.service.impl;

import job_portal_systemapi.exception.NotFoundUser;
import job_portal_systemapi.model.dto.response.UserResponse;
import job_portal_systemapi.model.entity.Users;
import job_portal_systemapi.repository.UserRepository;
import job_portal_systemapi.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;

    @Override
    public Page<UserResponse> getAllUsers(String keyword, Pageable pageable) {

        Page<Users> usersPage;

        if (keyword == null || keyword.isBlank()) {
            usersPage = userRepository.findAll(pageable);
        } else {
            usersPage = userRepository.findByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                            keyword,
                            keyword,
                            pageable
                    );
        }

        return usersPage.map(user -> UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .active(user.getActive())
                .build());
    }

    @Override
    public UserResponse updateUserActiveStatus(Long userId, Boolean active) {

        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundUser("Không tìm thấy user"));

        user.setActive(active);

        Users savedUser = userRepository.save(user);

        return UserResponse.builder()
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .role(savedUser.getRole())
                .active(savedUser.getActive())
                .build();
    }
}