import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"

export default function DashboardPage() {
  return (
    <section className="flex flex-col items-center gap-6 pt-8 text-center">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Welcome to the GameAT Dashboard!
        <br />
        To begin a practice test, click the button below
      </h1>
      <Button
        asChild
        size="lg"
        className="h-11 border-2 border-purple-500 bg-black px-8 text-base text-white hover:bg-black/90 hover:text-white"
      >
        <Link to="/app/test-configuration">Start Test</Link>
      </Button>
      <hr className="w-full border-border" />
      <h2 className="text-xl font-semibold tracking-tight">Mini-Game Statistics</h2>
    </section>
  )
}
