"""
BLACKJACK.AI — Table Orchestrator
Central game loop managing a single table's lifecycle.
Server-authoritative: all game logic runs here.
"""

import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Dict, List, Optional, Tuple

from app.core.game_engine.deck import Card, Shoe
from app.core.game_engine.hand import HandResult
from app.core.game_engine.payout import PayoutCalculator
from app.core.game_engine.rules import TableRules


class TablePhase(str, Enum):
    WAITING = "waiting"          # Waiting for players
    BETTING = "betting"          # Players placing bets
    DEALING = "dealing"          # Initial deal
    PLAYER_TURN = "player_turn"  # Players acting
    DEALER_TURN = "dealer_turn"  # Dealer playing
    PAYOUT = "payout"            # Calculating payouts
    ROUND_END = "round_end"      # Round complete


@dataclass
class PlayerSeat:
    """Player state at a table."""
    user_id: str
    username: str
    seat_index: int
    chips: int
    hands: List[HandResult] = field(default_factory=list)
    current_hand_index: int = 0
    is_active: bool = True
    is_connected: bool = True
    insurance_bet: int = 0

    @property
    def current_hand(self) -> Optional[HandResult]:
        if self.hands and self.current_hand_index < len(self.hands):
            return self.hands[self.current_hand_index]
        return None

    @property
    def all_hands_complete(self) -> bool:
        return all(h.is_complete for h in self.hands)


class Table:
    """
    Server-authoritative blackjack table.
    Manages complete game state for one table instance.
    """

    def __init__(self, table_id: str = None, rules: TableRules = None):
        self.table_id = table_id or str(uuid.uuid4())
        self.rules = rules or TableRules()
        self.shoe = Shoe(
            deck_count=self.rules.deck_count,
            penetration=self.rules.penetration,
        )
        self.payout_calc = PayoutCalculator(self.rules)

        # State
        self.phase: TablePhase = TablePhase.WAITING
        self.players: Dict[str, PlayerSeat] = {}  # user_id -> PlayerSeat
        self.dealer_hand: HandResult = HandResult()
        self.round_number: int = 0
        self.active_player_id: Optional[str] = None
        self.round_history: List[dict] = []

        # Spectators (user_ids)
        self.spectators: List[str] = []

    # ─── Player Management ───

    def add_player(self, user_id: str, username: str, chips: int) -> Optional[int]:
        """Add player to next available seat. Returns seat index or None."""
        if user_id in self.players:
            return self.players[user_id].seat_index
        if len(self.players) >= self.rules.max_players:
            return None

        occupied = {p.seat_index for p in self.players.values()}
        seat_index = next(
            i for i in range(self.rules.max_players) if i not in occupied
        )

        self.players[user_id] = PlayerSeat(
            user_id=user_id,
            username=username,
            seat_index=seat_index,
            chips=chips,
        )
        return seat_index

    def remove_player(self, user_id: str) -> None:
        """Remove player from table."""
        self.players.pop(user_id, None)

    def add_spectator(self, user_id: str) -> None:
        """Add spectator."""
        if user_id not in self.spectators:
            self.spectators.append(user_id)

    def remove_spectator(self, user_id: str) -> None:
        """Remove spectator."""
        if user_id in self.spectators:
            self.spectators.remove(user_id)

    # ─── Game Flow ───

    def start_betting_phase(self) -> dict:
        """Transition to betting phase."""
        if len(self.players) == 0:
            raise ValueError("No players at table")

        self.phase = TablePhase.BETTING
        self.round_number += 1

        # Reset hands
        for player in self.players.values():
            player.hands = []
            player.current_hand_index = 0
            player.insurance_bet = 0

        self.dealer_hand = HandResult()

        return self._state_snapshot()

    def place_bet(self, user_id: str, amount: int) -> bool:
        """Place bet for a player. Validates server-side."""
        if self.phase != TablePhase.BETTING:
            return False
        player = self.players.get(user_id)
        if not player:
            return False
        if not self.rules.validate_bet(amount, player.chips):
            return False

        player.hands = [HandResult(bet=amount)]
        player.chips -= amount
        return True

    def deal_initial(self) -> dict:
        """Deal initial cards. Server-authoritative."""
        self.phase = TablePhase.DEALING

        # Deal 2 cards to each player, 2 to dealer
        active_players = [
            p for p in self.players.values()
            if p.hands and p.hands[0].bet > 0
        ]

        for _ in range(2):
            for player in active_players:
                card = self.shoe.deal()
                player.hands[0].add_card(card)
            self.dealer_hand.add_card(self.shoe.deal())

        # Check for dealer blackjack peek (if upcard is ace or 10)
        dealer_upcard = self.dealer_hand.cards[0]

        # Transition to player turns
        self.phase = TablePhase.PLAYER_TURN
        self._set_next_active_player()

        return self._state_snapshot()

    def player_action(self, user_id: str, action: str) -> dict:
        """
        Process player action. Server validates ALL actions.
        Actions: hit, stand, double, split, surrender, insurance
        """
        if self.phase != TablePhase.PLAYER_TURN:
            raise ValueError("Not player turn phase")
        if user_id != self.active_player_id:
            raise ValueError("Not your turn")

        player = self.players[user_id]
        hand = player.current_hand
        if not hand:
            raise ValueError("No active hand")

        if action == "hit":
            self._action_hit(player, hand)
        elif action == "stand":
            self._action_stand(player, hand)
        elif action == "double":
            self._action_double(player, hand)
        elif action == "split":
            self._action_split(player, hand)
        elif action == "surrender":
            self._action_surrender(player, hand)
        elif action == "insurance":
            self._action_insurance(player)
        else:
            raise ValueError(f"Invalid action: {action}")

        # Check if player's all hands are done
        if player.all_hands_complete:
            self._advance_to_next_player()

        return self._state_snapshot()

    # ─── Actions (Server-Authoritative) ───

    def _action_hit(self, player: PlayerSeat, hand: HandResult) -> None:
        card = self.shoe.deal()
        hand.add_card(card)
        if hand.is_busted or hand.score == 21:
            self._advance_hand(player)

    def _action_stand(self, player: PlayerSeat, hand: HandResult) -> None:
        hand.is_standing = True
        self._advance_hand(player)

    def _action_double(self, player: PlayerSeat, hand: HandResult) -> None:
        if not self.rules.can_double(hand):
            raise ValueError("Cannot double")
        if player.chips < hand.bet:
            raise ValueError("Insufficient chips to double")

        player.chips -= hand.bet
        hand.bet *= 2
        hand.is_doubled = True
        card = self.shoe.deal()
        hand.add_card(card)
        hand.is_standing = True
        self._advance_hand(player)

    def _action_split(self, player: PlayerSeat, hand: HandResult) -> None:
        split_count = len(player.hands) - 1
        if not self.rules.can_split(hand, split_count):
            raise ValueError("Cannot split")
        if player.chips < hand.bet:
            raise ValueError("Insufficient chips to split")

        # Create new hand with second card
        second_card = hand.cards.pop()
        new_hand = HandResult(bet=hand.bet, is_split=True)
        new_hand.add_card(second_card)
        hand.is_split = True

        player.chips -= hand.bet

        # Deal one card to each split hand
        hand.add_card(self.shoe.deal())
        new_hand.add_card(self.shoe.deal())

        # Insert new hand after current
        insert_idx = player.current_hand_index + 1
        player.hands.insert(insert_idx, new_hand)

        # Check if split aces (no further action allowed)
        if not self.rules.allow_hit_split_aces and second_card.is_ace:
            hand.is_standing = True
            new_hand.is_standing = True

    def _action_surrender(self, player: PlayerSeat, hand: HandResult) -> None:
        dealer_shows_ace = self.dealer_hand.cards[0].is_ace
        if not self.rules.can_surrender(hand, dealer_shows_ace):
            raise ValueError("Cannot surrender")
        hand.is_surrendered = True

    def _action_insurance(self, player: PlayerSeat) -> None:
        if not self.dealer_hand.cards[0].is_ace:
            raise ValueError("Insurance only when dealer shows ace")
        insurance_amount = player.current_hand.bet // 2
        if player.chips < insurance_amount:
            raise ValueError("Insufficient chips for insurance")
        player.chips -= insurance_amount
        player.insurance_bet = insurance_amount

    # ─── Hand/Player Advancement ───

    def _advance_hand(self, player: PlayerSeat) -> None:
        """Move to next hand for this player (after split)."""
        if player.current_hand_index < len(player.hands) - 1:
            player.current_hand_index += 1
        else:
            pass  # All hands done, will be caught by all_hands_complete

    def _advance_to_next_player(self) -> None:
        """Move to next active player or dealer turn."""
        next_player = self._get_next_player_after(self.active_player_id)
        if next_player:
            self.active_player_id = next_player
        else:
            self._play_dealer()

    def _set_next_active_player(self) -> None:
        """Set first active player."""
        sorted_players = sorted(
            self.players.values(), key=lambda p: p.seat_index
        )
        for player in sorted_players:
            if player.hands and not player.all_hands_complete:
                self.active_player_id = player.user_id
                return
        # All players done (all blackjack), go to dealer
        self._play_dealer()

    def _get_next_player_after(self, current_id: str) -> Optional[str]:
        """Get next player who still needs to act."""
        sorted_players = sorted(
            self.players.values(), key=lambda p: p.seat_index
        )
        found_current = False
        for player in sorted_players:
            if player.user_id == current_id:
                found_current = True
                continue
            if found_current and player.hands and not player.all_hands_complete:
                return player.user_id
        return None

    # ─── Dealer Logic ───

    def _play_dealer(self) -> None:
        """Dealer plays according to rules. Server-authoritative."""
        self.phase = TablePhase.DEALER_TURN

        # Check if any player hand is still in play (not busted/surrendered)
        any_active = any(
            not h.is_busted and not h.is_surrendered
            for p in self.players.values()
            for h in p.hands
        )

        if any_active:
            while self.rules.should_dealer_hit(self.dealer_hand):
                self.dealer_hand.add_card(self.shoe.deal())

        self._calculate_payouts()

    def _calculate_payouts(self) -> None:
        """Calculate and distribute payouts. Server-authoritative."""
        self.phase = TablePhase.PAYOUT
        round_results = []

        for player in self.players.values():
            player_results = []
            for hand in player.hands:
                payout, outcome = self.payout_calc.calculate(hand, self.dealer_hand)

                # Bet was already deducted at place_bet time.
                # Return bet + net payout based on outcome:
                if outcome == "win":
                    player.chips += hand.bet * 2  # Return bet + winnings
                elif outcome == "blackjack":
                    bj_payout = int(hand.bet * self.rules.blackjack_payout)
                    player.chips += hand.bet + bj_payout
                elif outcome == "push":
                    player.chips += hand.bet  # Return bet
                elif outcome == "surrender":
                    player.chips += hand.bet // 2  # Return half
                # loss/bust: bet already deducted, nothing returned

                player_results.append({
                    "hand_index": player.hands.index(hand),
                    "outcome": outcome,
                    "payout": payout,
                    "score": hand.score,
                })

            # Insurance payout
            if player.insurance_bet > 0:
                ins_payout = self.payout_calc.calculate_insurance(
                    player.insurance_bet, self.dealer_hand.is_blackjack
                )
                player.chips += player.insurance_bet + ins_payout if ins_payout > 0 else 0
                player_results.append({
                    "type": "insurance",
                    "payout": ins_payout,
                })

            round_results.append({
                "user_id": player.user_id,
                "username": player.username,
                "results": player_results,
                "chips_after": player.chips,
            })

        self.round_history.append({
            "round": self.round_number,
            "dealer_hand": self.dealer_hand.to_dict(),
            "results": round_results,
        })

        self.phase = TablePhase.ROUND_END

    # ─── State Serialization ───

    def _state_snapshot(self) -> dict:
        """Full table state for server persistence."""
        return {
            "table_id": self.table_id,
            "phase": self.phase.value,
            "round_number": self.round_number,
            "active_player_id": self.active_player_id,
            "dealer_hand": self._dealer_state_for_phase(),
            "players": {
                uid: self._player_state(p)
                for uid, p in self.players.items()
            },
            "rules": self.rules.to_dict(),
            "shoe_remaining": self.shoe.remaining,
        }

    def _dealer_state_for_phase(self) -> dict:
        """Dealer hand visibility depends on phase."""
        if self.phase in (TablePhase.DEALER_TURN, TablePhase.PAYOUT, TablePhase.ROUND_END):
            return self.dealer_hand.to_dict()
        # During player turns, only show upcard
        if self.dealer_hand.cards:
            return {
                "cards": [self.dealer_hand.cards[0].to_dict(), {"rank": "?", "suit": "?"}],
                "score": "?",
                "card_count": 2,
            }
        return {"cards": [], "score": 0}

    def _player_state(self, player: PlayerSeat) -> dict:
        return {
            "user_id": player.user_id,
            "username": player.username,
            "seat_index": player.seat_index,
            "chips": player.chips,
            "hands": [h.to_dict() for h in player.hands],
            "current_hand_index": player.current_hand_index,
            "is_active": player.user_id == self.active_player_id,
            "is_connected": player.is_connected,
        }

    def get_player_view(self, user_id: str) -> dict:
        """Get state from a specific player's perspective."""
        state = self._state_snapshot()
        # Players can see their own cards, limited view of others during play
        return state

    def get_spectator_view(self) -> dict:
        """Get state for spectators (all cards visible after round)."""
        return self._state_snapshot()
