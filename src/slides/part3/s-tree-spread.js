/* S19 Impact on Audio, Time Series and Tables: section 3's opener. The citation tree in the opener view:
 * the Spread papers bright, the papers they came from half-faded, everything else faint. No builds. */
(function () {
  Deck.slide({
    id: 's-tree-spread',
    part: 4,
    title: 'Impact on Audio, Time Series and Tables',
    cite: 'full references at the end',
    render() { return C.tree(); },
    mount(el) {
      const api = C.treeApi(el);
      return { update() { api.set({ focus: 'spread' }); } };
    },
  });
})();
