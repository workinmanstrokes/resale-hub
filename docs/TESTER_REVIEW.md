# Tester review pack — Resale Hub / Diddler Deals

What to hand the next Game Test Lab reviewer so the core loop is judged
on evidence, not description. Companion to `docs/BUILD_SPEC.md` (what
the product is) — this file is how to prove it works.

## Feature list under test

- Shop front (`web/index.html`): keyword search, condition filter,
  category filter (built from real listing categories), price sort,
  result count, honest empty states (no listings vs. no matches).
- Item page (`web/item.html`): photos, price, condition, category,
  stock, quantity, add-to-cart / buy-now, share links.
- Cart + Stripe checkout (`web/cart.html`): prices re-checked server-side,
  shipping + total confirmed on Stripe's page, shop never sees card data.
- Order confirmation (`web/success.html`): paid status, itemised total,
  shipping note, Stripe receipt email.
- Trust & money page (`web/trust.html`): seller, fees, payment, returns,
  support — linked from shop front, item page, and footer.
- Seller side (mobile app + backend): eBay/Etsy deal search, listing
  creation with photos, publish to the seller's own eBay account,
  My Listings edit/republish/delete. Etsy is search-only by API design.

## End-to-end loop script (run before adding features)

Use a real item the seller owns, or a Stripe test-mode listing clearly
removed afterwards. Never leave test/fake listings live.

1. **Create** a listing with at least one real photo, price, condition,
   and category; flag it for the storefront.
2. **Find** it from the shop front three ways: keyword search, category
   filter, and price sort. Confirm the card shows photo, price,
   condition, category, and stock.
3. **Open** the item page; confirm condition/stock/price match the
   listing and the trust note links to the trust page.
4. **Buy** it (Stripe test card in test mode): add to cart, check out,
   confirm shipping + total on the Stripe page before paying.
5. **Confirm** the sale: confirmation page shows paid status, items,
   and total; Stripe receipt email arrives; stock/order state updates
   so the item cannot be sold twice.
6. **Break it on purpose**: cancel checkout (cart survives), search a
   nonsense term (empty state, not fake results), open a sold-out or
   unflagged item URL (404, not a stale buy button).

Record pass/fail per step with the listing ID and order/session ID.

## Screenshots to supply

Desktop and mobile (phone width, no zoom) for each:

- [ ] Shop front with real listings + filters visible
- [ ] Shop front empty state (only if genuinely empty — say so)
- [ ] Item page (photo, price, condition, trust note)
- [ ] Cart with subtotal and checkout button
- [ ] Stripe checkout showing shipping + final total
- [ ] Order confirmation page
- [ ] Trust & money page
- [ ] Seller: deal search results and listing/publish screen

## Browser / device matrix

| Surface | Targets |
|---|---|
| Storefront web | Chrome desktop, Safari desktop, Chrome Android (phone), Safari iOS (phone) |
| Seller app | Expo build on Android phone; iOS if available |
| Widths | ~390px phone (must fit, no horizontal scroll/zoom), ~768px tablet, ≥1280px desktop |

## Playtest goals (what "good" means)

- A first-time buyer can state, after 60 seconds on the shop front:
  what is sold, who sells it, how payment/shipping/returns work.
- List → find → buy → confirmation completes with zero seller help and
  zero dead ends; every failure state says what to do next.
- No fake, placeholder, or "coming soon" inventory anywhere.
- Performance: shop front usable on a mid-range phone on mobile data;
  listing photos lazy-load; no layout shift that moves the buy button.

## Evidence template for the submission

- Playable/storefront link + date tested
- This spec (`docs/BUILD_SPEC.md`) and the loop-script results above
- Screenshots (checklist above), labelled desktop/mobile
- Device/browser notes per matrix row, including anything untested
- Known gaps stated plainly (e.g. listing count below the 20–30 launch
  gate, alerts/saved searches not built) — never padded with mock data
