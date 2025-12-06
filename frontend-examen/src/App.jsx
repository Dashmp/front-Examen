import { useState } from 'react'
import Pacientes from './Components/Pacientes'
import './App.css'

function App() {
  const [count, setCount] = useState(0)
//Se agrega el componente Pacientes en el return 
// para renderizarlo en la aplicación principal.
  return (
    <>
      <Pacientes />
    </>
  )
}

export default App
