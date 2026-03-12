"""
TATVA NLP Service — Open Information Extraction routes.

T5-F1: Discovers unknown relation types not in the predefined schema.
Stores as UNKNOWN_RELATION with the extracted predicate text for human review.
"""

from typing import Dict, List, Optional

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.models.relation_models import ExtractedRelation
from app.nlp.open_ie import open_ie

router = APIRouter(prefix="/nlp/openie", tags=["Open Information Extraction"])


class OpenIERequest(BaseModel):
    """Input for Open IE extraction."""

    text: str = Field(
        ...,
        min_length=1,
        max_length=50000,
        description="Text to extract open triples from.",
    )
    entities: Optional[List[Dict]] = Field(
        default=None,
        description="Pre-extracted entities (optional).",
    )


class OpenIEResponse(BaseModel):
    """Output from Open IE extraction."""

    relations: List[ExtractedRelation] = Field(
        default_factory=list,
        description="Extracted relations (both known and unknown types).",
    )
    unknown_count: int = Field(
        default=0,
        description="Number of relations with UNKNOWN_RELATION type.",
    )
    known_count: int = Field(
        default=0,
        description="Number of relations with known typed relations.",
    )


@router.post("/extract", response_model=OpenIEResponse)
async def extract_open_relations(request: OpenIERequest) -> OpenIEResponse:
    """
    Extract all (subject, predicate, object) triples using Open IE.

    Unlike the typed relation extraction endpoint, this discovers
    unknown relation types and stores them with their raw predicate text
    for human review and ontology extension.
    """
    relations = open_ie.extract_open_triples(
        text=request.text,
        known_entities=request.entities,
    )

    unknown = sum(1 for r in relations if r.predicate == "UNKNOWN_RELATION")
    known = len(relations) - unknown

    return OpenIEResponse(
        relations=relations,
        unknown_count=unknown,
        known_count=known,
    )
