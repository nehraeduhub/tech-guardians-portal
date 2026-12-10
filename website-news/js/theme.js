try { var t = localStorage.getItem('tgn-theme') || 'light'; document.documentElement.setAttribute('data-theme', t); } catch (e) { document.documentElement.setAttribute('data-theme', 'light'); }
