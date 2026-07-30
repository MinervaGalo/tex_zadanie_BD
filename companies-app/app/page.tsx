import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-4">Тестовое задание</h1>
      <p className="text-lg mb-4">Просмотр компаний из PostgreSQL</p>
      <Link 
        href="/companies" 
        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
      >
        Перейти к компаниям →
      </Link>
    </main>
  );
}