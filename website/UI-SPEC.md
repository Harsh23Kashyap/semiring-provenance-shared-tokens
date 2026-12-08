# UI spec: proof trees under a red pencil

## Audience and job

Readers who know databases or logic and want to check two things in a few minutes: what the paper by Gradel and Tannen (arXiv 2412.07986v1) shows about provenance polynomials for first-order logic, and what our measurement adds. The job of the page: read the question and both results on the first screen, then pick one real random graph, see its proof trees, see which ones the quotient p p-bar = 0 deletes, and export that case for a checker.

## Research object and direction

The object is a provenance polynomial in N[X, X-bar]: a sum of monomials, one per proof tree of a sentence, where p and p-bar are a positive and a negative token. The quotient p p-bar = 0 deletes every monomial that holds both. This reads like a galley proof marked by an editor: lines of terms, some struck through in red. So the world is a typeset proof sheet on warm paper, graphite text, and one red pencil that only ever means "deleted by the quotient".

- Character: exact, quiet, marked by hand.
- Moment: the proof tally of the selected graph, where each witness choice is a row and a struck row shows the clashing token pair.
- Signature: the dele strike. A red line through a monomial, used only for quotient deletions, nowhere else on the page.

## Type pairing

Big Caslon for headings, Charter for running text, Avenir Next for labels and controls, Menlo for polynomials, tokens, seeds and figures (system stacks, no web fonts). Headings at weight 400 to 500. Tabular figures for every number.

## Palette and contrast

Paper #f7f3ea, raised sheet #fffdf8, graphite text #2b2722, muted text #5e574d, hairline #d8d0c2, red pencil accent #9f1708. Dark scheme: ink #1b1916, sheet #24211d, text #ece6da, muted #b5ab9b, hairline #4a443b, accent #f07a62. All text pairs are declared in palette.json and checked by `prt contrast` (body text 4.5:1 or more; the accent on paper is above 7:1).

## Spacing

4px grid. Page edge 24 on phone, 32 on desktop. Sections 48 apart, items inside a section 12 to 16 apart. Sheet padding 24.

## Layout archetype

Galley-proof split. First screen: question and the two results on the left, the saved example graph's struck proof tally on the right. Then the paper half beside our half, each under a heading that names its own setting. Then one measured chart (removed share per graph by vertex count). Then the graph bench (graph list, evidence sheet, token-scheme compare, export). Then closed disclosures for methods, limits, evidence and sources. Stacks to one column below 900px and at 200% text.

## Signature visualisation

The proof tally: for a graph on n vertices, one row per vertex x listing its witnesses y. A visitor picks one witness per vertex (a proof tree). The resulting monomial is written in source-shared tokens; if it contains some s_u and s_u-bar, the monomial is struck in red and the clashing pair is named. Under per-fact tokens the same proof tree never clashes.

## Control states

Buttons and selects 44px tall, focus ring 3px graphite with 2px offset, hover is a surface step, pressed is a darker surface. Disabled export is never shown; export always works on the selected graph. Loading text with aria-busy, an explained error with a Retry button.

## Motion

One user-started walk through the vertices of the selected graph (finite: n steps), pausable, stops on hidden tabs; under reduced motion the play button is hidden and the full tally is shown. No other animation.

## Copy tone

Plain statements with denominators. Every study number is read from claims.json through data.json. Labels in sentence case, no trailing periods on buttons. No model-generated or scraped text appears on this site, so no redaction is needed.

## References used

1. The paper's own Fig. 1 layout of a polynomial as a sum of monomials: decided that monomials are shown as written terms, not as bars.
2. Printed proofreading marks (the dele stroke through set type): decided the red strike as the single meaning of the accent.
3. Unslop signs list (Damir Sokolovsky, CC BY 4.0): decided quiet chrome, no gradients or glows, one accent per screen, sentence-case labels.
4. Tufte-style dot plots with one highlight: decided the chart shows every graph as a dot with the mean as one mark per size, no extra series.
