/* S30 Impact on the Frontiers: section 5's opener. The citation tree in the opener view:
 * the Frontiers papers (DALL·E, AlphaFold 2, RT-2) bright, the papers they came from half-faded. No builds. */
(function () {
  Deck.slide({
    id: 's-tree-frontiers',
    part: 6,
    title: 'Impact on the Frontiers',
    cite: 'full references at the end',
    render() { return C.tree(); },
    mount(el) {
      const api = C.treeApi(el);
      return { update() { api.set({ focus: 'gen' }); } };
    },
  });
})();
