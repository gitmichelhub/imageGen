import { Route, Routes } from 'react-router-dom'
import { PinGate } from './components/PinGate'
import { Studio3 } from './pages/Studio3'

function App() {
  return (
    <PinGate>
      <Routes>
        <Route path="*" element={<Studio3 />} />
      </Routes>
    </PinGate>
  )
}

export default App
