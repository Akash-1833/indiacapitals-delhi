package com.tatva.graph.service;

import com.tatva.graph.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

/**
 * Service interface for knowledge graph entity operations.
 * All read operations filter by user clearance level.
 */
public interface EntityService {

    EntityResponse createEntity(EntityRequest request);

    List<EntityResponse> batchCreateEntities(List<EntityRequest> requests);

    EntityResponse getEntityById(String id, int userClearance);

    List<EntityResponse> searchEntities(String query, int userClearance, int limit);

    EntityResponse updateEntity(String id, EntityRequest request);

    void archiveEntity(String id);

    NeighborhoodResponse getNeighborhood(String id, int depth, int userClearance);

    PathResponse getShortestPath(String fromId, String toId, int userClearance);

    List<EntityResponse> getEntitiesByDomain(String domain, int userClearance, int limit);

    List<RelationshipResponse> getEntityTimeline(String id, int userClearance);

    /**
     * Bulk import entities from a list of flat maps (CSV/JSON rows) (T5-F33).
     *
     * @param label   the Neo4j label for all imported entities
     * @param records list of maps with entity fields
     * @return import result summary
     */
    Map<String, Object> bulkImportEntities(String label, List<Map<String, Object>> records);

    /**
     * Archive all entities not updated in the given number of days (T5-F30).
     *
     * @param staleDays number of days since last update
     * @return number of entities archived
     */
    int archiveStaleEntities(int staleDays);
}
