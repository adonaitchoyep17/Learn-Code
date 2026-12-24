/**
 * Sérialise une valeur JSON pour l'embarquer dans un document HTML.
 * Échappe <, >, &, U+2028 et U+2029 pour empêcher une sortie de balise
 * (`</script>`) ou une rupture de ligne JavaScript.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeJsonForHtml(value) {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}
