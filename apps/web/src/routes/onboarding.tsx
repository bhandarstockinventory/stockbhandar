import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Button, Card, CardContent, Input } from '@app/ui'
import { Store, ChevronRight } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/onboarding')({
  component: OnboardingPage,
})

function OnboardingPage() {
  const navigate = useNavigate()
  const [storeName, setStoreName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!storeName.trim()) return

    setIsSubmitting(true)
    
    // In a real app, this would be an API call to create the tenant/business
    // For now, we simulate a small delay then proceed
    setTimeout(() => {
      // Set some local state indicating store exists if necessary
      localStorage.setItem('retail_store_name', storeName)
      
      // Navigate to the main dashboard
      navigate({ to: '/' })
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 text-primary flex items-center justify-center rounded-2xl mb-6">
            <Store className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Let's setup your store
          </h1>
          <p className="text-muted-foreground mt-2">
            Enter your business name to get started. You can change this later.
          </p>
        </div>

        <Card className="border-border shadow-md bg-card">
          <CardContent className="p-6">
            <form onSubmit={handleCreateStore} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Store Name
                </label>
                <Input
                  autoFocus
                  placeholder="e.g. Acme Retail"
                  className="h-12 text-lg border-border focus-visible:ring-primary"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-medium bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm gap-2"
                disabled={!storeName.trim() || isSubmitting}
              >
                {isSubmitting ? 'Creating Store...' : 'Continue'}
                {!isSubmitting && <ChevronRight className="h-5 w-5" />}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <p className="text-center text-sm text-muted-foreground">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  )
}
