import './App.css'
import logo from './assets/pawdoodle.png'

function App() {
  return (
    <>
      <img src={logo} alt="PawDoodle" className="site-logo" />
      <div className="layout">

      {/* Bluetooth button */}
      <button
        className="btn btn-medium"
        id="btn-bluetooth"
        onClick={() => alert('Bluetooth\n\nThis button will connect or disconnect your PawDoodle mat via Bluetooth.')}
      >
        <svg className="bt-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.71 7.71 12 2h-1v7.59L6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 11 14.41V22h1l5.71-5.71-4.3-4.29 4.3-4.29zM13 5.83l1.88 1.88L13 9.59V5.83zm1.88 10.46L13 18.17v-3.76l1.88 1.88z" />
        </svg>
        Bluetooth
      </button>

      {/* 2x2 grid */}
      <div className="btn-grid">
        <button className="btn btn-big" id="btn-treat"
          onClick={() => alert('Treat\n\nThis button will trigger the treat dispenser on the mat to release a treat for your pet.')}>
          Treat
        </button>
        <button className="btn btn-big" id="btn-sound"
          onClick={() => alert('Sound\n\nThis button will open a menu of sounds for you to choose from. The selected sound will play through the mat.')}>
          Sound
        </button>
        <button className="btn btn-big" id="btn-light"
          onClick={() => alert('Light\n\nThis button will open a list of colours. The selected colour will trigger the corresponding light on the mat.')}>
          Light
        </button>
        <button className="btn btn-big" id="btn-custom"
          onClick={() => alert('Custom\n\nThis is a programmable button. You will be able to define what action this button performs on the mat.')}>
          Custom
        </button>
      </div>

    </div>
    </>
  )
}

export default App

