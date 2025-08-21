import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, BookOpen, Clock, Share, Bell } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Calendar className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Kalendo</h1>
                <p className="text-xs text-gray-600 dark:text-gray-400 -mt-1">organisiere dein leben einfacher</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <ThemeToggle />
              <Button 
                onClick={() => window.location.href = '/api/login'} 
                className="bg-primary hover:bg-blue-600"
                data-testid="button-login"
              >
                Anmelden
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-4 mb-6">
            <Calendar className="h-16 w-16 text-primary" />
            <div>
              <h1 className="text-6xl font-bold text-gray-900 dark:text-white">Kalendo</h1>
              <p className="text-xl text-primary font-medium">organisiere dein leben einfacher</p>
            </div>
          </div>
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
            Dein persönlicher <span className="text-primary">Kalender</span> für Schule, Arbeit und Leben
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Organisiere deinen Stundenplan, behalte Tests im Blick und teile wichtige Termine mit Familie, Lehrern und Freunden.
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary hover:bg-blue-600 text-lg px-8 py-4"
            data-testid="button-get-started"
          >
            Jetzt starten
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white/50 dark:bg-gray-800/50">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Perfekt für junge Menschen
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-primary/30 transition-colors dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <BookOpen className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="dark:text-white">Stundenplan & Schule</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Verwalte deine Unterrichtsstunden, Tests und Hausaufgaben übersichtlich an einem Ort.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-accent-orange/30 transition-colors dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <Clock className="h-12 w-12 text-accent-orange mb-4" />
                <CardTitle className="dark:text-white">Arbeit & Nebenjobs</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Plane deine Arbeitszeiten und behalte wichtige Termine mit deinem Arbeitgeber im Blick.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-secondary/30 transition-colors dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <Users className="h-12 w-12 text-secondary mb-4" />
                <CardTitle className="dark:text-white">Freizeit & Familie</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Organisiere Treffen mit Freunden und wichtige Familienterminen für eine perfekte Work-Life-Balance.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-accent-purple/30 transition-colors dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <Share className="h-12 w-12 text-accent-purple mb-4" />
                <CardTitle className="dark:text-white">Kalender teilen</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Teile wichtige Termine mit Eltern, Lehrern und Freunden für bessere Kommunikation.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-accent-pink/30 transition-colors dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <Bell className="h-12 w-12 text-accent-pink mb-4" />
                <CardTitle className="dark:text-white">Erinnerungen</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Nie wieder wichtige Tests oder Termine vergessen dank intelligenter Benachrichtigungen.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-accent-yellow/30 transition-colors dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <Calendar className="h-12 w-12 text-accent-yellow mb-4" />
                <CardTitle className="dark:text-white">Übersichtlich</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  Verschiedene Kalenderansichten und farbkodierte Termine für maximale Übersichtlichkeit.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
            Bereit für mehr Organisation in deinem Leben?
          </h3>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
            Starte noch heute und erlebe, wie einfach Zeitmanagement sein kann.
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary hover:bg-blue-600 text-lg px-8 py-4"
            data-testid="button-cta-start"
          >
            Kostenlos beginnen
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-gray-950 text-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Calendar className="h-6 w-6" />
            <span className="text-lg font-semibold">Kalendo</span>
          </div>
          <p className="text-gray-400">
            © 2024 Kalendo. Dein persönlicher Kalender für junge Menschen.
          </p>
        </div>
      </footer>
    </div>
  );
}
