package com.ai.based.fitness.aiservice.controller;

import com.ai.based.fitness.aiservice.model.Recommendation;
import com.ai.based.fitness.aiservice.service.RecommendationService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

  @Autowired
  private RecommendationService recommendationService;

  @GetMapping("/user/{userId}")
  public ResponseEntity<List<Recommendation>> getUserRecommendation(@PathVariable String userId) {
    return ResponseEntity.ok(recommendationService.getUserRecommendation(userId));
  }

  @GetMapping("/activity/{activityId}")
  public ResponseEntity<Recommendation> getActivityRecommendation(
          @PathVariable String activityId) {
    return ResponseEntity.ok(recommendationService.getActivityRecommendation(activityId));
  }

  @DeleteMapping("/activity/{activityId}")
  public ResponseEntity<Void> deleteByActivityId(@PathVariable String activityId) {
    recommendationService.deleteByActivityId(activityId);
    return ResponseEntity.noContent().build();
  }

}
