import { useLocation } from "@tanstack/react-router"
import { ChevronRight } from "lucide-react"
import { WORKSPACE_NAVIGATION } from "../../config/navigation"
import { Link } from "@tanstack/react-router"
import { Fragment } from "react"

export function Breadcrumbs() {
  const location = useLocation()
  
  if (location.pathname === "/") {
    return null
  }

  const paths = location.pathname.split("/").filter(Boolean)
  const matches: any[] = []

  let currentUrl = ""
  for (const path of paths) {
    currentUrl += `/${path}`
    // Basic lookup against nav config (can be enhanced for dynamic routes)
    const navMatch = WORKSPACE_NAVIGATION.find(n => n.route === currentUrl) || 
      WORKSPACE_NAVIGATION.flatMap(n => n.children || []).find(c => c.route === currentUrl)
      
    matches.push({
      title: navMatch?.title || path.charAt(0).toUpperCase() + path.slice(1),
      url: currentUrl
    })
  }

  return (
    <div className="flex items-center text-sm text-muted-foreground mb-4">
      <Link to="/" className="hover:text-foreground transition-colors">
        Home
      </Link>
      {matches.map((match, index) => (
        <Fragment key={match.url}>
          <ChevronRight className="h-4 w-4 mx-1" />
          <Link 
            to={match.url}
            className={`hover:text-foreground transition-colors ${
              index === matches.length - 1 ? 'font-medium text-foreground pointer-events-none' : ''
            }`}
          >
            {match.title}
          </Link>
        </Fragment>
      ))}
    </div>
  )
}
