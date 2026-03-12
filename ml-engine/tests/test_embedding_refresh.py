"""Tests for TATVA T5-F2 — Embedding Refresh Tracker."""

import pytest
from app.nlp.embedding_refresh import (
    EmbeddingRefreshTracker,
    embedding_refresh_tracker,
)


class TestEmbeddingRefreshTracker:
    """Core tracker functionality."""

    def setup_method(self):
        self.tracker = EmbeddingRefreshTracker(threshold=5)

    def test_record_embedding_stores_snapshot(self):
        self.tracker.record_embedding("entity-1", 10)
        stats = self.tracker.get_stats()
        assert stats["total_tracked"] == 1

    def test_increment_below_threshold_returns_false(self):
        self.tracker.record_embedding("e1", 0)
        result = self.tracker.increment_relation_count("e1")
        assert result is False

    def test_increment_at_threshold_returns_true(self):
        self.tracker.record_embedding("e1", 0)
        for _ in range(5):
            result = self.tracker.increment_relation_count("e1")
        assert result is True

    def test_increment_adds_to_refresh_queue(self):
        self.tracker.record_embedding("e1", 0)
        for _ in range(5):
            self.tracker.increment_relation_count("e1")
        queue = self.tracker.get_entities_needing_refresh()
        assert "e1" in queue

    def test_update_relation_count_bulk(self):
        self.tracker.record_embedding("e1", 10)
        self.tracker.update_relation_count("e1", 16)
        queue = self.tracker.get_entities_needing_refresh()
        assert "e1" in queue

    def test_update_below_threshold_not_queued(self):
        self.tracker.record_embedding("e1", 10)
        self.tracker.update_relation_count("e1", 13)
        queue = self.tracker.get_entities_needing_refresh()
        assert "e1" not in queue

    def test_untracked_entity_increment(self):
        result = self.tracker.increment_relation_count("unknown")
        # Untracked entity has never been embedded → needs embedding
        assert result is True

    def test_acknowledge_refresh_clears_queue(self):
        self.tracker.record_embedding("e1", 0)
        for _ in range(5):
            self.tracker.increment_relation_count("e1")
        self.tracker.record_embedding("e1", 5)  # re-record resets
        queue = self.tracker.get_entities_needing_refresh()
        assert "e1" not in queue

    def test_custom_threshold(self):
        tracker = EmbeddingRefreshTracker(threshold=2)
        tracker.record_embedding("e1", 0)
        tracker.increment_relation_count("e1")
        result = tracker.increment_relation_count("e1")
        assert result is True

    def test_stats_correct(self):
        self.tracker.record_embedding("e1", 0)
        self.tracker.record_embedding("e2", 0)
        for _ in range(5):
            self.tracker.increment_relation_count("e1")
        stats = self.tracker.get_stats()
        assert stats["total_tracked"] == 2
        assert stats["needs_refresh"] == 1
        assert stats["threshold"] == 5


class TestEmbeddingRefreshSingleton:
    """Singleton instance tests."""

    def test_singleton_exists(self):
        assert embedding_refresh_tracker is not None

    def test_singleton_is_tracker(self):
        assert isinstance(embedding_refresh_tracker, EmbeddingRefreshTracker)
