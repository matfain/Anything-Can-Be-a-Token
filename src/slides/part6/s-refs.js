/* Backup: References (not presented; unnumbered, after Questions). Every paper used in the deck, in tree order,
 * plus the Nobel Prize page (S34). Data: DATA.summary.references. */
Deck.slide({
  id: 's-refs',
  part: 7,
  title: 'References',
  numbered: false,
  numLabel: 'backup',
  render() {
    // keep each venue with its year (no orphan year on the next line)
    const item = (r) => `<li>${C.esc(r).replace(/ (\S+) (\d{4}\.)$/, ' $1&nbsp;$2')}</li>`;
    return `<ol class="abs refs" style="left:112px;right:112px;top:160px">${DATA.summary.references.map(item).join('')}</ol>`;
  },
});
