/* S6 Impact on Language Modeling: section 1's opener. The citation tree in the opener view:
 * the Language papers bright, the papers they came from half-faded, everything else faint. No builds. */
(function () {
  Deck.slide({
    id: 's-tree-language',
    part: 2,
    title: 'Impact on Language Modeling',
    cite: 'full references at the end',
    render() { return C.tree(); },
    mount(el) {
      const api = C.treeApi(el);
      return { update() { api.set({ focus: 'text' }); } };
    },
  });
})();
