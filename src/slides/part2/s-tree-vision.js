/* S11 Impact on Vision: section 2's opener. The citation tree in the opener view:
 * the Vision papers bright, the papers they came from half-faded, everything else faint. No builds. */
(function () {
  Deck.slide({
    id: 's-tree-vision',
    part: 3,
    title: 'Impact on Vision',
    cite: 'full references at the end',
    render() { return C.tree(); },
    mount(el) {
      const api = C.treeApi(el);
      return { update() { api.set({ focus: 'image' }); } };
    },
  });
})();
