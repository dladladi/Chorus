import { Header } from './components/ui/header.jsx'
import { Panels } from './components/ui/panels.jsx'


export default function App() {
  return (
      <>
        <div className="flex row justify-between p-1 text-white w-full h-10">
          <Header />
        </div>
        <Panels />
      </>
  )
}