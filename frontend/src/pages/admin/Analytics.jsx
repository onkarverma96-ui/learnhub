import { useEffect, useState } from "react";
import { getRevenueAnalytics, getEnrollmentAnalytics } from "../../services/api";
import { formatCurrency } from "../../utils/formatCurrency";
import { HiOutlineChartBar, HiOutlineTrendingUp } from "react-icons/hi";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const Analytics = () => {
  const [revenueData, setRevenueData] = useState([]);
  const [revenueByCategory, setRevenueByCategory] = useState([]);
  const [enrollmentData, setEnrollmentData] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [period, setPeriod] = useState("monthly");
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [revRes, enrRes] = await Promise.all([
        getRevenueAnalytics({ year, period }),
        getEnrollmentAnalytics({ year }),
      ]);
      if (revRes.data.success) {
        setRevenueData(revRes.data.revenue);
        setRevenueByCategory(revRes.data.revenueByCategory);
      }
      if (enrRes.data.success) {
        setEnrollmentData(enrRes.data.enrollments);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, period]);

  const maxRevenue = Math.max(...revenueData.map((d) => d.revenue), 1);
  const maxEnrollment = Math.max(...enrollmentData.map((d) => d.count), 1);
  const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0);
  const totalEnrollments = enrollmentData.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1">Platform performance insights</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-600 outline-none text-sm"
          >
            <option value="monthly">Monthly</option>
            <option value="daily">Daily</option>
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-600 outline-none text-sm"
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-8">
          <div className="h-64 bg-gray-200 rounded-xl"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
              <div className="flex items-center gap-3 mb-2">
                <HiOutlineTrendingUp className="h-6 w-6" />
                <span className="text-indigo-100">Total Revenue ({year})</span>
              </div>
              <p className="text-3xl font-bold">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl p-6 text-white">
              <div className="flex items-center gap-3 mb-2">
                <HiOutlineChartBar className="h-6 w-6" />
                <span className="text-amber-100">
                  Total Enrollments ({year})
                </span>
              </div>
              <p className="text-3xl font-bold">{totalEnrollments}</p>
            </div>
          </div>

          {/* Revenue Chart */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">
              Revenue Trend
            </h2>
            {revenueData.length > 0 ? (
              <div className="flex items-end gap-2 h-48">
                {(period === "monthly" ? MONTHS : revenueData).map(
                  (item, i) => {
                    const data =
                      period === "monthly"
                        ? revenueData.find((d) => d._id === i + 1)
                        : item;
                    const value = data?.revenue || 0;
                    const height = maxRevenue > 0 ? (value / maxRevenue) * 100 : 0;
                    return (
                      <div
                        key={i}
                        className="flex-1 flex flex-col items-center gap-1"
                      >
                        <span className="text-xs text-gray-500">
                          {value > 0 ? formatCurrency(value) : ""}
                        </span>
                        <div
                          className="w-full bg-indigo-500 rounded-t-md transition-all hover:bg-indigo-600 min-h-[2px]"
                          style={{ height: `${Math.max(height, 2)}%` }}
                          title={`${formatCurrency(value)}`}
                        ></div>
                        <span className="text-xs text-gray-400">
                          {period === "monthly"
                            ? MONTHS[i]
                            : data?._id?.slice(-5)}
                        </span>
                      </div>
                    );
                  }
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-12">
                No revenue data for {year}
              </p>
            )}
          </div>

          {/* Enrollment Chart */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">
              Enrollment Trend
            </h2>
            {enrollmentData.length > 0 ? (
              <div className="flex items-end gap-2 h-48">
                {MONTHS.map((month, i) => {
                  const data = enrollmentData.find((d) => d._id === i + 1);
                  const value = data?.count || 0;
                  const height =
                    maxEnrollment > 0 ? (value / maxEnrollment) * 100 : 0;
                  return (
                    <div
                      key={i}
                      className="flex-1 flex flex-col items-center gap-1"
                    >
                      <span className="text-xs text-gray-500">
                        {value > 0 ? value : ""}
                      </span>
                      <div
                        className="w-full bg-amber-500 rounded-t-md transition-all hover:bg-amber-600 min-h-[2px]"
                        style={{ height: `${Math.max(height, 2)}%` }}
                        title={`${value} enrollments`}
                      ></div>
                      <span className="text-xs text-gray-400">{month}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-12">
                No enrollment data for {year}
              </p>
            )}
          </div>

          {/* Revenue by Category */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">
              Revenue by Category
            </h2>
            {revenueByCategory.length > 0 ? (
              <div className="space-y-3">
                {revenueByCategory.map((cat) => {
                  const maxCatRevenue = revenueByCategory[0]?.revenue || 1;
                  const width = (cat.revenue / maxCatRevenue) * 100;
                  return (
                    <div key={cat._id} className="flex items-center gap-4">
                      <span className="text-sm text-gray-600 w-40 flex-shrink-0">
                        {cat._id}
                      </span>
                      <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                        <div
                          className="bg-indigo-500 h-full rounded-full flex items-center justify-end pr-2"
                          style={{ width: `${Math.max(width, 5)}%` }}
                        >
                          <span className="text-xs text-white font-medium">
                            {formatCurrency(cat.revenue)}
                          </span>
                        </div>
                      </div>
                      <span className="text-sm text-gray-400 w-20 text-right">
                        {cat.count} sales
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No category data available
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
