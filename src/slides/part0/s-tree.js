/* S5 Impact on the Entire Field: the citation tree (C.tree, DATA.tree).
 * Build 0 = only the root lit · 1–5 the sections light up and stay lit (Language, Vision, Spread,
 * Multimodal, Frontiers). Each section then opens with its own tree slide ("Impact on …"). */
(function () {
  const ORDER = ['text', 'image', 'spread', 'joint', 'gen'];

  Deck.slide({
    id: 's-tree',
    part: 1,
    title: 'Impact on the Entire Field',
    cite: 'full references at the end',
    builds: ORDER.length,
    render() { return C.tree(); },
    mount(el) {
      const api = C.treeApi(el);
      return { update(b) { api.set({ lit: ORDER.slice(0, b) }); } };
    },
  });
})();
