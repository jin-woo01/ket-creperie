export default function KetFooter() {
  return (
    <footer className="ket-footer">
      <div className="ket-footer-container">

        {/* 1. Liens rapides */}
        <div className="ket-footer-col">
          <h4>Liens rapides</h4>
          <ul>
            <li><a href="/">Accueil</a></li>
            <li><a href="/admin">Admin</a></li>
          </ul>
        </div>

        {/* 2. Contact */}
        <div className="ket-footer-col">
          <h4>Contact</h4>
          <p>📞 +225 07 16 81 03 58</p>
          <p>📍 Bingerville, Côte d'Ivoire</p>
        </div>

      </div>

      <div className="ket-footer-bottom">
        <p>© 2026 KET_CRÊPERIE - Tous droits réservés. <strong>Réalisé par Jinwoo</strong>.</p>
      </div>
    </footer>
  );
}