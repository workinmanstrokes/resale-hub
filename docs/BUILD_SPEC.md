# Resale Hub / Diddler Deals — one-page build spec

Written in response to the Game Test Lab review (VEX, 3.3/10): the idea was
clear but the loop, inventory, trust system, and monetisation were not
described anywhere a tester — or a buyer — could check. This page is the
locked description. If code and this spec disagree, that is a bug in one
of them; fix it, don't quietly drift.

## What this is (and is not)

- **A real storefront plus a seller tool, not a simulation.** Real items,
  real money, real shipping. There is no virtual stock, haggling game,
  paper-clip progression, or simulated flipping.
- **Single seller.** The shop ("Diddler Deals", by Diddlerrr) sells the
  owner's own items: trading cards, games, and other resale finds the
  owner actually has in hand. It is not an open marketplace — third
  parties cannot list, and there is no buyer/seller matching to police.
- **Scope boundary.** No tickets, no digital/PLR products, no general
  classifieds, no other sellers until this spec is rewritten on purpose.
  Unsupported marketplaces (Facebook Marketplace, Poshmark, Mercari,
  OfferUp, Depop) are never faked; Etsy is search-only (no listing API).

## The core loop

Seller loop (the product's reason to exist):

1. **Find** — search eBay + Etsy in one list, ranked by total price
   (item + shipping), best deal flagged. Buying the source item is
   always manual, outside the app; nothing auto-buys.
2. **List** — create a listing (photo, title, description, price,
   condition, category), then publish it to the seller's own eBay
   account and/or flag it for the Diddler Deals storefront.
3. **Sell** — buyer checks out; seller ships; listing is marked
   sold/delisted so the same item never sells twice.
4. **Repeat with evidence** — sold price vs. source cost is the margin
   record that decides what to hunt next.

Buyer loop (storefront): browse/search/filter real listings → item page
(photo, condition, category, stock, price) → cart → Stripe checkout →
order-confirmation page + Stripe receipt email → seller ships to the
address entered at checkout.

Success looks like: a deal found in Search becomes a live listing the
same day, and a buyer can go from shop front to paid confirmation
without asking the seller a single question.

## Trust and money rules (published in the UI at `web/trust.html`)

- **Prices** are the seller's listed price in USD. The cart re-checks
  every price against the shop before payment; shipping (flat rate when
  configured) and the final total are shown on the Stripe checkout page
  before the buyer pays. No hidden fees are added after that total.
- **Payment** is Stripe Checkout only. The shop never sees or stores a
  card number. There is **no escrow** — payment goes to the seller
  through Stripe, and the confirmation page + Stripe receipt are the
  buyer's proof of order.
- **Seller identity** is one named seller (Diddlerrr), reachable through
  the Support page. Condition, category, and stock are shown on every
  listing; a listing with no photo or no condition does not get flagged
  for the storefront.
- **Returns/problems**: contact the seller via Support with the order
  details; items that arrive not as described are made right by the
  seller (refund or replacement). eBay purchases follow eBay's own
  buyer-protection and the seller's eBay business policies instead.
- **No auto-buying, no auto-publishing.** Every publish and every
  purchase is an explicit human confirmation.

## Monetisation

- The maker earns the **resale margin**: sale price minus source cost,
  shipping, and platform/payment fees.
- Buyers pay **no commission, listing fee, subscription, or ads**.
  Stripe processing is borne by the seller; eBay fees apply only to
  sales made on eBay, under eBay's rules.
- No paid automation or market-advantage upsells. If a paid tier ever
  exists, it must expand a loop that already works free — never sell
  skipping it.

## Inventory and the empty-storefront rule

- **Never seed fake listings.** No placeholder, sample, or photographed
  stock the seller does not own — a thin-but-real shop beats a fake-full
  one, and fake listings would break the trust rules above.
- **Launch gate instead**: before promoting the shop, the seller lists
  **20–30 real, priced, photographed items across 3–4 categories**
  (e.g. trading cards, video games, tools/gear, collectibles), each
  with condition and stock set. Until then the empty state says so
  plainly and points to Support.
- Findability is part of the product: keyword search, condition filter,
  category filter, and price sorting on the shop front; every card
  shows photo, price, condition, category, and low-stock state.

## Retention (honest version)

No streaks, loot, or randomised stock — this is a shop, not a game.
Buyers come back for **new real listings** (the seller lists as finds
come in) and a shop that answers trust questions up front. The seller
comes back because Search → List → Sell is one sitting, and the margin
record shows what is worth hunting. Anything beyond that (saved
searches, new-listing alerts) is roadmap, not shipped, and must be
labelled as such until it exists.

## Differentiation

RE/SELL and Reseller Simulator are flip *games*; StubHub is a ticket
marketplace whose credibility is support and legitimacy at scale.
Resale Hub's wedge is narrower and real: one seller, deal-finding and
listing in the same tool, direct checkout with published trust/money
rules, and zero fake inventory or fake marketplace support.

## How the next review should judge it

See `docs/TESTER_REVIEW.md`: end-to-end loop script (list → find by
search → buy → confirmation), screenshot list, desktop + mobile device
matrix, and playtest goals. Judge the loop on that evidence, not on
this spec alone.
