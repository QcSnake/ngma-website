/* Körs före första målningen så sidan inte blinkar fel färg.
   Ligger i egen fil, inte inline, eftersom sajtens CSP inte
   tillåter inline-script. Ändra inte tillbaka till en <script>-tagg
   i huvudet, den blockeras i drift. */
(function () {
  var d = document.documentElement;
  d.classList.add("js");
  try {
    var saved = localStorage.getItem("tema");
    if (saved === "dark" || saved === "light") { d.dataset.theme = saved; return; }
  } catch (e) {}
  var stamped = d.getAttribute("data-theme");
  if (stamped === "dark" || stamped === "light") return;
  /* Sajten startar alltid i dagsläge om inget val är sparat, oavsett
     vad besökarens system är satt till. */
  d.dataset.theme = "light";
})();
