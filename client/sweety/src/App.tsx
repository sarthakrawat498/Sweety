import './App.css'

function App() {
  return (
    <main className="welcome">
      <p className="eyebrow">Blood glucose tracking</p>
      <h1>Sweety</h1>
      <p className="summary">
        A simple place for patients to record readings and for assigned doctors
        to review their progress.
      </p>
      <div className="status" role="status">
        <span aria-hidden="true" />
        Phase 1 scaffold is ready
      </div>
    </main>
  )
}

export default App
