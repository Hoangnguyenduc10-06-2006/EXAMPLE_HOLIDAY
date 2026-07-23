package job_portal_systemapi.service;

public interface RedisBlacklistService {

    void blacklistToken(
            String token,
            long expireMillis
    );

    boolean isBlacklisted(
            String token
    );
}