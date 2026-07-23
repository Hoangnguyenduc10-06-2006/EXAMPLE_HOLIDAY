package job_portal_systemapi.service;

import job_portal_systemapi.model.dto.request.CreateJobRequest;
import job_portal_systemapi.model.dto.response.JobResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface JobPostingService {
    // emplyee
    JobResponse createJob(CreateJobRequest request);

    List<JobResponse> getMyJobs();

    JobResponse getMyJobById(Long id);

    JobResponse updateMyJob(Long id, CreateJobRequest request);

    void deleteMyJob(Long id);

    JobResponse reopenMyJob(Long id);

    // bên candidate
    List<JobResponse> getJobsForCandidate();

    JobResponse getJobForCandidateById(Long id);

    JobResponse approveJob(Long id);

    JobResponse rejectJob(Long id);

    // bn admin
    Page<JobResponse> getAllJobsForAdmin(
            String keyword,
            Pageable pageable
    );
}