"""
BLACKJACK.AI — AI Coaching Engine
Post-game analysis, mistake detection, and optimal play recommendations.
"""

from dataclasses import dataclass
from typing import Dict, List, Optional

from app.ai.probability.calculator import ProbabilityEngine, get_probability_engine
from app.core.game_engine.deck import Card


@dataclass
class MoveAnalysis:
    """Analysis of a single player move."""
    round_number: int
    player_cards: List[dict]
    dealer_upcard: dict
    action_taken: str
    optimal_action: str
    is_mistake: bool
    ev_loss: float  # Expected value lost by suboptimal play
    explanation: str


@dataclass
class SessionReport:
    """Complete session coaching report."""
    total_hands: int
    mistakes: int
    accuracy: float
    total_ev_lost: float
    move_analyses: List[MoveAnalysis]
    skill_rating: str  # "beginner", "intermediate", "advanced", "expert"
    tips: List[str]


class CoachingEngine:
    """
    AI coaching system that analyzes player decisions
    and provides actionable feedback.
    """

    def __init__(self, deck_count: int = 6):
        self.probability_engine = get_probability_engine(deck_count)

    def analyze_move(
        self,
        player_cards: List[Card],
        dealer_upcard: Card,
        action_taken: str,
        can_double: bool = True,
        can_split: bool = False,
    ) -> MoveAnalysis:
        """Analyze a single player decision against optimal play."""
        result = self.probability_engine.get_optimal_action(
            player_cards, dealer_upcard, can_double, can_split
        )

        is_mistake = action_taken != result.optimal_action

        # Calculate EV loss
        ev_map = {
            "hit": result.expected_value_hit,
            "stand": result.expected_value_stand,
            "double": result.expected_value_double,
            "split": result.expected_value_split,
        }
        optimal_ev = ev_map.get(result.optimal_action, 0)
        taken_ev = ev_map.get(action_taken, 0)
        ev_loss = max(0, optimal_ev - taken_ev)

        explanation = self._generate_explanation(
            player_cards, dealer_upcard, action_taken, result.optimal_action, is_mistake
        )

        return MoveAnalysis(
            round_number=0,
            player_cards=[c.to_dict() for c in player_cards],
            dealer_upcard=dealer_upcard.to_dict(),
            action_taken=action_taken,
            optimal_action=result.optimal_action,
            is_mistake=is_mistake,
            ev_loss=ev_loss,
            explanation=explanation,
        )

    def analyze_session(self, hand_history: List[dict]) -> SessionReport:
        """Analyze an entire session of hands."""
        analyses = []
        total_ev_lost = 0.0

        for i, hand_data in enumerate(hand_history):
            player_cards = [Card.from_dict(c) for c in hand_data.get("player_cards", [])]
            dealer_upcard = Card.from_dict(hand_data["dealer_upcard"])
            action_taken = hand_data["action_taken"]

            analysis = self.analyze_move(
                player_cards, dealer_upcard, action_taken
            )
            analysis.round_number = i + 1
            analyses.append(analysis)
            total_ev_lost += analysis.ev_loss

        total_hands = len(analyses)
        mistakes = sum(1 for a in analyses if a.is_mistake)
        accuracy = (total_hands - mistakes) / total_hands if total_hands > 0 else 0

        skill_rating = self._determine_skill_rating(accuracy)
        tips = self._generate_tips(analyses)

        return SessionReport(
            total_hands=total_hands,
            mistakes=mistakes,
            accuracy=accuracy,
            total_ev_lost=total_ev_lost,
            move_analyses=analyses,
            skill_rating=skill_rating,
            tips=tips,
        )

    def _determine_skill_rating(self, accuracy: float) -> str:
        """Determine skill level based on accuracy."""
        if accuracy >= 0.95:
            return "expert"
        if accuracy >= 0.85:
            return "advanced"
        if accuracy >= 0.70:
            return "intermediate"
        return "beginner"

    def _generate_explanation(
        self,
        player_cards: List[Card],
        dealer_upcard: Card,
        action_taken: str,
        optimal_action: str,
        is_mistake: bool,
    ) -> str:
        """Generate human-readable explanation."""
        score = sum(c.value for c in player_cards)
        aces = sum(1 for c in player_cards if c.is_ace)
        while score > 21 and aces > 0:
            score -= 10
            aces -= 1

        dealer_val = dealer_upcard.value

        if not is_mistake:
            return f"Correct! {action_taken.capitalize()} with {score} vs dealer {dealer_val} is optimal."

        explanations = {
            ("hit", "stand"): f"With {score} vs dealer {dealer_val}, standing is better. Dealer is likely to bust.",
            ("stand", "hit"): f"With {score} vs dealer {dealer_val}, hitting is better. Your hand is too weak to stand.",
            ("hit", "double"): f"With {score} vs dealer {dealer_val}, doubling maximizes value. Strong hand + weak dealer.",
            ("stand", "double"): f"With {score} vs dealer {dealer_val}, doubling is optimal. You have advantage.",
        }

        key = (action_taken, optimal_action)
        return explanations.get(
            key,
            f"Optimal play is {optimal_action} with {score} vs dealer {dealer_val}."
        )

    def _generate_tips(self, analyses: List[MoveAnalysis]) -> List[str]:
        """Generate personalized tips based on mistakes."""
        tips = []
        mistake_patterns = {}

        for analysis in analyses:
            if analysis.is_mistake:
                pattern = f"{analysis.action_taken}->{analysis.optimal_action}"
                mistake_patterns[pattern] = mistake_patterns.get(pattern, 0) + 1

        if mistake_patterns.get("stand->hit", 0) > 2:
            tips.append("You tend to stand too early. Against strong dealer upcards (7-A), hit more aggressively with 12-16.")

        if mistake_patterns.get("hit->stand", 0) > 2:
            tips.append("You hit too often. Against weak dealer upcards (2-6), stand on 12-16 and let the dealer bust.")

        if mistake_patterns.get("hit->double", 0) > 1:
            tips.append("Look for doubling opportunities! Double on 10-11 vs weak dealers to maximize value.")

        if not tips:
            if all(not a.is_mistake for a in analyses):
                tips.append("Perfect play! You're playing optimal basic strategy.")
            else:
                tips.append("Keep practicing! Focus on basic strategy for hard totals 12-16.")

        return tips
