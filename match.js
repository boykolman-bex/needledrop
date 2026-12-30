// Picks the original recording out of a list of search results.
const norm = s => s.toLowerCase().replace(/ø/g, "o").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/&/g, " and ").replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const bare = s => norm(s.replace(/[(\[][^)\]]*[)\]]/g, " ")) || norm(s);
const VARIANT = /karaoke|tribute|\bcover\b|instrumental|remix|\blive\b|made famous|sped up|slowed|acoustic|rerecorded|re recorded/;
function bestMatch(song, results) {
  const a = norm(song.artist), t = bare(song.title);
  const ok = results.filter(r => {
    if (!r.preview) return false;
    const ra = norm(r.artist), rt = norm(r.title);
    return ra && (ra.includes(a) || a.includes(ra)) && (rt.includes(t) || t.includes(bare(r.title)));
  });
  return ok.find(r => !VARIANT.test(norm(r.title).replace(t, ""))) || null;
}
