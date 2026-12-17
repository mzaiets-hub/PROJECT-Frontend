import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import reactLogo from "@/assets/react.svg"
import viteLogo from "@/assets/vite.svg"
import heroIllustration from "@/assets/hero-illustration.svg"
import { useAuth } from "@/lib/auth-context.js"
import { Link } from "react-router-dom"

export default function LandingPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="w-full max-w-xl flex flex-col gap-6">
      <div className="text-center flex flex-col items-center gap-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Game-AT
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-md">
          Game-AT helps students preparing for SAT courses train in a fun and engaging way,
          combining practice with mini-games between test sections to keep their attention.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card/60 shadow-sm p-2">
        <img
          src={heroIllustration}
          alt="Soft-focus illustration of a multiple-choice test question with four answer options"
          className="w-full h-auto rounded-lg object-cover"
        />
      </div>

      <section className="flex flex-col items-center gap-3 text-center">
        <p className="text-sm sm:text-base font-medium">
          {isAuthenticated
            ? "Go to dashboard to begin practicing"
            : "Sign up to begin practicing"}
        </p>
        <Button asChild>
          <Link to={isAuthenticated ? "/app/dashboard" : "/signup"}>
            {isAuthenticated ? "Dashboard" : "Sign up"}
          </Link>
        </Button>
      </section>

      <footer className="text-center flex flex-col items-center gap-3 pt-2">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Technology Used
        </h2>
        <div className="flex items-center justify-center gap-4">
          <a
            href="https://vite.dev"
            target="_blank"
            rel="noreferrer"
            className="transition-transform hover:scale-110"
          >
            <img src={viteLogo} className="h-10 w-10" alt="Vite logo" />
          </a>
          <span className="text-xl text-muted-foreground font-light">+</span>
          <a
            href="https://react.dev"
            target="_blank"
            rel="noreferrer"
            className="transition-transform hover:scale-110"
          >
            <img
              src={reactLogo}
              className="h-10 w-10 animate-spin [animation-duration:12s]"
              alt="React logo"
            />
          </a>
        </div>
        <Badge variant="secondary">
          React + Vite + shadcn/ui
        </Badge>
      </footer>
    </div>
  )
}
