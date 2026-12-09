import { Button } from './button.jsx'


export function Header() {
  return (
      <header className="grid grid-cols-3 p-1 w-full h-10 items-center">
        <div className="flex items-center justify-start">
          <Button>About</Button>
        </div>
        <div className="flex items-center justify-center">
        </div>
        <div className="flex items-center justify-end">
          <Button>Contact</Button>
        </div>
      </header>
  )
}