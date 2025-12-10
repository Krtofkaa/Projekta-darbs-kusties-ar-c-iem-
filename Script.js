// Vienkāršs kopīgais skripts, kas pievieno poga ? visām lapām
(function(){
  // Palīdzības teksts atkarībā no lapas
  function helpTextFor(page) {
    switch (page) {
      case 'index.html':
      case '':
      case '/':
        return "Kā lietot šo vietni:\n\n1) Kreisajā panelī izvēlies veidu (kājām, ritenis utt.).\n2) Nolaižamajā sarakstā izvēlies maršrutu.\n3) Maršruts tiks rādīts kartē. Lai atzīmētu pabeigtu, ielogojies un nospied 'Atzīmēt kā pabeigtu'.";
      case 'login.html':
        return "Padoms:\n1) Atgriezies uz kartes ar saiti '← Atpakaļ uz karti'.\n2) Tur izvēlies veidu un maršrutu.\n3) Lai saglabātu pabeigtu maršrutu — ielogojies.";
      case 'register.html':
        return "Padoms reģistrācijai:\n1) Izvēlies lietotājvārdu un e-pastu.\n2) Pēc reģistrācijas atgriezies uz galveno lapu.\n3) Lai saglabātu progresu — ielogojies.";
      default:
        return "Kā lietot vietni:\n1) Atver galveno lapu (index.html).\n2) Izvēlies veidu un maršrutu.\n3) Ielogojies, lai saglabātu progresu.";
    }
  }

  // Pievieno pogu tikai, ja tā vēl nav
  function ensureHelpButton() {
    if (document.getElementById('helpBtn')) return; // nav dubļu

    const btn = document.createElement('button');
    btn.className = 'help-button';
    btn.id = 'helpBtn';
    btn.setAttribute('aria-label', 'Palīdzība');
    btn.textContent = '?';

    btn.addEventListener('click', function(){
      // Nosaka faila nosaukumu (piem., index.html)
      let path = window.location.pathname.split('/').pop();
      const text = helpTextFor(path);
      // Atver vienkāršu alert ar instrukcijām (ļoti vienkārši)
      alert(text);
    });

    // Pievieno pogu pie body beigām
    document.body.appendChild(btn);
  }

  // Pārliecināmies, ka DOM ir gatavs
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureHelpButton);
  } else {
    ensureHelpButton();
  }
  
  // --- Backend auto-detekcija: iestata window.API_BASE ---
  (async function detectBackendPort(){
    // Sākotnējā noklusējuma adrese
    window.API_BASE = window.API_BASE || 'http://127.0.0.1:5000/api';
    const ports = [5000, 5001];
    for (const port of ports) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/api/routes?mode=walk`, {
          method: 'GET',
          mode: 'cors',
          credentials: 'include'
        });
        if (res.ok) {
          window.API_BASE = `http://127.0.0.1:${port}/api`;
          return;
        }
      } catch (e) {
        // nē
      }
    }
    // ja neatrada, atstāj noklusējumu (5000)
  })();
})();
