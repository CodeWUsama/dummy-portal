export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">
          Support Engineer Management Portal
        </h1>
        <p className="text-xl text-white/90 mb-8">
          Loading...
        </p>
        <a 
          href="/login"
          className="inline-block bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
        >
          Go to Login
        </a>
      </div>
    </div>
  );
}
