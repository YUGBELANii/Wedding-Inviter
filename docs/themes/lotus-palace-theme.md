# The Lotus Palace — Theme Reference & Design Corrections

## Source reference
Based on the supplied 39-second mobile walkthrough of a wedding invitation featuring an ornate carved palace doorway, warm lantern light, cream drapery, teal water, floating lotus flowers and a small ceremonial boat.

## What to retain
- A memorable palace-doorway opening moment.
- Emerald/teal and antique-gold palette.
- Warm ivory typography and restrained lotus-pink accents.
- A sense of Indian celebration, craft and ceremony.
- A clear invitation-opening action and optional music.

## Problems observed and corrections

| Reference issue | Why it hurts the experience | Lotus Palace correction |
|---|---|---|
| Highly detailed imagery directly behind important text | Competes with names and instructions | Use dark, controlled emerald surfaces and separate ivory paper panels |
| Repeated pond/boat visual across sections | Makes sections feel repetitive and can distract from information | Keep lotus motifs as accents; use distinct visual treatments for letter, date, events, gallery and RSVP |
| Multiple decorative focal points at once | The eye has no clear priority | One focal point per section; names and actions lead |
| Small, low-contrast labels and form copy | Difficult to read on phones | Increase readable contrast, simplify labels and give inputs solid surfaces |
| Oversized decorative framing | Consumes mobile viewport and crowds content | Keep borders narrow and scale ornaments down on small screens |
| Intro and content feel like separate visual systems | The transition can feel abrupt | Carry emerald, gold and ivory through the complete experience |
| Motion is mostly concentrated in the opening | The remaining page feels static | Add gentle entrance float, glimmer, scroll reveals and button feedback |
| Persistent movement can be tiring | Motion sensitivity and battery/performance concerns | Respect `prefers-reduced-motion`; no autoplay audio |

## Visual system
- **Emerald:** `#0E4945` — primary ceremonial surface.
- **Deep teal:** `#082D2D` — depth and footer.
- **Antique gold:** `#C7A96C` — borders, details and actions.
- **Warm ivory:** `#F7F0DF` — readable content surfaces.
- **Lotus pink:** `#C98288` — rare accent only.
- **Ink green:** `#203C37` — body text.

## Section design
1. **Opening:** an emerald ceremonial frame, animated invitation envelope, gold seal and clear recipient greeting.
2. **Hero:** abstract arched doorway framing the couple's names. Avoid a busy full-bleed image behind text.
3. **Letter:** ivory paper card on an emerald field with generous spacing.
4. **Date:** quiet calendar panel with a strong date hierarchy.
5. **Events:** pale sage background, clean event rows and a distinct venue card.
6. **Gallery:** simple ivory photo frames; let uploaded photographs be the visual focus.
7. **RSVP:** deep emerald panel with high-contrast form controls and a gold submit action.

## Motion specification
- Envelope: gentle 5-second float; flap responds to hover/focus.
- Opening copy: short upward fade-in.
- Decorative stars: low-amplitude glimmer.
- Content sections: one-time reveal as they enter the viewport.
- Primary action: small hover lift and focus-visible treatment.
- Reduced motion: disable animation and show all content immediately.
- Audio: user-initiated only; never autoplay.

## Accessibility and responsive rules
- Keep text readable over solid or sufficiently opaque surfaces.
- Maintain visible keyboard focus and meaningful button labels.
- Use touch-friendly controls and avoid horizontal overflow.
- On narrow screens, hide nonessential nav decoration and reduce frame ornament size.
- Reduced-motion preference must not hide content.

## Implementation notes
- Theme key: `lotus-palace`.
- Existing themes remain available and unchanged.
- Theme selection is per wedding.
- Invitation tokens, guest records, RSVP responses, events, gallery and soundtrack data are not altered by theme selection.
