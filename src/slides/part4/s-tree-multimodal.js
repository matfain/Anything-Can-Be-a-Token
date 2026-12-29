/* S25 Impact on Multimodal Models: section 4's opener. The citation tree in the opener view:
 * the Multimodal papers (CLIP, LLaVA) bright, the papers they came from half-faded, everything else faint. No builds. */
(function () {
  Deck.slide({
    id: 's-tree-multimodal',
    part: 5,
    title: 'Impact on Multimodal Models',
    cite: 'full references at the end',
    render() { return C.tree(); },
    mount(el) {
      const api = C.treeApi(el);
      return { update() { api.set({ focus: 'joint' }); } };
    },
  });
})();
