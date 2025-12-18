import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, Cell, PieChart, Pie
} from 'recharts';
import {
  Briefcase,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Search,
  Filter,
  ArrowUpRight,
  Info
} from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const StatCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start space-x-4 hover:shadow-md transition-shadow">
    <div className={`p-3 rounded-xl ${colorClass}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
    </div>
  </div>
);

function App() {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/dataset.csv');
        const reader = response.body.getReader();
        const result = await reader.read();
        const decoder = new TextDecoder('utf-8');
        const csv = decoder.decode(result.value);

        Papa.parse(csv, {
          header: true,
          dynamicTyping: true,
          complete: (results) => {
            const validData = results.data.filter(row => row.Job_Title);
            setData(validData);
            setFilteredData(validData);
            setLoading(false);
          }
        });
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const results = data.filter(job =>
      job.Job_Title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.Risk_Category?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredData(results);
  }, [searchTerm, data]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const avgSalary = Math.round(data.reduce((acc, curr) => acc + (curr.Average_Salary || 0), 0) / data.length);
  const avgRisk = (data.reduce((acc, curr) => acc + (curr.Automation_Probability_2030 || 0), 0) / data.length).toFixed(2);
  const highRiskCount = data.filter(job => job.Risk_Category === 'High').length;

  const riskDist = data.reduce((acc, curr) => {
    acc[curr.Risk_Category] = (acc[curr.Risk_Category] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.keys(riskDist).map(key => ({
    name: key,
    value: riskDist[key]
  }));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">AI Job Impact <span className="text-indigo-600">Quest</span></h1>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <span className="text-sm text-slate-500 font-medium">Dataset: sample_impact_2030.csv</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Job Titles"
            value={data.length}
            icon={Briefcase}
            colorClass="bg-blue-500"
          />
          <StatCard
            title="Avg. Annual Salary"
            value={`$${avgSalary.toLocaleString()}`}
            icon={DollarSign}
            colorClass="bg-emerald-500"
          />
          <StatCard
            title="Avg. Automation Risk"
            value={`${(avgRisk * 100).toFixed(0)}%`}
            icon={Info}
            colorClass="bg-amber-500"
          />
          <StatCard
            title="High Risk Roles"
            value={highRiskCount}
            icon={AlertTriangle}
            colorClass="bg-rose-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold mb-6 flex items-center justify-between">
              Salary vs AI Exposure Index
              <span className="text-xs font-normal text-slate-400">Interactive Scatter Plot</span>
            </h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    type="number"
                    dataKey="AI_Exposure_Index"
                    name="AI Exposure"
                    unit=""
                    label={{ value: 'AI Exposure Index', position: 'insideBottom', offset: -10 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="Average_Salary"
                    name="Salary"
                    unit="$"
                    tickFormatter={(value) => `${value / 1000}k`}
                  />
                  <ZAxis type="number" dataKey="Automation_Probability_2030" range={[50, 400]} />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Scatter name="Jobs" data={data} fill="#6366f1">
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.Average_Salary > avgSalary ? '#10b981' : '#6366f1'} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Side Distribution */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold mb-6">Risk Category Split</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {pieData.map((entry, index) => (
                <div key={entry.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                    <span className="text-slate-600">{entry.name} Risk</span>
                  </div>
                  <span className="font-semibold">{((entry.value / data.length) * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Data Table Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            <h3 className="text-lg font-semibold tracking-tight">Vulnerability Report by Job Title</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search jobs or risk levels..."
                className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all w-full md:w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Job Title</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">AI Exposure</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Automation 2030</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Avg Salary</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredData.slice(0, 10).map((job, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-800">{job.Job_Title}</td>
                    <td className="px-6 py-4 text-center text-slate-600">
                      <div className="flex flex-col items-center">
                        <span>{(job.AI_Exposure_Index * 100).toFixed(0)}%</span>
                        <div className="w-16 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                          <div className="h-full bg-blue-500" style={{ width: `${job.AI_Exposure_Index * 100}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center text-slate-600">
                      <div className="flex flex-col items-center">
                        <span>{(job.Automation_Probability_2030 * 100).toFixed(0)}%</span>
                        <div className="w-16 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                          <div className="h-full bg-amber-500" style={{ width: `${job.Automation_Probability_2030 * 100}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-slate-700">
                      ${job.Average_Salary?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${job.Risk_Category === 'Low' ? 'bg-emerald-100 text-emerald-700' :
                          job.Risk_Category === 'Medium' ? 'bg-blue-100 text-blue-700' :
                            'bg-rose-100 text-rose-700'
                        }`}>
                        {job.Risk_Category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredData.length === 0 && (
            <div className="py-12 text-center">
              <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500">No matching job titles found.</p>
            </div>
          )}
          {filteredData.length > 10 && (
            <div className="p-4 bg-slate-50 text-center text-xs text-slate-400 italic">
              Showing top 10 results. Refine search to see more.
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">© 2025 AI Job Impact Dashboard • Built for Analysis</p>
          <div className="flex items-center justify-center space-x-4 mt-4">
            <span className="flex items-center text-xs text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-100 font-medium">
              Data Updated: Dec 2025
            </span>
            <span className="flex items-center text-xs text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-100 font-medium">
              Source: Occupational Outlook
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
