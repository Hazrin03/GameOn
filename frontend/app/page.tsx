import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gradient-to-b from-gray-900 to-gray-800">
      <div className="text-center space-y-8 animate-fade-in">
        <h1 className="text-6xl font-bold text-white mb-4">
          Game<span className="text-primary-500">On</span>
        </h1>
        <p className="text-xl text-gray-300 mb-12">
          Find your squad. Play your best.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/auth/register"
            className="px-8 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors shadow-lg hover:shadow-xl"
          >
            Get Started
          </Link>
          <Link
            href="/auth/login"
            className="px-8 py-3 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </main>
  )
}

