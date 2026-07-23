package job_portal_systemapi.controller;

import job_portal_systemapi.service.RedisBlacklistService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class RedisTestController {

    private final RedisBlacklistService redisBlacklistService;

    @GetMapping("/redis-test")
    public String testRedis() {
        redisBlacklistService.blacklistToken("test-token", 60000);
        return String.valueOf(redisBlacklistService.isBlacklisted("test-token"));
    }
}