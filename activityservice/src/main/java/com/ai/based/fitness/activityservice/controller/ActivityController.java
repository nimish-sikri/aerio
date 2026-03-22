package com.ai.based.fitness.activityservice.controller;

import com.ai.based.fitness.activityservice.dto.ActivityRequest;
import com.ai.based.fitness.activityservice.dto.ActivityResponse;
import com.ai.based.fitness.activityservice.service.ActivityService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/activities")
@RequiredArgsConstructor
public class ActivityController {

  private final ActivityService activityService;

  @PostMapping
  public ResponseEntity<ActivityResponse> trackActivity(@RequestBody ActivityRequest request,
          @RequestHeader("X-User-ID") String userId) {
    if (userId != null) {
      request.setUserId(userId);
    }
    return ResponseEntity.ok(activityService.trackActivity(request));
  }

  @GetMapping
  public ResponseEntity<List<ActivityResponse>> getUserActivities(
          @RequestHeader("X-User-ID") String userId) {
    return ResponseEntity.ok(activityService.getUserActivities(userId));
  }

  @GetMapping("/{activityId}")
  public ResponseEntity<ActivityResponse> getActivity(
          @PathVariable String activityId) {
    return ResponseEntity.ok(activityService.getActivityById(activityId));
  }

  @DeleteMapping("/{activityId}")
  public ResponseEntity<Void> deleteActivity(
          @PathVariable String activityId,
          @RequestHeader("X-User-ID") String userId) {
    activityService.deleteActivity(activityId, userId);
    return ResponseEntity.noContent().build();
  }

  @PatchMapping("/{activityId}")
  public ResponseEntity<ActivityResponse> updateActivity(
          @PathVariable String activityId,
          @RequestBody ActivityRequest request,
          @RequestHeader("X-User-ID") String userId
  ) {
    request.setUserId(userId);
    return ResponseEntity.ok(activityService.updateActivity(activityId, request));
  }

}
