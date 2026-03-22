package com.ai.based.fitness.aiservice.repository;

import com.ai.based.fitness.aiservice.model.Recommendation;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface RecommendationRepository extends MongoRepository<Recommendation, String> {

  List<Recommendation> findByUserId(String userId);
//  @Query("{ 'activityId' : ?0 }")
//  Optional<Recommendation> findByActivityId(String activityId);
  Optional<Recommendation> findFirstByActivityIdOrderByCreatedAtDesc(String activityId);
}
