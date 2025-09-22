import { AppLayout } from "@/components/layout/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function Home() {
  return (
    <AppLayout>
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Welcome to PRPS</h1>
            <p className="text-muted-foreground">
              Personal Record Progress System - Your complete personal training platform
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-primary">Theme Test</CardTitle>
                <CardDescription>
                  Test the light and dark theme switching
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button variant="default">Primary Button</Button>
                  <Button variant="secondary">Secondary Button</Button>
                  <Button variant="outline">Outline Button</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Components</CardTitle>
                <CardDescription>
                  shadcn/ui components are working
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm">
                  Cards, buttons, and other UI components are properly themed
                  and responsive.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Navigation</CardTitle>
                <CardDescription>
                  Responsive layout with sidebar
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm">
                  Try resizing the window or using mobile view to test the
                  responsive navigation.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
