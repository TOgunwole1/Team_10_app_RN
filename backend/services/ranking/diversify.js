// MMR-ish diversification pass.
// Constraints:
//   - no 3 consecutive same-creator
//   - max 2 consecutive same-genre

function diversify(scored, limit) {
  const out = [];
  // Keep a working list; we re-pick greedily.
  const pool = scored.slice();
  while (out.length < limit && pool.length > 0) {
    const last1 = out[out.length - 1];
    const last2 = out[out.length - 2];

    let pickedIdx = -1;
    for (let i = 0; i < pool.length; i++) {
      const cand = pool[i].trailer;
      const cid = cand.game?.creatorId || cand.game?.creator?.id;
      const genre = cand.game?.genre;

      if (last1 && last2) {
        const l1c = last1.trailer.game?.creatorId || last1.trailer.game?.creator?.id;
        const l2c = last2.trailer.game?.creatorId || last2.trailer.game?.creator?.id;
        if (cid && l1c === cid && l2c === cid) continue; // would be 3-in-a-row creator
        const l1g = last1.trailer.game?.genre;
        const l2g = last2.trailer.game?.genre;
        if (genre && l1g === genre && l2g === genre) continue; // 3 same genre
      }
      pickedIdx = i;
      break;
    }
    if (pickedIdx === -1) {
      // Nothing satisfies constraints — relax and take the best remaining.
      pickedIdx = 0;
    }
    out.push(pool[pickedIdx]);
    pool.splice(pickedIdx, 1);
  }
  return out;
}

module.exports = { diversify };
