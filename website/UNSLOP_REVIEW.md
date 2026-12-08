# Unslop review

Checked against the signs list in Unslop by Damir Sokolovsky (CC BY 4.0, commit 620163e), on the QA screenshots desktop-home.png, phone-text-250.png and tablet-text-200.png (3 opened).

## Direction

- Product: a study page that shows what the quotient p p-bar = 0 does to proof trees when provenance tokens are shared per source vertex.
- Character: exact, quiet, marked by hand.
- World: a typeset galley proof on warm paper with one red pencil.
- Moment: the proof tally of the selected graph, with the struck monomial.
- Signature: the dele strike, a red line through a deleted monomial; the accent is used for nothing else.

## Signs found and fixed

- Copy: "1 witnesses" in the proof tally read as a template string; it now says "1 witness".
- Spacing: page and sheet padding were set in rem, so at 250% text the tally labels fell to about 150px wide; padding is now 16px on phones and 24 to 32px from 40rem up.
- Components: the token-scheme fieldset kept its min-content width and pushed the page 12px wide at 250% text; it now has min-width 0.

## Signs checked and absent

- Surfaces and color: no gradients, glows, blobs or glass; one neutral ramp tinted toward paper; the accent appears only on struck monomials and their verdict line.
- Type: headings at weight 400; labels in sentence case without wide tracking; tabular figures; no italic emphasis.
- Icons: none used, no emoji.
- Copy: no greetings, exclamation marks or hype words; buttons have no trailing periods.
- Components and chart: one chart, one series of grey dots with the mean and 95% interval in graphite, mono axis labels, no badges or pills.
- Motion: one user-started walk through the vertices, finite and pausable, hidden under reduced motion; no load animation.

## Left as is

- The status line "Saved results loaded" stays under the masthead, so the page does not shift when it would be removed.

## QA

First run: 36 passed, 5 failed (250% phone overflow and squeezed column, a duplicate verdict id that broke the scheme step, layout shift in Lighthouse). After the fixes above the second run passed 41 of 41.
