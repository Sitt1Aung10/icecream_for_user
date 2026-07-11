import './pt_charge.css'

const PtCharge = () => {
  return (
    <section id="center">
      <div className="point-charge-card">
        <div className="point-charge-header">
          <h2>Point Charge</h2>
          <p>Choose a points package and pay using the listed mobile payment options. After payment, your points should update in your profile.</p>
        </div>

        <div className="point-charge-grid">
          <div className="point-package">
            <h3>Small Pack</h3>
            <p>10 points</p>
            <p>3500 MMK</p>
          </div>
          <div className="point-package">
            <h3>Small Pack</h3>
            <p>25 points</p>
            <p>8750 MMK</p>
          </div>
          <div className="point-package">
            <h3>Medium Pack</h3>
            <p>50 points</p>
            <p>16000 MMK</p>
          </div>
          <div className="point-package">
            <h3>Large Pack</h3>
            <p>100 points</p>
            <p>32000 MMK</p>
          </div>
        </div>

        <div className="payment-methods">
          <h3>Payment Methods</h3>
          <ul>
            <li>Kpay - 09 1234567</li>
            <li>Ayapay - 09 1234567</li>
            <li>wavepay - 09 1234567</li>
          </ul>
        </div>

        <div className="exchange-rate">
          <h3>Exchange Rate</h3>
          <ul>
            <li>10 points = 1 Ice Cream</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export default PtCharge
