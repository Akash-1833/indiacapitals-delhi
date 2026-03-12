"""
TATVA — Embedding Refresh Tracker (T5-F2).

Monitors entity relation counts and triggers re-embedding when an entity
gains more than a configurable threshold of new relations (default: 5).

When an entity's description or relationships change significantly,
its embedding vector becomes stale and needs to be recomputed for
accurate similarity search and entity resolution.
"""

from __future__ import annotations

import time
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Set, Tuple


@dataclass
class EntityRelationSnapshot:
    """Tracks the relation count for an entity at a point in time."""

    entity_id: str
    relation_count_at_embed: int
    current_relation_count: int
    last_embedded_at: float = field(default_factory=time.time)

    @property
    def new_relations_since_embed(self) -> int:
        return max(0, self.current_relation_count - self.relation_count_at_embed)


class EmbeddingRefreshTracker:
    """
    Tracks which entities need re-embedding based on relation count changes.

    An entity should be re-embedded when:
    1. It gains > threshold new relations since last embedding
    2. Its description changes significantly
    3. It has never been embedded

    This tracker maintains an in-memory index of entity → relation counts.
    In production, this would be backed by Redis or a database table.
    """

    DEFAULT_THRESHOLD: int = 5

    def __init__(self, threshold: int = DEFAULT_THRESHOLD) -> None:
        self._threshold = threshold
        # entity_id → EntityRelationSnapshot
        self._snapshots: Dict[str, EntityRelationSnapshot] = {}
        # Set of entity IDs that need re-embedding
        self._refresh_queue: Set[str] = set()

    @property
    def threshold(self) -> int:
        return self._threshold

    def record_embedding(
        self, entity_id: str, relation_count: int
    ) -> None:
        """Record that an entity was just embedded with the given relation count."""
        self._snapshots[entity_id] = EntityRelationSnapshot(
            entity_id=entity_id,
            relation_count_at_embed=relation_count,
            current_relation_count=relation_count,
            last_embedded_at=time.time(),
        )
        self._refresh_queue.discard(entity_id)

    def update_relation_count(
        self, entity_id: str, new_count: int
    ) -> bool:
        """
        Update the current relation count for an entity.

        Returns True if the entity now needs re-embedding.
        """
        if entity_id not in self._snapshots:
            # Never embedded — needs embedding
            self._snapshots[entity_id] = EntityRelationSnapshot(
                entity_id=entity_id,
                relation_count_at_embed=0,
                current_relation_count=new_count,
            )
            self._refresh_queue.add(entity_id)
            return True

        snapshot = self._snapshots[entity_id]
        snapshot.current_relation_count = new_count

        if snapshot.new_relations_since_embed >= self._threshold:
            self._refresh_queue.add(entity_id)
            return True

        return False

    def increment_relation_count(self, entity_id: str) -> bool:
        """
        Increment the relation count for an entity by 1.

        Returns True if the entity now needs re-embedding.
        """
        if entity_id not in self._snapshots:
            return self.update_relation_count(entity_id, 1)

        snapshot = self._snapshots[entity_id]
        snapshot.current_relation_count += 1

        if snapshot.new_relations_since_embed >= self._threshold:
            self._refresh_queue.add(entity_id)
            return True

        return False

    def get_entities_needing_refresh(self) -> List[str]:
        """Get all entity IDs that need re-embedding."""
        return list(self._refresh_queue)

    def get_refresh_queue_size(self) -> int:
        """Get the number of entities waiting for re-embedding."""
        return len(self._refresh_queue)

    def get_snapshot(self, entity_id: str) -> Optional[EntityRelationSnapshot]:
        """Get the snapshot for a specific entity."""
        return self._snapshots.get(entity_id)

    def clear_refresh_queue(self) -> int:
        """Clear the refresh queue and return the count of cleared items."""
        count = len(self._refresh_queue)
        self._refresh_queue.clear()
        return count

    def get_stats(self) -> Dict:
        """Get tracker statistics."""
        return {
            "total_tracked": len(self._snapshots),
            "needs_refresh": len(self._refresh_queue),
            "threshold": self._threshold,
        }


# Module-level singleton
embedding_refresh_tracker = EmbeddingRefreshTracker()
