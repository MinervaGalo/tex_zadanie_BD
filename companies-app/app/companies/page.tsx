import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

type Company = {
  id: string;
  name: string;
  category: string | null;
  city: string | null;
  address: string | null;
  rating: number | null;
  reviews_count: number;
  site: string | null;
  phone: string | null;
};

async function getCities(): Promise<string[]> {
  const client = await pool.connect();
  try {
    const result = await client.query(`
      SELECT DISTINCT city 
      FROM companies 
      WHERE city IS NOT NULL 
      ORDER BY city
    `);
    return result.rows.map(row => row.city);
  } finally {
    client.release();
  }
}

async function getCompanies(
  search: string = "",
  city: string = ""
): Promise<Company[]> {
  const client = await pool.connect();
  try {
    let query = `SELECT * FROM companies WHERE 1=1`;
    const params: any[] = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND name ILIKE $${paramIndex}`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (city) {
      query += ` AND city = $${paramIndex}`;
      params.push(city);
      paramIndex++;
    }

    query += ` ORDER BY name LIMIT 100`;

    const result = await client.query(query, params);
    return result.rows;
  } finally {
    client.release();
  }
}

type PageProps = {
  searchParams: Promise<{
    search?: string;
    city?: string;
  }>;
};

export default async function CompaniesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const search = params?.search || "";
  const city = params?.city || "";

  const [companies, cities] = await Promise.all([
    getCompanies(search, city),
    getCities(),
  ]);

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Компании</h1>

        {/* Форма поиска и фильтрации */}
        <form className="mb-6 flex gap-4 flex-wrap">
          <input
            type="text"
            name="search"
            placeholder="Поиск по названию..."
            defaultValue={search}
            className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
          />

          <select
            name="city"
            defaultValue={city}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
          >
            <option value="">Все города</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Найти
          </button>

          <a
            href="/companies"
            className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition"
          >
            Сбросить
          </a>
        </form>

        {/* Таблица компаний */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {companies.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              Компании не найдены
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left text-gray-700 font-semibold">Название</th>
                    <th className="px-4 py-3 text-left text-gray-700 font-semibold">Категория</th>
                    <th className="px-4 py-3 text-left text-gray-700 font-semibold">Город</th>
                    <th className="px-4 py-3 text-left text-gray-700 font-semibold">Рейтинг</th>
                    <th className="px-4 py-3 text-left text-gray-700 font-semibold">Отзывы</th>
                    <th className="px-4 py-3 text-left text-gray-700 font-semibold">Телефон</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map((company) => (
                    <tr key={company.id} className="border-t border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{company.name}</td>
                      <td className="px-4 py-3 text-gray-700">{company.category}</td>
                      <td className="px-4 py-3 text-gray-700">{company.city}</td>
                      <td className="px-4 py-3 text-gray-700">
                        {company.rating !== null ? company.rating : "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{company.reviews_count}</td>
                      <td className="px-4 py-3 text-gray-700">
                        {company.phone || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="px-4 py-3 text-gray-500 text-sm border-t border-gray-200">
            Найдено компаний: {companies.length}
          </div>
        </div>
      </div>
    </main>
  );
}