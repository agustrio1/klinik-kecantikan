import { requireRole } from '@/actions/auth-actions';
import { db } from '@/db/drizzle';
import { loginAttempts } from '@/db/schema';
import { desc, gte, sql } from 'drizzle-orm';
import RateLimitManager from './rate-limit-manager';

export default async function RateLimitsPage() {
  
  await requireRole(['admin']);

  // Ambil semua login attempts dalam 24 jam terakhir
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  
  const attempts = await db
    .select()
    .from(loginAttempts)
    .where(gte(loginAttempts.attemptTime, oneDayAgo))
    .orderBy(desc(loginAttempts.attemptTime));

  // Statistik
  const stats = await db
    .select({
      total: sql<number>`count(*)`,
      failed: sql<number>`count(*) filter (where success = false)`,
      successful: sql<number>`count(*) filter (where success = true)`,
      locked: sql<number>`count(distinct identifier) filter (where locked_until > now())`,
    })
    .from(loginAttempts)
    .where(gte(loginAttempts.attemptTime, oneDayAgo));

  // Group by identifier untuk melihat top offenders
  const topOffenders = await db
    .select({
      identifier: loginAttempts.identifier,
      failedAttempts: sql<number>`count(*) filter (where success = false)`,
      lockedUntil: sql<Date>`max(locked_until)`,
    })
    .from(loginAttempts)
    .where(gte(loginAttempts.attemptTime, oneDayAgo))
    .groupBy(loginAttempts.identifier)
    .orderBy(desc(sql`count(*) filter (where success = false)`))
    .limit(20);

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Rate Limit Management</h1>
        <p className="text-gray-600">Monitor dan kelola login attempts & rate limiting</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Attempts (24h)</div>
          <div className="text-3xl font-bold">{stats[0]?.total || 0}</div>
        </div>
        <div className="bg-red-50 p-6 rounded-lg shadow border border-red-200">
          <div className="text-sm text-red-600 mb-1">Failed Attempts</div>
          <div className="text-3xl font-bold text-red-600">{stats[0]?.failed || 0}</div>
        </div>
        <div className="bg-green-50 p-6 rounded-lg shadow border border-green-200">
          <div className="text-sm text-green-600 mb-1">Successful Logins</div>
          <div className="text-3xl font-bold text-green-600">{stats[0]?.successful || 0}</div>
        </div>
        <div className="bg-yellow-50 p-6 rounded-lg shadow border border-yellow-200">
          <div className="text-sm text-yellow-600 mb-1">Currently Locked</div>
          <div className="text-3xl font-bold text-yellow-600">{stats[0]?.locked || 0}</div>
        </div>
      </div>

      {/* Top Offenders */}
      <div className="bg-white rounded-lg shadow mb-8 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold">Top Failed Attempts (24h)</h2>
          <p className="text-sm text-gray-600 mt-1">
            Identifiers dengan percobaan login gagal terbanyak
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Identifier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Failed Attempts
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {topOffenders.map((offender) => {
                const isLocked = offender.lockedUntil && new Date(offender.lockedUntil) > new Date();
                const shortIdentifier = offender.identifier.substring(0, 40) + '...';
                
                return (
                  <tr key={offender.identifier} className={isLocked ? 'bg-red-50' : ''}>
                    <td className="px-6 py-4 text-sm font-mono text-gray-900">
                      {shortIdentifier}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        {offender.failedAttempts} failed
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {isLocked ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          🔒 Locked until {new Date(offender.lockedUntil!).toLocaleString()}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          ✓ Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <RateLimitManager identifier={offender.identifier} />
                    </td>
                  </tr>
                );
              })}
              {topOffenders.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    Tidak ada data dalam 24 jam terakhir
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Attempts */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold">Recent Login Attempts</h2>
          <p className="text-sm text-gray-600 mt-1">
            100 percobaan login terbaru
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Identifier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {attempts.slice(0, 100).map((attempt) => (
                <tr key={attempt.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(attempt.attemptTime).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-mono text-gray-900">
                    {attempt.identifier.substring(0, 50)}...
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {attempt.success ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        ✓ Success
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        ✗ Failed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}