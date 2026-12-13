type Props = {
  nbArticles?: number;
  onOpenPanier?: () => void;
};

export default function KetHeader({ nbArticles = 0, onOpenPanier }: Props) {
  return (
    <header className="ket-header">
      <div className="ket-header-overlay" />
      <div className="ket-header-inner">
        <div className="ket-header-right">
          {onOpenPanier && (
            <button type="button" onClick={onOpenPanier} className="ket-cart-btn">
              🛒 Panier ({nbArticles})
            </button>
          )}
        </div>

        <div className="ket-header-center">
          <h1 className="ket-header-title">KET</h1>
          <p className="ket-header-creperie">CREPERIE</p>
        </div>
        <p className="ket-header-subtitle"><strong>La référence du bon goût.</strong></p>

      </div>
    </header>
  );
}